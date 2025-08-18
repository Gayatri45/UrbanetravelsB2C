const { sequelize, b2bsequelize, VisaCountry, VisaType, VisaFees, AgentRegistrations, VisaBookings, Agents, VisaTravellers, Bookings } = require("../../config/db");
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const { processApplication } = require('./VisaApplicationProcessor');
const { encrypt, decrypt } = require('../../utils/Crypto');

const submitApplication = async (req, res) => {
  console.log("Handling POST /api/visa/visa-travellers");
  console.log("Request body:", req.body);
  console.log("Request files:", JSON.stringify(req.files, null, 2));

  const t1 = await sequelize.transaction();
  const t2 = await b2bsequelize.transaction();

  try {
    const {
      agentUniqueKey,
      agentId,
      applicationId: placeholderApplicationId,
      countryId,
      visaCountry,
      visaType,
      visaValidity,
      noOfTravellers,
      visaDate,
      fees,
      travellers,
      superPriority,
    } = req.body;

    if (!agentUniqueKey || !agentId || !countryId || !visaCountry || !visaType || !visaValidity || !noOfTravellers || !visaDate || !fees || !travellers) {
      throw new Error("Missing required fields");
    }

    let parsedFees;
    try {
      parsedFees = JSON.parse(fees);
    } catch (error) {
      throw new Error("Invalid fees format");
    }

    const { visaCost, embassyFee, vfsFee, applicationFee, superPriorityFee, gstPercent, total } = parsedFees;
    if (!visaCost || !embassyFee || !vfsFee || !applicationFee || !gstPercent || !total) {
      throw new Error("Missing required fees fields");
    }

    const agent = await Agents.findOne({
      where: { agentUniqueKey, id: agentId, isApproved: true },
      attributes: ['id', 'amount', 'email'],
      transaction: t2,
    });
    if (!agent) {
      throw new Error("Agent not found or not approved");
    }

    const agentRegistration = await AgentRegistrations.findOne({
      where: { agentUniqueKey },
      attributes: ['id', 'amount', 'email'],
      transaction: t1,
    });
    if (!agentRegistration) {
      throw new Error("Agent registration not found in admin database");
    }

    const visaTypeRecord = await VisaType.findOne({
      where: { countryId, typeOfVisa: visaType, status: 'ACTIVE' },
      transaction: t1,
    });
    if (!visaTypeRecord) {
      throw new Error("Visa type not found");
    }
    const visaFee = await VisaFees.findOne({
      where: { visaTypeId: visaTypeRecord.id, validity: visaValidity },
      transaction: t1,
    });
    if (!visaFee) {
      throw new Error("Visa fee not found for selected validity");
    }

    const parsedVisaCost = parseFloat(visaCost);
    const parsedEmbassyFee = parseFloat(embassyFee);
    const parsedVfsFee = parseFloat(vfsFee);
    const parsedApplicationFee = parseFloat(applicationFee);
    const parsedSuperPriorityFee = superPriority === 'true' ? parseFloat(superPriorityFee || 0) : 0;
    const parsedGstPercent = parseFloat(gstPercent);
    const parsedTotalFee = parseFloat(total);
    if (isNaN(parsedVisaCost) || isNaN(parsedEmbassyFee) || isNaN(parsedVfsFee) || isNaN(parsedApplicationFee) || isNaN(parsedSuperPriorityFee) || isNaN(parsedGstPercent) || isNaN(parsedTotalFee)) {
      throw new Error("Fees must be valid numbers");
    }

    const expectedBaseFee = parsedVisaCost + parsedEmbassyFee + parsedVfsFee + parsedApplicationFee + parsedSuperPriorityFee;
    const expectedGstAmount = expectedBaseFee * parsedGstPercent / 100;
    const expectedTotal = (expectedBaseFee + expectedGstAmount) * noOfTravellers;
    if (Math.abs(parsedTotalFee - expectedTotal) > 0.01) {
      throw new Error(`Total fee mismatch. Expected: ₹${expectedTotal.toFixed(2)}, Received: ₹${parsedTotalFee.toFixed(2)}`);
    }

    const agentBalance = parseFloat(agent.amount) || 0;
    const agentRegistrationBalance = parseFloat(agentRegistration.amount) || 0;
    const applicationFeeTotal = parsedApplicationFee * noOfTravellers;
    if (agentBalance < applicationFeeTotal || agentRegistrationBalance < applicationFeeTotal) {
      const remaining = Math.max(applicationFeeTotal - agentBalance, applicationFeeTotal - agentRegistrationBalance);
      throw new Error(`Insufficient balance. Add ₹${remaining.toFixed(2)} more to both accounts.`);
    }

    let parsedTravellers;
    try {
      parsedTravellers = JSON.parse(travellers || "[]");
    } catch (error) {
      throw new Error("Invalid travellers format");
    }
    if (parsedTravellers.length !== parseInt(noOfTravellers)) {
      throw new Error("Number of travellers mismatch");
    }

    const requiredFields = ["first_name", "last_name", "dob", "gender", "phone_no", "email_id", "nationality"];
    for (const traveller of parsedTravellers) {
      for (const field of requiredFields) {
        if (!traveller[field]) {
          throw new Error(`Traveller missing required field: ${field}`);
        }
      }
    }

    let applicationId = placeholderApplicationId;
    if (!applicationId) {
      const travellerName = `${parsedTravellers[0].first_name}${parsedTravellers[0].last_name}`
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase() || "NONAME";
      const country = await VisaCountry.findByPk(countryId, { attributes: ['code'], transaction: t1 });
      const countryCode = country ? country.code.toUpperCase() : 'XX';
      const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      const timestamp = Date.now().toString().slice(-4);
      applicationId = `${countryCode}-UBT-${travellerName}-${dateStr}-${timestamp}`;

      let existingApplication = await VisaBookings.findOne({ where: { applicationId }, transaction: t2 });
      let attempt = 1;
      while (existingApplication) {
        const newTimestamp = (parseInt(timestamp) + attempt).toString().padStart(4, "0");
        applicationId = `${countryCode}-UBT-${travellerName}-${dateStr}-${newTimestamp}`;
        existingApplication = await VisaBookings.findOne({ where: { applicationId }, transaction: t2 });
        attempt++;
      }
    }

    const files = req.files || {};
    if (!Object.keys(files).length) {
      console.warn("No files received in req.files");
      throw new Error("No files provided in the request");
    }
    console.log("Parsed files structure:", JSON.stringify(files, null, 2));
    const documentFields = ["passport_photo_front", "passport_photo_back", "aadhar_card_front", "aadhar_card_back", "photo"];
    const documents = {};

    // Validate and process documents
    for (const travellerIndex in parsedTravellers) {
      documents[travellerIndex] = {};
      const travellerFiles = {};
      // Parse files for documents[travellerIndex][field]
      Object.keys(files).forEach((key) => {
        const match = key.match(/documents\[(\d+)\]\[(.+)\]/);
        if (match && parseInt(match[1]) === parseInt(travellerIndex)) {
          travellerFiles[match[2]] = files[key];
        }
      });

      if (!Object.keys(travellerFiles).length) {
        console.warn(`No files provided for traveller ${travellerIndex}`);
        throw new Error(`No documents provided for traveller ${parseInt(travellerIndex) + 1}`);
      }
      for (const field of documentFields) {
        if (!travellerFiles[field]) {
          throw new Error(`Missing required document ${field} for traveller ${parseInt(travellerIndex) + 1}`);
        }
      }

      const traveller = parsedTravellers[travellerIndex];
      const applicantName = `${traveller.first_name}_${traveller.last_name}`.replace(/[^a-zA-Z0-9]/g, "_");
      const uploadDir = path.join(__dirname, "../../Uploads", applicationId, applicantName);
      console.log(`Creating upload directory for ${applicantName}: ${uploadDir}`);
      await fs.mkdir(uploadDir, { recursive: true });

      for (const field of documentFields) {
        const file = travellerFiles[field];
        if (file) {
          console.log(`Processing file for ${field} (traveller ${travellerIndex}):`, file.name, file.mimetype);
          if (!["image/png", "image/jpeg", "application/pdf"].includes(file.mimetype)) {
            console.error(`Invalid file type for ${field}: ${file.mimetype}`);
            throw new Error(`${field} must be a PNG, JPEG, or PDF`);
          }

          let fileBuffer;
          try {
            fileBuffer = file.data || await fs.readFile(file.tempFilePath);
            console.log(`File read successfully for ${field}: ${file.name}, size: ${fileBuffer.length} bytes`);
          } catch (error) {
            console.error(`Error reading file ${field}:`, error);
            throw new Error(`Failed to read file ${field}: ${error.message}`);
          }

          let encryptedResult;
          try {
            console.log(`Encrypting file ${field} for traveller ${travellerIndex}`);
            encryptedResult = encrypt(fileBuffer); // Returns { encryptedData, iv }
            console.log(`File encrypted successfully for ${field}: IV=${encryptedResult.iv.toString('hex')}, encryptedData length=${encryptedResult.encryptedData.length}`);
          } catch (error) {
            console.error(`Error encrypting file ${field}:`, error);
            throw new Error(`Failed to encrypt file ${field}: ${error.message}`);
          }

          const fileName = `${uuidv4()}-${field}.enc`;
          const filePath = path.join(uploadDir, fileName);

          console.log(`Saving encrypted file ${field} to: ${filePath}`);
          try {
            await fs.writeFile(filePath, encryptedResult.encryptedData);
            console.log(`Encrypted file saved successfully: ${filePath}`);
            documents[travellerIndex][field] = path.join("Uploads", applicationId, applicantName, fileName).replace(/\\/g, '/');
            documents[travellerIndex][`${field}_iv`] = encryptedResult.iv.toString('hex');
          } catch (error) {
            console.error(`Error saving encrypted file ${field}:`, error);
            throw new Error(`Failed to save encrypted file ${field}: ${error.message}`);
          }
        }
      }
    }

    let visaBooking = await VisaBookings.findOne({ where: { applicationId }, transaction: t2 });
    if (!visaBooking) {
      visaBooking = await VisaBookings.create({
        applicationId,
        visaCountry,
        countryId,
        visaType,
        visaValidity,
        noOfTravellers,
        visaDate,
        visaCost: parsedVisaCost,
        embassyFee: parsedEmbassyFee,
        vfsFee: parsedVfsFee,
        applicationFee: parsedApplicationFee,
        superPriorityFee: parsedSuperPriorityFee,
        gstPercent: parsedGstPercent,
        total: parsedTotalFee,
        agentId: agent.id,
        status: "Pending",
      }, { transaction: t2 });
    } else {
      await visaBooking.update({
        visaCountry,
        countryId,
        visaType,
        visaValidity,
        noOfTravellers,
        visaDate,
        visaCost: parsedVisaCost,
        embassyFee: parsedEmbassyFee,
        vfsFee: parsedVfsFee,
        applicationFee: parsedApplicationFee,
        superPriorityFee: parsedSuperPriorityFee,
        gstPercent: parsedGstPercent,
        total: parsedTotalFee,
        status: "Pending",
      }, { transaction: t2 });
    }

    await VisaTravellers.destroy({ where: { applicationId }, transaction: t2 });
    await Promise.all(
      parsedTravellers.map((traveller, index) => {
        const travellerDocs = documents[index] || {};
        return VisaTravellers.create({
          applicationId,
          agentId: agent.id,
          passport_number: traveller.passport_number || null,
          passport_issue_date: traveller.passport_issue_date || null,
          passport_expiry_date: traveller.passport_expiry_date || null,
          passport_place_of_issue: traveller.passport_place_of_issue || null,
          passport_issuing_authority: traveller.passport_issuing_authority || null,
          passport_type: traveller.passport_type || null,
          passport_photo_front: travellerDocs.passport_photo_front || null,
          passport_photo_back: travellerDocs.passport_photo_back || null,
          aadhar_card_front: travellerDocs.aadhar_card_front || null,
          aadhar_card_back: travellerDocs.aadhar_card_back || null,
          photo: travellerDocs.photo || null,
          passport_photo_front_iv: travellerDocs.passport_photo_front_iv || null,
          passport_photo_back_iv: travellerDocs.passport_photo_back_iv || null,
          aadhar_card_front_iv: travellerDocs.aadhar_card_front_iv || null,
          aadhar_card_back_iv: travellerDocs.aadhar_card_back_iv || null,
          photo_iv: travellerDocs.photo_iv || null,
          first_name: traveller.first_name,
          last_name: traveller.last_name,
          dob: traveller.dob,
          phone_no: traveller.phone_no || null,
          email_id: traveller.email_id || null,
          nationality: traveller.nationality || null,
          gender: traveller.gender,
        }, { transaction: t2 });
      })
    );

    const newAgentBalance = agentBalance - applicationFeeTotal;
    const newAgentRegistrationBalance = agentRegistrationBalance - applicationFeeTotal;
    await agent.update({ amount: newAgentBalance }, { transaction: t2 });
    await agentRegistration.update({ amount: newAgentRegistrationBalance }, { transaction: t1 });

    await Bookings.create({
      booking_id: applicationId,
      type_of_booking: 'VISA',
      reference_id: applicationId,
      reference_table: 'visa_bookings',
      agent_id: agent.id,
      amount: parsedTotalFee,
    }, { transaction: t2 });

    const result = await processApplication({
      applicationId,
      visaApplicationId: visaBooking.id,
      parsedTravellers,
      files,
      documents: documents[0],
      parsedVisaCost,
      parsedEmbassyFee,
      parsedVfsFee,
      parsedApplicationFee,
      parsedSuperPriorityFee,
      parsedGstPercent,
      parsedTotalFee,
      countryId,
      visaCountry,
      visaType,
      visaValidity,
      visaDate,
      numberOfTravellers: noOfTravellers,
      status: "Pending",
      adminRemarks: null,
    });

    await t1.commit();
    await t2.commit();

    res.status(201).json({
      message: "Application submitted successfully",
      applicationId,
      pdfPath: result.pdfPath,
    });
  } catch (error) {
    console.error("Error submitting application:", error);
    await t1.rollback();
    await t2.rollback();
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({ error: "applicationId must be unique" });
    }
    return res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const getAgentApplications = async (req, res) => {
  try {
    const agentId = req.agent?.id;
    if (!agentId) {
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    // Define attributes for VisaBookings, including superPriorityFee conditionally
    const visaBookingAttributes = [
      'id', 'applicationId', 'visaCountry', 'countryId', 'visaType', 'visaValidity',
      'noOfTravellers', 'visaDate', 'visaCost', 'embassyFee', 'vfsFee', 'applicationFee',
      'gstPercent', 'total', 'status', 'createdAt', 'updatedAt'
    ];

    // Check if superPriorityFee exists
    const columns = await sequelize.query(
      "SHOW COLUMNS FROM visa_bookings LIKE 'superPriorityFee'",
      { type: sequelize.QueryTypes.SELECT }
    );
    if (columns.length > 0) {
      visaBookingAttributes.push('superPriorityFee');
    }

    const visaBookings = await VisaBookings.findAll({
      where: { agentId },
      attributes: visaBookingAttributes,
      order: [['createdAt', 'DESC']],
      transaction: null,
    });

    const applications = await Promise.all(visaBookings.map(async (booking) => {
      const travellers = await VisaTravellers.findAll({
        where: { applicationId: booking.applicationId },
        attributes: [
          'id', 'applicationId', 'passport_number', 'passport_issue_date', 'passport_expiry_date',
          'passport_place_of_issue', 'passport_issuing_authority', 'passport_type',
          'passport_photo_front', 'passport_photo_back', 'aadhar_card_front', 'aadhar_card_back',
          'photo', 'first_name', 'surname', 'dob', 'phone_no', 'email_id', 'nationality',
          'gender', 'createdAt', 'updatedAt'
        ],
        transaction: null,
      });

      const decryptedTravellers = await Promise.all(travellers.map(async (traveller) => {
        const decryptedDocs = {};
        const documentFields = ['passport_photo_front', 'passport_photo_back', 'aadhar_card_front', 'aadhar_card_back', 'photo'];

        for (const field of documentFields) {
          if (traveller[field]) {
            try {
              const filePath = path.join(__dirname, '../../', traveller[field]);
              console.log(`Reading encrypted file for ${field}: ${filePath}`);
              const encryptedData = await fs.readFile(filePath);
              console.log(`Decrypting file for ${field}`);
              const decryptedData = decrypt(encryptedData); // Assuming decrypt doesn't need IV
              decryptedDocs[field] = `data:${field.includes('photo') ? 'image/jpeg' : 'application/pdf'};base64,${decryptedData.toString('base64')}`;
              console.log(`Successfully decrypted ${field}`);
            } catch (error) {
              console.error(`Error decrypting ${field} for traveller ${traveller.id}:`, error);
              decryptedDocs[field] = null;
            }
          } else {
            decryptedDocs[field] = null;
          }
        }

        return {
          id: traveller.id,
          applicationId: traveller.applicationId,
          passport_number: traveller.passport_number,
          passport_issue_date: traveller.passport_issue_date,
          passport_expiry_date: traveller.passport_expiry_date,
          passport_place_of_issue: traveller.passport_place_of_issue,
          passport_issuing_authority: traveller.passport_issuing_authority,
          passport_type: traveller.passport_type,
          documents: decryptedDocs,
          first_name: traveller.first_name,
          surname: traveller.surname,
          dob: traveller.dob,
          phone_no: traveller.phone_no,
          email_id: traveller.email_id,
          nationality: traveller.nationality,
          gender: traveller.gender,
          createdAt: traveller.createdAt,
          updatedAt: traveller.updatedAt,
        };
      }));

      const bookingData = await Bookings.findOne({
        where: { booking_id: booking.applicationId, reference_table: 'visa_bookings' },
        attributes: ['booking_id', 'amount', 'createdAt'],
        transaction: null,
      });

      return {
        booking: {
          id: booking.id,
          applicationId: booking.applicationId,
          visaCountry: booking.visaCountry,
          countryId: booking.countryId,
          visaType: booking.visaType,
          visaValidity: booking.visaValidity,
          noOfTravellers: booking.noOfTravellers,
          visaDate: booking.visaDate,
          visaCost: booking.visaCost,
          embassyFee: booking.embassyFee,
          vfsFee: booking.vfsFee,
          applicationFee: booking.applicationFee,
          superPriorityFee: booking.superPriorityFee || 0,
          gstPercent: booking.gstPercent,
          total: booking.total,
          status: booking.status,
          createdAt: booking.createdAt,
          updatedAt: booking.updatedAt,
        },
        travellers: decryptedTravellers,
        bookingData: bookingData ? {
          booking_id: bookingData.booking_id,
          amount: bookingData.amount,
          createdAt: bookingData.createdAt,
        } : null,
      };
    }));

    res.status(200).json({
      message: "Applications fetched successfully",
      applications,
    });
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const updateApplication = async (req, res) => {
  const t2 = await b2bsequelize.transaction();
  try {
    const { applicationId } = req.params;
    const { visaDate, status, travellers, visaCost, embassyFee, vfsFee, applicationFee, superPriorityFee, gstPercent, total } = req.body;
    const agentId = req.agent?.id;
    if (!agentId) {
      await t2.rollback();
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    const application = await VisaBookings.findOne({ where: { applicationId, agentId }, transaction: t2 });
    if (!application) {
      await t2.rollback();
      return res.status(404).json({ error: "Application not found." });
    }

    await application.update({ visaDate, status, visaCost, embassyFee, vfsFee, applicationFee, superPriorityFee, gstPercent, total }, { transaction: t2 });
    if (travellers) {
      await VisaTravellers.destroy({ where: { applicationId }, transaction: t2 });
      await Promise.all(
        travellers.map((traveller) => {
          const travellerDocs = req.body.documents ? req.body.documents[traveller.index] : {};
          return VisaTravellers.create({
            applicationId,
            agentId,
            passport_number: traveller.passport_number || null,
            passport_issue_date: traveller.passport_issue_date || null,
            passport_expiry_date: traveller.passport_expiry_date || null,
            passport_place_of_issue: traveller.passport_place_of_issue || null,
            passport_issuing_authority: traveller.passport_issuing_authority || null,
            passport_type: traveller.passport_type || null,
            passport_photo_front: travellerDocs.passport_photo_front || null,
            passport_photo_back: travellerDocs.passport_photo_back || null,
            aadhar_card_front: travellerDocs.aadhar_card_front || null,
            aadhar_card_back: travellerDocs.aadhar_card_back || null,
            photo: travellerDocs.photo || null,
            passport_photo_front_iv: travellerDocs.passport_photo_front_iv || null,
            passport_photo_back_iv: travellerDocs.passport_photo_back_iv || null,
            aadhar_card_front_iv: travellerDocs.aadhar_card_front_iv || null,
            aadhar_card_back_iv: travellerDocs.aadhar_card_back_iv || null,
            photo_iv: travellerDocs.photo_iv || null,
            first_name: traveller.first_name,
            last_name: traveller.last_name,
            dob: traveller.dob,
            phone_no: traveller.phone_no || null,
            email_id: traveller.email_id || null,
            nationality: traveller.nationality || null,
            gender: traveller.gender,
          }, { transaction: t2 });
        })
      );
    }

    await t2.commit();
    res.status(200).json({ message: "Application updated successfully" });
  } catch (error) {
    await t2.rollback();
    console.error("Error updating application:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const cancelApplication = async (req, res) => {
  const t1 = await sequelize.transaction();
  const t2 = await b2bsequelize.transaction();
  try {
    const { applicationId } = req.params;
    const agentId = req.agent?.id;
    if (!agentId) {
      await t1.rollback();
      await t2.rollback();
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    const application = await VisaBookings.findOne({ where: { applicationId, agentId }, transaction: t2 });
    if (!application) {
      await t1.rollback();
      await t2.rollback();
      return res.status(404).json({ error: "Application not found." });
    }

    const agent = await Agents.findByPk(agentId, { attributes: ['amount', 'email'], transaction: t2 });
    const agentRegistration = await AgentRegistrations.findOne({ where: { email: agent.email }, attributes: ['amount'], transaction: t1 });

    const newAgentBalance = (parseFloat(agent.amount) || 0) + parseFloat(application.applicationFee) * parseFloat(application.noOfTravellers);
    const newAgentRegistrationBalance = (parseFloat(agentRegistration.amount) || 0) + parseFloat(application.applicationFee) * parseFloat(application.noOfTravellers);

    await application.update({ status: "Cancelled" }, { transaction: t2 });
    await agent.update({ amount: newAgentBalance }, { transaction: t2 });
    await agentRegistration.update({ amount: newAgentRegistrationBalance }, { transaction: t1 });

    await t1.commit();
    await t2.commit();
    res.status(200).json({ message: "Application cancelled successfully" });
  } catch (error) {
    await t1.rollback();
    await t2.rollback();
    console.error("Error cancelling application:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

module.exports = {
  submitApplication,
  getAgentApplications,
  updateApplication,
  cancelApplication,
};