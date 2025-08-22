const { VisaBookings, VisaTravellers, VisaInquiry, VisaRequestLog, VisaCountry, VisaType } = require("../../models/Visa");
// const { adminsequelize, agentsequelize, AgentRegistrations, Agents } = require("../../models/index");
const { adminsequelize } = require("../../config/db")
const { agentsequelize } = require("../../config/agentdb")
const { AgentRegistrations } = require("../../models/AgentRegistrations");
const { Agents } = require("../../models/Agents");

const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { encrypt, decrypt } = require('../../utils/Crypto');
const { generateInvoicePDF, sendInvoiceEmail } = require('./generateReceiptPDF');
const { Op } = require('sequelize');

// Test database connections at startup
console.log('Testing adminsequelize connection');
adminsequelize.authenticate()
  .then(() => console.log('adminsequelize: Connection successful'))
  .catch((err) => console.error('adminsequelize: Connection failed:', err.message));

console.log('Testing agentsequelize connection');
agentsequelize.authenticate()
  .then(() => console.log('agentsequelize: Connection successful'))
  .catch((err) => console.error('agentsequelize: Connection failed:', err.message));

// Global unhandled rejection handler
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const submitApplication = async (req, res) => {
  console.log("Handling POST /api/visa/submit-application");
  let t1, t2;
  try {
    t1 = await adminsequelize.transaction();
    t2 = await agentsequelize.transaction();

    const {
      agentUniqueKey,
      agentId,
      countryId,
      visaTypeId,
      noOfTravellers,
      processingType,
      travellers,
      odmv,
      premiumLounge,
      applicationId: inquiryId
    } = req.body;

    console.log("Request body fields:", {
      agentUniqueKey: agentUniqueKey || "MISSING",
      agentId: agentId || "MISSING",
      countryId: countryId || "MISSING",
      visaTypeId: visaTypeId || "MISSING",
      noOfTravellers: noOfTravellers || "MISSING",
      processingType: processingType || "MISSING",
      travellers: travellers ? "PRESENT" : "MISSING",
      odmv: odmv ?? "NOT_PROVIDED",
      premiumLounge: premiumLounge ?? "NOT_PROVIDED",
      inquiryId: inquiryId || "MISSING"
    });

    if (!agentUniqueKey || !agentId || !countryId || !visaTypeId || !noOfTravellers || !processingType || !travellers || !inquiryId) {
      throw new Error("Missing required fields");
    }

    if (!['Standard', 'Priority', 'SuperPriority'].includes(processingType)) {
      throw new Error("Invalid processingType. Must be Standard, Priority, or SuperPriority");
    }

    const agent = await Agents.findOne({
      where: { agentUniqueKey, agentId: agentId, isApproved: true },
      attributes: ['agentId', 'email', 'orgName', 'agentUniqueKey'],
      transaction: t2,
    });
    if (!agent) {
      throw new Error("Agent not found or not approved");
    }

    const agentRegistration = await AgentRegistrations.findOne({
      where: { agentUniqueKey },
      attributes: ['agentId', 'email'],
      transaction: t1,
    });
    if (!agentRegistration) {
      throw new Error("Agent registration not found in admin database");
    }

    const visaType = await VisaType.findOne({
      where: { id: visaTypeId, countryId, status: 'ACTIVE' },
      attributes: ['id', 'typeOfVisa', 'applicationFees'],
      transaction: t1,
    });
    if (!visaType) {
      throw new Error("Visa type not found or not active");
    }

    const visaCountry = await VisaCountry.findOne({
      where: { id: countryId, status: 'ACTIVE' },
      attributes: ['id', 'name', 'code'],
      transaction: t1,
    });
    if (!visaCountry) {
      throw new Error("Visa country not found or not active");
    }

    let parsedTravellers;
    try {
      parsedTravellers = typeof travellers === 'string' ? JSON.parse(travellers) : travellers;
      console.log("Parsed travellers:", parsedTravellers);
    } catch (error) {
      console.error("Travellers parsing error:", error.message);
      throw new Error("Invalid travellers format");
    }
    if (!Array.isArray(parsedTravellers) || parsedTravellers.length !== parseInt(noOfTravellers)) {
      throw new Error("Number of travellers mismatch or invalid format");
    }

    const requiredFields = ["first_name", "last_name", "dob", "gender", "nationality"];
    for (const [index, traveller] of parsedTravellers.entries()) {
      console.log(`Traveller ${index + 1} data:`, traveller);
      for (const field of requiredFields) {
        if (!traveller[field]) {
          throw new Error(`Traveller ${index + 1} missing required field: ${field}`);
        }
      }
    }

    const totalFee = parseFloat(visaType.applicationFees) * parseInt(noOfTravellers);

    const inquiry = await VisaInquiry.create({
      id: inquiryId,
      agentId,
      countryId,
      visaTypeId,
      countryName: visaCountry.name,
      typeOfVisa: visaType.typeOfVisa,
      noOfTravellers: parseInt(noOfTravellers),
      applicationFees: parseFloat(visaType.applicationFees),
      processingType,
      odmv: odmv ?? false,
      premiumLounge: premiumLounge ?? false,
      status: 'Pending',
      total: totalFee,
    }, { transaction: t2 });

    const files = req.files || {};
    console.log("Received files:", Object.keys(files).length ? Object.keys(files) : "NO FILES RECEIVED");
    if (!Object.keys(files).length) {
      throw new Error("No files provided in the request");
    }
    const documentFields = ["passport_photo_front", "passport_photo_back", "photo"];
    const documents = {};
    const tempFolders = {}; // Store temporary folder names

    const agentFolder = `${agent.orgName.replace(/[^a-zA-Z0-9]/g, "_")}-${agentUniqueKey}`;
    const inquiryFolder = path.join(__dirname, "../../../../Uploads", agentFolder, inquiryId);

    for (const travellerIndex in parsedTravellers) {
      documents[travellerIndex] = {};
      const travellerFiles = {};
      Object.keys(files).forEach((key) => {
        const match = key.match(/documents\[(\d+)\]\[(.+)\]/);
        if (match && parseInt(match[1]) === parseInt(travellerIndex)) {
          travellerFiles[match[2]] = files[key];
        }
      });

      console.log(`Traveller ${parseInt(travellerIndex) + 1} files:`, JSON.stringify(travellerFiles, (key, value) => {
        if (key === 'data' && Buffer.isBuffer(value)) return `<Buffer ${value.length} bytes>`;
        return value;
      }, 2));

      if (!Object.keys(travellerFiles).length) {
        throw new Error(`No documents provided for traveller ${parseInt(travellerIndex) + 1}`);
      }
      for (const field of documentFields) {
        if (!travellerFiles[field]) {
          throw new Error(`Missing required document ${field} for traveller ${parseInt(travellerIndex) + 1}`);
        }
      }

      const traveller = parsedTravellers[travellerIndex];
      const travellerName = `${traveller.first_name}_${traveller.last_name}`.replace(/[^a-zA-Z0-9]/g, "_");
      const tempTravellerFolder = `${travellerName}-temp-${travellerIndex}`; // Temporary folder name
      tempFolders[travellerIndex] = tempTravellerFolder; // Store temp folder name
      const uploadDir = path.join(inquiryFolder, tempTravellerFolder);
      await fs.mkdir(uploadDir, { recursive: true });
      console.log(`Created temporary folder for traveller ${travellerIndex}: ${uploadDir}`);

      for (const field of documentFields) {
        const file = travellerFiles[field];
        if (file) {
          console.log(`File ${field} details:`, JSON.stringify({
            name: file.name,
            size: file.size,
            mimetype: file.mimetype,
            data: file.data ? `<Buffer ${file.data.length} bytes>` : 'MISSING',
            tempFilePath: file.tempFilePath,
          }, null, 2));

          if (!["image/png", "image/jpeg", "application/pdf"].includes(file.mimetype)) {
            throw new Error(`${field} must be a PNG, JPEG, or PDF`);
          }

          let fileBuffer = file.data;
          if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
            console.error(`No valid buffer for ${field}, tempFilePath: ${file.tempFilePath}, data: ${file.data}`);
            throw new Error(`No buffer available for ${field}`);
          }
          console.log(`Processing file ${field} for traveller ${travellerIndex}: ${fileBuffer.length} bytes`);

          let encryptedResult;
          try {
            encryptedResult = encrypt(fileBuffer);
            console.log(`Encrypted file ${field} for traveller ${travellerIndex}, IV: ${encryptedResult.iv.toString('hex')}`);
          } catch (error) {
            console.error(`Failed to encrypt file ${field}:`, error.message);
            throw new Error(`Failed to encrypt file ${field}: ${error.message}`);
          }

          const fileName = `${field}.enc`; // Simple file name
          const filePath = path.join(uploadDir, fileName);

          try {
            await fs.writeFile(filePath, encryptedResult.encryptedData);
            documents[travellerIndex][field] = path.join("Uploads", agentFolder, inquiryId, tempTravellerFolder, fileName).replace(/\\/g, '/');
            documents[travellerIndex][`${field}_iv`] = encryptedResult.iv.toString('hex');
            console.log(`Saved encrypted file for traveller ${travellerIndex}, field: ${field}, path: ${filePath}, IV: ${encryptedResult.iv.toString('hex')}`);
          } catch (error) {
            console.error(`Failed to save encrypted file ${field}:`, error.message);
            throw new Error(`Failed to save encrypted file ${field}: ${error.message}`);
          }
        }
      }
    }

    const createdTravellers = await Promise.all(
      parsedTravellers.map(async (traveller, index) => {
        const travellerDocs = documents[index] || {};
        const createdTraveller = await VisaTravellers.create({
          inquiryId: inquiry.id,
          agentId: agent.agentId,
          passport_number: traveller.passport_number || null,
          passport_issue_date: traveller.passport_issue_date || null,
          passport_expiry_date: traveller.passport_expiry_date || null,
          passport_place_of_issue: traveller.passport_place_of_issue || null,
          passport_issuing_authority: traveller.passport_issuing_authority || null,
          passport_type: traveller.passport_type || null,
          passport_photo_front: travellerDocs.passport_photo_front || null,
          passport_photo_back: travellerDocs.passport_photo_back || null,
          photo: travellerDocs.photo || null,
          passport_photo_front_iv: travellerDocs.passport_photo_front_iv || null,
          passport_photo_back_iv: travellerDocs.passport_photo_back_iv || null,
          photo_iv: travellerDocs.photo_iv || null,
          first_name: traveller.first_name,
          last_name: traveller.last_name,
          dob: traveller.dob,
          phone_no: traveller.phone_no || null,
          email_id: traveller.email_id || null,
          nationality: traveller.nationality || null,
          gender: traveller.gender,
          place_of_birth: traveller.place_of_birth || null,
          country_of_birth: traveller.country_of_birth || null,
          visaStatus: 'Pending'
        }, { transaction: t2 });

        // Rename traveller folder to {name}-{id}
        const travellerName = `${traveller.first_name}_${traveller.last_name}`.replace(/[^a-zA-Z0-9]/g, "_");
        const newTravellerFolder = `${travellerName}-${createdTraveller.id}`;
        const oldUploadDir = path.join(inquiryFolder, tempFolders[index]);
        const newUploadDir = path.join(inquiryFolder, newTravellerFolder);
        try {
          await fs.access(oldUploadDir); // Verify folder exists
          await fs.rename(oldUploadDir, newUploadDir);
          console.log(`Renamed traveller folder: ${oldUploadDir} -> ${newUploadDir}`);

          // Update document paths with new folder name
          for (const field of documentFields) {
            if (travellerDocs[field]) {
              const newPath = travellerDocs[field].replace(tempFolders[index], newTravellerFolder);
              await createdTraveller.update({ [field]: newPath }, { transaction: t2 });
              console.log(`Updated document path for ${field}: ${newPath}`);
            }
          }
        } catch (error) {
          console.warn(`Could not rename traveller folder ${oldUploadDir} to ${newUploadDir}: ${error.message}`);
          // Continue to avoid transaction rollback, but log the issue
        }

        return createdTraveller;
      })
    );

    await t1.commit();
    await t2.commit();

    res.status(201).json({
      message: "Inquiry submitted successfully",
      inquiryId: inquiry.id,
    });
  } catch (error) {
    console.error("Error submitting inquiry:", error);
    if (t1) await t1.rollback();
    if (t2) await t2.rollback();
    return res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const acceptRejectRequestLog = async (req, res) => {
  const { inquiryId } = req.params;
  const { action } = req.body;

  console.log(`acceptRejectRequestLog: Starting for inquiryId ${inquiryId}, action: ${action}`);

  if (!req.user || !req.user.id) {
    console.error('acceptRejectRequestLog: No authenticated user found');
    return res.status(401).json({ error: 'Unauthorized. Please log in.' });
  }

  const agentId = req.user.id;
  console.log(`acceptRejectRequestLog: Authenticated agentId: ${agentId}`);

  if (!inquiryId) {
    console.error(`acceptRejectRequestLog: Invalid inquiryId: ${inquiryId}`);
    return res.status(400).json({ error: 'Invalid inquiry ID provided.' });
  }

  if (!['accept', 'reject'].includes(action)) {
    console.error(`acceptRejectRequestLog: Invalid action: ${action}`);
    return res.status(400).json({ error: 'Invalid action. Use "accept" or "reject".' });
  }

  let t1, t2;
  try {
    console.log(`acceptRejectRequestLog: Testing adminsequelize connection`);
    await adminsequelize.authenticate();
    console.log(`acceptRejectRequestLog: Testing agentsequelize connection`);
    await agentsequelize.authenticate();

    t1 = await adminsequelize.transaction();
    t2 = await agentsequelize.transaction();

    let requestLog = await VisaRequestLog.findOne({
      where: { inquiryId, agentId, status: 'Pending' },
      include: [
        {
          model: VisaInquiry,
          as: 'VisaInquiry',
          attributes: ['id', 'countryId', 'visaTypeId', 'noOfTravellers', 'processingType', 'countryName', 'typeOfVisa', 'applicationFees', 'total'],
          include: [{ model: Agents, as: 'Agent', attributes: ['orgName', 'agentUniqueKey', 'orgAddress', 'pincode', 'state', 'contactPersonName', 'email', 'phoneNo', 'gst'] }],
        },
      ],
      transaction: t2,
    });

    console.log(`acceptRejectRequestLog: RequestLog found: ${JSON.stringify(requestLog, null, 2)}`);

    if (!requestLog) {
      throw new Error('Pending request log not found for this inquiry or you do not have permission.');
    }

    const inquiry = requestLog.VisaInquiry;
    console.log(`acceptRejectRequestLog: Inquiry data: ${JSON.stringify(inquiry, null, 2)}`);

    if (!inquiry) {
      throw new Error('VisaInquiry data is missing.');
    }

    // Fetch VisaCountry and VisaType using adminsequelize
    const visaCountry = inquiry.countryId ? await VisaCountry.findOne({
      where: { id: inquiry.countryId },
      attributes: ['id', 'name', 'code'],
      transaction: t1,
    }) : null;

    const visaType = inquiry.visaTypeId ? await VisaType.findOne({
      where: { id: inquiry.visaTypeId },
      attributes: ['id', 'typeOfVisa'],
      transaction: t1,
    }) : null;

    if (!inquiry.countryName || !inquiry.typeOfVisa || !inquiry.applicationFees) {
      throw new Error('Missing required fields in VisaInquiry.');
    }

    let agent = await Agents.findByPk(agentId, {
      attributes: ['agentId', 'amount', 'email'],
      transaction: t2,
    });

    console.log(`acceptRejectRequestLog: Agent data: ${JSON.stringify(agent, null, 2)}`);

    if (!agent) {
      throw new Error('Agent not found.');
    }

    let agentRegistration = await AgentRegistrations.findOne({
      where: { email: agent.email },
      attributes: ['id', 'amount'],
      transaction: t1,
    });

    console.log(`acceptRejectRequestLog: AgentRegistration data: ${JSON.stringify(agentRegistration, null, 2)}`);

    if (!agentRegistration) {
      throw new Error('Agent registration not found.');
    }

    if (action === 'reject') {
      console.log(`acceptRejectRequestLog: Rejecting inquiryId ${inquiryId}`);
      await requestLog.update({ status: 'Declined' }, { transaction: t2 });
      await inquiry.update({ status: 'Declined' }, { transaction: t2 });
      await VisaTravellers.update(
        { visaStatus: 'Rejected' },
        { where: { inquiryId }, transaction: t2 }
      );

      await t1.commit();
      await t2.commit();
      return res.status(200).json({ message: 'Request log and inquiry declined successfully.' });
    }

    // Accept case
    const totalFee = parseFloat(inquiry.applicationFees) * parseInt(inquiry.noOfTravellers);
    const agentBalance = parseFloat(agent.amount) || 0;
    const agentRegistrationBalance = parseFloat(agentRegistration.amount) || 0;

    console.log(`acceptRejectRequestLog: Total fee: ${totalFee}, Agent balance: ${agentBalance}, AgentRegistration balance: ${agentRegistrationBalance}`);

    if (agentBalance < totalFee || agentRegistrationBalance < totalFee) {
      const remaining = Math.max(totalFee - agentBalance, totalFee - agentRegistrationBalance);
      throw new Error(`Insufficient balance. Add ₹${remaining.toFixed(2)} more to both accounts.`);
    }

    const newAgentBalance = agentBalance - totalFee;
    const newAgentRegistrationBalance = agentRegistrationBalance - totalFee;
    await agent.update({ amount: newAgentBalance }, { transaction: t2 });
    await agentRegistration.update({ amount: newAgentRegistrationBalance }, { transaction: t1 });

    const applicationId = inquiry.id.replace('UB-INQ-', 'UB-APP-');
    const visaBooking = await VisaBookings.create(
      {
        applicationId,
        inquiryId: inquiry.id,
        requestLogId: requestLog.id,
        agentId,
        countryId: inquiry.countryId,
        visaTypeId: inquiry.visaTypeId,
        countryName: visaCountry?.name || inquiry.countryName || 'N/A',
        typeOfVisa: visaType?.typeOfVisa || inquiry.typeOfVisa || 'N/A',
        noOfTravellers: inquiry.noOfTravellers,
        applicationFees: inquiry.applicationFees,
        serviceCharges: requestLog.serviceCharges || 0,
        processingType: inquiry.processingType,
        total: requestLog.total,
        status: 'Pending',
        odmvFee: requestLog.odmvFee || 0,
        premiumLoungeFee: requestLog.premiumLoungeFee || 0,
        embassyFee: requestLog.embassyFee || 0,
        vfsFee: requestLog.vfsFee || 0,
        courierFee: requestLog.courierFee || 0,
        gstPercent: requestLog.gstPercent || 0,
      },
      { transaction: t2 }
    );

    console.log(`acceptRejectRequestLog: VisaBooking created: ${JSON.stringify(visaBooking, null, 2)}`);

    // Update inquiry status to Confirmed and total to requestLog.total
    await inquiry.update(
      { 
        status: 'Confirmed',
        total: parseFloat(requestLog.total) || 0 
      }, 
      { transaction: t2 }
    );
    await requestLog.update({ status: 'Accepted' }, { transaction: t2 });

    const travellers = await VisaTravellers.findAll({
      where: { inquiryId },
      attributes: ['id', 'passport_photo_front', 'passport_photo_back', 'photo', 'first_name', 'last_name', 'passport_photo_front_iv', 'passport_photo_back_iv', 'photo_iv'],
      transaction: t2,
    });

    console.log(`acceptRejectRequestLog: Travellers found: ${JSON.stringify(travellers, null, 2)}`);

    const agentFolder = `${requestLog.VisaInquiry.Agent.orgName.replace(/[^a-zA-Z0-9]/g, "_")}-${requestLog.VisaInquiry.Agent.agentUniqueKey}`;
    const oldInquiryFolder = path.join(__dirname, "../../../../Uploads", agentFolder, inquiry.id);
    const newApplicationFolder = path.join(__dirname, "../../../../Uploads", agentFolder, applicationId);

    // Verify old folder exists before renaming
    try {
      await fs.access(oldInquiryFolder);
      console.log(`acceptRejectRequestLog: Old folder exists: ${oldInquiryFolder}`);
    } catch (error) {
      console.error(`acceptRejectRequestLog: Old folder not found: ${oldInquiryFolder}, error: ${error.message}`);
      throw new Error(`Inquiry folder not found: ${oldInquiryFolder}`);
    }

    // Rename inquiry folder to application folder
    try {
      await fs.rename(oldInquiryFolder, newApplicationFolder);
      console.log(`acceptRejectRequestLog: Renamed folder: ${oldInquiryFolder} -> ${newApplicationFolder}`);
    } catch (error) {
      console.error(`acceptRejectRequestLog: Error renaming folder: ${error.message}`);
      throw new Error(`Failed to rename inquiry folder to application folder: ${error.message}`);
    }

    // Update traveller document paths
    const documentFields = ['passport_photo_front', 'passport_photo_back', 'photo'];
    for (const traveller of travellers) {
      const updatedDocuments = {};
      const travellerName = `${traveller.first_name}_${traveller.last_name}`.replace(/[^a-zA-Z0-9]/g, "_");
      const expectedTravellerFolder = `${travellerName}-${traveller.id}`;
      
      // Verify traveller folder exists and matches {name}-{id}
      const travellerFolderPath = path.join(newApplicationFolder, expectedTravellerFolder);
      try {
        await fs.access(travellerFolderPath);
        console.log(`acceptRejectRequestLog: Traveller folder exists: ${travellerFolderPath}`);
      } catch (error) {
        console.warn(`acceptRejectRequestLog: Traveller folder not found: ${travellerFolderPath}, error: ${error.message}`);
        continue; // Skip path updates for this traveller
      }

      for (const field of documentFields) {
        if (traveller[field]) {
          const expectedPath = path.join("Uploads", agentFolder, applicationId, expectedTravellerFolder, `${field}.enc`).replace(/\\/g, '/');
          updatedDocuments[field] = expectedPath;
          console.log(`acceptRejectRequestLog: Updated path for traveller ${traveller.id}, field ${field}: ${expectedPath}`);
        }
      }

      await VisaTravellers.update(
        {
          applicationId: visaBooking.applicationId,
          visaStatus: 'Pending',
          ...updatedDocuments,
          passport_photo_front_iv: traveller.passport_photo_front_iv,
          passport_photo_back_iv: traveller.passport_photo_back_iv,
          photo_iv: traveller.photo_iv
        },
        { where: { id: traveller.id }, transaction: t2 }
      );
      console.log(`acceptRejectRequestLog: Updated traveller ${traveller.id} with applicationId ${visaBooking.applicationId}`);
    }

    // Generate invoice PDF and send email
    const applicationData = {
      applicationId: visaBooking.applicationId,
      agentId: visaBooking.agentId,
      countryName: visaCountry?.name || inquiry.countryName || 'N/A',
      typeOfVisa: visaType?.typeOfVisa || inquiry.typeOfVisa || 'N/A',
      noOfTravellers: visaBooking.noOfTravellers,
      applicationFees: parseFloat(visaBooking.applicationFees) || 0,
      serviceCharges: parseFloat(visaBooking.serviceCharges) || 0,
      processingType: visaBooking.processingType,
      odmvFee: parseFloat(visaBooking.odmvFee) || 0,
      premiumLoungeFee: parseFloat(visaBooking.premiumLoungeFee) || 0,
      embassyFee: parseFloat(visaBooking.embassyFee) || 0,
      vfsFee: parseFloat(visaBooking.vfsFee) || 0,
      courierFee: parseFloat(visaBooking.courierFee) || 0,
      gstPercent: parseFloat(visaBooking.gstPercent) || 0,
      total: parseFloat(visaBooking.total) || 0,
      agent: {
        orgName: requestLog.VisaInquiry.Agent?.orgName || 'N/A',
        agentUniqueKey: requestLog.VisaInquiry.Agent?.agentUniqueKey || 'N/A',
        orgAddress: requestLog.VisaInquiry.Agent?.orgAddress || 'N/A',
        pincode: requestLog.VisaInquiry.Agent?.pincode || 'N/A',
        state: requestLog.VisaInquiry.Agent?.state || 'N/A',
        contactPersonName: requestLog.VisaInquiry.Agent?.contactPersonName || 'N/A',
        email: requestLog.VisaInquiry.Agent?.email || 'N/A',
        phoneNo: requestLog.VisaInquiry.Agent?.phoneNo || 'N/A',
        gst: requestLog.VisaInquiry.Agent?.gst || 'N/A',
      },
    };

    const invoiceTravellers = travellers.map(traveller => ({
      first_name: traveller.first_name || 'N/A',
      last_name: traveller.last_name || 'N/A',
    }));

    let pdfBuffer;
    try {
      pdfBuffer = await generateInvoicePDF(applicationData, invoiceTravellers);
      console.log(`acceptRejectRequestLog: Invoice PDF generated, size: ${pdfBuffer.length} bytes`);
    } catch (pdfError) {
      console.error(`acceptRejectRequestLog: Failed to generate invoice PDF: ${pdfError.message}`);
      throw new Error(`Failed to generate invoice PDF: ${pdfError.message}`);
    }

    // Send invoice email
    try {
      await sendInvoiceEmail(agent.email, visaBooking.applicationId, pdfBuffer);
      console.log(`acceptRejectRequestLog: Invoice email sent to ${agent.email}`);
    } catch (emailError) {
      console.warn(`acceptRejectRequestLog: Failed to send invoice email, continuing with response: ${emailError.message}`);
      // Continue with response even if email fails to avoid blocking the user
    }

    await t1.commit();
    await t2.commit();

    // Send PDF to frontend
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="UT-VISA-${visaBooking.applicationId}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    return res.status(200).send(pdfBuffer);
  } catch (err) {
    console.error('acceptRejectRequestLog: Error:', err.message, err.stack);
    if (t1) await t1.rollback();
    if (t2) await t2.rollback();
    return res.status(500).json({ error: `Failed to process request log: ${err.message}` });
  }
};

const generateInvoice = async (req, res) => {
  let adminTransaction, agentTransaction;
  try {
    adminTransaction = await adminsequelize.transaction();
    agentTransaction = await agentsequelize.transaction();

    const { applicationId, travellers } = req.body;
    if (!applicationId || !travellers || !Array.isArray(travellers) || !travellers.length) {
      console.error(`generateInvoice: Invalid input - applicationId: ${applicationId}, travellers: ${JSON.stringify(travellers)}`);
      return res.status(400).json({ error: 'Application ID and travellers array required' });
    }

    console.log(`generateInvoice: Fetching booking for applicationId ${applicationId}`);

    const booking = await VisaBookings.findOne({
      where: { applicationId },
      attributes: [
        'applicationId', 'agentId', 'countryId', 'visaTypeId', 'countryName', 'typeOfVisa', 'noOfTravellers',
        'applicationFees', 'serviceCharges', 'processingType', 'odmvFee', 'premiumLoungeFee',
        'embassyFee', 'vfsFee', 'courierFee', 'gstPercent', 'total'
      ],
      include: [{ model: Agents, as: 'Agent', attributes: ['orgName', 'agentUniqueKey', 'orgAddress', 'pincode', 'state', 'contactPersonName', 'email', 'phoneNo', 'gst'] }],
      transaction: agentTransaction,
    });

    if (!booking) {
      console.error(`generateInvoice: Booking not found for applicationId ${applicationId}`);
      throw new Error('Booking not found');
    }

    console.log(`generateInvoice: Booking found with agentId ${booking.agentId}`);

    let visaCountry = null;
    try {
      visaCountry = await VisaCountry.findOne({
        where: { id: booking.countryId, status: 'ACTIVE' },
        attributes: ['id', 'name', 'code'],
        transaction: adminTransaction,
      });
    } catch (countryError) {
      console.warn(`generateInvoice: Failed to fetch VisaCountry for countryId ${booking.countryId}: ${countryError.message}`);
    }

    let visaType = null;
    try {
      visaType = await VisaType.findOne({
        where: { id: booking.visaTypeId, status: 'ACTIVE' },
        attributes: ['id', 'typeOfVisa', 'applicationFees'],
        transaction: adminTransaction,
      });
    } catch (typeError) {
      console.warn(`generateInvoice: Failed to fetch VisaType for visaTypeId ${booking.visaTypeId}: ${typeError.message}`);
    }

    const applicationData = {
      applicationId: booking.applicationId,
      agentId: booking.agentId,
      countryName: visaCountry ? visaCountry.name : booking.countryName || 'N/A',
      typeOfVisa: visaType ? visaType.typeOfVisa : booking.typeOfVisa || 'N/A',
      noOfTravellers: booking.noOfTravellers,
      applicationFees: parseFloat(booking.applicationFees) || 0,
      serviceCharges: parseFloat(booking.serviceCharges) || 0,
      processingType: booking.processingType,
      odmvFee: parseFloat(booking.odmvFee) || 0,
      premiumLoungeFee: parseFloat(booking.premiumLoungeFee) || 0,
      embassyFee: parseFloat(booking.embassyFee) || 0,
      vfsFee: parseFloat(booking.vfsFee) || 0,
      courierFee: parseFloat(booking.courierFee) || 0,
      gstPercent: parseFloat(booking.gstPercent) || 0,
      total: parseFloat(booking.total) || 0,
      agent: {
        orgName: booking.Agent?.orgName || 'N/A',
        agentUniqueKey: booking.Agent?.agentUniqueKey || 'N/A',
        orgAddress: booking.Agent?.orgAddress || 'N/A',
        pincode: booking.Agent?.pincode || 'N/A',
        state: booking.Agent?.state || 'N/A',
        contactPersonName: booking.Agent?.contactPersonName || 'N/A',
        email: booking.Agent?.email || 'N/A',
        phoneNo: booking.Agent?.phoneNo || 'N/A',
        gst: booking.Agent?.gst || 'N/A'
      }
    };

    console.log(`generateInvoice: Application data prepared:`, JSON.stringify(applicationData, null, 2));

    const validatedTravellers = travellers.map(traveller => ({
      first_name: traveller.first_name || 'N/A',
      last_name: traveller.last_name || 'N/A',
    }));

    if (validatedTravellers.length === 0) {
      console.error('generateInvoice: No valid travellers provided');
      throw new Error('No valid travellers provided');
    }

    const pdfBuffer = await generateInvoicePDF(applicationData, validatedTravellers);

    // Validate PDF buffer
    if (!pdfBuffer || pdfBuffer.length === 0) {
      console.error('generateInvoice: PDF buffer is empty or invalid');
      throw new Error('Failed to generate a valid PDF');
    }

    // Validate PDF signature
    const pdfSignature = pdfBuffer.toString('utf8', 0, 5);
    if (pdfSignature !== '%PDF-') {
      console.error('generateInvoice: Invalid PDF signature:', pdfSignature);
      throw new Error('Generated file is not a valid PDF');
    }

    // Save PDF to invoices folder
    const INVOICES_DIR = path.join(__dirname, '../../../../Uploads/invoices');
    await fs.mkdir(INVOICES_DIR, { recursive: true });
    const fileName = `UT-VISA-${applicationData.applicationId}.pdf`;
    const filePath = path.join(INVOICES_DIR, fileName);
    await fs.writeFile(filePath, pdfBuffer);
    console.log(`generateInvoice: PDF saved to ${filePath}, size: ${pdfBuffer.length} bytes`);

    // Send invoice email
    try {
      await sendInvoiceEmail(applicationData.agent.email, applicationData.applicationId, pdfBuffer);
      console.log(`generateInvoice: Invoice email sent to ${applicationData.agent.email}`);
    } catch (emailError) {
      console.warn(`generateInvoice: Failed to send invoice email, continuing with response: ${emailError.message}`);
    }

    await adminTransaction.commit();
    await agentTransaction.commit();

    // Return download URL for frontend
    const downloadUrl = `/api/visa/download-invoice/${fileName}`;
    console.log(`generateInvoice: Returning download URL: ${downloadUrl}`);
    return res.status(200).json({ downloadUrl });
  } catch (error) {
    console.error('generateInvoice: Error generating invoice:', error.message, error.stack);
    if (adminTransaction) await adminTransaction.rollback();
    if (agentTransaction) await agentTransaction.rollback();
    res.removeHeader('Content-Type');
    res.set('Content-Type', 'application/json');
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
};

const updateInquiry = async (req, res) => {
  let t1, t2;
  try {
    t1 = await adminsequelize.transaction();
    t2 = await agentsequelize.transaction();

    const { inquiryId } = req.params;
    const { travellers, removeDocuments } = req.body;
    const agentId = req.user?.id;

    if (!agentId) {
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    // Check if inquiry has bookings or request logs
    const bookingExists = await VisaBookings.count({
      where: { inquiryId },
      transaction: t2,
    });
    const requestLogExists = await VisaRequestLog.count({
      where: { inquiryId },
      transaction: t2,
    });

    if (bookingExists > 0 || requestLogExists > 0) {
      return res.status(403).json({ error: "Cannot update inquiry: It has associated bookings or request logs." });
    }

    const inquiry = await VisaInquiry.findOne({
      where: { id: inquiryId, agentId, status: 'Pending' },
      include: [{ model: Agents, as: 'Agent', attributes: ['orgName', 'agentUniqueKey'] }],
      transaction: t2,
    });

    if (!inquiry) {
      return res.status(404).json({ error: "Inquiry not found, not in Pending state, or you do not have permission to update it." });
    }

    let parsedTravellers;
    try {
      parsedTravellers = typeof travellers === 'string' ? JSON.parse(travellers) : travellers;
      console.log("Parsed travellers for update:", parsedTravellers);
    } catch (error) {
      console.error("Travellers parsing error:", error.message);
      return res.status(400).json({ error: "Invalid travellers format" });
    }
    if (!Array.isArray(parsedTravellers)) {
      return res.status(400).json({ error: "Travellers must be an array" });
    }

    const requiredFields = ["first_name", "last_name", "dob", "gender", "nationality"];
    for (const [index, traveller] of parsedTravellers.entries()) {
      for (const field of requiredFields) {
        if (traveller[field] === undefined || traveller[field] === null || traveller[field] === "") {
          return res.status(400).json({ error: `Traveller ${index + 1} missing required field: ${field}` });
        }
      }
    }

    let parsedRemoveDocuments = {};
    try {
      parsedRemoveDocuments = typeof removeDocuments === 'string' ? JSON.parse(removeDocuments) : removeDocuments || {};
      console.log("Parsed removeDocuments:", parsedRemoveDocuments);
    } catch (error) {
      console.error("removeDocuments parsing error:", error.message);
      return res.status(400).json({ error: "Invalid removeDocuments format" });
    }

    const documentFields = ["passport_photo_front", "passport_photo_back", "photo"];
    const files = req.files || {};
    console.log("Received files for update:", Object.keys(files).length ? Object.keys(files) : "NO FILES RECEIVED");

    const existingTravellers = await VisaTravellers.findAll({
      where: { inquiryId },
      attributes: ['id', 'first_name', 'last_name', ...documentFields, ...documentFields.map(f => `${f}_iv`)],
      transaction: t2,
    });

    const documents = {};
    const tempFolders = {};
    const agentFolder = `${inquiry.Agent.orgName.replace(/[^a-zA-Z0-9]/g, "_")}-${inquiry.Agent.agentUniqueKey}`;
    const inquiryFolder = path.join(__dirname, "../../../../Uploads", agentFolder, inquiryId);

    // Process document removals
    for (const traveller of existingTravellers) {
      const travellerIndex = parsedTravellers.findIndex(t => t.id === traveller.id);
      if (travellerIndex >= 0 && parsedRemoveDocuments[travellerIndex]) {
        for (const field of documentFields) {
          if (parsedRemoveDocuments[travellerIndex][field] && traveller[field]) {
            const filePath = path.join(__dirname, '../../../../', traveller[field]);
            try {
              await fs.access(filePath);
              await fs.unlink(filePath);
              console.log(`Deleted old file: ${filePath}`);
            } catch (error) {
              console.warn(`Could not delete old file ${filePath}: ${error.message}`);
            }
          }
        }
      }
    }

    // Process new file uploads
    for (const travellerIndex in parsedTravellers) {
      documents[travellerIndex] = {};
      const travellerFiles = {};
      Object.keys(files).forEach((key) => {
        const match = key.match(/documents\[(\d+)\]\[(.+)\]/);
        if (match && parseInt(match[1]) === parseInt(travellerIndex)) {
          travellerFiles[match[2]] = files[key];
        }
      });

      console.log(`Traveller ${parseInt(travellerIndex) + 1} files:`, JSON.stringify(travellerFiles, (key, value) => {
        if (key === 'data' && Buffer.isBuffer(value)) return `<Buffer ${value.length} bytes>`;
        return value;
      }, 2));

      const traveller = parsedTravellers[travellerIndex];
      const travellerName = `${traveller.first_name}_${traveller.last_name}`.replace(/[^a-zA-Z0-9]/g, "_");
      const existingTraveller = existingTravellers.find(t => t.id === traveller.id);
      const travellerFolder = existingTraveller
        ? `${existingTraveller.first_name}_${existingTraveller.last_name}`.replace(/[^a-zA-Z0-9]/g, "_") + `-${existingTraveller.id}`
        : `${travellerName}-temp-${travellerIndex}`;
      tempFolders[travellerIndex] = travellerFolder;
      const uploadDir = path.join(inquiryFolder, travellerFolder);
      await fs.mkdir(uploadDir, { recursive: true });
      console.log(`Using folder for traveller ${travellerIndex}: ${uploadDir}`);

      for (const field of documentFields) {
        const file = travellerFiles[field];
        if (file) {
          console.log(`Processing new file ${field} for traveller ${travellerIndex}: ${file.name}, ${file.size} bytes`);
          if (!["image/png", "image/jpeg", "application/pdf"].includes(file.mimetype)) {
            return res.status(400).json({ error: `${field} must be a PNG, JPEG, or PDF` });
          }

          let fileBuffer = file.data;
          if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
            console.error(`No valid buffer for ${field}, tempFilePath: ${file.tempFilePath}, data: ${file.data}`);
            return res.status(400).json({ error: `No buffer available for ${field}` });
          }

          let encryptedResult;
          try {
            encryptedResult = encrypt(fileBuffer);
            console.log(`Encrypted file ${field} for traveller ${travellerIndex}, IV: ${encryptedResult.iv.toString('hex')}`);
          } catch (error) {
            console.error(`Failed to encrypt file ${field}:`, error.message);
            return res.status(500).json({ error: `Failed to encrypt file ${field}: ${error.message}` });
          }

          const fileName = `${field}.enc`;
          const filePath = path.join(uploadDir, fileName);

          try {
            await fs.writeFile(filePath, encryptedResult.encryptedData);
            documents[travellerIndex][field] = path.join("Uploads", agentFolder, inquiryId, travellerFolder, fileName).replace(/\\/g, '/');
            documents[travellerIndex][`${field}_iv`] = encryptedResult.iv.toString('hex');
            console.log(`Saved encrypted file for traveller ${travellerIndex}, field: ${field}, path: ${filePath}, IV: ${encryptedResult.iv.toString('hex')}`);
          } catch (error) {
            console.error(`Failed to save encrypted file ${field}:`, error.message);
            return res.status(500).json({ error: `Failed to save encrypted file ${field}: ${error.message}` });
          }
        }
      }
    }

    // Update existing travellers
    await Promise.all(
      parsedTravellers.map(async (traveller, index) => {
        const existingTraveller = existingTravellers.find(t => t.id === traveller.id);
        if (!existingTraveller) {
          console.warn(`Traveller ${traveller.id} not found in existing travellers`);
          return;
        }

        const updateData = {};
        const fieldsToUpdate = [
          'first_name', 'last_name', 'dob', 'phone_no', 'email_id', 'nationality', 'gender',
          'passport_number', 'passport_issue_date', 'passport_expiry_date', 'passport_place_of_issue',
          'passport_issuing_authority', 'passport_type', 'place_of_birth', 'country_of_birth', 'visaStatus'
        ];

        // Only update fields that are explicitly provided and not null/undefined
        fieldsToUpdate.forEach(field => {
          if (traveller[field] !== undefined && traveller[field] !== null && traveller[field] !== '') {
            updateData[field] = traveller[field];
          }
        });

        // Handle document fields
        for (const field of documentFields) {
          if (parsedRemoveDocuments[index]?.[field]) {
            updateData[field] = null;
            updateData[`${field}_iv`] = null;
          } else if (documents[index]?.[field]) {
            updateData[field] = documents[index][field];
            updateData[`${field}_iv`] = documents[index][`${field}_iv`];
          }
        }

        if (Object.keys(updateData).length > 0) {
          await VisaTravellers.update(updateData, {
            where: { id: traveller.id, inquiryId },
            transaction: t2,
          });
          console.log(`Updated traveller ${traveller.id} with data:`, updateData);
        } else {
          console.log(`No changes to update for traveller ${traveller.id}`);
        }

        // Rename traveller folder if name changed
        if (existingTraveller.first_name !== traveller.first_name || existingTraveller.last_name !== traveller.last_name) {
          const oldTravellerFolder = `${existingTraveller.first_name}_${existingTraveller.last_name}`.replace(/[^a-zA-Z0-9]/g, "_") + `-${existingTraveller.id}`;
          const newTravellerFolder = `${traveller.first_name}_${traveller.last_name}`.replace(/[^a-zA-Z0-9]/g, "_") + `-${existingTraveller.id}`;
          const oldUploadDir = path.join(inquiryFolder, oldTravellerFolder);
          const newUploadDir = path.join(inquiryFolder, newTravellerFolder);
          try {
            await fs.access(oldUploadDir);
            await fs.rename(oldUploadDir, newUploadDir);
            console.log(`Renamed traveller folder: ${oldUploadDir} -> ${newUploadDir}`);

            // Update document paths with new folder name
            for (const field of documentFields) {
              if (existingTraveller[field] && !documents[index]?.[field] && !(parsedRemoveDocuments[index]?.[field])) {
                const newPath = existingTraveller[field].replace(oldTravellerFolder, newTravellerFolder);
                await VisaTravellers.update(
                  { [field]: newPath },
                  { where: { id: traveller.id, inquiryId }, transaction: t2 }
                );
                console.log(`Updated document path for ${field}: ${newPath}`);
              }
            }
          } catch (error) {
            console.warn(`Could not rename traveller folder ${oldUploadDir} to ${newUploadDir}: ${error.message}`);
          }
        }
      })
    );

    await t1.commit();
    await t2.commit();
    res.status(200).json({ message: "Inquiry updated successfully" });
  } catch (error) {
    console.error("Error updating inquiry:", error);
    if (t1) await t1.rollback();
    if (t2) await t2.rollback();
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const getAgentTravellers = async (req, res) => {
  let t1, t2;
  try {
    const { id } = req.user;
    if (!id) {
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    console.log(`getAgentTravellers: Fetching bookings for agentId ${id}`);

    t1 = await adminsequelize.transaction();
    t2 = await agentsequelize.transaction();

    const bookings = await VisaBookings.findAll({
      where: { agentId: id },
      attributes: ['applicationId', 'countryId', 'inquiryId', 'visaTypeId', 'countryName', 'typeOfVisa', 'noOfTravellers', 'applicationFees', 'processingType', 'odmvFee', 'premiumLoungeFee', 'embassyFee', 'vfsFee', 'courierFee', 'gstPercent', 'total', 'status'],
      include: [
        { model: Agents, as: 'Agent', attributes: ['orgName', 'agentUniqueKey'] }
      ],
      limit: 50,
      transaction: t2,
    });

    const applicationIds = bookings.map(booking => booking.applicationId);
    console.log(`getAgentTravellers: Found ${applicationIds.length} bookings with applicationIds: ${applicationIds.join(', ')}`);

    if (!applicationIds.length) {
      console.log('getAgentTravellers: No bookings found for agent');
      await t1.commit();
      await t2.commit();
      return res.status(200).json({
        message: "No travellers found for agent",
        travellers: [],
      });
    }

    const countryIds = [...new Set(bookings.map(booking => booking.countryId))];
    const visaTypeIds = [...new Set(bookings.map(booking => booking.visaTypeId))];

    const visaCountries = await VisaCountry.findAll({
      where: { id: { [Op.in]: countryIds } },
      attributes: ['id', 'name', 'code'],
      transaction: t1,
    });

    const visaTypes = await VisaType.findAll({
      where: { id: { [Op.in]: visaTypeIds } },
      attributes: ['id', 'typeOfVisa', 'applicationFees'],
      transaction: t1,
    });

    const countryMap = visaCountries.reduce((map, country) => {
      map[country.id] = { name: country.name, code: country.code };
      return map;
    }, {});

    const visaTypeMap = visaTypes.reduce((map, visaType) => {
      map[visaType.id] = { typeOfVisa: visaType.typeOfVisa, applicationFees: visaType.applicationFees };
      return map;
    }, {});

    const travellerAttributes = [
      'id', 'inquiryId', 'applicationId', 'passport_number', 'passport_issue_date', 'passport_expiry_date',
      'passport_place_of_issue', 'passport_issuing_authority', 'passport_type',
      'passport_photo_front', 'passport_photo_back', 'photo', 'passport_photo_front_iv',
      'passport_photo_back_iv', 'photo_iv', 'first_name', 'last_name', 'dob', 'phone_no',
      'email_id', 'nationality', 'gender', 'createdAt', 'updatedAt',
      'place_of_birth', 'country_of_birth', 'visaStatus'
    ];

    const { decryptDocuments = false } = req.query;
    const travellers = await VisaTravellers.findAll({
      where: { applicationId: { [Op.in]: applicationIds } },
      attributes: travellerAttributes,
      transaction: t2,
    });

    console.log(`getAgentTravellers: Fetched ${travellers.length} travellers`);

    const decryptedTravellers = await Promise.all(travellers.map(async (traveller) => {
      const decryptedDocs = {};
      const documentFields = ['passport_photo_front', 'passport_photo_back', 'photo'];

      if (decryptDocuments) {
        for (const field of documentFields) {
          if (traveller[field]) {
            const filePath = path.join(__dirname, '../../../../', traveller[field]);
            const ivField = `${field}_iv`;
            const iv = traveller[ivField];
            console.log(`getAgentTravellers: Attempting to access file ${filePath} for traveller ${traveller.id}, field: ${field}, IV: ${iv || 'MISSING'}`);
            try {
              await fs.access(filePath);
              console.log(`getAgentTravellers: File exists: ${filePath}`);
              const encryptedData = await fs.readFile(filePath);
              console.log(`getAgentTravellers: Read ${encryptedData.length} bytes for ${field}`);
              if (!iv) {
                console.warn(`getAgentTravellers: Missing IV for ${field} for traveller ${traveller.id}, skipping decryption`);
                decryptedDocs[field] = null;
                continue;
              }
              try {
                const decryptedData = decrypt(encryptedData, Buffer.from(iv, 'hex'));
                console.log(`Decryption successful: decryptedData length=${decryptedData.length}`);
                const mimeType = field.includes('photo') ? 'image/jpeg' : 'application/pdf';
                decryptedDocs[field] = `data:${mimeType};base64,${decryptedData.toString('base64')}`;
                console.log(`getAgentTravellers: Successfully decrypted ${field} for traveller ${traveller.id}`);
              } catch (decryptError) {
                console.error(`getAgentTravellers: Failed to decrypt ${field} for traveller ${traveller.id}: ${decryptError.message}`);
                decryptedDocs[field] = null;
              }
            } catch (accessError) {
              console.error(`getAgentTravellers: File not found or inaccessible: ${filePath}, error: ${accessError.message}`);
              decryptedDocs[field] = null;
            }
          } else {
            console.log(`getAgentTravellers: No file path stored for ${field} for traveller ${traveller.id}`);
            decryptedDocs[field] = null;
          }
        }
      } else {
        documentFields.forEach(field => {
          decryptedDocs[field] = traveller[field] ? traveller[field] : null;
        });
      }

      const booking = bookings.find(b => b.applicationId === traveller.applicationId);
      return {
        id: traveller.id,
        inquiryId: traveller.inquiryId,
        applicationId: traveller.applicationId,
        passport_number: traveller.passport_number,
        passport_issue_date: traveller.passport_issue_date,
        passport_expiry_date: traveller.passport_expiry_date,
        passport_place_of_issue: traveller.passport_place_of_issue,
        passport_issuing_authority: traveller.passport_issuing_authority,
        passport_type: traveller.passport_type,
        place_of_birth: traveller.place_of_birth || null,
        country_of_birth: traveller.country_of_birth || null,
        documents: decryptedDocs,
        first_name: traveller.first_name,
        last_name: traveller.last_name,
        dob: traveller.dob,
        phone_no: traveller.phone_no,
        email_id: traveller.email_id,
        nationality: traveller.nationality,
        gender: traveller.gender,
        createdAt: traveler.createdAt,
        updatedAt: traveller.updatedAt,
        visaStatus: traveller.visaStatus,
        application: booking ? {
          applicationId: booking.applicationId,
          countryId: booking.countryId,
          visaTypeId: booking.visaTypeId,
          countryName: countryMap[booking.countryId] ? countryMap[booking.countryId].name : booking.countryName || 'N/A',
          typeOfVisa: visaTypeMap[booking.visaTypeId] ? visaTypeMap[booking.visaTypeId].typeOfVisa : booking.typeOfVisa || 'N/A',
          noOfTravellers: booking.noOfTravellers,
          applicationFees: parseFloat(booking.applicationFees) || 0,
          processingType: booking.processingType,
          odmvFee: parseFloat(booking.odmvFee) || 0,
          premiumLoungeFee: parseFloat(booking.premiumLoungeFee) || 0,
          embassyFee: parseFloat(booking.embassyFee) || 0,
          vfsFee: parseFloat(booking.vfsFee) || 0,
          courierFee: parseFloat(booking.courierFee) || 0,
          gstPercent: parseFloat(booking.gstPercent) || 0,
          total: parseFloat(booking.total) || 0,
          status: booking.status,
          agent: {
            orgName: booking.Agent?.orgName,
            agentUniqueKey: booking.Agent?.agentUniqueKey
          },
          visaCountry: countryMap[booking.countryId] || { name: booking.countryName || 'N/A', code: null },
          visaType: visaTypeMap[booking.visaTypeId] || { typeOfVisa: booking.typeOfVisa || 'N/A', applicationFees: null }
        } : null,
      };
    }));

    await t1.commit();
    await t2.commit();
    res.status(200).json({
      message: "Travellers fetched successfully",
      travellers: decryptedTravellers,
    });
  } catch (error) {
    console.error("getAgentTravellers: Error fetching travellers:", error);
    if (t1) await t1.rollback();
    if (t2) await t2.rollback();
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const getAgentInquiries = async (req, res) => {
  let t1, t2;
  try {
    const { id } = req.user;
    if (!id) {
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    console.log(`getAgentInquiries: Fetching inquiries for agentId ${id}`);

    t1 = await adminsequelize.transaction();
    t2 = await agentsequelize.transaction();

    const inquiries = await VisaInquiry.findAll({
      where: { agentId: id },
      attributes: [
        'id', 'agentId', 'countryId', 'visaTypeId', 'countryName', 'typeOfVisa', 'noOfTravellers',
        'applicationFees', 'processingType', 'odmv', 'premiumLounge', 'status', 'total', 'createdAt', 'updatedAt'
      ],
      include: [
        {
          model: VisaRequestLog,
          as: 'RequestLog',
          attributes: ['id', 'status', 'applicationFees', 'odmvFee', 'premiumLoungeFee', 'embassyFee', 'vfsFee', 'courierFee', 'gstPercent', 'total', 'createdAt', 'updatedAt'],
          required: false,
        },
        {
          model: Agents,
          as: 'Agent',
          attributes: ['orgName', 'agentUniqueKey']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 50,
      transaction: t2,
    });

    console.log(`getAgentInquiries: Fetched ${inquiries.length} inquiries`);

    const countryIds = [...new Set(inquiries.map(inquiry => inquiry.countryId))];
    const visaTypeIds = [...new Set(inquiries.map(inquiry => inquiry.visaTypeId))];

    const visaCountries = await VisaCountry.findAll({
      where: { id: { [Op.in]: countryIds } },
      attributes: ['id', 'name', 'code'],
      transaction: t1,
    });

    const visaTypes = await VisaType.findAll({
      where: { id: { [Op.in]: visaTypeIds } },
      attributes: ['id', 'typeOfVisa', 'applicationFees'],
      transaction: t1,
    });

    const countryMap = visaCountries.reduce((map, country) => {
      map[country.id] = { name: country.name, code: country.code };
      return map;
    }, {});

    const visaTypeMap = visaTypes.reduce((map, visaType) => {
      map[visaType.id] = { typeOfVisa: visaType.typeOfVisa, applicationFees: visaType.applicationFees };
      return map;
    }, {});

    const travellerAttributes = [
      'id', 'inquiryId', 'applicationId', 'passport_number', 'passport_issue_date', 'passport_expiry_date',
      'passport_place_of_issue', 'passport_issuing_authority', 'passport_type',
      'passport_photo_front', 'passport_photo_back', 'photo', 'passport_photo_front_iv',
      'passport_photo_back_iv', 'photo_iv', 'first_name', 'last_name', 'dob', 'phone_no',
      'email_id', 'nationality', 'gender', 'createdAt', 'updatedAt',
      'place_of_birth', 'country_of_birth', 'visaStatus'
    ];

    const { decryptDocuments = false } = req.query;
    const inquiriesWithTravellers = await Promise.all(inquiries.map(async (inquiry) => {
      const travellers = await VisaTravellers.findAll({
        where: { inquiryId: inquiry.id },
        attributes: travellerAttributes,
        transaction: t2,
      });

      console.log(`getAgentInquiries: Fetched ${travellers.length} travellers for inquiryId ${inquiry.id}`);

      const decryptedTravellers = await Promise.all(travellers.map(async (traveller) => {
        const decryptedDocs = {};
        const documentFields = ['passport_photo_front', 'passport_photo_back', 'photo'];

        if (decryptDocuments) {
          for (const field of documentFields) {
            if (traveller[field]) {
              const filePath = path.join(__dirname, '../../../../', traveller[field]);
              const ivField = `${field}_iv`;
              const iv = traveller[ivField];
              console.log(`getAgentInquiries: Attempting to access file ${filePath} for traveller ${traveller.id}, field: ${field}, IV: ${iv || 'MISSING'}`);
              try {
                await fs.access(filePath);
                console.log(`getAgentInquiries: File exists: ${filePath}`);
                const encryptedData = await fs.readFile(filePath);
                console.log(`getAgentInquiries: Read ${encryptedData.length} bytes for ${field}`);
                if (!iv) {
                  console.warn(`getAgentInquiries: Missing IV for ${field} for traveller ${traveller.id}, skipping decryption`);
                  decryptedDocs[field] = null;
                  continue;
                }
                try {
                  const decryptedData = decrypt(encryptedData, Buffer.from(iv, 'hex'));
                  console.log(`Decryption successful: decryptedData length=${decryptedData.length}`);
                  const mimeType = field.includes('photo') ? 'image/jpeg' : 'application/pdf';
                  decryptedDocs[field] = `data:${mimeType};base64,${decryptedData.toString('base64')}`;
                  console.log(`getAgentInquiries: Successfully decrypted ${field} for traveller ${traveller.id}`);
                } catch (decryptError) {
                  console.error(`getAgentInquiries: Failed to decrypt ${field} for traveller ${traveller.id}: ${decryptError.message}`);
                  decryptedDocs[field] = null;
                }
              } catch (accessError) {
                console.error(`getAgentInquiries: File not found or inaccessible: ${filePath}, error: ${accessError.message}`);
                decryptedDocs[field] = null;
              }
            } else {
              console.log(`getAgentInquiries: No file path stored for ${field} for traveller ${traveller.id}`);
              decryptedDocs[field] = null;
            }
          }
        } else {
          documentFields.forEach(field => {
            decryptedDocs[field] = traveller[field] ? traveller[field] : null;
          });
        }

        return {
          id: traveller.id,
          inquiryId: traveller.inquiryId,
          applicationId: traveller.applicationId,
          passport_number: traveller.passport_number,
          passport_issue_date: traveller.passport_issue_date,
          passport_expiry_date: traveller.passport_expiry_date,
          passport_place_of_issue: traveller.passport_place_of_issue,
          passport_issuing_authority: traveller.passport_issuing_authority,
          passport_type: traveller.passport_type,
          place_of_birth: traveller.place_of_birth || null,
          country_of_birth: traveller.country_of_birth || null,
          documents: decryptedDocs,
          first_name: traveller.first_name,
          last_name: traveller.last_name,
          dob: traveller.dob,
          phone_no: traveller.phone_no,
          email_id: traveller.email_id,
          nationality: traveller.nationality,
          gender: traveller.gender,
          createdAt: traveller.createdAt,
          updatedAt: traveller.updatedAt,
          visaStatus: traveller.visaStatus
        };
      }));

      return {
        inquiry: {
          id: inquiry.id,
          agentId: inquiry.agentId,
          countryId: inquiry.countryId,
          visaTypeId: inquiry.visaTypeId,
          countryName: countryMap[inquiry.countryId] ? countryMap[inquiry.countryId].name : inquiry.countryName || 'N/A',
          typeOfVisa: visaTypeMap[inquiry.visaTypeId] ? visaTypeMap[inquiry.visaTypeId].typeOfVisa : inquiry.typeOfVisa || 'N/A',
          noOfTravellers: inquiry.noOfTravellers,
          applicationFees: parseFloat(inquiry.applicationFees) || 0,
          processingType: inquiry.processingType,
          odmv: inquiry.odmv,
          premiumLounge: inquiry.premiumLounge,
          status: inquiry.status,
          total: parseFloat(inquiry.total) || 0,
          createdAt: inquiry.createdAt,
          updatedAt: inquiry.updatedAt,
          requestLog: inquiry.RequestLog,
          agent: {
            orgName: inquiry.Agent?.orgName,
            agentUniqueKey: inquiry.Agent?.agentUniqueKey
          },
          visaCountry: countryMap[inquiry.countryId] || { name: inquiry.countryName || 'N/A', code: null },
          visaType: visaTypeMap[inquiry.visaTypeId] || { typeOfVisa: inquiry.typeOfVisa || 'N/A', applicationFees: null }
        },
        travellers: decryptedTravellers,
      };
    }));

    await t1.commit();
    await t2.commit();

    res.status(200).json({
      message: "Inquiries fetched successfully",
      inquiries: inquiriesWithTravellers,
    });
  } catch (error) {
    console.error("getAgentInquiries: Error fetching inquiries:", error);
    if (t1) await t1.rollback();
    if (t2) await t2.rollback();
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const getAgentApplications = async (req, res) => {
  let t1, t2;
  try {
    const agentId = req.user.id;

    console.log(`getAgentApplications: Fetching applications for agentId ${agentId}`);

    t1 = await adminsequelize.transaction();
    t2 = await agentsequelize.transaction();

    const applications = await VisaBookings.findAll({
      where: { agentId },
      attributes: [
        'id', 'applicationId', 'inquiryId', 'agentId', 'countryId', 'visaTypeId', 'countryName', 'typeOfVisa',
        'noOfTravellers', 'applicationFees', 'processingType', 'total', 'status',
        'odmvFee', 'premiumLoungeFee', 'embassyFee', 'vfsFee', 'courierFee', 'gstPercent'
      ],
      include: [
        { model: Agents, as: 'Agent', attributes: ['orgName', 'agentUniqueKey'] },
        {
          model: VisaTravellers,
          as: 'Travellers',
          attributes: [
            'id', 'inquiryId', 'applicationId', 'passport_number', 'passport_issue_date', 'passport_expiry_date',
            'passport_place_of_issue', 'passport_issuing_authority', 'passport_type',
            'passport_photo_front', 'passport_photo_back', 'photo', 'passport_photo_front_iv',
            'passport_photo_back_iv', 'photo_iv', 'first_name', 'last_name', 'dob', 'phone_no',
            'email_id', 'nationality', 'gender', 'createdAt', 'updatedAt',
            'place_of_birth', 'country_of_birth', 'visaStatus'
          ]
        },
      ],
      transaction: t2,
    });

    if (!applications || applications.length === 0) {
      await t1.commit();
      await t2.commit();
      return res.status(200).json({ applications: [], message: 'No applications found for this agent.' });
    }

    console.log(`getAgentApplications: Fetched ${applications.length} applications`);

    const countryIds = [...new Set(applications.map(app => app.countryId))];
    const visaTypeIds = [...new Set(applications.map(app => app.visaTypeId))];

    const visaCountries = await VisaCountry.findAll({
      where: { id: { [Op.in]: countryIds } },
      attributes: ['id', 'name', 'code'],
      transaction: t1,
    });

    const visaTypes = await VisaType.findAll({
      where: { id: { [Op.in]: visaTypeIds } },
      attributes: ['id', 'typeOfVisa', 'applicationFees'],
      transaction: t1,
    });

    const countryMap = visaCountries.reduce((map, country) => {
      map[country.id] = { name: country.name, code: country.code };
      return map;
    }, {});

    const visaTypeMap = visaTypes.reduce((map, visaType) => {
      map[visaType.id] = { typeOfVisa: visaType.typeOfVisa, applicationFees: visaType.applicationFees };
      return map;
    }, {});

    const { decryptDocuments = false } = req.query;
    const formattedApplications = await Promise.all(applications.map(async (application) => {
      const decryptedTravellers = await Promise.all(application.Travellers.map(async (traveller) => {
        const decryptedDocs = {};
        const documentFields = ['passport_photo_front', 'passport_photo_back', 'photo'];

        if (decryptDocuments) {
          for (const field of documentFields) {
            if (traveller[field]) {
              const filePath = path.join(__dirname, '../../../../', traveller[field]);
              const ivField = `${field}_iv`;
              const iv = traveller[ivField];
              console.log(`getAgentApplications: Attempting to access file ${filePath} for traveller ${traveller.id}, field: ${field}, IV: ${iv || 'MISSING'}`);
              try {
                await fs.access(filePath);
                console.log(`getAgentApplications: File exists: ${filePath}`);
                const encryptedData = await fs.readFile(filePath);
                console.log(`getAgentApplications: Read ${encryptedData.length} bytes for ${field}`);
                if (!iv) {
                  console.warn(`getAgentApplications: Missing IV for ${field} for traveller ${traveller.id}, skipping decryption`);
                  decryptedDocs[field] = null;
                  continue;
                }
                try {
                  const decryptedData = decrypt(encryptedData, Buffer.from(iv, 'hex'));
                  console.log(`Decryption successful: decryptedData length=${decryptedData.length}`);
                  const mimeType = field.includes('photo') ? 'image/jpeg' : 'application/pdf';
                  decryptedDocs[field] = `data:${mimeType};base64,${decryptedData.toString('base64')}`;
                  console.log(`getAgentApplications: Successfully decrypted ${field} for traveller ${traveller.id}`);
                } catch (decryptError) {
                  console.error(`getAgentApplications: Failed to decrypt ${field} for traveller ${traveller.id}: ${decryptError.message}`);
                  decryptedDocs[field] = null;
                }
              } catch (accessError) {
                console.error(`getAgentApplications: File not found or inaccessible: ${filePath}, error: ${accessError.message}`);
                decryptedDocs[field] = null;
              }
            } else {
              console.log(`getAgentApplications: No file path stored for ${field} for traveller ${traveller.id}`);
              decryptedDocs[field] = null;
            }
          }
        } else {
          documentFields.forEach(field => {
            decryptedDocs[field] = traveller[field] ? traveller[field] : null;
          });
        }

        return {
          id: traveller.id,
          first_name: traveller.first_name,
          last_name: traveller.last_name,
          dob: traveller.dob,
          phone_no: traveller.phone_no,
          email_id: traveller.email_id,
          nationality: traveller.nationality,
          gender: traveller.gender,
          passport_number: traveller.passport_number,
          passport_issue_date: traveller.passport_issue_date,
          passport_expiry_date: traveller.passport_expiry_date,
          passport_place_of_issue: traveller.passport_place_of_issue,
          passport_issuing_authority: traveller.passport_issuing_authority,
          passport_type: traveller.passport_type,
          place_of_birth: traveller.place_of_birth,
          country_of_birth: traveller.country_of_birth,
          visaStatus: traveller.visaStatus,
          documents: decryptedDocs,
        };
      }));

      return {
        booking: {
          id: application.id,
          applicationId: application.applicationId,
          inquiryId: application.inquiryId,
          agentId: application.agentId,
          visaCountry: countryMap[application.countryId] || { name: application.countryName || 'N/A', code: null },
          visaType: visaTypeMap[application.visaTypeId] || { typeOfVisa: application.typeOfVisa || 'N/A', applicationFees: null },
          noOfTravellers: application.noOfTravellers,
          processingType: application.processingType,
          total: parseFloat(application.total) || 0,
          status: application.status,
          odmvFee: parseFloat(application.odmvFee) || 0,
          premiumLoungeFee: parseFloat(application.premiumLoungeFee) || 0,
          embassyFee: parseFloat(application.embassyFee) || 0,
          vfsFee: parseFloat(application.vfsFee) || 0,
          courierFee: parseFloat(application.courierFee) || 0,
          gstPercent: parseFloat(application.gstPercent) || 0,
        },
        travellers: decryptedTravellers,
      };
    }));

    await t1.commit();
    await t2.commit();
    return res.status(200).json({ applications: formattedApplications });
  } catch (error) {
    console.error('getAgentApplications: Error fetching applications:', error);
    if (t1) await t1.rollback();
    if (t2) await t2.rollback();
    return res.status(500).json({ error: 'Failed to fetch applications.' });
  }
};
module.exports = {
  submitApplication,
  getAgentInquiries,
  acceptRejectRequestLog,
  getAgentApplications,
  updateInquiry,
  generateInvoice,
  getAgentTravellers,
};