import React, { useState, useEffect, useRef } from "react";
import { Toaster, toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Calendar, User, Phone, MapPin, Sparkles, CheckCircle, AlertCircle, X, Search } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import axios from "axios";
import { API_URL } from "../../../api/api";

const sections = [
  {
    key: "personal",
    label: "Personal Information",
    icon: User,
    required: ["first_name", "last_name", "dob", "gender"],
    fields: [
      "first_name",
      "last_name",
      "dob",
      "gender",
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
    icon: MapPin,
    required: ["nationality"],
    fields: ["place_of_birth", "country_of_birth", "nationality"],
  },
  {
    key: "contact",
    label: "Contact Information",
    icon: Phone,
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
        })),
  );
  const [activeAccordion, setActiveAccordion] = useState({});
  const [showValidation, setShowValidation] = useState(false);
  const [hasLargeGroups, setHasLargeGroups] = useState(false);
  const [largeGroupData, setLargeGroupData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTravellers, setSelectedTravellers] = useState({});
  const [selectedAppId, setSelectedAppId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const modalRef = useRef(null);

  const toggleAccordion = (travellerIndex, sectionKey) => {
    const key = `${travellerIndex}-${sectionKey}`;
    setActiveAccordion((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

   const validateField = (field, value) => {
    if (field === "passport_number" && value && value.length > 20) return "Passport number too long";
    if (field === "phone_no" && value && (value.length < 10 || value.length > 15))
      return "Phone number must be 10-15 digits";
    if ((field === "first_name" || field === "last_name") && value && !/^[A-Za-z\s]*$/.test(value))
      return "Only letters allowed";
    return null;
  };

  const handleChange = (index, field, value) => {
    const error = validateField(field, value);
    if (error) {
      toast.error(error);
      return;
    }

    const updated = [...travellers];
    updated[index] = { ...updated[index], [field]: value };
    setTravellers(updated);
  };

  const isSectionValid = (traveller, section) => {
    return section.required.every(
      (field) => traveller[field] !== undefined && traveller[field] !== "" && traveller[field] !== null,
    );
  };

   const generateSampleData = (index) => {
    const names = ["John", "Jane", "Alice", "Bob", "Charlie"];
    const surnames = ["Smith", "Johnson", "Williams", "Brown", "Jones"];
    const today = new Date();

    return {
      first_name: names[index % names.length],
      last_name: surnames[index % surnames.length],
      dob: new Date(1990 + index, index % 12, 15).toISOString().split("T")[0],
      gender: index % 2 === 0 ? "MALE" : "FEMALE",
      passport_number: `A${String(1000000 + index).padStart(7, "0")}`,
      passport_issue_date: new Date(today.getFullYear() - 2, 0, 1).toISOString().split("T")[0],
      passport_expiry_date: new Date(today.getFullYear() + 8, 11, 31).toISOString().split("T")[0],
      passport_place_of_issue: "Mumbai",
      passport_issuing_authority: "Passport Office",
      passport_type: "Ordinary",
      place_of_birth: "Mumbai",
      country_of_birth: "India",
      phone_no: `987654321${index}`,
      email_id: `traveller${index + 1}@example.com`,
      nationality: "Indian",
    };
  };

  const handleAutoFill = () => {
    const updatedTravellers = travellers.map((_, index) => generateSampleData(index));
    setTravellers(updatedTravellers);
    toast.success(`Auto-filled sample data for ${travellers.length} traveller(s)`);
  };

  const fetchLargeGroupApplications = async () => {
    console.log("fetchLargeGroupApplications: Starting");
    try {
      const response = await axios.get(`${API_URL}/api/visa/large-group-applications`, {
        withCredentials: true,
      });
      console.log(`fetchLargeGroupApplications: Fetched ${response.data.applications.length} applications`);
      setLargeGroupData(response.data.applications);
      setHasLargeGroups(response.data.applications.length > 0);
      if (response.data.applications.length > 0) {
        setSelectedAppId(response.data.applications[0].booking.applicationId);
      }
    } catch (err) {
      console.error("fetchLargeGroupApplications: Error", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      toast.error("Failed to fetch large group applications");
    }
  };

  const handleSelectTraveller = (traveller, appId, slotIndex) => {
    setSelectedTravellers((prev) => {
      const newSelections = { ...prev };
      if (slotIndex === "") {
        delete newSelections[traveller.id];
      } else {
        // Prevent assigning the same slot to multiple travellers
        Object.keys(newSelections).forEach((key) => {
          if (newSelections[key].slotIndex === slotIndex && key !== traveller.id) {
            delete newSelections[key];
          }
        });
        newSelections[traveller.id] = { ...traveller, applicationId: appId, slotIndex: parseInt(slotIndex) };
      }
      return newSelections;
    });
  };

    const handleFillSelected = () => {
    const selectedCount = Object.keys(selectedTravellers).length;
    if (selectedCount === 0) {
      toast.error("Please select at least one traveller");
      return;
    }

    const updatedTravellers = [...travellers];
    Object.values(selectedTravellers).forEach(({ slotIndex, ...traveller }) => {
      if (slotIndex >= 0 && slotIndex < numTravellers) {
        updatedTravellers[slotIndex] = {
          first_name: traveller.first_name || "",
          last_name: traveller.last_name || "",
          dob: traveller.dob || "",
          gender: traveller.gender || "",
          passport_number: traveller.passport_number || "",
          passport_issue_date: traveller.passport_issue_date || "",
          passport_expiry_date: traveller.passport_expiry_date || "",
          passport_place_of_issue: traveller.passport_place_of_issue || "",
          passport_issuing_authority: traveller.passport_issuing_authority || "",
          passport_type: traveller.passport_type || "",
          place_of_birth: traveller.place_of_birth || "",
          country_of_birth: traveller.country_of_birth || "",
          phone_no: traveller.phone_no || "",
          email_id: traveller.email_id || "",
          nationality: traveller.nationality || "",
        };
      }
    });

    setTravellers(updatedTravellers);
    setSelectedTravellers({});
    setSearchQuery("");
    setIsModalOpen(false);
    toast.success(`Auto-filled ${selectedCount} traveller(s)`);
  };

  const openModal = () => {
    setIsModalOpen(true);
    setSelectedTravellers({});
    setSearchQuery("");
    if (largeGroupData.length > 0 && !selectedAppId) {
      setSelectedAppId(largeGroupData[0].booking.applicationId);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTravellers({});
    setSearchQuery("");
    setSelectedAppId(largeGroupData.length > 0 ? largeGroupData[0].booking.applicationId : "");
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const filteredTravellers = () => {
    const selectedApp = largeGroupData.find((app) => app.booking.applicationId === selectedAppId);
    if (!selectedApp) return [];
    if (!searchQuery) return selectedApp.travellers;
    return selectedApp.travellers.filter((traveller) =>
      `${traveller.first_name} ${traveller.last_name}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );
  };

  useEffect(() => {
    fetchLargeGroupApplications();

    const handleEscape = (e) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };

    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        closeModal();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      modalRef.current?.focus();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isModalOpen]);

  const handleSubmit = () => {
    setShowValidation(true);

    const missingFields = travellers.some((traveller) =>
      sections.some((section) => !isSectionValid(traveller, section)),
    );

    if (missingFields) {
      toast.error("Please fill all required fields for all travellers");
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
        className="w-full p-3 sm:p-4 pl-10 sm:pl-12 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-4 focus:ring-orange-500/20 focus:border-orange-400 outline-none text-gray-700 bg-white cursor-pointer transition-all duration-300 hover:border-orange-300 text-sm sm:text-base"
      />
      <Calendar className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-orange-500 pointer-events-none" />
    </div>
  ));

  CustomDateInput.displayName = "CustomDateInput";

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 p-4 sm:p-6">
      <style>
        {`
          .react-datepicker {
            font-family: 'Inter', sans-serif;
            border: 2px solid #f97316;
            border-radius: 16px;
            background: #ffffff;
            box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
            padding: 16px;
          }
          .react-datepicker__triangle {
            display: none;
          }
          .react-datepicker__header {
            background: linear-gradient(135deg, #f97316, #fb923c);
            border-bottom: none;
            padding: 12px 0;
            border-radius: 12px;
          }
          .react-datepicker__current-month {
            font-size: 1.1rem;
            font-weight: 700;
            color: #ffffff;
          }
          .react-datepicker__day-name {
            color: #ffffff;
            font-weight: 600;
            font-size: 0.85rem;
          }
          .react-datepicker__day {
            color: #1f2937;
            transition: all 0.2s ease;
            border-radius: 8px;
            margin: 2px;
          }
          .react-datepicker__day:hover {
            background: #fed7aa;
            color: #7c2d12;
            transform: scale(1.05);
          }
          .react-datepicker__day--selected {
            background: #f97316;
            color: #ffffff;
            font-weight: 600;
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
            borderRadius: "16px",
            boxShadow: "0 25px 50px rgba(249, 115, 22, 0.15)",
            padding: "16px 20px",
          },
          success: { iconTheme: { primary: "#F97316", secondary: "white" } },
          error: { iconTheme: { primary: "#F97316", secondary: "white" } },
        }}
      />

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <motion.div
              ref={modalRef}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto"
              tabIndex={-1}
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 id="modal-title" className="text-xl font-bold text-gray-900">Select Travellers</h2>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </motion.button>
              </div>
              <div className="p-6 space-y-4">
                {/* Application Dropdown */}
                <div className="relative">
                  <select
                    value={selectedAppId}
                    onChange={(e) => {
                      setSelectedAppId(e.target.value);
                      setSearchQuery("");
                    }}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-orange-500/20 focus:border-orange-400 outline-none text-gray-700 bg-white transition-all duration-300 hover:border-orange-300 appearance-none text-sm"
                  >
                    {largeGroupData.length === 0 ? (
                      <option value="">No applications available</option>
                    ) : (
                      largeGroupData.map((app) => (
                        <option key={app.booking.applicationId} value={app.booking.applicationId}>
                          {app.booking.applicationId} ({app.booking.noOfTravellers} travellers)
                        </option>
                      ))
                    )}
                  </select>
                  <ArrowRight className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 rotate-90 pointer-events-none" />
                </div>

                {/* Search Bar */}
                {largeGroupData.length > 0 && (
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={handleSearch}
                      placeholder="Search travellers by name..."
                      className="w-full p-3 pl-10 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-orange-500/20 focus:border-orange-400 outline-none text-gray-700 bg-white transition-all duration-300 hover:border-orange-300 text-sm"
                    />
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-orange-500 pointer-events-none" />
                  </div>
                )}

                {/* Travellers List */}
                {largeGroupData.length === 0 ? (
                  <p className="text-gray-600 text-center">No large group applications found.</p>
                ) : filteredTravellers().length === 0 ? (
                  <p className="text-gray-600 text-center">No travellers found.</p>
                ) : (
                  <div className="space-y-2">
                    {filteredTravellers().map((traveller) => (
                      <div key={traveller.id} className="flex items-center gap-3 py-2">
                        <span className="text-gray-700 flex-1">{`${traveller.first_name} ${traveller.last_name}`}</span>
                        <div className="relative w-32">
                          <select
                            value={selectedTravellers[traveller.id]?.slotIndex || ""}
                            onChange={(e) => handleSelectTraveller(traveller, selectedAppId, e.target.value)}
                            className="w-full p-2 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-orange-500/20 focus:border-orange-400 outline-none text-gray-700 bg-white transition-all duration-300 hover:border-orange-300 appearance-none text-sm"
                          >
                            <option value="">Select Slot</option>
                            {Array.from({ length: numTravellers }, (_, i) => (
                              <option key={i} value={i} disabled={Object.values(selectedTravellers).some(t => t.slotIndex === i && t.id !== traveller.id)}>
                                Traveller {i + 1}
                              </option>
                            ))}
                          </select>
                          <ArrowRight className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 rotate-90 pointer-events-none" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {largeGroupData.length > 0 && (
                <div className="p-6 border-t border-gray-100 flex justify-end">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleFillSelected}
                    className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 font-semibold"
                  >
                    Fill Selected ({Object.keys(selectedTravellers).length})
                  </motion.button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto mb-6 sm:mb-8"
      >
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-orange-100 border border-orange-200 mb-3 sm:mb-4"
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 mr-2" />
              <span className="text-orange-700 font-medium text-xs sm:text-sm">Step 3 of 5</span>
            </motion.div>
            <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-2">Traveller Details</h1>
            <p className="text-base sm:text-xl text-gray-600">Please provide accurate information for all travellers</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAutoFill}
              className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 sm:px-6 py-3 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 font-semibold text-sm sm:text-base"
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              Auto Fill Sample Data
            </motion.button>
            {hasLargeGroups && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={openModal}
                className="w-full sm:w-auto bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 sm:px-6 py-3 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 font-semibold text-sm sm:text-base"
              >
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                Select Travellers
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Travellers */}
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {travellers.map((traveller, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.1, duration: 0.6 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
          >
            {/* Traveller Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 sm:p-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-xl sm:rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <User className="text-white w-6 h-6 sm:w-8 sm:h-8" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-2xl font-bold text-white">Traveller {index + 1}</h2>
                  <p className="text-orange-100 text-sm sm:text-base">
                    {traveller.first_name && traveller.last_name
                      ? `${traveller.first_name} ${traveller.last_name}`
                      : "Please fill in details"}
                  </p>
                </div>
              </div>
            </div>

            {/* Sections */}
            <div className="divide-y divide-gray-100">
              {sections.map((section) => {
                const sectionKey = `${index}-${section.key}`;
                const isOpen = activeAccordion[sectionKey];
                const isValid = isSectionValid(traveller, section);
                const Icon = section.icon;

                return (
                  <div key={section.key}>
                    {/* Section Header */}
                    <motion.button
                      onClick={() => toggleAccordion(index, section.key)}
                      className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 transition-colors duration-200"
                    >
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div
                          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center ${
                            isValid ? "bg-green-100" : showValidation ? "bg-red-100" : "bg-orange-100"
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 sm:w-6 sm:h-6 ${
                              isValid ? "text-green-600" : showValidation ? "text-red-600" : "text-orange-600"
                            }`}
                          />
                        </div>
                        <div className="text-left">
                          <h3 className="text-base sm:text-lg font-semibold text-gray-900">{section.label}</h3>
                          <p className="text-xs sm:text-sm text-gray-600">
                            {section.required.length} required field{section.required.length > 1 ? "s" : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 sm:gap-4">
                        {isValid ? (
                          <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 sm:px-4 py-1 sm:py-2 rounded-full">
                            <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                            <span className="text-xs sm:text-sm font-medium">Complete</span>
                          </div>
                        ) : showValidation ? (
                          <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 sm:px-4 py-1 sm:py-2 rounded-full">
                            <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                            <span className="text-xs sm:text-sm font-medium">Incomplete</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-orange-600 bg-orange-50 px-3 sm:px-4 py-1 sm:py-2 rounded-full">
                            <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                            <span className="text-xs sm:text-sm font-medium">In Progress</span>
                          </div>
                        )}

                        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                        </motion.div>
                      </div>
                    </motion.button>

                    {/* Section Content */}
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="px-4 sm:px-6 pb-4 sm:pb-6 bg-gray-50"
                        >
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 pt-4 sm:pt-6">
                {section.fields.map((field) => (
                  <div key={field} className="space-y-2">
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700">
                      {field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                      {section.required.includes(field) && <span className="text-red-500 ml-1">*</span>}
                    </label>

                    {field === "dob" ||
                    field === "passport_issue_date" ||
                    field === "passport_expiry_date" ? (
                      <DatePicker
                        selected={traveller[field] ? new Date(traveller[field]) : null}
                        onChange={(date) =>
                          handleChange(index, field, date ? date.toISOString().split("T")[0] : "")
                        }
                        dateFormat="yyyy-MM-dd"
                        maxDate={
                          field === "dob" || field === "passport_issue_date" ? new Date() : undefined
                        }
                        minDate={
                          field === "passport_expiry_date" && traveller.passport_issue_date
                            ? new Date(traveller.passport_issue_date)
                            : undefined
                        }
                        showYearDropdown
                        yearDropdownItemNumber={50}
                        scrollableYearDropdown
                        customInput={<CustomDateInput />}
                        required={section.required.includes(field)}
                        popperClassName="z-50"
                      />
                    ) : field === "gender" ? (
                      <div className="relative">
                        <select
                          value={traveller[field] || ""}
                          onChange={(e) => handleChange(index, field, e.target.value)}
                          className="w-full p-3 sm:p-4 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-4 focus:ring-orange-500/20 focus:border-orange-400 outline-none text-gray-700 bg-white transition-all duration-300 hover:border-orange-300 appearance-none text-sm sm:text-base"
                          required={section.required.includes(field)}
                        >
                          <option value="">Select Gender</option>
                          <option value="MALE">Male</option>
                          <option value="FEMALE">Female</option>
                          <option value="OTHER">Other</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-3 sm:px-4 pointer-events-none">
                          <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 rotate-90" />
                        </div>
                      </div>
                    ) : (
                      <input
                        type={field === "email_id" ? "email" : field === "phone_no" ? "tel" : "text"}
                        placeholder={`Enter ${field.replace(/_/g, " ").toLowerCase()}`}
                        value={traveller[field] || ""}
                        onChange={(e) => handleChange(index, field, e.target.value)}
                        className="w-full p-3 sm:p-4 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-4 focus:ring-orange-500/20 focus:border-orange-400 outline-none text-gray-700 placeholder-gray-400 bg-white transition-all duration-300 hover:border-orange-300 text-sm sm:text-base"
                        maxLength={
                          field === "passport_number"
                            ? 20
                            : field === "phone_no"
                              ? 15
                              : field === "email_id"
                                ? 100
                                : undefined
                        }
                        required={section.required.includes(field)}
                      />
                    )}
                  </div>
                ))}
              </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ))}

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="flex flex-col sm:flex-row justify-between items-center pt-6 sm:pt-8 gap-4"
        >
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleBack}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-300 hover:text-orange-600 px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold shadow-sm hover:shadow-md transition-all duration-300"
          >
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 rotate-180" />
            Back to Travellers
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            className="w-full sm:w-auto flex items-center justify-center gap-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 sm:px-10 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
          >
            Continue to Documents
            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default TravelDetails;