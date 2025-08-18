import React, { useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { ArrowRight, Calendar } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const sections = [
  {
    key: "personal",
    label: "Personal Information",
    required: ["first_name", "last_name", "dob", "gender"],
    fields: [
      "first_name",
      "last_name",
      "dob",
      "gender",
      "aadhar_no",
      "passport_number",
      "passport_issue_date",
      "passport_expiry_date",
      "passport_place_of_issue",
      "passport_issuing_authority",
      "passport_type",
    ],
  },
  {
    key: "birth",
    label: "Birth Information",
    required: ["nationality"],
    fields: ["place_of_birth", "country_of_birth", "nationality"],
  },
  {
    key: "contact",
    label: "Contact Information",
    required: ["phone_no", "email_id"],
    fields: ["phone_no", "email_id"],
  },
];

const TravelDetails = ({ numTravellers, onNext, prevData, handleBack }) => {
  const [travellers, setTravellers] = useState(
    prevData && prevData.length === numTravellers
      ? prevData
      : Array.from({ length: numTravellers }, () => ({
          first_name: "",
          last_name: "",
          dob: "",
          gender: "",
          aadhar_no: "",
          passport_number: "",
          passport_issue_date: "",
          passport_expiry_date: "",
          passport_place_of_issue: "",
          passport_issuing_authority: "",
          passport_type: "",
          place_of_birth: "",
          country_of_birth: "",
          phone_no: "",
          email_id: "",
          nationality: "",
        }))
  );
  const [openSection, setOpenSection] = useState(null);

  const toggleSection = (key) => {
    setOpenSection(openSection === key ? null : key);
  };

  const validateDOB = (dob) => {
    if (!dob) return false; // Required field
    const today = new Date();
    const selectedDate = new Date(dob);
    return selectedDate < today;
  };

  const validatePassportDates = (issueDate, expiryDate) => {
    if (!issueDate || !expiryDate) return true;
    const issue = new Date(issueDate);
    const expiry = new Date(expiryDate);
    const diffMonths = (expiry - issue) / (1000 * 60 * 60 * 24 * 30.42);
    return diffMonths >= 6 && issue < new Date();
  };

  const handleChange = (index, field, value) => {
    if (field === "aadhar_no" && value.length > 12) {
      toast.error("Aadhar number must be exactly 12 digits");
      return;
    }
    if (field === "passport_number" && value && value.length > 20) {
      toast.error("Passport number must be 20 characters or less");
      return;
    }
    if (field === "phone_no" && value.length > 15) {
      toast.error("Phone number must be 10-15 digits");
      return;
    }
    if (field === "email_id" && value && !/^[^\s@]{0,100}@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error("Please enter a valid email address (max 100 characters)");
      return;
    }
    if (field === "passport_type" && value.length > 50) {
      toast.error("Passport type must be 50 characters or less");
      return;
    }
    if (field === "nationality" && value && (!/^[A-Za-z\s]*$/.test(value) || value.length > 100)) {
      toast.error("Nationality must contain only letters and spaces, and be 100 characters or less");
      return;
    }
    if (field === "first_name" || field === "last_name") {
      if (value && !/^[A-Za-z\s]*$/.test(value)) {
        toast.error(`${field.replace(/_/g, " ")} must contain only letters`);
        return;
      }
    }
    if (field === "dob" && value && !validateDOB(value)) {
      toast.error("Date of birth must be in the past");
      return;
    }
    if (field === "passport_issue_date" || field === "passport_expiry_date") {
      const updated = [...travellers];
      updated[index] = { ...updated[index], [field]: value };
      const { passport_issue_date, passport_expiry_date } = updated[index];
      if (
        passport_issue_date &&
        passport_expiry_date &&
        !validatePassportDates(passport_issue_date, passport_expiry_date)
      ) {
        toast.error("Passport expiry date must be at least 6 months after issue date and issue date must be in the past");
        return;
      }
      setTravellers(updated);
      return;
    }
    const updated = [...travellers];
    updated[index] = { ...updated[index], [field]: value };
    setTravellers(updated);
  };

  const isSectionValid = (traveller, requiredFields) => {
    return requiredFields.every(
      (field) =>
        traveller[field] !== undefined &&
        traveller[field] !== "" &&
        traveller[field] !== null
    );
  };

  const generateSampleData = (index) => {
    const today = new Date();
    const dob = new Date(today.getFullYear() - 30 - index, Math.floor(Math.random() * 11 + 1), Math.floor(Math.random() * 28 + 1))
      .toISOString()
      .split("T")[0];
    const issueDate = new Date(today.getFullYear() - 1, Math.floor(Math.random() * 11), Math.floor(Math.random() * 28 + 1))
      .toISOString()
      .split("T")[0];
    const expiryDate = new Date(today.getFullYear() + 4, Math.floor(Math.random() * 11), Math.floor(Math.random() * 28 + 1))
      .toISOString()
      .split("T")[0];
    const aadharNo = `1234${String(index + 1).padStart(8, "0")}`;
    const passportNo = `A${String(1000000 + index).padStart(7, "0")}`;
    const email = `traveller${index + 1}@example.com`;
    return {
      first_name: `John${index + 1}`,
      last_name: `Doe${index + 1}`,
      dob,
      gender: index % 2 === 0 ? "MALE" : "FEMALE",
      aadhar_no: aadharNo,
      passport_number: passportNo,
      passport_issue_date: issueDate,
      passport_expiry_date: expiryDate,
      passport_place_of_issue: "Mumbai",
      passport_issuing_authority: "Passport Office",
      passport_type: "Ordinary",
      place_of_birth: "Mumbai",
      country_of_birth: "India",
      phone_no: `987654321${index}`,
      email_id: email,
      nationality: "Indian",
    };
  };

  const handleAutoFill = () => {
    const updatedTravellers = travellers.map((_, index) => generateSampleData(index));
    setTravellers(updatedTravellers);
    if (!toast.isActive("auto-fill-success")) {
      toast.success(`Auto-filled details for ${travellers.length} traveller(s)`, {
        id: "auto-fill-success",
      });
    }
  };

  const handleSubmit = () => {
    const missingFields = travellers.some((traveller) =>
      sections.some((section) => !isSectionValid(traveller, section.required))
    );
    if (missingFields) {
      toast.error("Please fill all required fields (First Name, Last Name, Date of Birth, Gender, Phone Number, Email ID, Nationality) for all travellers");
      return;
    }
    onNext({ travellers });
  };

  const CustomDateInput = React.forwardRef(({ value, onClick }, ref) => (
    <div className="relative w-full">
      <input
        value={value || ""}
        onClick={onClick}
        readOnly
        ref={ref}
        placeholder="Select date"
        className="p-3 border border-orange-200 rounded-lg w-full focus:ring-2 focus:ring-orange-500 outline-none text-gray-700 placeholder-gray-400"
      />
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-orange-600">
        <Calendar size={18} />
      </div>
    </div>
  ));

  CustomDateInput.displayName = "CustomDateInput";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-full mx-auto bg-orange-50 p-6"
    >
      <style>
        {`
          .react-datepicker {
            font-family: 'Arial', sans-serif;
            border: 2px solid #f97316;
            border-radius: 12px;
            background: #ffffff;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
            width: 320px;
            padding: 8px;
          }
          .react-datepicker__triangle {
            display: none;
          }
          .react-datepicker__header {
            background: #f97316;
            border-bottom: none;
            padding: 8px 0;
            border-radius: 12px 12px 0 0;
          }
          .react-datepicker__current-month {
            font-size: 1.1rem;
            font-weight: 700;
            color: #ffffff;
          }
          .react-datepicker__day-name {
            font-size: 0.9rem;
            color: #ffffff;
            font-weight: 600;
            width: 36px;
            line-height: 36px;
            margin-bottom: 4px;
          }
          .react-datepicker__day {
            font-size: 1rem;
            width: 36px;
            line-height: 36px;
            color: #1f2937;
            transition: all 0.2s ease;
            border-radius: 8px;
          }
          .react-datepicker__day:hover {
            background: #fed7aa;
            color: #7c2d12;
            border-radius: 8px;
          }
          .react-datepicker__day--selected,
          .react-datepicker__day--keyboard-selected {
            background: #f97316;
            color: #ffffff;
            border-radius: 8px;
            font-weight: 600;
          }
          .react-datepicker__day--disabled {
            color: #d1d5db;
            cursor: not-allowed;
            background: #f3f4f6;
          }
          .react-datepicker__navigation-icon::before {
            border-color: #ffffff;
            border-width: 3px 3px 0 0;
            width: 12px;
            height: 12px;
            top: 10px;
          }
        `}
      </style>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "white",
            color: "#111827",
            border: "1px solid #F97316",
          },
          success: { iconTheme: { primary: "#F97316", secondary: "white" } },
          error: { iconTheme: { primary: "#F97316", secondary: "white" } },
        }}
      />
      <div className="flex justify-between items-center mb-6">
        <motion.h3
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-2xl font-bold text-gray-900"
        >
          Step 3.1: Traveller Details
        </motion.h3>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleAutoFill}
          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
        >
          Auto Fill All Travellers
        </motion.button>
      </div>
      {travellers.map((traveller, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + index * 0.1, duration: 0.6 }}
          className="mb-8 bg-white rounded-xl shadow-md border border-orange-200 w-full"
        >
          <h4 className="p-4 bg-orange-50 text-lg font-semibold text-gray-900 border-b border-orange-200">
            Traveller {index + 1}
          </h4>
          {sections.map(({ key, label, required, fields }) => {
            const valid = isSectionValid(traveller, required);
            return (
              <div key={key} className="border-b border-orange-200 last:border-b-0">
                <button
                  onClick={() => toggleSection(`${key}-${index}`)}
                  className="w-full flex justify-between items-center p-4 bg-orange-50 hover:bg-orange-100 text-left text-gray-900 font-medium transition-colors duration-200"
                >
                  <span>{label}</span>
                  {valid ? (
                    <svg
                      className="w-5 h-5 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-5 h-5 text-red-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  )}
                </button>
                {openSection === `${key}-${index}` && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.3 }}
                    className="p-6 bg-orange-50 space-y-6"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {fields.map((field) => (
                        <div key={field}>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {field
                              .replace(/_/g, " ")
                              .replace(/\b\w/g, (c) => c.toUpperCase())}
                            {required.includes(field) && <span className="text-red-500">*</span>}
                          </label>
                          {field === "dob" ||
                          field === "passport_issue_date" ||
                          field === "passport_expiry_date" ? (
                            <DatePicker
                              selected={traveller[field] ? new Date(traveller[field]) : null}
                              onChange={(date) =>
                                handleChange(
                                  index,
                                  field,
                                  date ? date.toISOString().split("T")[0] : ""
                                )
                              }
                              dateFormat="yyyy-MM-dd"
                              maxDate={
                                field === "dob" || field === "passport_issue_date"
                                  ? new Date()
                                  : undefined
                              }
                              minDate={
                                field === "passport_expiry_date" && traveller.passport_issue_date
                                  ? new Date(
                                      new Date(traveller.passport_issue_date).setMonth(
                                        new Date(traveller.passport_issue_date).getMonth() + 6
                                      )
                                    )
                                  : undefined
                              }
                              showYearDropdown
                              yearDropdownItemNumber={100}
                              scrollableYearDropdown
                              customInput={<CustomDateInput />}
                              required={required.includes(field)}
                            />
                          ) : field === "gender" ? (
                            <select
                              value={traveller[field] || ""}
                              onChange={(e) => handleChange(index, field, e.target.value)}
                              className="p-3 border border-orange-200 rounded-lg w-full focus:ring-2 focus:ring-orange-500 outline-none shadow-sm transition-all duration-200 text-gray-700 placeholder-gray-400"
                              required={required.includes(field)}
                            >
                              <option value="">Select Gender</option>
                              <option value="MALE">Male</option>
                              <option value="FEMALE">Female</option>
                              <option value="OTHER">Other</option>
                            </select>
                          ) : (
                            <input
                              type={
                                field === "email_id"
                                  ? "email"
                                  : field === "phone_no"
                                  ? "tel"
                                  : "text"
                              }
                              placeholder={`Enter ${field
                                .replace(/_/g, " ")
                                .toLowerCase()}`}
                              value={traveller[field] || ""}
                              onChange={(e) => handleChange(index, field, e.target.value)}
                              className="p-3 border border-orange-200 rounded-lg w-full focus:ring-2 focus:ring-orange-500 outline-none shadow-sm transition-all duration-200 text-gray-700 placeholder-gray-400"
                              maxLength={
                                field === "aadhar_no"
                                  ? 12
                                  : field === "passport_number"
                                  ? 20
                                  : field === "phone_no"
                                  ? 15
                                  : field === "email_id"
                                  ? 100
                                  : field === "passport_type"
                                  ? 50
                                  : field === "nationality"
                                  ? 100
                                  : undefined
                              }
                              required={required.includes(field)}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            );
          })}
        </motion.div>
      ))}
      <div className="flex justify-end gap-4 mt-8">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleBack}
          className="bg-white border-2 border-orange-500 text-orange-500 hover:bg-orange-50 px-6 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
        >
          Back
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
        >
          Next <ArrowRight size={18} />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default TravelDetails;