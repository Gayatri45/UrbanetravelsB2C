import React, { useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import { motion } from "framer-motion";
import TravelDetails from "./Steps/TravelDetails";
import UploadDocuments from "./Steps/UploadDocuments";
import { CheckCircle, ArrowRight, ChevronDown, Upload, Calendar, X } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const VisaApplication = ({
  onSubmit,
  applicationId,
  visaId,
  selectedVisaType,
  visaValidity,
  status,
  country,
  numTravellers: initialNumTravellers,
  fees = {
    embassyFee: 0,
    vfsFee: 0,
    applicationFee: 0,
    superPriorityFee: 0,
    gstPercent: 0,
    totalPerTraveler: 0,
  },
  superPriority = false,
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
          aadhar_no: "",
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
          photo: null, // Added photo field
        })),
    documents: prevData?.documents || {},
  });

  const validateDate = (date) => {
    const today = new Date();
    const selectedDate = new Date(date);
    const thirtyDaysFromNow = new Date(today.setDate(today.getDate() + 30));
    return selectedDate >= thirtyDaysFromNow;
  };

  const calculateTotalFee = () => {
    const baseFee =
      (fees.embassyFee || 0) +
      (fees.vfsFee || 0) +
      (fees.applicationFee || 0) +
      (superPriority ? fees.superPriorityFee || 0 : 0);
    return Math.round(formData.numTravellers * baseFee * (1 + (fees.gstPercent || 0) / 100));
  };

  const handleNumTravellersChange = (value) => {
    const num = parseInt(value) || 1;
    if (num < 1 || num > 10) {
      toast.error("Number of travellers must be between 1 and 10");
      return;
    }
    const newTravellers = Array.from({ length: num }, (_, i) =>
      formData.travellers[i] || {
        first_name: "",
        last_name: "",
        dob: "",
        gender: "",
        aadhar_no: "",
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
        photo: null, // Initialize photo field
      }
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
          (field) => !t[field] || t[field].toString().trim() === ""
        )
      );
      if (invalid) {
        toast.error("Please fill all required traveller details (First Name, Last Name, Date of Birth, Gender, Phone Number, Email ID, Nationality).");
        return;
      }
    }
    if (step === 4) {
      const missingDocs = formData.travellers.some((_, index) => {
        const docs = data.documents[index] || {};
        return !(
          docs.passport_photo_front &&
          docs.passport_photo_back &&
          docs.aadhar_card_front &&
          docs.aadhar_card_back &&
          docs.photo // Added photo to required documents
        );
      });
      if (missingDocs) {
        toast.error("Please upload passport, Aadhar photos (front and back), and personal photo for each traveller.");
        return;
      }
    }

    // Merge data, ensuring travellers are preserved when only documents are updated
    setFormData((prev) => ({
      ...prev,
      ...data,
      travellers: data.travellers || prev.travellers,
      documents: data.documents || prev.documents,
    }));

    if (step < 4) {
      setStep(step + 1);
      toast.success(`Step ${step} completed!`);
    } else {
      const formDataToSubmit = {
        agentUniqueKey: prevData?.agentUniqueKey || "",
        applicationId: applicationId || "",
        countryId: visaId || "",
        visaCountry: country || "",
        visaType: selectedVisaType || "",
        visaValidity: visaValidity || "",
        noOfTravellers: formData.numTravellers,
        visaDate: formData.date,
        travellers: formData.travellers.map((traveller) => ({
          first_name: traveller.first_name,
          last_name: traveller.last_name,
          dob: traveller.dob,
          gender: traveller.gender,
          aadhar_no: traveller.aadhar_no || null,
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
          photo: traveller.photo || null, // Include photo field
          encryption_iv: null, // Backend will generate encryption_iv
        })),
        fees: {
          ...fees,
          total: calculateTotalFee(),
        },
        superPriority,
        documents: data.documents || formData.documents,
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
    <div className="relative w-full max-w-lg">
      <input
        value={value || ""}
        onClick={onClick}
        readOnly
        ref={ref}
        placeholder="Select travel date"
        className="w-full p-4 pl-12 text-lg border border-orange-200 rounded-xl focus:ring-4 focus:ring-orange-300 focus:border-orange-500 outline-none text-gray-800 bg-white transition-all duration-300 hover:border-orange-400 shadow-lg cursor-pointer"
      />
      <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-orange-600">
        <Calendar size={24} />
      </div>
    </div>
  ));

  CustomInput.displayName = "CustomInput";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="min-h-full bg-orange-50 pt-10 pb-10"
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
            z-index: 10000 !important;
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
          .react-datepicker__day--disabled:hover {
            background: #f3f4f6;
            color: #d1d5db;
          }
          .react-datepicker__day--weekend {
            background: #fef3c7;
            color: #c2410c;
          }
          .react-datepicker__day--outside-month {
            color: #9ca3af;
          }
          .react-datepicker__navigation {
            top: 8px;
          }
          .react-datepicker__navigation--previous,
          .react-datepicker__navigation--next {
            width: 32px;
            height: 32px;
            border: none;
            background: transparent;
          }
          .react-datepicker__navigation-icon::before {
            border-color: #ffffff;
            border-width: 3px 3px 0 0;
            width: 12px;
            height: 12px;
            top: 10px;
          }
          .react-datepicker__month-container {
            width: 100%;
          }
          .react-datepicker__week {
            display: flex;
            justify-content: space-between;
          }
          .react-datepicker__day-names {
            display: flex;
            justify-content: space-between;
            margin-bottom: 4px;
          }
        `}
      </style>

      <button
        onClick={handleBack}
        className="text-orange-600 hover:text-orange-500 mb-5 flex items-center gap-2 transition-all duration-300 text-sm font-medium"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Previous
      </button>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#333',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            borderLeft: '4px solid #f97316',
            padding: '16px',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="space-y-4 lg:space-y-6 order-1">
            <div className="bg-white p-6 rounded-xl shadow-lg border border-orange-100 sticky top-4">
              <h2 className="text-xl sm:text-2xl font-bold text-orange-600 mb-6 flex items-center">
                Application Progress
              </h2>
              <div className="space-y-4">
                {[
                  { label: "Select Date", icon: Calendar, detail: formData.date ? new Date(formData.date).toLocaleDateString() : "" },
                  { label: "Number of Travellers", icon: ChevronDown, detail: formData.numTravellers ? `${formData.numTravellers} traveller(s)` : "" },
                  { label: "Traveller Details", icon: ChevronDown, detail: formData.travellers?.[0]?.first_name ? `${formData.travellers.length} traveller(s)` : "" },
                  { label: "Upload Documents", icon: CheckCircle, detail: Object.keys(formData.documents).length ? `${Object.keys(formData.documents).length} traveller(s) with documents` : "" },
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={index}
                      className={`flex flex-col gap-1 p-4 rounded-lg border transition-all duration-300 ${
                        step === index + 1
                          ? "bg-orange-50 border-orange-200 shadow-sm"
                          : step > index + 1
                          ? "bg-white border-green-100 shadow-sm"
                          : "bg-white border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 flex items-center justify-center rounded-full text-sm ${
                            step >= index + 1
                              ? "bg-orange-500 text-white"
                              : "bg-white border border-gray-400 text-gray-700"
                          }`}
                        >
                          {step > index + 1 ? <CheckCircle size={14} /> : <Icon size={14} />}
                        </span>
                        <div>
                          <span className={`text-sm ${step === index + 1 ? "font-semibold text-gray-900" : "text-gray-700"}`}>{item.label}</span>
                          {item.detail && (
                            <p className="text-xs text-gray-500 mt-1">{item.detail}</p>
                          )}
                        </div>
                        {step > index + 1 && (
                          <CheckCircle className="ml-auto text-green-500" size={16} />
                        )}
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
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg border border-orange-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Fee Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium text-gray-700">Embassy Fee ({formData.numTravellers} x ₹{fees.embassyFee.toLocaleString()}):</span>
                  <span className="font-medium text-gray-900">₹{(fees.embassyFee * formData.numTravellers).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium text-gray-700">VFS Fee ({formData.numTravellers} x ₹{fees.vfsFee.toLocaleString()}):</span>
                  <span className="font-medium text-gray-900">₹{(fees.vfsFee * formData.numTravellers).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium text-gray-700">Application Fee ({formData.numTravellers} x ₹{fees.applicationFee.toLocaleString()}):</span>
                  <span className="font-medium text-gray-900">₹{(fees.applicationFee * formData.numTravellers).toLocaleString()}</span>
                </div>
                {superPriority && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-700">Super Priority Fee ({formData.numTravellers} x ₹{fees.superPriorityFee.toLocaleString()}):</span>
                    <span className="font-medium text-gray-900">₹{(fees.superPriorityFee * formData.numTravellers).toLocaleString()}</span>
                </div>
                )}
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium text-gray-700">GST ({fees.gstPercent}%):</span>
                  <span className="font-medium text-gray-900">
                    ₹{Math.round(
                      ((fees.embassyFee + fees.vfsFee + fees.applicationFee + (superPriority ? fees.superPriorityFee : 0)) *
                        formData.numTravellers *
                        fees.gstPercent) /
                        100
                    ).toLocaleString()}
                  </span>
                </div>
                <div className="h-px bg-orange-200 my-3"></div>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-gray-900">Total for {formData.numTravellers} Traveller(s):</span>
                  <span className="font-bold text-orange-700">₹{calculateTotalFee().toLocaleString()}</span>
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  <span>Note: Only the application fee (₹{(fees.applicationFee * formData.numTravellers).toLocaleString()}) will be deducted from your balance at this stage.</span>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2 space-y-6 order-2">
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-orange-100 transition-all duration-300 hover:shadow-xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                <h2 className="text-3xl sm:text-4xl font-bold text-orange-600 mb-6">
                  Visa Application for {country}
                </h2>
                {applicationId && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    className="bg-orange-50 border border-orange-200 text-gray-900 px-4 py-2 rounded-lg mb-4"
                  >
                    <strong>Application ID:</strong> {applicationId}
                  </motion.div>
                )}
              </motion.div>

              <div className="my-8">
                <div className="relative">
                  <div className="space-y-6 md:space-y-0 md:grid md:grid-cols-4 gap-4">
                    {[
                      { step: 1, title: "Select Date", desc: "Choose travel date", icon: Calendar },
                      { step: 2, title: "Travellers", desc: "Select number", icon: ChevronDown },
                      { step: 3, title: "Details", desc: "Enter traveller details", icon: ChevronDown },
                      { step: 4, title: "Documents", desc: "Upload documents", icon: CheckCircle },
                    ].map((item, i) => {
                      const Icon = item.icon;
                      return (
                        <div key={i} className="relative z-1 flex md:block">
                          <div className="flex items-center md:flex-col md:text-center">
                            <div className={`z-5 h-12 w-12 rounded-full flex items-center justify-center text-white shadow-lg text-lg font-bold transition-all duration-300 ${step >= item.step ? 'bg-orange-500 scale-105' : 'bg-gray-200 text-gray-600'}`}>
                              {step > item.step ? <CheckCircle size={20} /> : <Icon size={20} />}
                            </div>
                            <div className="ml-4 md:ml-0 md:mt-3">
                              <h3 className={`font-bold text-sm ${step >= item.step ? 'text-gray-900' : 'text-gray-500'}`}>{item.title}</h3>
                              <p className="text-xs text-gray-600">{item.desc}</p>
                            </div>
                          </div>
                          {i < 3 && (
                            <div className="hidden md:block absolute top-6 left-[calc(50%+20px)] w-[calc(100%-40px)] h-0.5 bg-gray-200">
                              <div className={`h-full bg-orange-500 transition-all duration-500 ${step > item.step ? 'w-full' : 'w-0'}`}></div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {step === 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl sm:text-2xl font-semibold text-orange-600">Step 1: Select Travel Date</h3>
                  <motion.div className="bg-white p-6 rounded-lg border border-gray-100 shadow-sm">
                    <div className="mb-4">
                      <p className="text-gray-700 mb-1">When are you planning to travel?</p>
                      <p className="text-sm text-gray-500">Your travel date must be at least 30 days from today</p>
                    </div>
                    <DatePicker
                      selected={formData.date ? new Date(formData.date) : null}
                      onChange={(date) =>
                        setFormData({ ...formData, date: date.toISOString().split('T')[0] })
                      }
                      minDate={new Date(new Date().setDate(new Date().getDate() + 30))}
                      dateFormat="yyyy-MM-dd"
                      customInput={<CustomInput />}
                      popperClassName="z-[10000]"
                      renderCustomHeader={({ date, decreaseMonth, increaseMonth, prevMonthButtonDisabled, nextMonthButtonDisabled }) => (
                        <div className="flex justify-between items-center px-4 py-2">
                          <button
                            onClick={decreaseMonth}
                            disabled={prevMonthButtonDisabled}
                            className="text-white hover:text-gray-200 transition-colors"
                          >
                            <ArrowRight size={24} className="transform rotate-180" />
                          </button>
                          <span className="text-lg font-bold text-white">
                            {date.toLocaleString('default', { month: 'long', year: 'numeric' })}
                          </span>
                          <button
                            onClick={increaseMonth}
                            disabled={nextMonthButtonDisabled}
                            className="text-white hover:text-gray-200 transition-colors"
                          >
                            <ArrowRight size={24} />
                          </button>
                        </div>
                      )}
                    />
                    {formData.date && (
                      <div className="mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200 text-orange-900 flex items-center justify-between">
                        <span>Selected date: <strong>{new Date(formData.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</strong></span>
                        <button
                          onClick={() => setFormData({ ...formData, date: "" })}
                          className="text-orange-700 hover:text-orange-900 transition-colors"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl sm:text-2xl font-semibold text-orange-600">Step 2: Select Number of Travellers</h3>
                  <div className="bg-white p-6 rounded-lg border border-gray-100 shadow-sm">
                    <div className="mb-4">
                      <p className="text-gray-700 mb-1">How many travellers are applying for the visa?</p>
                      <p className="text-sm text-gray-500">Select between 1 and 10 travellers</p>
                    </div>
                    <select
                      value={formData.numTravellers}
                      onChange={(e) => handleNumTravellersChange(e.target.value)}
                      className="p-3 border border-gray-200 rounded-lg w-full focus:ring-2 focus:ring-orange-500 outline-none shadow-sm transition-all duration-200 text-gray-700"
                    >
                      {[...Array(10).keys()].map((i) => (
                        <option key={i + 1} value={i + 1}>{i + 1}</option>
                      ))}
                    </select>
                    {formData.numTravellers && (
                      <div className="mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200 text-orange-900">
                        <span>Selected: <strong>{formData.numTravellers} traveller(s)</strong></span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="space-y-4"
                >
                  <h3 className="text-xl sm:text-2xl font-semibold text-orange-600">Step 3: Traveller Details</h3>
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
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="space-y-4"
                >
                  <h3 className="text-xl sm:text-2xl font-semibold text-orange-600">Step 4: Upload Documents</h3>
                  <UploadDocuments
                    numTravellers={formData.numTravellers}
                    onNext={handleNext}
                    prevData={formData.documents}
                    handleBack={handleBack}
                  />
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="flex justify-between gap-4 mt-8"
              >
                <button
                  onClick={handleBack}
                  className="bg-gray-100 border border-gray-300 hover:bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-semibold shadow-sm hover:shadow transition-all duration-300 flex items-center"
                >
                  <ArrowRight size={16} className="transform rotate-180 mr-2" /> Back
                </button>
                <button
                  onClick={() => handleNext(formData)}
                  className="bg-orange-500 hover:from-orange-600 hover:to-amber-600 text-white py-3 px-6 rounded-lg font-semibold shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden group ml-auto"
                >
                  <span className="relative z-10 flex items-center gap-1">
                    {step < 4 ? "Next" : "Submit"} <ArrowRight size={16} />
                  </span>
                  <div className="absolute inset-0 h-full w-full bg-orange-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500"></div>
                </button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default VisaApplication;