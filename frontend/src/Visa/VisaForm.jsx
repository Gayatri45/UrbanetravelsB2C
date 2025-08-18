import React, { useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { toast } from "react-hot-toast";
import axios from "axios";

const ApplicantForm = ({ setShowAddModal, fetchApplicants }) => {
  const [formLoading, setFormLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [newApplicant, setNewApplicant] = useState({
    first_name: "",
    surname: "",
    dob: "",
    sex: "",
    passport_number: "",
    passport_issue_date: "",
    passport_expiry_date: "",
    email: "",
    mobile_number: "",
    aadhar_no: "",
    marital_status: "",
    place_of_birth: "",
    country_of_birth: "",
    father_surname: "",
    father_given_name: "",
    father_dob: "",
    father_country_of_birth: "",
    mother_surname: "",
    mother_given_name: "",
    mother_dob: "",
    mother_country_of_birth: "",
    spouse_surname: "",
    spouse_given_name: "",
    spouse_dob: "",
    spouse_nationality: "",
    spouse_lives_with_you: false,
    spouse_travelling_with_you: false,
    number_of_children: 0,
    children: [],
    current_address: "",
    years_at_address: "",
    ownership_status: "",
    occupation: "",
    employment_type: "",
    company_details: "",
    work_address: "",
    employer_phone: "",
    employer_email: "",
    additional_jobs: "",
    past_organizations: "",
    annual_income: "",
    monthly_spending: "",
    has_travel_history: false,
    travel_history_entries: [],
    travelled_to_other_countries: "",
    visas_last_10_years: [],
    has_visa_refusal: false,
    visa_refusal_reason: "",
    refused_entry: false,
    deported: false,
  });

  const [childFields, setChildFields] = useState([{ name: "", dob: "", nationality: "" }]);
  const [travelFields, setTravelFields] = useState([{ country: "", entry_date: "", exit_date: "" }]);
  const [visaFields, setVisaFields] = useState([{ country: "", visa_type: "", issue_date: "" }]);

  const validateApplicant = (applicant) => {
    console.log("validateApplicant: Validating", applicant);
    const errors = {};
    const today = new Date();

    // Required fields
    const requiredFields = ["first_name", "surname", "dob", "sex"];
    requiredFields.forEach((field) => {
      if (!applicant[field]) {
        errors[field] = `${field.replace("_", " ")} is required`;
      }
    });

    // Date validations
    if (applicant.dob && new Date(applicant.dob) > today) {
      errors.dob = "Date of Birth cannot be in the future";
    }
    if (applicant.father_dob && new Date(applicant.father_dob) > today) {
      errors.father_dob = "Father's Date of Birth cannot be in the future";
    }
    if (applicant.mother_dob && new Date(applicant.mother_dob) > today) {
      errors.mother_dob = "Mother's Date of Birth cannot be in the future";
    }
    if (applicant.spouse_dob && new Date(applicant.spouse_dob) > today) {
      errors.spouse_dob = "Spouse's Date of Birth cannot be in the future";
    }
    if (applicant.passport_issue_date && new Date(applicant.passport_issue_date) > today) {
      errors.passport_issue_date = "Passport Issue Date cannot be in the future";
    }
    if (applicant.passport_expiry_date && new Date(applicant.passport_expiry_date) < today) {
      errors.passport_expiry_date = "Passport Expiry Date cannot be in the past";
    }

    // Format validations
    if (applicant.aadhar_no && !/^\d{12}$/.test(applicant.aadhar_no)) {
      errors.aadhar_no = "Aadhar Number must be exactly 12 digits";
    }
    if (applicant.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicant.email)) {
      errors.email = "Invalid email format";
    }
    if (applicant.mobile_number && !/^\+?\d{10,12}$/.test(applicant.mobile_number)) {
      errors.mobile_number = "Mobile Number must be 10-12 digits";
    }
    if (applicant.employer_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicant.employer_email)) {
      errors.employer_email = "Invalid employer email format";
    }
    if (applicant.employer_phone && !/^\+?\d{10,12}$/.test(applicant.employer_phone)) {
      errors.employer_phone = "Employer Phone must be 10-12 digits";
    }
    if (applicant.years_at_address && (isNaN(parseInt(applicant.years_at_address)) || parseInt(applicant.years_at_address) < 0)) {
      errors.years_at_address = "Years at Address must be a valid number";
    }
    if (applicant.annual_income && (isNaN(parseFloat(applicant.annual_income)) || parseFloat(applicant.annual_income) < 0)) {
      errors.annual_income = "Annual Income must be a valid number";
    }
    if (applicant.monthly_spending && (isNaN(parseFloat(applicant.monthly_spending)) || parseFloat(applicant.monthly_spending) < 0)) {
      errors.monthly_spending = "Monthly Spending must be a valid number";
    }

    // Children validation
    if (applicant.number_of_children && isNaN(parseInt(applicant.number_of_children))) {
      errors.number_of_children = "Number of Children must be a valid number";
    } else if (parseInt(applicant.number_of_children) !== applicant.children.length) {
      errors.number_of_children = "Number of Children must match the number of child entries";
    }
    applicant.children.forEach((child, index) => {
      if (!child.name) errors[`child_name_${index}`] = `Child ${index + 1} name is required`;
      if (!child.dob) errors[`child_dob_${index}`] = `Child ${index + 1} DOB is required`;
      if (child.dob && new Date(child.dob) > today) {
        errors[`child_dob_${index}`] = `Child ${index + 1} DOB cannot be in the future`;
      }
      if (!child.nationality) errors[`child_nationality_${index}`] = `Child ${index + 1} nationality is required`;
    });

    // Travel history validation
    applicant.travel_history_entries.forEach((entry, index) => {
      if (!entry.country) errors[`travel_country_${index}`] = `Travel ${index + 1} country is required`;
      if (!entry.entry_date) errors[`travel_entry_date_${index}`] = `Travel ${index + 1} entry date is required`;
      if (!entry.exit_date) errors[`travel_exit_date_${index}`] = `Travel ${index + 1} exit date is required`;
      if (entry.entry_date && new Date(entry.entry_date) > today) {
        errors[`travel_entry_date_${index}`] = `Travel ${index + 1} entry date cannot be in the future`;
      }
      if (entry.exit_date && new Date(entry.exit_date) > today) {
        errors[`travel_exit_date_${index}`] = `Travel ${index + 1} exit date cannot be in the future`;
      }
    });

    // Visa history validation
    applicant.visas_last_10_years.forEach((visa, index) => {
      if (!visa.country) errors[`visa_country_${index}`] = `Visa ${index + 1} country is required`;
      if (!visa.visa_type) errors[`visa_type_${index}`] = `Visa ${index + 1} type is required`;
      if (!visa.issue_date) errors[`visa_issue_date_${index}`] = `Visa ${index + 1} issue date is required`;
      if (visa.issue_date && new Date(visa.issue_date) > today) {
        errors[`visa_issue_date_${index}`] = `Visa ${index + 1} issue date cannot be in the future`;
      }
    });

    // Visa refusal reason
    if (applicant.has_visa_refusal && !applicant.visa_refusal_reason) {
      errors.visa_refusal_reason = "Visa Refusal Reason is required if Has Visa Refusal is true";
    }

    return Object.keys(errors).length > 0 ? errors : null;
  };

  const handleAddApplicant = async (e) => {
    e.preventDefault();
    console.log("handleAddApplicant: Form submitted", { newApplicant });
    setFormLoading(true);
    setErrors({});

    const applicantToSubmit = {
      ...newApplicant,
      children: JSON.stringify(newApplicant.children),
      travel_history_entries: JSON.stringify(newApplicant.travel_history_entries),
      visas_last_10_years: JSON.stringify(newApplicant.visas_last_10_years),
    };

    const validationErrors = validateApplicant(newApplicant);
    if (validationErrors) {
      console.error("handleAddApplicant: Validation failed", validationErrors);
      setErrors(validationErrors);
      toast.error("Please fix the form errors.");
      setFormLoading(false);
      return;
    }

    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        console.error("handleAddApplicant: Missing auth details");
        throw new Error("Authentication details missing");
      }

      console.log("handleAddApplicant: Sending POST /api/visa/applicants", {
        payload: { applicant: applicantToSubmit },
        headers: { Authorization: `Bearer ${authToken}`, "x-agent-unique-key": agentUniqueKey },
      });
      const response = await axios.post(
        "http://localhost:3000/api/visa/applicants",
        { applicant: applicantToSubmit },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "x-agent-unique-key": agentUniqueKey,
          },
        }
      );
      console.log("handleAddApplicant: Response received", response.data);
      toast.success("Applicant added successfully!");
      setShowAddModal(false);
      setNewApplicant({
        first_name: "",
        surname: "",
        dob: "",
        sex: "",
        passport_number: "",
        passport_issue_date: "",
        passport_expiry_date: "",
        email: "",
        mobile_number: "",
        aadhar_no: "",
        marital_status: "",
        place_of_birth: "",
        country_of_birth: "",
        father_surname: "",
        father_given_name: "",
        father_dob: "",
        father_country_of_birth: "",
        mother_surname: "",
        mother_given_name: "",
        mother_dob: "",
        mother_country_of_birth: "",
        spouse_surname: "",
        spouse_given_name: "",
        spouse_dob: "",
        spouse_nationality: "",
        spouse_lives_with_you: false,
        spouse_travelling_with_you: false,
        number_of_children: 0,
        children: [],
        current_address: "",
        years_at_address: "",
        ownership_status: "",
        occupation: "",
        employment_type: "",
        company_details: "",
        work_address: "",
        employer_phone: "",
        employer_email: "",
        additional_jobs: "",
        past_organizations: "",
        annual_income: "",
        monthly_spending: "",
        has_travel_history: false,
        travel_history_entries: [],
        travelled_to_other_countries: "",
        visas_last_10_years: [],
        has_visa_refusal: false,
        visa_refusal_reason: "",
        refused_entry: false,
        deported: false,
      });
      setChildFields([{ name: "", dob: "", nationality: "" }]);
      setTravelFields([{ country: "", entry_date: "", exit_date: "" }]);
      setVisaFields([{ country: "", visa_type: "", issue_date: "" }]);
      fetchApplicants();
    } catch (err) {
      console.error("handleAddApplicant: Error", {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      const errorMessage =
        err.response?.data?.error ||
        err.message ||
        "Failed to add applicant. Please try again.";
      toast.error(errorMessage);
    } finally {
      setFormLoading(false);
      console.log("handleAddApplicant: Completed");
    }
  };

  const handleChildChange = (index, field, value) => {
    const updatedChildren = [...childFields];
    updatedChildren[index][field] = value;
    setChildFields(updatedChildren);
    setNewApplicant({ ...newApplicant, children: updatedChildren, number_of_children: updatedChildren.length });
  };

  const addChildField = () => {
    setChildFields([...childFields, { name: "", dob: "", nationality: "" }]);
  };

  const removeChildField = (index) => {
    if (childFields.length > 1) {
      const updatedChildren = childFields.filter((_, i) => i !== index);
      setChildFields(updatedChildren);
      setNewApplicant({ ...newApplicant, children: updatedChildren, number_of_children: updatedChildren.length });
    }
  };

  const handleTravelChange = (index, field, value) => {
    const updatedTravels = [...travelFields];
    updatedTravels[index][field] = value;
    setTravelFields(updatedTravels);
    setNewApplicant({ ...newApplicant, travel_history_entries: updatedTravels });
  };

  const addTravelField = () => {
    setTravelFields([...travelFields, { country: "", entry_date: "", exit_date: "" }]);
  };

  const removeTravelField = (index) => {
    if (travelFields.length > 1) {
      const updatedTravels = travelFields.filter((_, i) => i !== index);
      setTravelFields(updatedTravels);
      setNewApplicant({ ...newApplicant, travel_history_entries: updatedTravels });
    }
  };

  const handleVisaChange = (index, field, value) => {
    const updatedVisas = [...visaFields];
    updatedVisas[index][field] = value;
    setVisaFields(updatedVisas);
    setNewApplicant({ ...newApplicant, visas_last_10_years: updatedVisas });
  };

  const addVisaField = () => {
    setVisaFields([...visaFields, { country: "", visa_type: "", issue_date: "" }]);
  };

  const removeVisaField = (index) => {
    if (visaFields.length > 1) {
      const updatedVisas = visaFields.filter((_, i) => i !== index);
      setVisaFields(updatedVisas);
      setNewApplicant({ ...newApplicant, visas_last_10_years: updatedVisas });
    }
  };

  return (
    <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowAddModal(false)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-boxdark rounded-2xl shadow-2xl max-w-5xl w-full max-h-[calc(100vh-80px)] overflow-y-auto scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-gray-100 dark:scrollbar-track-boxdark mt-20 mb-20"
        onClick={(e) => e.stopPropagation()}
      >
        <style>
          {`
            .scrollbar-thin {
              scrollbar-width: thin;
            }
            .scrollbar-thin::-webkit-scrollbar {
              width: 8px;
            }
            .scrollbar-thin::-webkit-scrollbar-thumb {
              background-color: #3b82f6;
              border-radius: 4px;
            }
            .scrollbar-thin::-webkit-scrollbar-track {
              background-color: #f1f1f1;
            }
            .dark .scrollbar-thin::-webkit-scrollbar-track {
              background-color: #1a2226;
            }
          `}
        </style>
        <div className="flex justify-between items-center p-6 bg-blue-500 text-white rounded-t-2xl">
          <h2 className="text-2xl font-bold">Add New Applicant</h2>
          <button onClick={() => setShowAddModal(false)} className="hover:text-gray-200">
            <X className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleAddApplicant} className="p-6 space-y-8">
          <div>
            <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-4">Personal Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">First Name *</label>
                <input
                  type="text"
                  value={newApplicant.first_name}
                  onChange={(e) => setNewApplicant({ ...newApplicant, first_name: e.target.value })}
                  className={`w-full border ${errors.first_name ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter first name"
                  required
                />
                {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Surname *</label>
                <input
                  type="text"
                  value={newApplicant.surname}
                  onChange={(e) => setNewApplicant({ ...newApplicant, surname: e.target.value })}
                  className={`w-full border ${errors.surname ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter surname"
                  required
                />
                {errors.surname && <p className="text-red-500 text-xs mt-1">{errors.surname}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Date of Birth *</label>
                <input
                  type="date"
                  value={newApplicant.dob}
                  onChange={(e) => setNewApplicant({ ...newApplicant, dob: e.target.value })}
                  className={`w-full border ${errors.dob ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  required
                />
                {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Sex *</label>
                <select
                  value={newApplicant.sex}
                  onChange={(e) => setNewApplicant({ ...newApplicant, sex: e.target.value })}
                  className={`w-full border ${errors.sex ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  required
                >
                  <option value="">Select Sex</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                {errors.sex && <p className="text-red-500 text-xs mt-1">{errors.sex}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Marital Status</label>
                <select
                  value={newApplicant.marital_status}
                  onChange={(e) => setNewApplicant({ ...newApplicant, marital_status: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Marital Status</option>
                  <option value="SINGLE">Single</option>
                  <option value="MARRIED">Married</option>
                  <option value="DIVORCED">Divorced</option>
                  <option value="WIDOWED">Widowed</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Aadhar Number</label>
                <input
                  type="text"
                  value={newApplicant.aadhar_no}
                  onChange={(e) => setNewApplicant({ ...newApplicant, aadhar_no: e.target.value })}
                  className={`w-full border ${errors.aadhar_no ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter 12-digit Aadhar number"
                />
                {errors.aadhar_no && <p className="text-red-500 text-xs mt-1">{errors.aadhar_no}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Passport Number</label>
                <input
                  type="text"
                  value={newApplicant.passport_number}
                  onChange={(e) => setNewApplicant({ ...newApplicant, passport_number: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter passport number"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Passport Issue Date</label>
                <input
                  type="date"
                  value={newApplicant.passport_issue_date}
                  onChange={(e) => setNewApplicant({ ...newApplicant, passport_issue_date: e.target.value })}
                  className={`w-full border ${errors.passport_issue_date ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                {errors.passport_issue_date && <p className="text-red-500 text-xs mt-1">{errors.passport_issue_date}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Passport Expiry Date</label>
                <input
                  type="date"
                  value={newApplicant.passport_expiry_date}
                  onChange={(e) => setNewApplicant({ ...newApplicant, passport_expiry_date: e.target.value })}
                  className={`w-full border ${errors.passport_expiry_date ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                {errors.passport_expiry_date && <p className="text-red-500 text-xs mt-1">{errors.passport_expiry_date}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Place of Birth</label>
                <input
                  type="text"
                  value={newApplicant.place_of_birth}
                  onChange={(e) => setNewApplicant({ ...newApplicant, place_of_birth: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter place of birth"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Country of Birth</label>
                <input
                  type="text"
                  value={newApplicant.country_of_birth}
                  onChange={(e) => setNewApplicant({ ...newApplicant, country_of_birth: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter country of birth"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Email</label>
                <input
                  type="email"
                  value={newApplicant.email}
                  onChange={(e) => setNewApplicant({ ...newApplicant, email: e.target.value })}
                  className={`w-full border ${errors.email ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter email"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Mobile Number</label>
                <input
                  type="text"
                  value={newApplicant.mobile_number}
                  onChange={(e) => setNewApplicant({ ...newApplicant, mobile_number: e.target.value })}
                  className={`w-full border ${errors.mobile_number ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter mobile number"
                />
                {errors.mobile_number && <p className="text-red-500 text-xs mt-1">{errors.mobile_number}</p>}
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-4">Family Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Father's Given Name</label>
                <input
                  type="text"
                  value={newApplicant.father_given_name}
                  onChange={(e) => setNewApplicant({ ...newApplicant, father_given_name: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter father's given name"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Father's Surname</label>
                <input
                  type="text"
                  value={newApplicant.father_surname}
                  onChange={(e) => setNewApplicant({ ...newApplicant, father_surname: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter father's surname"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Father's DOB</label>
                <input
                  type="date"
                  value={newApplicant.father_dob}
                  onChange={(e) => setNewApplicant({ ...newApplicant, father_dob: e.target.value })}
                  className={`w-full border ${errors.father_dob ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                {errors.father_dob && <p className="text-red-500 text-xs mt-1">{errors.father_dob}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Father's Country of Birth</label>
                <input
                  type="text"
                  value={newApplicant.father_country_of_birth}
                  onChange={(e) => setNewApplicant({ ...newApplicant, father_country_of_birth: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter father's country of birth"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Mother's Given Name</label>
                <input
                  type="text"
                  value={newApplicant.mother_given_name}
                  onChange={(e) => setNewApplicant({ ...newApplicant, mother_given_name: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter mother's given name"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Mother's Surname</label>
                <input
                  type="text"
                  value={newApplicant.mother_surname}
                  onChange={(e) => setNewApplicant({ ...newApplicant, mother_surname: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter mother's surname"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Mother's DOB</label>
                <input
                  type="date"
                  value={newApplicant.mother_dob}
                  onChange={(e) => setNewApplicant({ ...newApplicant, mother_dob: e.target.value })}
                  className={`w-full border ${errors.mother_dob ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                {errors.mother_dob && <p className="text-red-500 text-xs mt-1">{errors.mother_dob}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Mother's Country of Birth</label>
                <input
                  type="text"
                  value={newApplicant.mother_country_of_birth}
                  onChange={(e) => setNewApplicant({ ...newApplicant, mother_country_of_birth: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter mother's country of birth"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Spouse's Given Name</label>
                <input
                  type="text"
                  value={newApplicant.spouse_given_name}
                  onChange={(e) => setNewApplicant({ ...newApplicant, spouse_given_name: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter spouse's given name"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Spouse's Surname</label>
                <input
                  type="text"
                  value={newApplicant.spouse_surname}
                  onChange={(e) => setNewApplicant({ ...newApplicant, spouse_surname: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter spouse's surname"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Spouse's DOB</label>
                <input
                  type="date"
                  value={newApplicant.spouse_dob}
                  onChange={(e) => setNewApplicant({ ...newApplicant, spouse_dob: e.target.value })}
                  className={`w-full border ${errors.spouse_dob ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                {errors.spouse_dob && <p className="text-red-500 text-xs mt-1">{errors.spouse_dob}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Spouse's Nationality</label>
                <input
                  type="text"
                  value={newApplicant.spouse_nationality}
                  onChange={(e) => setNewApplicant({ ...newApplicant, spouse_nationality: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter spouse's nationality"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Spouse Lives With You</label>
                <input
                  type="checkbox"
                  checked={newApplicant.spouse_lives_with_you}
                  onChange={(e) => setNewApplicant({ ...newApplicant, spouse_lives_with_you: e.target.checked })}
                  className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Spouse Travelling With You</label>
                <input
                  type="checkbox"
                  checked={newApplicant.spouse_travelling_with_you}
                  onChange={(e) => setNewApplicant({ ...newApplicant, spouse_travelling_with_you: e.target.checked })}
                  className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Children</label>
                {childFields.map((child, index) => (
                  <div key={index} className="border border-gray-300 dark:border-gray-600 rounded-md p-4 mb-2">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-sm font-semibold text-gray-800 dark:text-white">Child {index + 1}</h4>
                      {childFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeChildField(index)}
                          className="text-red-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-xs text-gray-600 dark:text-gray-300 block mb-1">Name</label>
                        <input
                          type="text"
                          value={child.name}
                          onChange={(e) => handleChildChange(index, "name", e.target.value)}
                          className={`w-full border ${errors[`child_name_${index}`] ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-3 py-1 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                          placeholder="Enter child's name"
                        />
                        {errors[`child_name_${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`child_name_${index}`]}</p>}
                      </div>
                      <div>
                        <label className="text-xs text-gray-600 dark:text-gray-300 block mb-1">DOB</label>
                        <input
                          type="date"
                          value={child.dob}
                          onChange={(e) => handleChildChange(index, "dob", e.target.value)}
                          className={`w-full border ${errors[`child_dob_${index}`] ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-3 py-1 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        />
                        {errors[`child_dob_${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`child_dob_${index}`]}</p>}
                      </div>
                      <div>
                        <label className="text-xs text-gray-600 dark:text-gray-300 block mb-1">Nationality</label>
                        <input
                          type="text"
                          value={child.nationality}
                          onChange={(e) => handleChildChange(index, "nationality", e.target.value)}
                          className={`w-full border ${errors[`child_nationality_${index}`] ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-3 py-1 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                          placeholder="Enter nationality"
                        />
                        {errors[`child_nationality_${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`child_nationality_${index}`]}</p>}
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addChildField}
                  className="mt-2 px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                >
                  Add Child
                </button>
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-4">Address and Employment</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Current Address</label>
                <textarea
                  value={newApplicant.current_address}
                  onChange={(e) => setNewApplicant({ ...newApplicant, current_address: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter current address"
                  rows="3"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Years at Address</label>
                <input
                  type="number"
                  value={newApplicant.years_at_address}
                  onChange={(e) => setNewApplicant({ ...newApplicant, years_at_address: e.target.value })}
                  className={`w-full border ${errors.years_at_address ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter years at address"
                  min="0"
                />
                {errors.years_at_address && <p className="text-red-500 text-xs mt-1">{errors.years_at_address}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Ownership Status</label>
                <select
                  value={newApplicant.ownership_status}
                  onChange={(e) => setNewApplicant({ ...newApplicant, ownership_status: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Ownership Status</option>
                  <option value="OWNED">Owned</option>
                  <option value="RENTED">Rented</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Occupation</label>
                <input
                  type="text"
                  value={newApplicant.occupation}
                  onChange={(e) => setNewApplicant({ ...newApplicant, occupation: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter occupation"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Employment Type</label>
                <select
                  value={newApplicant.employment_type}
                  onChange={(e) => setNewApplicant({ ...newApplicant, employment_type: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Employment Type</option>
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="SELF_EMPLOYED">Self Employed</option>
                  <option value="UNEMPLOYED">Unemployed</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Company Details</label>
                <textarea
                  value={newApplicant.company_details}
                  onChange={(e) => setNewApplicant({ ...newApplicant, company_details: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter company details"
                  rows="3"
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Work Address</label>
                <textarea
                  value={newApplicant.work_address}
                  onChange={(e) => setNewApplicant({ ...newApplicant, work_address: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter work address"
                  rows="3"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Employer Phone</label>
                <input
                  type="text"
                  value={newApplicant.employer_phone}
                  onChange={(e) => setNewApplicant({ ...newApplicant, employer_phone: e.target.value })}
                  className={`w-full border ${errors.employer_phone ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter employer phone"
                />
                {errors.employer_phone && <p className="text-red-500 text-xs mt-1">{errors.employer_phone}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Employer Email</label>
                <input
                  type="email"
                  value={newApplicant.employer_email}
                  onChange={(e) => setNewApplicant({ ...newApplicant, employer_email: e.target.value })}
                  className={`w-full border ${errors.employer_email ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter employer email"
                />
                {errors.employer_email && <p className="text-red-500 text-xs mt-1">{errors.employer_email}</p>}
              </div>
              <div className="col-span-2">
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Additional Jobs</label>
                <textarea
                  value={newApplicant.additional_jobs}
                  onChange={(e) => setNewApplicant({ ...newApplicant, additional_jobs: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter additional jobs"
                  rows="3"
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Past Organizations</label>
                <textarea
                  value={newApplicant.past_organizations}
                  onChange={(e) => setNewApplicant({ ...newApplicant, past_organizations: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter past organizations"
                  rows="3"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Annual Income</label>
                <input
                  type="number"
                  value={newApplicant.annual_income}
                  onChange={(e) => setNewApplicant({ ...newApplicant, annual_income: e.target.value })}
                  className={`w-full border ${errors.annual_income ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter annual income"
                  min="0"
                />
                {errors.annual_income && <p className="text-red-500 text-xs mt-1">{errors.annual_income}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Monthly Spending</label>
                <input
                  type="number"
                  value={newApplicant.monthly_spending}
                  onChange={(e) => setNewApplicant({ ...newApplicant, monthly_spending: e.target.value })}
                  className={`w-full border ${errors.monthly_spending ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter monthly spending"
                  min="0"
                />
                {errors.monthly_spending && <p className="text-red-500 text-xs mt-1">{errors.monthly_spending}</p>}
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-4">Travel History</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Has Travel History</label>
                <input
                  type="checkbox"
                  checked={newApplicant.has_travel_history}
                  onChange={(e) => setNewApplicant({ ...newApplicant, has_travel_history: e.target.checked })}
                  className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
              </div>
              {newApplicant.has_travel_history && (
                <div className="col-span-2">
                  <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Travel History Entries</label>
                  {travelFields.map((travel, index) => (
                    <div key={index} className="border border-gray-300 dark:border-gray-600 rounded-md p-4 mb-2">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-sm font-semibold text-gray-800 dark:text-white">Travel {index + 1}</h4>
                        {travelFields.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeTravelField(index)}
                            className="text-red-500 hover:text-red-600"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-xs text-gray-600 dark:text-gray-300 block mb-1">Country</label>
                          <input
                            type="text"
                            value={travel.country}
                            onChange={(e) => handleTravelChange(index, "country", e.target.value)}
                            className={`w-full border ${errors[`travel_country_${index}`] ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-3 py-1 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                            placeholder="Enter country"
                          />
                          {errors[`travel_country_${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`travel_country_${index}`]}</p>}
                        </div>
                        <div>
                          <label className="text-xs text-gray-600 dark:text-gray-300 block mb-1">Entry Date</label>
                          <input
                            type="date"
                            value={travel.entry_date}
                            onChange={(e) => handleTravelChange(index, "entry_date", e.target.value)}
                            className={`w-full border ${errors[`travel_entry_date_${index}`] ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-3 py-1 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                          />
                          {errors[`travel_entry_date_${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`travel_entry_date_${index}`]}</p>}
                        </div>
                        <div>
                          <label className="text-xs text-gray-600 dark:text-gray-300 block mb-1">Exit Date</label>
                          <input
                            type="date"
                            value={travel.exit_date}
                            onChange={(e) => handleTravelChange(index, "exit_date", e.target.value)}
                            className={`w-full border ${errors[`travel_exit_date_${index}`] ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-3 py-1 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                          />
                          {errors[`travel_exit_date_${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`travel_exit_date_${index}`]}</p>}
                        </div>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addTravelField}
                    className="mt-2 px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                  >
                    Add Travel Entry
                  </button>
                </div>
              )}
              <div className="col-span-2">
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Travelled to Other Countries</label>
                <input
                  type="text"
                  value={newApplicant.travelled_to_other_countries}
                  onChange={(e) => setNewApplicant({ ...newApplicant, travelled_to_other_countries: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter countries travelled to"
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Visas in Last 10 Years</label>
                {visaFields.map((visa, index) => (
                  <div key={index} className="border border-gray-300 dark:border-gray-600 rounded-md p-4 mb-2">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-sm font-semibold text-gray-800 dark:text-white">Visa {index + 1}</h4>
                      {visaFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVisaField(index)}
                          className="text-red-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-xs text-gray-600 dark:text-gray-300 block mb-1">Country</label>
                        <input
                          type="text"
                          value={visa.country}
                          onChange={(e) => handleVisaChange(index, "country", e.target.value)}
                          className={`w-full border ${errors[`visa_country_${index}`] ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-3 py-1 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                          placeholder="Enter country"
                        />
                        {errors[`visa_country_${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`visa_country_${index}`]}</p>}
                      </div>
                      <div>
                        <label className="text-xs text-gray-600 dark:text-gray-300 block mb-1">Visa Type</label>
                        <input
                          type="text"
                          value={visa.visa_type}
                          onChange={(e) => handleVisaChange(index, "visa_type", e.target.value)}
                          className={`w-full border ${errors[`visa_type_${index}`] ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-3 py-1 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                          placeholder="Enter visa type"
                        />
                        {errors[`visa_type_${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`visa_type_${index}`]}</p>}
                      </div>
                      <div>
                        <label className="text-xs text-gray-600 dark:text-gray-300 block mb-1">Issue Date</label>
                        <input
                          type="date"
                          value={visa.issue_date}
                          onChange={(e) => handleVisaChange(index, "issue_date", e.target.value)}
                          className={`w-full border ${errors[`visa_issue_date_${index}`] ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-3 py-1 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        />
                        {errors[`visa_issue_date_${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`visa_issue_date_${index}`]}</p>}
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addVisaField}
                  className="mt-2 px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                >
                  Add Visa Entry
                </button>
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Has Visa Refusal</label>
                <input
                  type="checkbox"
                  checked={newApplicant.has_visa_refusal}
                  onChange={(e) => setNewApplicant({ ...newApplicant, has_visa_refusal: e.target.checked })}
                  className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Visa Refusal Reason</label>
                <textarea
                  value={newApplicant.visa_refusal_reason}
                  onChange={(e) => setNewApplicant({ ...newApplicant, visa_refusal_reason: e.target.value })}
                  className={`w-full border ${errors.visa_refusal_reason ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md px-4 py-2 bg-white dark:bg-boxdark text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter visa refusal reason"
                  rows="3"
                  disabled={!newApplicant.has_visa_refusal}
                />
                {errors.visa_refusal_reason && <p className="text-red-500 text-xs mt-1">{errors.visa_refusal_reason}</p>}
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Refused Entry</label>
                <input
                  type="checkbox"
                  checked={newApplicant.refused_entry}
                  onChange={(e) => setNewApplicant({ ...newApplicant, refused_entry: e.target.checked })}
                  className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-300 block mb-1">Deported</label>
                <input
                  type="checkbox"
                  checked={newApplicant.deported}
                  onChange={(e) => setNewApplicant({ ...newApplicant, deported: e.target.checked })}
                  className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-4 border-t border-gray-200 dark:border-gray-700 pt-6">
            <button
              type="button"
              onClick={() => {
                console.log("Cancel button clicked");
                setShowAddModal(false);
              }}
              className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {formLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-white mr-2"></div>
                  Adding...
                </div>
              ) : (
                "Add Applicant"
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default ApplicantForm;