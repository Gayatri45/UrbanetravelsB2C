import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";
import { motion } from "framer-motion";
import ApplyVisa from "../visa_comp/ApplyVisa";
import VisaApplication from "../visa_comp/VisaApplication";
import Instruction from "../components/Instruction";
import {
  Coins,
  CheckCircle,
  ArrowRight,
  Globe,
  Users,
  Calendar,
  FileText,
  CreditCard,
  Shield,
  Star,
  Zap,
  Award,
  Clock,
  AlertCircle,
  User,
  Mail,
  Phone,
} from "lucide-react";
import { API_URL } from "../../api/api";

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
    typeOfVisa: "",
    noOfTravellers: 1,
    applicationFees: 0,
    processingType: "Standard",
    obmv: false,
    premiumLounge: false,
    visaTypeId: "",
    travellers: Array.from({ length: 1 }, () => ({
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
      photo: null,
    })),
    documents: {},
    status: "Pending",
  });
  const [applicationId, setApplicationId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("Pending");

  const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
  const agentId = agentInfo.agentId;
  const isAuthenticated = !!agentId;

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error("Please sign in to continue.");
      navigate("/", { state: { from: location } });
      return;
    }

    const fetchCountryData = async () => {
      if (!country) {
        toast.error("No country specified. Redirecting to visa selection.");
        navigate("/agents/visa");
        return;
      }
      try {
        const response = await axios.get(`${API_URL}/api/visa/countries`, {
          withCredentials: true,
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
          navigate("/agents/visa");
        }
      } catch (error) {
        console.error("Error fetching country data:", error);
        toast.error("Failed to fetch country data. Please try again.");
        navigate("/agents/visa");
      }
    };
    fetchCountryData();
  }, [country, navigate, location, isAuthenticated]);

  useEffect(() => {
    localStorage.setItem(`visaStep_${country || "unknown"}`, step);
  }, [step, country]);

  const generateApplicationId = (countryCode, travellerName) => {
    const countryPrefix =
      countryCode && typeof countryCode === "string" && countryCode.length >= 2
        ? countryCode === "USA"
          ? "US"
          : countryCode.slice(0, 2).toUpperCase()
        : "XX";
    const date = new Date();
    const dateStr = `${(date.getMonth() + 1).toString().padStart(2, "0")}${date
      .getDate()
      .toString()
      .padStart(2, "0")}${date.getFullYear()}`;
    const timestamp = Date.now().toString().slice(-4);
    return `UB-INQ-${countryPrefix}-${dateStr}-${timestamp}`;
  };

  const calculateTotalFee = () => {
    const { applicationFees, noOfTravellers } = formData;
    return Math.round((applicationFees || 0) * noOfTravellers);
  };

 const handleNextStep = (dataFromForm) => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (
      !dataFromForm ||
      !dataFromForm.typeOfVisa ||
      !dataFromForm.visaTypeId ||
      !dataFromForm.applicationFees ||
      !dataFromForm.noOfTravellers ||
      !dataFromForm.processingType
    ) {
      console.error("Invalid data from ApplyVisa:", dataFromForm);
      toast.error("Please select a visa type and other required fields.");
      return;
    }
    setFormData((prevData) => ({
      ...prevData,
      typeOfVisa: dataFromForm.typeOfVisa,
      visaTypeId: dataFromForm.visaTypeId,
      noOfTravellers: dataFromForm.noOfTravellers,
      applicationFees: dataFromForm.applicationFees,
      processingType: dataFromForm.processingType,
      obmv: false,
      premiumLounge: false,
      travellers: Array.from({ length: dataFromForm.noOfTravellers }, (_, i) =>
        prevData.travellers[i] || {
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
          photo: null,
        },
      ),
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
      requiredFields.some((field) => !traveller[field] || traveller[field].toString().trim() === ""),
    );
    if (invalidTraveller) {
      toast.error(
        "Please fill all required traveller details (First Name, Last Name, Date of Birth, Gender, Phone Number, Email ID, Nationality).",
      );
      return;
    }
    setFormData((prevData) => ({
      ...prevData,
      travellers: data.travellers || prevData.travellers,
      documents: data.documents || prevData.documents,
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
      formDataToSend.append("agentUniqueKey", agentInfo.agentUniqueKey || "");
      formDataToSend.append("agentId", agentInfo.agentId || "");
      formDataToSend.append(
        "applicationId",
        applicationId ||
          generateApplicationId(
            country || "unknown",
            formData.travellers[0]?.first_name + formData.travellers[0]?.last_name || "NONAME",
          ),
      );
      formDataToSend.append("countryId", formData.countryId);
      formDataToSend.append("visaTypeId", formData.visaTypeId);
      formDataToSend.append("countryName", formData.countryName || country || "unknown");
      formDataToSend.append("typeOfVisa", formData.typeOfVisa);
      formDataToSend.append("noOfTravellers", String(formData.noOfTravellers));
      formDataToSend.append("applicationFees", String(formData.applicationFees));
      formDataToSend.append("processingType", formData.processingType);
      formDataToSend.append("obmv",formData.obmv);
      formDataToSend.append("premiumLounge", formData.premiumLounge);
      formDataToSend.append("status", formData.status);

      formDataToSend.append(
        "travellers",
        JSON.stringify(
          formData.travellers.map((traveller) => ({
            first_name: traveller.first_name,
            last_name: traveller.last_name,
            dob: traveller.dob,
            gender: traveller.gender,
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
            photo: null,
            encryption_iv: null,
          })),
        ),
      );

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

      console.log("FormData contents before sending:");
      for (const [key, value] of formDataToSend.entries()) {
        console.log(`${key}: ${value instanceof File ? `${value.name} (${value.size} bytes, ${value.type})` : value}`);
      }

      const submitResponse = await axios.post(
        `${API_URL}/api/visa/applications/visa-travellers`,
        formDataToSend,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (submitResponse.status === 201) {
        setSubmissionSuccess(true);
        setPaymentStatus("Completed");
        toast.success("Application submitted successfully!");
        localStorage.removeItem(`visaStep_${country || "unknown"}`);
        navigate("/agents/visa/congratulations", {
          state: {
            applicationId: submitResponse.data.applicationId,
            pdfPath: submitResponse.data.pdfPath,
            formData,
          },
        });
      } else {
        throw new Error(`Submission failed with status ${submitResponse.status}`);
      }
    } catch (err) {
      console.error("Error submitting application:", err.response?.data || err);
      if (err.response?.status === 401) {
        toast.error("Unauthorized: Please sign in again.");
        navigate("/", { state: { from: location } });
      } else {
        toast.error(err.response?.data?.error || "Failed to submit application.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackStep = () => {
    if (step === 1) {
      navigate("/agents/visa");
    } else {
      setStep((prevStep) => Math.max(1, prevStep - 1));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100">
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

      <div className="w-full">
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="w-full"
          >
            <Instruction onNext={handleNextStep} handleBackStep={handleBackStep} countryName={formData.countryName} />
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
              countryCode={formData.countryCode}
              countryName={formData.countryName}
              countryId={formData.countryId}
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
              countryCode={formData.countryCode}
              countryName={formData.countryName}
              selectedVisaType={formData.typeOfVisa}
              numTravellers={formData.noOfTravellers}
              status={formData.status}
              processingType={formData.processingType}
              obmv={formData.obmv}
              premiumLounge={formData.premiumLounge}
              onSubmit={handleSubmitForm}
              applicationId={applicationId}
              visaTypeId={formData.visaTypeId}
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
            className="w-full"
          >
            <div className="relative overflow-hidden">
              <div className="absolute inset-0">
                <div className="absolute top-20 left-10 w-48 h-48 sm:w-72 sm:h-72 bg-orange-200/30 rounded-full blur-3xl"></div>
                <div className="absolute top-40 right-20 w-64 h-64 sm:w-96 sm:h-96 bg-orange-300/20 rounded-full blur-3xl"></div>
                <div className="absolute bottom-20 left-1/3 w-56 h-56 sm:w-80 sm:h-80 bg-orange-400/10 rounded-full blur-3xl"></div>
              </div>

              <div className="relative max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                <button
                  onClick={handleBackStep}
                  className="mb-8 text-orange-600 hover:text-orange-500 flex items-center gap-2 transition-all duration-300 text-sm font-medium bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-orange-200 hover:border-orange-300"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Previous
                </button>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="text-center mb-8 sm:mb-12"
                >
                  <div className="inline-flex items-center px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-orange-100 border border-orange-200 mb-6">
                    <Award className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 mr-2" />
                    <span className="text-orange-700 font-medium text-xs sm:text-sm">Ready to Submit</span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                    Application{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">
                      Summary
                    </span>
                  </h1>
                  <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
                    Review your application details before final submission
                  </p>
                </motion.div>

                <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
                  <div className="lg:col-span-2 space-y-6 sm:space-y-8">
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl border border-white/20 p-6 sm:p-8"
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                          <FileText className="text-orange-600 w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <div>
                          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Application Details</h2>
                          <p className="text-gray-600 text-sm sm:text-base">Your visa application information</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        <div className="space-y-4">
                          <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
                            <label className="text-xs sm:text-sm font-medium text-orange-700 mb-1 block">
                              Application ID
                            </label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">{applicationId}</p>
                          </div>
                          <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
                            <label className="text-xs sm:text-sm font-medium text-orange-700 mb-1 block">Country</label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">
                              {formData.countryName || country || "Not specified"}
                            </p>
                          </div>
                          <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
                            <label className="text-xs sm:text-sm font-medium text-orange-700 mb-1 block">
                              Visa Type
                            </label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">
                              {formData.typeOfVisa || "Not selected"}
                            </p>
                          </div>
                          <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
                            <label className="text-xs sm:text-sm font-medium text-orange-700 mb-1 block">
                              Processing Type
                            </label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">
                              {formData.processingType || "Standard"}
                            </p>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
                            <label className="text-xs sm:text-sm font-medium text-orange-700 mb-1 block">
                              Number of Travellers
                            </label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">
                              {formData.noOfTravellers || 1}
                            </p>
                          </div>
                          <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
                            <label className="text-xs sm:text-sm font-medium text-orange-700 mb-1 block">
                              Additional Services
                            </label>
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">
                              None
                            </p>
                          </div>
                          <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
                            <label className="text-xs sm:text-sm font-medium text-orange-700 mb-1 block">
                              Submission Status
                            </label>
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                              <p className="font-semibold text-gray-900 text-sm sm:text-base">{paymentStatus}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl border border-white/20 p-6 sm:p-8"
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                          <Users className="text-orange-600 w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <div>
                          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Traveller Details</h2>
                          <p className="text-gray-600 text-sm sm:text-base">Information for all travelers</p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {formData.travellers.map((traveller, index) => (
                          <div
                            key={index}
                            className="border-2 border-orange-100 rounded-xl p-4 sm:p-6 bg-gradient-to-br from-orange-50/50 to-white"
                          >
                            <div className="flex items-center gap-3 mb-4">
                              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                                <User className="text-white w-4 h-4" />
                              </div>
                              <h4 className="text-base sm:text-lg font-semibold text-gray-900">
                                Traveller {index + 1}
                              </h4>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-3">
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-orange-100">
                                  <User className="text-orange-500 w-4 h-4 flex-shrink-0" />
                                  <div>
                                    <label className="text-xs font-medium text-gray-500">Full Name</label>
                                    <p className="font-semibold text-gray-900 text-sm">
                                      {`${traveller.first_name || ""} ${traveller.last_name || ""}`.trim() ||
                                        "Not provided"}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-orange-100">
                                  <Calendar className="text-orange-500 w-4 h-4 flex-shrink-0" />
                                  <div>
                                    <label className="text-xs font-medium text-gray-500">Date of Birth</label>
                                    <p className="font-semibold text-gray-900 text-sm">
                                      {traveller.dob || "Not provided"}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-orange-100">
                                  <Users className="text-orange-500 w-4 h-4 flex-shrink-0" />
                                  <div>
                                    <label className="text-xs font-medium text-gray-500">Gender</label>
                                    <p className="font-semibold text-gray-900 text-sm">
                                      {traveller.gender || "Not provided"}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-orange-100">
                                  <Phone className="text-orange-500 w-4 h-4 flex-shrink-0" />
                                  <div>
                                    <label className="text-xs font-medium text-gray-500">Phone Number</label>
                                    <p className="font-semibold text-gray-900 text-sm">
                                      {traveller.phone_no || "Not provided"}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-3">
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-orange-100">
                                  <CreditCard className="text-orange-500 w-4 h-4 flex-shrink-0" />
                                  <div>
                                    <label className="text-xs font-medium text-gray-500">Aadhar Number</label>
                                    <p className="font-semibold text-gray-900 text-sm">
                                      {traveller.aadhar_no || "Not provided"}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-orange-100">
                                  <FileText className="text-orange-500 w-4 h-4 flex-shrink-0" />
                                  <div>
                                    <label className="text-xs font-medium text-gray-500">Passport Number</label>
                                    <p className="font-semibold text-gray-900 text-sm">
                                      {traveller.passport_number || "Not provided"}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-orange-100">
                                  <Globe className="text-orange-500 w-4 h-4 flex-shrink-0" />
                                  <div>
                                    <label className="text-xs font-medium text-gray-500">Nationality</label>
                                    <p className="font-semibold text-gray-900 text-sm">
                                      {traveller.nationality || "Not provided"}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-orange-100">
                                  <Mail className="text-orange-500 w-4 h-4 flex-shrink-0" />
                                  <div>
                                    <label className="text-xs font-medium text-gray-500">Email ID</label>
                                    <p className="font-semibold text-gray-900 text-sm">
                                      {traveller.email_id || "Not provided"}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl border border-white/20 p-6 sm:p-8"
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                          <FileText className="text-orange-600 w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <div>
                          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Documents Status</h2>
                          <p className="text-gray-600 text-sm sm:text-base">Upload status for all required documents</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        {formData.travellers.map((_, index) => (
                          <div
                            key={index}
                            className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200"
                          >
                            <h4 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                              <User className="w-4 h-4 text-orange-500" />
                              Traveller {index + 1}
                            </h4>
                            <div className="space-y-2">
                              {[
                                { key: "passport_photo_front", label: "Passport Photo (Front)" },
                                { key: "passport_photo_back", label: "Passport Photo (Back)" },
                                { key: "aadhar_card_front", label: "Aadhar Card (Front)" },
                                { key: "aadhar_card_back", label: "Aadhar Card (Back)" },
                                { key: "photo", label: "Personal Photo" },
                              ].map((doc) => (
                                <div key={doc.key} className="flex items-center justify-between">
                                  <span className="text-xs sm:text-sm text-gray-700">{doc.label}</span>
                                  <span className="text-xs sm:text-sm">
                                    {formData.documents[index]?.[doc.key] ? (
                                      <span className="text-green-600 flex items-center gap-1">
                                        <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" /> Uploaded
                                      </span>
                                    ) : (
                                      <span className="text-red-600 flex items-center gap-1">
                                        <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4" /> Missing
                                      </span>
                                    )}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </div>

                  <div className="lg:col-span-1 space-y-6">
                    <motion.div
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                      className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl border border-white/20 p-6 sticky top-6"
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                          <CreditCard className="text-orange-600 w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">Fee Summary</h3>
                          <p className="text-gray-600 text-sm">Complete breakdown</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl border border-orange-200">
                          <div className="space-y-3">
                            <div className="flex justify-between items-center text-sm">
                              <span className="font-medium text-gray-700">
                                Service Charges ({formData.noOfTravellers} × ₹
                                {(formData.applicationFees || 0).toLocaleString()}):
                              </span>
                              <span className="font-semibold text-gray-900">
                                ₹{((formData.applicationFees || 0) * formData.noOfTravellers).toLocaleString()}
                              </span>
                            </div>
                            <div className="h-px bg-orange-300 my-3"></div>
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-gray-900">
                                Total for {formData.noOfTravellers} Traveller(s):
                              </span>
                              <span className="font-bold text-orange-700 text-lg">
                                ₹{calculateTotalFee().toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                          <div className="flex items-center gap-3 mb-2">
                            <Clock className="text-blue-600 w-5 h-5" />
                            <span className="font-semibold text-blue-900">Processing Time</span>
                          </div>
                          <p className="text-blue-700 text-sm">
                            {formData.processingType === "SuperPriority"
                              ? "2-5 business days"
                              : formData.processingType === "Priority"
                              ? "5-10 business days"
                              : "15-30 business days"}
                          </p>
                        </div>

                        <div className="space-y-3">
                          {[
                            { icon: Shield, text: "Bank-level Security", color: "text-green-600" },
                            { icon: Zap, text: "Fast Processing", color: "text-blue-600" },
                            { icon: Star, text: "98% Success Rate", color: "text-yellow-600" },
                          ].map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              <div
                                className={`w-8 h-8 rounded-lg bg-white flex items-center justify-center ${item.color}`}
                              >
                                <item.icon className="w-4 h-4" />
                              </div>
                              <span className="text-sm font-medium text-gray-700">{item.text}</span>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-3 pt-4">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleBackStep}
                            className="w-full bg-white border-2 border-orange-500 text-orange-500 hover:bg-orange-50 px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 font-semibold"
                          >
                            Back to Edit
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSubmitApplication}
                            disabled={isSubmitting}
                            className={`w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 font-bold ${
                              isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                          >
                            {isSubmitting ? (
                              <>
                                <svg className="animate-spin h-5 w-5 mr-2 text-white" viewBox="0 0 24 24">
                                  <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                  />
                                  <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                                  />
                                </svg>
                                Submitting...
                              </>
                            ) : (
                              <>
                                <Coins className="w-5 h-5" />
                                Submit Application
                                <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ApplyVisaMain;