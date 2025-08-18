const { b2bsequelize, Agents, VisaBookings, VisaTravellers, VisaApplicants } = require("../../config/db");

const copyTravellerToApplicant = async (req, res) => {
  console.log("copyTravellerToApplicant: Handling POST /api/visa/applicants/copy/:visaTravellerId", { params: req.params });

  try {
    const { visaTravellerId } = req.params;
    const agentId = req.agent?.id;
    if (!agentId) {
      console.error("copyTravellerToApplicant: Agent ID missing");
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    await b2bsequelize.transaction(async (t) => {
      console.log("copyTravellerToApplicant: Fetching traveller", { visaTravellerId });
      const traveller = await VisaTravellers.findByPk(visaTravellerId, {
        attributes: [
          'id', 'visaApplicationId', 'aadhar_no', 'passport_number', 'passport_issue_date', 'passport_expiry_date',
          'first_name', 'surname', 'sex', 'marital_status', 'dob', 'place_of_birth', 'country_of_birth', 'mobile_number',
          'email', 'father_surname', 'father_given_name', 'father_dob', 'father_country_of_birth', 'mother_surname',
          'mother_given_name', 'mother_dob', 'mother_country_of_birth', 'spouse_surname', 'spouse_given_name', 'spouse_dob',
          'spouse_nationality', 'spouse_lives_with_you', 'spouse_travelling_with_you', 'number_of_children', 'children',
          'current_address', 'years_at_address', 'ownership_status', 'occupation', 'employment_type', 'company_details',
          'work_address', 'employer_phone', 'employer_email', 'additional_jobs', 'past_organizations', 'annual_income',
          'monthly_spending', 'has_travel_history', 'travel_history_entries', 'travelled_to_other_countries',
          'visas_last_10_years', 'has_visa_refusal', 'visa_refusal_reason', 'refused_entry', 'deported', 'createdAt', 'updatedAt'
        ],
        transaction: t,
      });

      if (!traveller) {
        console.error("copyTravellerToApplicant: Traveller not found");
        return res.status(404).json({ error: "VisaTraveller not found." });
      }

      console.log("copyTravellerToApplicant: Fetching booking", { visaApplicationId: traveller.visaApplicationId });
      const booking = await VisaBookings.findOne({
        where: { id: traveller.visaApplicationId, agent_id: agentId },
        transaction: t,
      });

      if (!booking) {
        console.error("copyTravellerToApplicant: Permission denied");
        return res.status(403).json({ error: "You do not have permission to copy this traveller's data." });
      }

      const applicantData = {
        agent_id: agentId,
        aadhar_no: traveller.aadhar_no,
        passport_number: traveller.passport_number,
        passport_issue_date: traveller.passport_issue_date,
        passport_expiry_date: traveller.passport_expiry_date,
        first_name: traveller.first_name,
        surname: traveller.surname,
        sex: traveller.sex,
        marital_status: traveller.marital_status,
        dob: traveller.dob,
        place_of_birth: traveller.place_of_birth,
        country_of_birth: traveller.country_of_birth,
        mobile_number: traveller.mobile_number,
        email: traveller.email,
        father_surname: traveller.father_surname,
        father_given_name: traveller.father_given_name,
        father_dob: traveller.father_dob,
        father_country_of_birth: traveller.father_country_of_birth,
        mother_surname: traveller.mother_surname,
        mother_given_name: traveller.mother_given_name,
        mother_dob: traveller.mother_dob,
        mother_country_of_birth: traveller.mother_country_of_birth,
        spouse_surname: traveller.spouse_surname,
        spouse_given_name: traveller.spouse_given_name,
        spouse_dob: traveller.spouse_dob,
        spouse_nationality: traveller.spouse_nationality,
        spouse_lives_with_you: traveller.spouse_lives_with_you,
        spouse_travelling_with_you: traveller.spouse_travelling_with_you,
        number_of_children: traveller.number_of_children,
        children: traveller.children,
        current_address: traveller.current_address,
        years_at_address: traveller.years_at_address,
        ownership_status: traveller.ownership_status,
        occupation: traveller.occupation,
        employment_type: traveller.employment_type,
        company_details: traveller.company_details,
        work_address: traveller.work_address,
        employer_phone: traveller.employer_phone,
        employer_email: traveller.employer_email,
        additional_jobs: traveller.additional_jobs,
        past_organizations: traveller.past_organizations,
        annual_income: traveller.annual_income,
        monthly_spending: traveller.monthly_spending,
        has_travel_history: traveller.has_travel_history,
        travel_history_entries: traveller.travel_history_entries,
        travelled_to_other_countries: traveller.travelled_to_other_countries,
        visas_last_10_years: traveller.visas_last_10_years,
        has_visa_refusal: traveller.has_visa_refusal,
        visa_refusal_reason: traveller.visa_refusal_reason,
        refused_entry: traveller.refused_entry,
        deported: traveller.deported,
      };

      console.log("copyTravellerToApplicant: Creating applicant", { applicantData });
      const newApplicant = await VisaApplicants.create(applicantData, { transaction: t });
      console.log("copyTravellerToApplicant: Applicant created", { applicantId: newApplicant.id });

      res.status(201).json({
        message: "Traveller data copied to VisaApplicants successfully",
        applicantId: newApplicant.id,
      });
    });
  } catch (error) {
    console.error("copyTravellerToApplicant: Error", { error: error.message, stack: error.stack });
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const addVisaApplicant = async (req, res) => {
  console.log("addVisaApplicant: Handling POST /api/visa/applicants", { body: req.body });

  try {
    const { applicant } = req.body;
    const agentId = req.agent?.id;
    if (!agentId) {
      console.error("addVisaApplicant: Agent ID missing");
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    if (!applicant) {
      console.error("addVisaApplicant: Applicant data missing");
      return res.status(400).json({ error: "Applicant data is required" });
    }

    const requiredFields = ["first_name", "surname", "dob", "sex"];
    for (const field of requiredFields) {
      if (!applicant[field]) {
        console.error("addVisaApplicant: Missing required field", { field });
        return res.status(400).json({ error: `Applicant missing required field: ${field}` });
      }
    }

    const dateFields = ["dob", "passport_issue_date", "passport_expiry_date"];
    const today = new Date();
    for (const field of dateFields) {
      if (applicant[field] && new Date(applicant[field]) > today) {
        console.error("addVisaApplicant: Invalid date", { field, value: applicant[field] });
      }
    }

    await b2bsequelize.transaction(async (t) => {
      const jsonFields = ['children', 'travel_history_entries', 'visas_last_10_years'];
      const applicantData = {
        agent_id: agentId,
        aadhar_no: applicant.aadhar_no || null,
        passport_number: applicant.passport_number || null,
        passport_issue_date: applicant.passport_issue_date || null,
        passport_expiry_date: applicant.passport_expiry_date || null,
        first_name: applicant.first_name,
        surname: applicant.surname,
        sex: applicant.sex,
        marital_status: applicant.marital_status || null,
        dob: applicant.dob,
        place_of_birth: applicant.place_of_birth || null,
        country_of_birth: applicant.country_of_birth || null,
        mobile_number: applicant.mobile_number || null,
        email: applicant.email || null,
        father_surname: applicant.father_surname || null,
        father_given_name: applicant.father_given_name || null,
        father_dob: applicant.father_dob || null,
        father_country_of_birth: applicant.father_country_of_birth || null,
        mother_surname: applicant.mother_surname || null,
        mother_given_name: applicant.mother_given_name || null,
        mother_dob: applicant.mother_dob || null,
        mother_country_of_birth: applicant.mother_country_of_birth || null,
        spouse_surname: applicant.spouse_surname || null,
        spouse_given_name: applicant.spouse_given_name || null,
        spouse_dob: applicant.spouse_dob || null,
        spouse_nationality: applicant.spouse_nationality || null,
        spouse_lives_with_you: applicant.spouse_lives_with_you ?? false,
        spouse_travelling_with_you: applicant.spouse_travelling_with_you ?? false,
        number_of_children: parseInt(applicant.number_of_children) || null,
        children: applicant.children ? (typeof applicant.children === 'string' ? applicant.children : JSON.stringify(applicant.children)) : null,
        current_address: applicant.current_address || null,
        years_at_address: parseInt(applicant.years_at_address) || null,
        ownership_status: applicant.ownership_status || null,
        occupation: applicant.occupation || null,
        employment_type: applicant.employment_type || null,
        company_details: applicant.company_details || null,
        work_address: applicant.work_address || null,
        employer_phone: applicant.employer_phone || null,
        employer_email: applicant.employer_email || null,
        additional_jobs: applicant.additional_jobs || null,
        past_organizations: applicant.past_organizations || null,
        annual_income: parseFloat(applicant.annual_income) || null,
        monthly_spending: parseFloat(applicant.monthly_spending) || null,
        has_travel_history: applicant.has_travel_history ?? false,
        travel_history_entries: applicant.travel_history_entries ? (typeof applicant.travel_history_entries === 'string' ? applicant.travel_history_entries : JSON.stringify(applicant.travel_history_entries)) : null,
        travelled_to_other_countries: applicant.travelled_to_other_countries || null,
        visas_last_10_years: applicant.visas_last_10_years ? (typeof applicant.visas_last_10_years === 'string' ? applicant.visas_last_10_years : JSON.stringify(applicant.visas_last_10_years)) : null,
        has_visa_refusal: applicant.has_visa_refusal ?? false,
        visa_refusal_reason: applicant.has_visa_refusal ? applicant.visa_refusal_reason : null,
        refused_entry: applicant.refused_entry ?? false,
        deported: applicant.deported ?? false,
      };

      console.log("addVisaApplicant: Creating applicant", { applicantData });
      const newApplicant = await VisaApplicants.create(applicantData, { transaction: t });
      console.log("addVisaApplicant: Applicant created", { applicantId: newApplicant.id });

      res.status(201).json({
        message: "VisaApplicant added successfully",
        applicantId: newApplicant.id,
      });
    });
  } catch (error) {
    console.error("addVisaApplicant: Error", { error: error.message, stack: error.stack });
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const deleteVisaApplicant = async (req, res) => {
  console.log("deleteVisaApplicant: Handling DELETE /api/visa/applicants/:id", { params: req.params });

  try {
    const { id } = req.params;
    const agentId = req.agent?.id;
    if (!agentId) {
      console.error("deleteVisaApplicant: Agent ID missing");
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    await b2bsequelize.transaction(async (t) => {
      console.log("deleteVisaApplicant: Fetching applicant", { id, agentId });
      const applicant = await VisaApplicants.findOne({
        where: { id, agent_id: agentId },
        transaction: t,
      });

      if (!applicant) {
        console.error("deleteVisaApplicant: Applicant not found or unauthorized");
        return res.status(404).json({ error: "VisaApplicant not found or you do not have permission to delete it." });
      }

      await applicant.destroy({ transaction: t });
      console.log("deleteVisaApplicant: Applicant deleted", { id });

      res.status(200).json({ message: "VisaApplicant deleted successfully" });
    });
  } catch (error) {
    console.error("deleteVisaApplicant: Error", { error: error.message, stack: error.stack });
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const getVisaApplicants = async (req, res) => {
  console.log("getVisaApplicants: Handling GET /api/visa/applicants");

  try {
    const agentId = req.agent?.id;
    if (!agentId) {
      console.error("getVisaApplicants: Agent ID missing");
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    console.log("getVisaApplicants: Fetching applicants for agent", { agentId });
    const applicants = await VisaApplicants.findAll({
      where: { agent_id: agentId },
      attributes: [
        'id', 'agent_id', 'aadhar_no', 'passport_number', 'passport_issue_date', 'passport_expiry_date',
        'first_name', 'surname', 'sex', 'marital_status', 'dob', 'place_of_birth', 'country_of_birth', 'mobile_number',
        'email', 'father_surname', 'father_given_name', 'father_dob', 'father_country_of_birth', 'mother_surname',
        'mother_given_name', 'mother_dob', 'mother_country_of_birth', 'spouse_surname', 'spouse_given_name', 'spouse_dob',
        'spouse_nationality', 'spouse_lives_with_you', 'spouse_travelling_with_you', 'number_of_children', 'children',
        'current_address', 'years_at_address', 'ownership_status', 'occupation', 'employment_type', 'company_details',
        'work_address', 'employer_phone', 'employer_email', 'additional_jobs', 'past_organizations', 'annual_income',
        'monthly_spending', 'has_travel_history', 'travel_history_entries', 'travelled_to_other_countries',
        'visas_last_10_years', 'has_visa_refusal', 'visa_refusal_reason', 'refused_entry', 'deported', 'createdAt', 'updatedAt'
      ],
      order: [['createdAt', 'DESC']],
    });

    console.log("getVisaApplicants: Fetched applicants", {
      count: applicants.length,
      applicants: applicants.map(a => ({
        id: a.id,
        first_name: a.first_name,
        surname: a.surname,
      })),
    });

    const formattedApplicants = applicants.map(applicant => ({
      id: applicant.id,
      agent_id: applicant.agent_id,
      aadhar_no: applicant.aadhar_no,
      passport_number: applicant.passport_number,
      passport_issue_date: applicant.passport_issue_date,
      passport_expiry_date: applicant.passport_expiry_date,
      first_name: applicant.first_name,
      surname: applicant.surname,
      sex: applicant.sex,
      marital_status: applicant.marital_status,
      dob: applicant.dob,
      place_of_birth: applicant.place_of_birth,
      country_of_birth: applicant.country_of_birth,
      mobile_number: applicant.mobile_number,
      email: applicant.email,
      father_surname: applicant.father_surname,
      father_given_name: applicant.father_given_name,
      father_dob: applicant.father_dob,
      father_country_of_birth: applicant.father_country_of_birth,
      mother_surname: applicant.mother_surname,
      mother_given_name: applicant.mother_given_name,
      mother_dob: applicant.mother_dob,
      mother_country_of_birth: applicant.mother_country_of_birth,
      spouse_surname: applicant.spouse_surname,
      spouse_given_name: applicant.spouse_given_name,
      spouse_dob: applicant.spouse_dob,
      spouse_nationality: applicant.spouse_nationality,
      spouse_lives_with_you: applicant.spouse_lives_with_you,
      spouse_travelling_with_you: applicant.spouse_travelling_with_you,
      number_of_children: applicant.number_of_children,
      children: applicant.children,
      current_address: applicant.current_address,
      years_at_address: applicant.years_at_address,
      ownership_status: applicant.ownership_status,
      occupation: applicant.occupation,
      employment_type: applicant.employment_type,
      company_details: applicant.company_details,
      work_address: applicant.work_address,
      employer_phone: applicant.employer_phone,
      employer_email: applicant.employer_email,
      additional_jobs: applicant.additional_jobs,
      past_organizations: applicant.past_organizations,
      annual_income: applicant.annual_income,
      monthly_spending: applicant.monthly_spending,
      has_travel_history: applicant.has_travel_history,
      travel_history_entries: applicant.travel_history_entries,
      travelled_to_other_countries: applicant.travelled_to_other_countries,
      visas_last_10_years: applicant.visas_last_10_years,
      has_visa_refusal: applicant.has_visa_refusal,
      visa_refusal_reason: applicant.visa_refusal_reason,
      refused_entry: applicant.refused_entry,
      deported: applicant.deported,
      createdAt: applicant.createdAt,
      updatedAt: applicant.updatedAt,
    }));

    res.status(200).json({
      message: "VisaApplicants fetched successfully",
      applicants: formattedApplicants,
    });
  } catch (error) {
    console.error("getVisaApplicants: Error", { error: error.message, stack: error.stack });
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

const getVisaTravellers = async (req, res) => {
  console.log("getVisaTravellers: Handling GET /api/visa/travellers");

  try {
    const agentId = req.agent?.id;
    if (!agentId) {
      console.error("getVisaTravellers: Agent ID missing");
      return res.status(401).json({ error: "Agent ID not found. Please authenticate." });
    }

    console.log("getVisaTravellers: Fetching travellers for agent", { agentId });
    const travellers = await VisaTravellers.findAll({
      include: [
        {
          model: VisaBookings,
          where: { agent_id: agentId },
          attributes: [],
        },
      ],
      attributes: [
        'id', 'visaApplicationId', 'aadhar_no', 'passport_number', 'passport_issue_date', 'passport_expiry_date',
        'first_name', 'surname', 'sex', 'marital_status', 'dob', 'place_of_birth', 'country_of_birth', 'mobile_number',
        'email', 'father_surname', 'father_given_name', 'father_dob', 'father_country_of_birth', 'mother_surname',
        'mother_given_name', 'mother_dob', 'mother_country_of_birth', 'spouse_surname', 'spouse_given_name', 'spouse_dob',
        'spouse_nationality', 'spouse_lives_with_you', 'spouse_travelling_with_you', 'number_of_children', 'children',
        'current_address', 'years_at_address', 'ownership_status', 'occupation', 'employment_type', 'company_details',
        'work_address', 'employer_phone', 'employer_email', 'additional_jobs', 'past_organizations', 'annual_income',
        'monthly_spending', 'has_travel_history', 'travel_history_entries', 'travelled_to_other_countries',
        'visas_last_10_years', 'has_visa_refusal', 'visa_refusal_reason', 'refused_entry', 'deported', 'createdAt', 'updatedAt'
      ],
      order: [['createdAt', 'DESC']],
    });

    console.log("getVisaTravellers: Fetched travellers", {
      count: travellers.length,
      travellers: travellers.map(t => ({
        id: t.id,
        first_name: t.first_name,
        surname: t.surname,
        passport_number: t.passport_number,
        email: t.email,
        createdAt: t.createdAt,
      })),
    });

    const formattedTravellers = travellers.map(traveller => ({
      id: traveller.id,
      visaApplicationId: traveller.visaApplicationId,
      aadhar_no: traveller.aadhar_no,
      passport_number: traveller.passport_number,
      passport_issue_date: traveller.passport_issue_date,
      passport_expiry_date: traveller.passport_expiry_date,
      first_name: traveller.first_name,
      surname: traveller.surname,
      sex: traveller.sex,
      marital_status: traveller.marital_status,
      dob: traveller.dob,
      place_of_birth: traveller.place_of_birth,
      country_of_birth: traveller.country_of_birth,
      mobile_number: traveller.mobile_number,
      email: traveller.email,
      father_surname: traveller.father_surname,
      father_given_name: traveller.father_given_name,
      father_dob: traveller.father_dob,
      father_country_of_birth: traveller.father_country_of_birth,
      mother_surname: traveller.mother_surname,
      mother_given_name: traveller.mother_given_name,
      mother_dob: traveller.mother_dob,
      mother_country_of_birth: traveller.mother_country_of_birth,
      spouse_surname: traveller.spouse_surname,
      spouse_given_name: traveller.spouse_given_name,
      spouse_dob: traveller.spouse_dob,
      spouse_nationality: traveller.spouse_nationality,
      spouse_lives_with_you: traveller.spouse_lives_with_you,
      spouse_travelling_with_you: traveller.spouse_travelling_with_you,
      number_of_children: traveller.number_of_children,
      children: traveller.children,
      current_address: traveller.current_address,
      years_at_address: traveller.years_at_address,
      ownership_status: traveller.ownership_status,
      occupation: traveller.occupation,
      employment_type: traveller.employment_type,
      company_details: traveller.company_details,
      work_address: traveller.work_address,
      employer_phone: traveller.employer_phone,
      employer_email: traveller.employer_email,
      additional_jobs: traveller.additional_jobs,
      past_organizations: traveller.past_organizations,
      annual_income: traveller.annual_income,
      monthly_spending: traveller.monthly_spending,
      has_travel_history: traveller.has_travel_history,
      travel_history_entries: traveller.travel_history_entries,
      travelled_to_other_countries: traveller.travelled_to_other_countries,
      visas_last_10_years: traveller.visas_last_10_years,
      has_visa_refusal: traveller.has_visa_refusal,
      visa_refusal_reason: traveller.visa_refusal_reason,
      refused_entry: traveller.refused_entry,
      deported: traveller.deported,
      createdAt: traveller.createdAt,
      updatedAt: traveller.updatedAt,
    }));

    res.status(200).json({
      message: "VisaTravellers fetched successfully",
      travellers: formattedTravellers,
    });
  } catch (error) {
    console.error("getVisaTravellers: Error", { error: error.message, stack: error.stack });
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

module.exports = { copyTravellerToApplicant, addVisaApplicant, deleteVisaApplicant, getVisaApplicants, getVisaTravellers };