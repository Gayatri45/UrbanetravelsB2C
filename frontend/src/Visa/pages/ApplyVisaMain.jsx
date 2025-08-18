import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";
import { motion } from "framer-motion";
import ApplyVisa from "../visa_comp/ApplyVisa";
import VisaApplication from "../visa_comp/VisaApplication";
import Instruction from "../components/Instruction";
import { Coins, CheckCircle } from "lucide-react";

const ApplyVisaMain = () => {
  const { country } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState(() => {
    const savedStep = localStorage.getItem(`visaStep_${country || "unknown"}`);
    return savedStep ? Number.parseInt(savedStep, 10) : 1;
  });
  const [formData, setFormData] = useState({
    countryCode: country || "",
    countryName: "",
    countryId: "",
    selectedVisaType: "",
    visaValidity: "",
    numTravellers: 1,
    date: "",
    travellers: Array.from({ length: 1 }, () => ({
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
      photo: null,
    })),
    documents: {},
    visaId: "",
    fees: {
      visaCost: 0,
      embassyFee: 0,
      vfsFee: 0,
      applicationFee: 0,
      superPriorityFee: 0,
      gstPercent: 0,
      totalPerTraveler: 0,
    },
    superPriority: false,
    status: "Active",
  });
  const [applicationId, setApplicationId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("Pending");

  const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
  const authToken = localStorage.getItem("authToken");
  const agentUniqueKey = agentInfo.agentUniqueKey;
  const agentId = agentInfo.id;
  const isAuthenticated = !!authToken && !!agentUniqueKey && !!agentId;

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error("Please sign in to continue.");
      navigate("/login", { state: { from: location } });
      return;
    }

    const fetchCountryData = async () => {
      if (!country) {
        toast.error("No country specified. Redirecting to visa selection.");
        navigate("/visa");
        return;
      }
      try {
        const response = await axios.get(`http://localhost:2512/api/countries`, {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "x-agent-unique-key": agentUniqueKey,
          },
        });
        const countries = response.data.filter((c) => c.status === "ACTIVE");
        const selectedCountry = countries.find((c) => c.code.toLowerCase() === country.toLowerCase());
        if (selectedCountry) {
          setFormData((prev) => ({
            ...prev,
            countryName: selectedCountry.name,
            countryCode: country,
            countryId: selectedCountry.id,
          }));
        } else {
          toast.error("Invalid country code. Redirecting to visa selection.");
          navigate("/visa");
        }
      } catch (error) {
        console.error("Error fetching country data:", error);
        toast.error("Failed to fetch country data. Please try again.");
        navigate("/visa");
      }
    };
    fetchCountryData();
  }, [country, navigate, location, authToken, agentUniqueKey, isAuthenticated]);

  useEffect(() => {
    localStorage.setItem(`visaStep_${country || "unknown"}`, step);
  }, [step, country]);

  const generateApplicationId = (countryCode, travellerName) => {
    const countryPrefix = countryCode && typeof countryCode === "string" && countryCode.length >= 2
      ? countryCode === "USA" ? "US" : countryCode.slice(0, 2).toUpperCase()
      : "XX";
    const date = new Date();
    const dateStr = `${(date.getMonth() + 1).toString().padStart(2, "0")}${date
      .getDate()
      .toString()
      .padStart(2, "0")}${date.getFullYear()}`;
    const timestamp = Date.now().toString().slice(-4);
    const name = travellerName ? travellerName.replace(/[^a-zA-Z0-9]/g, "").toUpperCase() : "NONAME";
    return `${countryPrefix}-UBT-${name}-${dateStr}-${timestamp}`;
  };

  const calculateTotalFee = () => {
    const { fees, superPriority, numTravellers } = formData;
    if (!fees) {
      console.warn("Fees is undefined, returning 0");
      return 0;
    }
    const visaCostTotal = (fees.visaCost || 0) * numTravellers;
    const embassyFeeTotal = (fees.embassyFee || 0) * numTravellers;
    const vfsFeeTotal = (fees.vfsFee || 0) * numTravellers;
    const applicationFeeTotal = (fees.applicationFee || 0) * numTravellers;
    const superPriorityFeeTotal = superPriority ? (fees.superPriorityFee || 0) * numTravellers : 0;
    const baseFeeTotal = visaCostTotal + embassyFeeTotal + vfsFeeTotal + applicationFeeTotal + superPriorityFeeTotal;
    const totalFee = baseFeeTotal * (1 + (fees.gstPercent || 0) / 100);
    return Math.round(totalFee);
  };

  const handleNextStep = (dataFromForm) => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (!dataFromForm || !dataFromForm.selectedVisaType || !dataFromForm.visaValidity || !dataFromForm.fees) {
      console.error("Invalid data from ApplyVisa:", dataFromForm);
      toast.error("Please select a visa type and validity.");
      return;
    }
    setFormData((prevData) => ({
      ...prevData,
      ...dataFromForm,
      fees: dataFromForm.fees && Object.keys(dataFromForm.fees).length > 0 ? dataFromForm.fees : prevData.fees,
      superPriority: dataFromForm.superPriority ?? prevData.superPriority,
      visaId: dataFromForm.visaId || prevData.visaId,
    }));
    setStep((prevStep) => prevStep + 1);
  };

  const handleSubmitForm = (data) => {
    if (!data || !data.travellers || !data.documents) {
      console.error("Invalid data from VisaApplication:", data);
      toast.error("Please provide complete traveller and document details.");
      return;
    }
    const requiredFields = ["first_name", "last_name", "dob", "gender", "phone_no", "email_id", "nationality"];
    const invalidTraveller = data.travellers.some((traveller) =>
      requiredFields.some((field) => !traveller[field] || traveller[field].toString().trim() === "")
    );
    if (invalidTraveller) {
      toast.error("Please fill all required traveller details (First Name, Last Name, Date of Birth, Gender, Phone Number, Email ID, Nationality).");
      return;
    }
    setFormData((prevData) => ({
      ...prevData,
      ...data,
      travellers: data.travellers || prevData.travellers,
      documents: data.documents || prevData.documents,
      date: data.visaDate || prevData.date,
      fees: data.fees && Object.keys(data.fees).length > 0 ? data.fees : prevData.fees,
      superPriority: data.superPriority ?? prevData.superPriority,
    }));
    const travellerName = data.travellers[0]
      ? `${data.travellers[0].first_name || ""}${data.travellers[0].last_name || ""}`
      : "NONAME";
    if (!applicationId && travellerName && country) {
      setApplicationId(generateApplicationId(country, travellerName));
    }
    setStep(4);
  };

  const handleSubmitApplication = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to submit application.");
      navigate("/login", { state: { from: location } });
      return;
    }

    try {
      setIsSubmitting(true);
      const formDataToSend = new FormData();
      formDataToSend.append("applicationId", applicationId || generateApplicationId(country || "unknown", formData.travellers[0]?.first_name + formData.travellers[0]?.last_name || "NONAME"));
      formDataToSend.append("countryId", formData.countryId);
      formDataToSend.append("visaCountry", formData.countryName || country || "unknown");
      formDataToSend.append("visaType", formData.selectedVisaType);
      formDataToSend.append("visaValidity", formData.visaValidity);
      formDataToSend.append("noOfTravellers", String(formData.numTravellers));
      formDataToSend.append("visaDate", formData.date);
      formDataToSend.append("status", formData.status);
      formDataToSend.append("superPriority", String(formData.superPriority));
      formDataToSend.append(
        "travellers",
        JSON.stringify(
          formData.travellers.map((traveller) => ({
            first_name: traveller.first_name,
            last_name: traveller.last_name,
            dob: traveller.dob,
            gender: traveller.gender,
            aadhar_no: traveller.aadhar_no || null,
            passport_number: traveller.passport_number || null,
            passport_issue_date: traveller.passport_issue_date || null,
            passport_expiry_date: traveller.passport_expiry_date || null,
            passport_place_of_issue: traveller.passport_place_of_issue || null,
            passport_issuing_authority: traveller.passport_issuing_authority || null,
            passport_type: traveller.passport_type || null,
            place_of_birth: traveller.place_of_birth || null,
            country_of_birth: traveller.country_of_birth || null,
            phone_no: traveller.phone_no,
            email_id: traveller.email_id,
            nationality: traveller.nationality,
            photo: null, // Backend handles file path
            encryption_iv: null,
          }))
        )
      );
      formDataToSend.append("fees", JSON.stringify({
        visaCost: formData.fees.visaCost || 0,
        embassyFee: formData.fees.embassyFee || 0,
        vfsFee: formData.fees.vfsFee || 0,
        applicationFee: formData.fees.applicationFee || 0,
        superPriorityFee: formData.superPriority ? formData.fees.superPriorityFee || 0 : 0,
        gstPercent: formData.fees.gstPercent || 0,
        total: calculateTotalFee(),
      }));
      formDataToSend.append("agentUniqueKey", agentUniqueKey);
      formDataToSend.append("agentId", agentId);

      // Append documents and log FormData contents
      console.log("Appending files to FormData:");
      formData.travellers.forEach((_, index) => {
        const travellerDocs = formData.documents[index] || {};
        Object.entries(travellerDocs).forEach(([docType, file]) => {
          if (file) {
            const key = `documents[${index}][${docType}]`;
            formDataToSend.append(key, file);
            console.log(`Appended ${key}: ${file.name}, size: ${file.size}, type: ${file.type}`);
          } else {
            console.log(`No file for documents[${index}][${docType}]`);
          }
        });
      });

      // Log FormData contents
      console.log("FormData contents before sending:");
      for (let [key, value] of formDataToSend.entries()) {
        console.log(`${key}: ${value instanceof File ? `${value.name} (${value.size} bytes, ${value.type})` : value}`);
      }

      const submitResponse = await axios.post(
        `http://localhost:3000/api/applications/visa-travellers`, // Corrected endpoint
        formDataToSend,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${authToken}`,
            "x-agent-unique-key": agentUniqueKey,
          },
        }
      );
      if (submitResponse.status === 201) {
        setSubmissionSuccess(true);
        setPaymentStatus("Completed");
        toast.success("Application submitted successfully!");
        localStorage.removeItem(`visaStep_${country || "unknown"}`);
        navigate("/agents/visa/congratulations", {
          state: { formData, applicationId },
        });
      } else {
        throw new Error(`Submission failed with status ${submitResponse.status}`);
      }
    } catch (err) {
      console.error("Error submitting application:", err.response?.data || err);
      if (err.response?.status === 401) {
        toast.error("Unauthorized: Please sign in again.");
        navigate("/login", { state: { from: location } });
      } else {
        toast.error(err.response?.data?.error || "Failed to submit application.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackStep = () => {
    if (step === 1) {
      navigate("/visa");
    } else {
      setStep((prevStep) => Math.max(1, prevStep - 1));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-orange-50"
    >
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "white",
            color: "#111827",
            border: "1px solid #F97316",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
            padding: "16px",
          },
          success: { iconTheme: { primary: "#10b981", secondary: "white" } },
          error: { iconTheme: { primary: "#ef4444", secondary: "white" } },
        }}
      />
      <div className="w-full">
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="w-full"
          >
            <Instruction
              onNext={handleNextStep}
              handleBackStep={handleBackStep}
              countryName={formData.countryName}
            />
          </motion.div>
        )}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="w-full"
          >
            <ApplyVisa
              onNext={handleNextStep}
              handleBackStep={handleBackStep}
              countryCode={country}
              countryName={formData.countryName}
            />
          </motion.div>
        )}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="w-full"
          >
            <VisaApplication
              countryCode={country || "unknown"}
              countryName={formData.countryName}
              selectedVisaType={formData.selectedVisaType}
              visaValidity={formData.visaValidity}
              numTravellers={formData.numTravellers}
              status={formData.status}
              fees={formData.fees || {}}
              superPriority={formData.superPriority}
              onSubmit={handleSubmitForm}
              applicationId={applicationId}
              visaId={formData.visaId}
              prevData={formData}
              handleBackStep={handleBackStep}
            />
          </motion.div>
        )}
        {step === 4 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="w-full max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 py-8"
          >
            <button
              onClick={handleBackStep}
              className="text-orange-600 hover:text-orange-500 flex items-center gap-2 transition-all duration-300 text-sm font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Previous
            </button>
            <div className="bg-white rounded-2xl shadow-lg border border-orange-100 p-6 sm:p-8 mt-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-orange-600 mb-8">Application Summary</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Application ID</h3>
                    <input
                      type="text"
                      value={applicationId}
                      readOnly
                      className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Country</h3>
                    <input
                      type="text"
                      value={formData.countryName || country || "Not specified"}
                      readOnly
                      className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Visa Type</h3>
                    <input
                      type="text"
                      value={formData.selectedVisaType || "Not selected"}
                      readOnly
                      className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Travel Date</h3>
                    <input
                      type="text"
                      value={formData.date ? new Date(formData.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "Not specified"}
                      readOnly
                      className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Number of Travellers</h3>
                    <input
                      type="text"
                      value={formData.numTravellers || 1}
                      readOnly
                      className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Visa Validity</h3>
                    <input
                      type="text"
                      value={formData.visaValidity || "Not selected"}
                      readOnly
                      className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Visa ID</h3>
                    <input
                      type="text"
                      value={formData.visaId || "Not assigned"}
                      readOnly
                      className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Processing Type</h3>
                    <input
                      type="text"
                      value={formData.superPriority ? "Super Priority" : "Standard"}
                      readOnly
                      className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Submission Status</h3>
                    <input
                      type="text"
                      value={paymentStatus}
                      readOnly
                      className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
              </div>
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Fee Breakdown</h3>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-700">Visa Cost ({formData.numTravellers} x ₹{(formData.fees?.visaCost || 0).toLocaleString()}):</span>
                    <span className="font-medium text-gray-900">₹{((formData.fees?.visaCost || 0) * formData.numTravellers).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span className="font-medium text-gray-700">Embassy Fee ({formData.numTravellers} x ₹{(formData.fees?.embassyFee || 0).toLocaleString()}):</span>
                    <span className="font-medium text-gray-900">₹{((formData.fees?.embassyFee || 0) * formData.numTravellers).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span className="font-medium text-gray-700">VFS Fee ({formData.numTravellers} x ₹{(formData.fees?.vfsFee || 0).toLocaleString()}):</span>
                    <span className="font-medium text-gray-900">₹{((formData.fees?.vfsFee || 0) * formData.numTravellers).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span className="font-medium text-gray-700">Application Fee ({formData.numTravellers} x ₹{(formData.fees?.applicationFee || 0).toLocaleString()}):</span>
                    <span className="font-medium text-gray-900">₹{((formData.fees?.applicationFee || 0) * formData.numTravellers).toLocaleString()}</span>
                  </div>
                  {formData.superPriority && (
                    <div className="flex justify-between items-center text-sm mt-2">
                      <span className="font-medium text-gray-700">Super Priority Fee ({formData.numTravellers} x ₹{(formData.fees?.superPriorityFee || 0).toLocaleString()}):</span>
                      <span className="font-medium text-gray-900">₹{((formData.fees?.superPriorityFee || 0) * formData.numTravellers).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span className="font-medium text-gray-700">GST ({formData.fees?.gstPercent}%):</span>
                    <span className="font-medium text-gray-900">₹{Math.round(((formData.fees?.visaCost || 0) + (formData.fees?.embassyFee || 0) + (formData.fees?.vfsFee || 0) + (formData.fees?.applicationFee || 0) + (formData.superPriority ? (formData.fees?.superPriorityFee || 0) : 0)) * formData.numTravellers * (formData.fees?.gstPercent || 0) / 100).toLocaleString()}</span>
                  </div>
                  <div className="h-px bg-orange-200 my-3"></div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-gray-900">Total for {formData.numTravellers} Traveller(s):</span>
                    <span className="font-bold text-orange-700">₹{calculateTotalFee().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span className="font-bold text-gray-900">Payable Now ({formData.numTravellers} x ₹{(formData.fees?.applicationFee || 0).toLocaleString()}):</span>
                    <span className="font-bold text-orange-700">₹{((formData.fees?.applicationFee || 0) * formData.numTravellers).toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Traveller Details</h3>
                <div className="space-y-6">
                  {formData.travellers.map((traveller, index) => (
                    <div key={index} className="border-b border-orange-100 pb-4">
                      <h4 className="text-md font-semibold text-gray-700 mb-2">Traveller {index + 1}</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div>
                            <label className="text-sm font-medium text-gray-700">Full Name</label>
                            <input
                              type="text"
                              value={`${traveller.first_name || ""} ${traveller.last_name || ""}`.trim() || "Not provided"}
                              readOnly
                              className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Date of Birth</label>
                            <input
                              type="text"
                              value={traveller.dob || "Not provided"}
                              readOnly
                              className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Gender</label>
                            <input
                              type="text"
                              value={traveller.gender || "Not provided"}
                              readOnly
                              className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Phone Number</label>
                            <input
                              type="text"
                              value={traveller.phone_no || "Not provided"}
                              readOnly
                              className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <label className="text-sm font-medium text-gray-700">Aadhar Number</label>
                            <input
                              type="text"
                              value={traveller.aadhar_no || "Not provided"}
                              readOnly
                              className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Passport Number</label>
                            <input
                              type="text"
                              value={traveller.passport_number || "Not provided"}
                              readOnly
                              className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Nationality</label>
                            <input
                              type="text"
                              value={traveller.nationality || "Not provided"}
                              readOnly
                              className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Email ID</label>
                            <input
                              type="text"
                              value={traveller.email_id || "Not provided"}
                              readOnly
                              className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-orange-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Documents</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {formData.travellers.map((_, index) => (
                    <div key={index} className="space-y-2">
                      <h4 className="text-md font-semibold text-gray-700">Traveller {index + 1}</h4>
                      {["passport_photo_front", "passport_photo_back", "aadhar_card_front", "aadhar_card_back", "photo"].map((docType) => (
                        <div key={docType} className="flex items-center gap-2">
                          <span className="text-sm text-gray-700">
                            {docType === "passport_photo_front" ? "Passport Photo (Front)" :
                             docType === "passport_photo_back" ? "Passport Photo (Back)" :
                             docType === "aadhar_card_front" ? "Aadhar Card (Front)" :
                             docType === "aadhar_card_back" ? "Aadhar Card (Back)" :
                             "Personal Photo"}
                          </span>
                          <span className="text-sm">
                            {formData.documents[index]?.[docType] ? (
                              <span className="text-green-600 flex items-center gap-1">
                                <CheckCircle size={16} /> Uploaded
                              </span>
                            ) : (
                              <span className="text-red-600">Not Uploaded</span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-8 flex justify-end gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleBackStep}
                  className="bg-white border-2 border-orange-500 text-orange-500 hover:bg-orange-50 px-6 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                >
                  Back
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmitApplication}
                  disabled={isSubmitting}
                  className={`flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 ${
                    isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin h-5 w-5 mr-2 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                      </svg>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Coins size={18} />
                      Submit Application
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default ApplyVisaMain;