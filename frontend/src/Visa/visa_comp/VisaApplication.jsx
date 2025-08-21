
import React, { useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import TravelDetails from "./Steps/TravelDetails";
import UploadDocuments from "./Steps/UploadDocuments";
import {
  CheckCircle,
  ArrowRight,
  Upload,
  Calendar,
  Users,
  FileText,
  CreditCard,
  Sparkles,
  AlertCircle,
  Star,
  Shield,
  Zap,
  Globe,
  User,
  ChevronDown,
} from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const VisaApplication = ({
  onSubmit,
  applicationId,
  visaTypeId,
  selectedVisaType,
  countryCode,
  countryName,
  numTravellers: initialNumTravellers,
  status,
  processingType,
  obmv = false,
  premiumLounge = false,
  prevData,
  handleBackStep,
}) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    date: prevData?.date || "",
    numTravellers: initialNumTravellers || 1,
    travellers: prevData?.travellers?.length
      ? prevData.travellers
      : Array.from({ length: initialNumTravellers || 1 }, () => ({
          first_name: "",
          last_name: "",
          dob: "",
          gender: "",
          passport_number: "",
          passport_issue_date: "",
          passport_expiry_date: "",
          place_of_birth: "",
          country_of_birth: "",
          phone_no: "",
          email_id: "",
          nationality: "",
          passport_place_of_issue: "",
          passport_issuing_authority: "",
          passport_type: "",
          photo: null,
        })),
    documents: prevData?.documents || {},
    applicationFees: prevData?.applicationFees || 0,
  });

  const validateDate = (date) => {
    const today = new Date();
    const selectedDate = new Date(date);
    const thirtyDaysFromNow = new Date(today.setDate(today.getDate() + 30));
    return selectedDate >= thirtyDaysFromNow;
  };

  const calculateTotalFee = () => {
    const { applicationFees, numTravellers } = formData;
    let total = (applicationFees || 0) * numTravellers;
    if (obmv) total += 1000 * numTravellers; // Example fee for OBMV
    if (premiumLounge) total += 2000 * numTravellers; // Example fee for Premium Lounge
    return Math.round(total);
  };

  const handleNumTravellersChange = (value) => {
    const num = Number.parseInt(value) || 1;
    if (num < 1 || num > 10) {
      toast.error("Number of travellers must be between 1 and 10");
      return;
    }
    const newTravellers = Array.from(
      { length: num },
      (_, i) =>
        formData.travellers[i] || {
          first_name: "",
          last_name: "",
          dob: "",
          gender: "",
          passport_number: "",
          passport_issue_date: "",
          passport_expiry_date: "",
          place_of_birth: "",
          country_of_birth: "",
          phone_no: "",
          email_id: "",
          nationality: "",
          passport_place_of_issue: "",
          passport_issuing_authority: "",
          passport_type: "",
          photo: null,
        },
    );
    const newDocuments = {};
    for (let i = 0; i < num; i++) {
      newDocuments[i] = formData.documents[i] || {};
    }
    setFormData({ ...formData, numTravellers: num, travellers: newTravellers, documents: newDocuments });
  };

  const handleNext = (data) => {
    if (step === 1 && !formData.date) {
      toast.error("Please select a travel date.");
      return;
    }
    if (step === 1 && !validateDate(formData.date)) {
      toast.error("Travel date must be at least 30 days from today.");
      return;
    }
    if (step === 2 && !formData.numTravellers) {
      toast.error("Please select the number of travellers.");
      return;
    }
    if (step === 3) {
      const invalid = data.travellers.some((t) =>
        ["first_name", "last_name", "dob", "gender", "phone_no", "email_id", "nationality"].some(
          (field) => !t[field] || t[field].toString().trim() === "",
        ),
      );
      if (invalid) {
        toast.error("Please fill all required traveller details.");
        return;
      }
    }
    if (step === 4) {
      const missingDocs = formData.travellers.some((_, index) => {
        const docs = data.documents[index] || {};
        return !(docs.passport_photo_front && docs.passport_photo_back && docs.photo);
      });
      if (missingDocs) {
        toast.error("Please upload all required documents for each traveller.");
        return;
      }
    }

    setFormData((prev) => ({
      ...prev,
      ...data,
      travellers: data.travellers || prev.travellers,
      documents: data.documents || prev.documents,
    }));

    if (step < 5) {
      setStep(step + 1);
      toast.success(`Step ${step} completed successfully!`);
    } else {
      const formDataToSubmit = {
        agentUniqueKey: prevData?.agentUniqueKey || "",
        applicationId: applicationId || "",
        countryId: prevData?.countryId || "",
        visaTypeId: visaTypeId || "",
        countryName: countryName || "",
        typeOfVisa: selectedVisaType || "",
        noOfTravellers: formData.numTravellers,
        visaDate: formData.date,
        travellers: formData.travellers.map((traveller) => ({
          first_name: traveller.first_name,
          last_name: traveller.last_name,
          dob: traveller.dob,
          gender: traveller.gender,
          passport_number: traveller.passport_number || null,
          passport_issue_date: traveller.passport_issue_date || null,
          passport_expiry_date: traveller.passport_expiry_date || null,
          place_of_birth: traveller.place_of_birth || null,
          country_of_birth: traveller.country_of_birth || null,
          phone_no: traveller.phone_no,
          email_id: traveller.email_id,
          nationality: traveller.nationality,
          passport_place_of_issue: traveller.passport_place_of_issue || null,
          passport_issuing_authority: traveller.passport_issuing_authority || null,
          passport_type: traveller.passport_type || null,
          photo: traveller.photo || null,
          encryption_iv: null,
        })),
        applicationFees: formData.applicationFees,
        processingType: processingType || "Standard",
        obmv: obmv || false,
        premiumLounge: premiumLounge || false,
        documents: data.documents || formData.documents,
        status: status || "Pending",
      };
      onSubmit(formDataToSubmit);
    }
  };

  const handleBack = () => {
    if (step === 1) {
      handleBackStep();
    } else {
      setStep(step - 1);
    }
  };

  const CustomInput = React.forwardRef(({ value, onClick }, ref) => (
    <div className="relative w-full">
      <input
        value={value || ""}
        onClick={onClick}
        readOnly
        ref={ref}
        placeholder="Select travel date"
        className="w-full p-4 sm:p-6 pl-12 sm:pl-14 text-base sm:text-lg border-2 border-gray-200 rounded-xl sm:rounded-2xl focus:ring-4 focus:ring-orange-500/20 focus:border-orange-400 outline-none text-gray-800 bg-white transition-all duration-300 hover:border-orange-300 shadow-sm cursor-pointer font-medium"
      />
      <div className="absolute inset-y-0 left-0 flex items-center pl-4 sm:pl-5 text-orange-500 pointer-events-none">
        <Calendar size={20} className="sm:w-6 sm:h-6" />
      </div>
    </div>
  ));

  CustomInput.displayName = "CustomInput";

  const steps = [
    { id: 1, title: "Travel Date", desc: "Choose your travel date", icon: Calendar },
    { id: 2, title: "Travellers", desc: "Number of travellers", icon: Users },
    { id: 3, title: "Personal Details", desc: "Enter traveller information", icon: User },
    { id: 4, title: "Documents", desc: "Upload required documents", icon: Upload },
    { id: 5, title: "Review & Submit", desc: "Review and submit application", icon: CheckCircle },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100">
      <style>
        {`
          .react-datepicker {
            font-family: 'Inter', sans-serif;
            border: 2px solid #f97316;
            border-radius: 20px;
            background: #ffffff;
            box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
            padding: 20px;
            z-index: 10000 !important;
          }
          .react-datepicker__triangle {
            display: none;
          }
          .react-datepicker__header {
            background: linear-gradient(135deg, #f97316, #fb923c);
            border-bottom: none;
            padding: 15px 0;
            border-radius: 15px;
          }
          .react-datepicker__current-month {
            font-size: 1.2rem;
            font-weight: 700;
            color: #ffffff;
          }
          .react-datepicker__day-name {
            font-size: 0.9rem;
            color: #ffffff;
            font-weight: 600;
            width: 40px;
            line-height: 40px;
            margin-bottom: 8px;
          }
          .react-datepicker__day {
            font-size: 1rem;
            width: 40px;
            line-height: 40px;
            color: #1f2937;
            transition: all 0.2s ease;
            border-radius: 12px;
            margin: 2px;
          }
          .react-datepicker__day:hover {
            background: #fed7aa;
            color: #7c2d12;
            border-radius: 12px;
            transform: scale(1.1);
          }
          .react-datepicker__day--selected,
          .react-datepicker__day--keyboard-selected {
            background: #f97316;
            color: #ffffff;
            border-radius: 12px;
            font-weight: 600;
            transform: scale(1.1);
          }
          .react-datepicker__day--disabled {
            color: #d1d5db;
            cursor: not-allowed;
            background: #f3f4f6;
          }
          .react-datepicker__day--disabled:hover {
            background: #f3f4f6;
            color: #d1d5db;
            transform: none;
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

      <div className="relative overflow-hidden py-8 sm:py-12">
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-32 h-32 sm:w-40 sm:h-40 bg-orange-200/30 rounded-full blur-3xl"></div>
          <div className="absolute top-20 right-20 w-40 h-40 sm:w-60 sm:h-60 bg-orange-300/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8 sm:mb-12"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-orange-100 border border-orange-200 mb-4 sm:mb-6"
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 mr-2" />
              <span className="text-orange-700 font-medium text-xs sm:text-sm">Secure Application Process</span>
            </motion.div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-3 sm:mb-4">
              Visa Application for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">
                {countryName}
              </span>
            </h1>

            {applicationId && (
              <div className="inline-flex items-center px-4 sm:px-6 py-2 sm:py-3 bg-white rounded-xl sm:rounded-2xl shadow-lg border border-orange-100">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 mr-2" />
                <span className="text-gray-700 font-medium text-sm sm:text-base">Application ID: {applicationId}</span>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8 sm:mb-12"
          >
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl border border-white/20 p-4 sm:p-8">
              <div className="block sm:hidden">
                <div className="space-y-4">
                  {steps.map((stepItem, index) => {
                    const Icon = stepItem.icon;
                    const isActive = step === stepItem.id;
                    const isCompleted = step > stepItem.id;

                    return (
                      <div
                        key={stepItem.id}
                        className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 ${
                          isActive
                            ? "bg-orange-50 border-orange-200 shadow-sm"
                            : isCompleted
                              ? "bg-green-50 border-green-200 shadow-sm"
                              : "bg-white border-gray-200"
                        }`}
                      >
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                            isActive
                              ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg"
                              : isCompleted
                                ? "bg-green-100 text-green-600"
                                : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          {isCompleted ? <CheckCircle className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                        </div>
                        <div className="flex-1">
                          <h3
                            className={`font-semibold text-sm ${
                              isActive ? "text-orange-600" : isCompleted ? "text-green-600" : "text-gray-500"
                            }`}
                          >
                            {stepItem.title}
                          </h3>
                          <p className="text-xs text-gray-500">{stepItem.desc}</p>
                          {(isActive || isCompleted) && (
                            <div className={`text-xs mt-1 ${isActive ? "text-orange-600" : "text-green-600"}`}>
                              {isActive ? "In progress..." : "Completed"}
                            </div>
                          )}
                        </div>
                        {isCompleted && <CheckCircle className="text-green-500 w-5 h-5" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="hidden sm:block">
                <div className="grid grid-cols-5 gap-4">
                  {steps.map((stepItem, index) => {
                    const Icon = stepItem.icon;
                    const isActive = step === stepItem.id;
                    const isCompleted = step > stepItem.id;

                    return (
                      <div key={stepItem.id} className="relative">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 mb-3 ${
                              isActive
                                ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg scale-110"
                                : isCompleted
                                  ? "bg-green-100 text-green-600"
                                  : "bg-gray-100 text-gray-400"
                            }`}
                          >
                            {isCompleted ? <CheckCircle className="w-8 h-8" /> : <Icon className="w-8 h-8" />}
                          </div>
                          <div className="text-center">
                            <h3
                              className={`font-semibold text-sm ${
                                isActive ? "text-orange-600" : isCompleted ? "text-green-600" : "text-gray-500"
                              }`}
                            >
                              {stepItem.title}
                            </h3>
                            <p className="text-xs text-gray-500">{stepItem.desc}</p>
                          </div>
                        </div>

                        {index < steps.length - 1 && (
                          <div className="absolute top-8 left-16 w-min h-0.5 bg-gray-200">
                            <div
                              className={`h-full transition-all duration-500 ${
                                step > stepItem.id ? "bg-green-400" : "bg-gray-200"
                              }`}
                              style={{ width: step > stepItem.id ? "100%" : "0%" }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-20">
        <div className="grid lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="sticky top-8 space-y-4 sm:space-y-6">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-gray-100 p-4 sm:p-6"
              >
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center gap-2">
                  <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500" />
                  <span className="text-sm sm:text-base">Application Summary</span>
                </h3>

                <div className="space-y-3 sm:space-y-4">
                  {[
                    {
                      label: "Select Date",
                      icon: Calendar,
                      detail: formData.date ? new Date(formData.date).toLocaleDateString() : "",
                    },
                    {
                      label: "Number of Travellers",
                      icon: ChevronDown,
                      detail: formData.numTravellers ? `${formData.numTravellers} traveller(s)` : "",
                    },
                    {
                      label: "Traveller Details",
                      icon: ChevronDown,
                      detail: formData.travellers?.[0]?.first_name ? `${formData.travellers.length} traveller(s)` : "",
                    },
                    {
                      label: "Upload Documents",
                      icon: CheckCircle,
                      detail: Object.keys(formData.documents).length
                        ? `${Object.keys(formData.documents).length} traveller(s) with documents`
                        : "",
                    },
                  ].map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={index}
                        className={`flex flex-col gap-1 p-3 sm:p-4 rounded-lg border transition-all duration-300 ${
                          step === index + 1
                            ? "bg-orange-50 border-orange-200 shadow-sm"
                            : step > index + 1
                              ? "bg-white border-green-100 shadow-sm"
                              : "bg-white border-gray-200"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center rounded-full text-xs sm:text-sm ${
                              step >= index + 1
                                ? "bg-orange-500 text-white"
                                : "bg-white border border-gray-400 text-gray-700"
                            }`}
                          >
                            {step > index + 1 ? <CheckCircle size={14} /> : <Icon size={14} />}
                          </span>
                          <div className="flex-1">
                            <span
                              className={`text-xs sm:text-sm ${step === index + 1 ? "font-semibold text-gray-900" : "text-gray-700"}`}
                            >
                              {item.label}
                            </span>
                            {item.detail && <p className="text-xs text-gray-500 mt-1">{item.detail}</p>}
                          </div>
                          {step > index + 1 && <CheckCircle className="ml-auto text-green-500" size={16} />}
                        </div>
                        {(step === index + 1 || step > index + 1) && (
                          <div className={`text-xs mt-1 ${step === index + 1 ? "text-orange-600" : "text-green-600"}`}>
                            {step === index + 1 ? "In progress..." : "Completed"}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-gray-100 p-4 sm:p-6"
              >
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500" />
                  <span className="text-sm sm:text-base">Fee Breakdown</span>
                </h3>

                <div className="space-y-2 sm:space-y-3">
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span>Service Charges:</span>
                    <span className="font-semibold">
                      ₹{(formData.applicationFees * formData.numTravellers).toLocaleString()}
                    </span>
                  </div>
                  {obmv && (
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span>OBMV Fee:</span>
                      <span className="font-semibold">₹{(1000 * formData.numTravellers).toLocaleString()}</span>
                    </div>
                  )}
                  {premiumLounge && (
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span>Premium Lounge Fee:</span>
                      <span className="font-semibold">₹{(2000 * formData.numTravellers).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="border-t pt-2 sm:pt-3">
                    <div className="flex justify-between font-bold text-orange-600 text-sm sm:text-base">
                      <span>Total:</span>
                      <span>₹{calculateTotalFee().toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl sm:rounded-3xl border border-orange-200 p-4 sm:p-6"
              >
                <div className="space-y-3 sm:space-y-4">
                  {[
                    { icon: Shield, text: "Bank-level Security", color: "text-green-600" },
                    { icon: Zap, text: "Fast Processing", color: "text-blue-600" },
                    { icon: Star, text: "98% Success Rate", color: "text-yellow-600" },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div
                        className={`w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-white flex items-center justify-center ${item.color}`}
                      >
                        <item.icon className="w-3 h-3 sm:w-4 sm:h-4" />
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-gray-700">{item.text}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>

          <div className="lg:col-span-3 order-1 lg:order-2">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
            >
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-6 sm:p-8"
                  >
                    <div className="text-center mb-6 sm:mb-8">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-orange-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Select Travel Date</h2>
                      <p className="text-gray-600">When are you planning to travel?</p>
                    </div>

                    <div className="max-w-2xl mx-auto">
                      <div className="bg-orange-50 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-orange-200 mb-6 sm:mb-8">
                        <div className="flex items-center gap-3 mb-3 sm:mb-4">
                          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600" />
                          <h3 className="font-semibold text-orange-900 text-sm sm:text-base">Important Notice</h3>
                        </div>
                        <p className="text-orange-700 text-xs sm:text-sm">
                          Your travel date must be at least 30 days from today to allow sufficient processing time.
                        </p>
                      </div>

                      <DatePicker
                        selected={formData.date ? new Date(formData.date) : null}
                        onChange={(date) => setFormData({ ...formData, date: date.toISOString().split("T")[0] })}
                        minDate={new Date(new Date().setDate(new Date().getDate() + 30))}
                        dateFormat="yyyy-MM-dd"
                        customInput={<CustomInput />}
                        popperClassName="z-[10000]"
                        showPopperArrow={false}
                      />

                      {formData.date && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-4 sm:mt-6 p-3 sm:p-4 bg-green-50 rounded-xl sm:rounded-2xl border border-green-200"
                        >
                          <div className="flex items-center gap-3">
                            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                            <div>
                              <h4 className="font-semibold text-green-900 text-sm sm:text-base">
                                Travel Date Selected
                              </h4>
                              <p className="text-xs sm:text-sm text-green-700">
                                {new Date(formData.date).toLocaleDateString("en-US", {
                                  weekday: "long",
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-6 sm:p-8"
                  >
                    <div className="text-center mb-6 sm:mb-8">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-orange-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Users className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Number of Travellers</h2>
                      <p className="text-gray-600">How many people will be traveling?</p>
                    </div>

                    <div className="max-w-2xl mx-auto">
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <motion.button
                            key={num}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleNumTravellersChange(num)}
                            className={`p-4 sm:p-6 rounded-xl sm:rounded-2xl border-2 transition-all duration-300 ${
                              formData.numTravellers === num
                                ? "border-orange-500 bg-orange-50 text-orange-600"
                                : "border-gray-200 hover:border-orange-300 hover:bg-orange-50"
                            }`}
                          >
                            <div className="text-center">
                              <div className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">{num}</div>
                              <div className="text-xs sm:text-sm">{num === 1 ? "Traveller" : "Travellers"}</div>
                            </div>
                          </motion.button>
                        ))}
                      </div>

                      <div className="text-center">
                        <select
                          value={formData.numTravellers}
                          onChange={(e) => handleNumTravellersChange(e.target.value)}
                          className="p-3 sm:p-4 border-2 border-gray-200 rounded-xl sm:rounded-2xl focus:ring-4 focus:ring-orange-500/20 focus:border-orange-400 outline-none text-gray-700 bg-white font-medium text-sm sm:text-base"
                        >
                          {[...Array(10).keys()].map((i) => (
                            <option key={i + 1} value={i + 1}>
                              {i + 1} {i === 0 ? "Traveller" : "Travellers"}
                            </option>
                          ))}
                        </select>
                      </div>

                      {formData.numTravellers && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-4 sm:mt-6 p-3 sm:p-4 bg-green-50 rounded-xl sm:rounded-2xl border border-green-200"
                        >
                          <div className="flex items-center gap-3">
                            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                            <div>
                              <h4 className="font-semibold text-green-900 text-sm sm:text-base">Travellers Selected</h4>
                              <p className="text-xs sm:text-sm text-green-700">
                                Application for {formData.numTravellers}{" "}
                                {formData.numTravellers === 1 ? "person" : "people"}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <TravelDetails
                      numTravellers={formData.numTravellers}
                      onNext={handleNext}
                      prevData={formData.travellers}
                      handleBack={handleBack}
                    />
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <UploadDocuments
                      numTravellers={formData.numTravellers}
                      onNext={handleNext}
                      prevData={formData.documents}
                      handleBack={handleBack}
                    />
                  </motion.div>
                )}

                {step === 5 && (
                  <motion.div
                    key="step5"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-6 sm:p-8"
                  >
                    <div className="text-center mb-6 sm:mb-8">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Review & Submit</h2>
                      <p className="text-gray-600">Please review your application before submitting</p>
                    </div>

                    <div className="space-y-6 sm:space-y-8">
                      <div className="bg-gray-50 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">Application Summary</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                          <div>
                            <label className="text-xs sm:text-sm font-medium text-gray-500">Travel Date</label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">
                              {formData.date ? new Date(formData.date).toLocaleDateString() : "Not selected"}
                            </p>
                          </div>
                          <div>
                            <label className="text-xs sm:text-sm font-medium text-gray-500">Number of Travellers</label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">{formData.numTravellers}</p>
                          </div>
                          <div>
                            <label className="text-xs sm:text-sm font-medium text-gray-500">Visa Type</label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">{selectedVisaType}</p>
                          </div>
                          <div>
                            <label className="text-xs sm:text-sm font-medium text-gray-500">Processing Type</label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">{processingType}</p>
                          </div>
                          <div>
                            <label className="text-xs sm:text-sm font-medium text-gray-500">Additional Services</label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">
                              {obmv && "OBMV, "} {premiumLounge && "Premium Lounge"}
                              {!obmv && !premiumLounge && "None"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4 sm:space-y-6">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900">Traveller Details</h3>
                        {formData.travellers.map((traveller, index) => (
                          <div key={index} className="bg-gray-50 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                            <h4 className="font-semibold text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">
                              Traveller {index + 1}
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                              <div>
                                <label className="text-xs sm:text-sm font-medium text-gray-500">Name</label>
                                <p className="font-semibold text-gray-900 text-sm sm:text-base">
                                  {traveller.first_name} {traveller.last_name}
                                </p>
                              </div>
                              <div>
                                <label className="text-xs sm:text-sm font-medium text-gray-500">Email</label>
                                <p className="font-semibold text-gray-900 text-sm sm:text-base">{traveller.email_id}</p>
                              </div>
                              <div>
                                <label className="text-xs sm:text-sm font-medium text-gray-500">Phone</label>
                                <p className="font-semibold text-gray-900 text-sm sm:text-base">{traveller.phone_no}</p>
                              </div>
                              <div>
                                <label className="text-xs sm:text-sm font-medium text-gray-500">Nationality</label>
                                <p className="font-semibold text-gray-900 text-sm sm:text-base">
                                  {traveller.nationality}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="bg-green-50 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-green-200">
                        <div className="flex items-center gap-3 mb-3 sm:mb-4">
                          <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                          <h3 className="text-lg sm:text-xl font-bold text-green-900">Documents Verified</h3>
                        </div>
                        <p className="text-green-700 text-sm sm:text-base">
                          All required documents have been uploaded and verified by our AI system.
                        </p>
                      </div>

                      <div className="bg-orange-50 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-orange-200">
                        <h3 className="text-lg sm:text-xl font-bold text-orange-900 mb-4">Final Payment Summary</h3>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm sm:text-base">
                            <span>Service Charges:</span>
                            <span className="font-bold">
                              ₹{(formData.applicationFees * formData.numTravellers).toLocaleString()}
                            </span>
                          </div>
                          {obmv && (
                            <div className="flex justify-between text-sm sm:text-base">
                              <span>OBMV Fee:</span>
                              <span className="font-bold">₹{(1000 * formData.numTravellers).toLocaleString()}</span>
                            </div>
                          )}
                          {premiumLounge && (
                            <div className="flex justify-between text-sm sm:text-base">
                              <span>Premium Lounge Fee:</span>
                              <span className="font-bold">₹{(2000 * formData.numTravellers).toLocaleString()}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-sm sm:text-base">
                            <span>Total:</span>
                            <span className="font-bold">₹{calculateTotalFee().toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs sm:text-sm text-orange-700">
                            <span>Processing Time:</span>
                            <span>
                              {processingType === "SuperPriority"
                                ? "2-5 business days"
                                : processingType === "Priority"
                                ? "5-10 business days"
                                : "15-30 business days"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {step !== 3 && step !== 4 && (
                <div className="p-4 sm:p-8 border-t border-gray-100 bg-gray-50">
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleBack}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-300 hover:text-orange-600 px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold shadow-sm hover:shadow-md transition-all duration-300"
                    >
                      <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 rotate-180" />
                      Back
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleNext(formData)}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 sm:px-10 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      {step < 5 ? "Continue" : "Submit Application"}
                      <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    </motion.button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisaApplication;
