import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Toaster, toast } from "react-hot-toast";
import {
  CheckCircleIcon,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Camera,
  FileText,
  CreditCard,
  Plane,
  Hotel,
  Shield,
  AlertTriangle,
  AlertCircle,
  Users,
  Globe,
  Star,
  Zap,
} from "lucide-react";
import { FaPassport } from "react-icons/fa";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { API_URL } from "../../api/api";

export default function ApplyVisa({
  onNext,
  handleBackStep,
  countryCode: propCountryCode,
  countryName: propCountryName,
  countryId: propCountryId,
}) {
  const [openAccordion, setOpenAccordion] = useState(null);
  const [visaTypes, setVisaTypes] = useState([]);
  const [selectedVisaType, setSelectedVisaType] = useState("");
  const [applicationFees, setapplicationFees] = useState(0);
  const [processingType, setProcessingType] = useState("Standard");
  const [isLoading, setIsLoading] = useState(true);
  const [countryName, setCountryName] = useState(propCountryName || "");
  const { country } = useParams();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      numTravellers: 1,
      visaType: "",
      processingType: "Standard",
      odmv: false,
      premiumLounge: false,
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const countryCode = propCountryCode || country;
        if (!countryCode) {
          throw new Error("No country code specified");
        }
        const [countriesRes, visaTypesRes] = await Promise.all([
          axios.get(`${API_URL}/api/visa/countries`),
          axios.get(`${API_URL}/api/visa/visa-types`, { params: { countryId: propCountryId } }),
        ]);

        const countries = countriesRes.data.filter((c) => c.status === "ACTIVE");
        const selectedCountry = countries.find((c) => c.code.toLowerCase() === countryCode.toLowerCase());
        if (!selectedCountry) {
          throw new Error(`Country with code ${countryCode} not found`);
        }
        if (!propCountryName) {
          setCountryName(selectedCountry.name);
        }

        const countryVisaTypes = visaTypesRes.data.filter((vt) => vt.countryId === propCountryId);
        console.log(countryVisaTypes);
        setVisaTypes(countryVisaTypes);
        setIsLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        toast.error(err.message || "Failed to load visa details.");
        setIsLoading(false);
      }
    };
    if (propCountryId) {
      fetchData();
    }
  }, [country, propCountryCode, propCountryName, propCountryId]);

useEffect(() => {
  if (selectedVisaType) {
    const selectedType = visaTypes.find((vt) => vt.typeOfVisa === selectedVisaType);
    if (selectedType) {
      setapplicationFees(parseFloat(selectedType.applicationFees) || 0);
      setValue("visaType", selectedType.typeOfVisa);
      // Reset odmv and premiumLounge if not available
      setValue("odmv", selectedType.odmvAvailable ? watch("odmv") : false);
      setValue("premiumLounge", selectedType.premiumLoungeAvailable ? watch("premiumLounge") : false);
    } else {
      setapplicationFees(0);
      setValue("visaType", "");
      setValue("odmv", false);
      setValue("premiumLounge", false);
    }
  } else {
    setapplicationFees(0);
    setValue("visaType", "");
    setValue("odmv", false);
    setValue("premiumLounge", false);
  }
}, [selectedVisaType, visaTypes, setValue, watch]);


  const calculateTotalAmount = () => {
    return applicationFees * watch("numTravellers");
  };

  const faqs = [
    {
      question: "What are the visa processing options?",
      answer: "We offer three processing types: Standard, Priority, and SuperPriority.",
    },
    {
      question: "Are the fees refundable?",
      answer: "Service charges for inquiries are non-refundable. Once an offer is accepted, additional fees may apply as per the offer terms.",
    },
    {
      question: "Can I apply for multiple visas?",
      answer: "Yes, but each visa type requires a separate inquiry. Our platform makes it easy to manage multiple inquiries.",
    },
    {
      question: "What happens after submitting an inquiry?",
      answer: "You'll receive an offer with detailed pricing and requirements. You can accept or decline the offer to proceed with the application.",
    },
    {
      question: "Is travel insurance mandatory?",
      answer: "Travel insurance may be required for the visa application process, depending on the country and visa type.",
    },
    {
      question: "What is ODMV?",
      answer: "ODMV (Online Document and Biometric Verification) is an additional service for biometric data and document submission, available for select visa types.",
    },
    {
      question: "What is Premium Lounge service?",
      answer: "Premium Lounge offers expedited processing and dedicated support at visa application centers, where available.",
    },
  ];

  const handleAccordionClick = (index) => {
    setOpenAccordion(openAccordion === index ? null : index);
  };

  const onSubmit = (data) => {
    if (!data.visaType || !data.numTravellers || !data.processingType) {
      toast.error("Please fill all required fields");
      return;
    }
    const selectedType = visaTypes.find((vt) => vt.typeOfVisa === data.visaType);
    if (!selectedType) {
      toast.error("Invalid visa type selected");
      return;
    }
    if (applicationFees === 0) {
      toast.error("Invalid service charges. Please select a valid visa type.");
      return;
    }
    const payload = {
      visaTypeId: selectedType.id,
      typeOfVisa: data.visaType,
      noOfTravellers: Number.parseInt(data.numTravellers),
      applicationFees,
      processingType: data.processingType,
      odmv: data.odmv,
      premiumLounge: data.premiumLounge,
    };
    onNext(payload);
    toast.success("Inquiry details saved! Proceeding to review.");
  };

  const countryImageMap = {
    GB: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=2070",
    SA: "https://blogassets.airtel.in/wp-content/uploads/2024/12/Saudi-Arabia.png",
    default: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021",
  };
  const backgroundImage = countryImageMap[country?.toUpperCase()] || countryImageMap.default;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 sm:h-20 sm:w-20 border-4 border-orange-200"></div>
            <div className="animate-spin rounded-full h-16 w-16 sm:h-20 sm:w-20 border-t-4 border-orange-500 absolute top-0 left-0"></div>
          </div>
          <p className="text-orange-700 font-semibold mt-4 text-sm sm:text-base">Loading visa details...</p>
        </div>
      </div>
    );
  }

  if (!countryName) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 flex justify-center items-center p-4">
        <div className="text-center max-w-md">
          <AlertTriangle className="h-12 w-12 sm:h-16 sm:w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Country not found</h2>
          <p className="text-gray-600 mb-6 text-sm sm:text-base">
            The requested country could not be found in our system.
          </p>
          <button
            onClick={handleBackStep}
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-all duration-300 text-sm sm:text-base"
          >
            Back to Instructions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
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

      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-48 h-48 sm:w-72 sm:h-72 bg-orange-200/30 rounded-full blur-3xl"></div>
          <div className="absolute top-40 right-20 w-64 h-64 sm:w-96 sm:h-96 bg-orange-300/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-1/3 w-56 h-56 sm:w-80 sm:h-80 bg-orange-400/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
          <button
            onClick={handleBackStep}
            className="mb-8 text-orange-600 hover:text-orange-500 flex items-center gap-2 transition-all duration-300 text-sm font-medium bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-orange-200 hover:border-orange-300"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Instructions
          </button>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12 sm:mb-16"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="inline-flex items-center px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-orange-100 border border-orange-200 mb-6 sm:mb-8"
            >
              <Star className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 mr-2" />
              <span className="text-orange-700 font-medium text-xs sm:text-sm">Trusted by 500,000+ travelers</span>
            </motion.div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 sm:mb-8 tracking-tight">
              Get Your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">
                {countryName}
              </span>
              <br />
              Visa on Time
            </h1>

            <p className="text-lg sm:text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
              Fast, reliable visa processing for your worldwide adventures.
              <br />
              <span className="text-orange-600 font-medium">Join millions who trust us with their journeys.</span>
            </p>

            <div className="flex flex-wrap gap-4 sm:gap-8 justify-center">
              {[
                { icon: Shield, text: "Bank-level Security", desc: "Your data is protected" },
                { icon: Zap, text: "Lightning Fast", desc: "Get results in minutes" },
                { icon: CheckCircleIcon, text: "98% Success Rate", desc: "Highest in the industry" },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="flex items-center gap-2 sm:gap-3 px-3 sm:px-6 py-2 sm:py-4 bg-white/60 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-white/20"
                >
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg sm:rounded-xl flex items-center justify-center">
                    <item.icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-xs sm:text-sm">{item.text}</div>
                    <div className="text-xs text-gray-600 hidden sm:block">{item.desc}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-20">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
          <div className="grid lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="lg:col-span-3 space-y-6 sm:space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="bg-white/80 backdrop-blur-xl p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl border border-white/20"
              >
                <div className="flex items-center gap-3 mb-6 sm:mb-8">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-xl sm:rounded-full flex items-center justify-center">
                    <Globe className="text-orange-600 w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Select Inquiry Details</h2>
                    <p className="text-gray-600 text-sm sm:text-base">Choose your preferred visa type and options</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">Visa Type *</label>
                    <div className="relative">
                      <select
                        {...register("visaType", { required: "Visa type is required" })}
                        onChange={(e) => setSelectedVisaType(e.target.value)}
                        className="w-full p-3 sm:p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500 outline-none text-gray-700 bg-white appearance-none transition-all duration-300 hover:border-orange-300 text-sm sm:text-base"
                      >
                        <option value="">Select Visa Type</option>
                        {visaTypes.map((type) => (
                          <option key={type.id} value={type.typeOfVisa}>
                            {type.typeOfVisa} (₹{parseFloat(type.applicationFees).toLocaleString()})
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 sm:px-4 text-gray-400">
                        <ChevronDown size={18} className="sm:w-5 sm:h-5" />
                      </div>
                    </div>
                    {errors.visaType && (
                      <p className="text-red-500 text-xs sm:text-sm flex items-center gap-1">
                        <AlertCircle size={12} className="sm:w-3.5 sm:h-3.5" /> {errors.visaType.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">Number of Travelers *</label>
                    <div className="relative">
                      <select
                        {...register("numTravellers", { required: "Number of travelers is required" })}
                        className="w-full p-3 sm:p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500 outline-none text-gray-700 bg-white appearance-none transition-all duration-300 hover:border-orange-300 text-sm sm:text-base"
                      >
                        {[...Array(10).keys()].map((i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1} {i === 0 ? "Traveler" : "Travelers"}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 sm:px-4 text-gray-400">
                        <Users className="text-orange-500 w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                    </div>
                    {errors.numTravellers && (
                      <p className="text-red-500 text-xs sm:text-sm flex items-center gap-1">
                        <AlertCircle size={12} className="sm:w-3.5 sm:h-3.5" /> {errors.numTravellers.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">Processing Type *</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                      {["Standard", "Priority", "SuperPriority"].map((type) => (
                        <label
                          key={type}
                          className="flex items-center p-3 sm:p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-orange-400 transition-all duration-300"
                        >
                          <input
                            type="radio"
                            value={type}
                            {...register("processingType", { required: "Processing type is required" })}
                            onChange={() => setProcessingType(type)}
                            className="mr-3 text-orange-500 focus:ring-orange-500"
                            checked={processingType === type}
                          />
                          <div>
                            <span className="font-semibold text-gray-900 text-sm sm:text-base">{type}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                    {errors.processingType && (
                      <p className="text-red-500 text-xs sm:text-sm flex items-center gap-1">
                        <AlertCircle size={12} className="sm:w-3.5 sm:h-3.5" /> {errors.processingType.message}
                      </p>
                    )}
                  </div>

               <div className="space-y-3">
  <label className="block text-sm font-semibold text-gray-700">Additional Services</label>
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
    <label className="flex items-center p-3 sm:p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-orange-400 transition-all duration-300">
      <input
        type="checkbox"
        {...register("odmv")}
        onChange={(e) => setValue("odmv", e.target.checked)} // Explicitly set value on change
        className="mr-3 text-orange-500 focus:ring-orange-500"
      />
      <div>
        <span className="font-semibold text-gray-900 text-sm sm:text-base">ODMV</span>
        <p className="text-xs sm:text-sm text-gray-600">Online Document & Biometric Verification</p>
      </div>
    </label>
    <label className="flex items-center p-3 sm:p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-orange-400 transition-all duration-300">
      <input
        type="checkbox"
        {...register("premiumLounge")}
        onChange={(e) => setValue("premiumLounge", e.target.checked)} // Explicitly set value on change
        className="mr-3 text-orange-500 focus:ring-orange-500"
      />
      <div>
        <span className="font-semibold text-gray-900 text-sm sm:text-base">Premium Lounge</span>
        <p className="text-xs sm:text-sm text-gray-600">Expedited Service</p>
      </div>
    </label>
  </div>
</div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="bg-white/80 backdrop-blur-xl p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl border border-white/20"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-xl sm:rounded-full flex items-center justify-center">
                    <CreditCard className="text-orange-600 w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Fee Breakdown</h2>
                    <p className="text-gray-600 text-sm sm:text-base">Transparent pricing for your inquiry</p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-orange-200">
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-700 text-sm sm:text-base">
                        Application Fee (per traveler):
                      </span>
                      <span className="font-semibold text-gray-900 text-sm sm:text-base">
                        ₹{applicationFees.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-px bg-orange-300 my-3 sm:my-4"></div>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-900 text-base sm:text-lg">
                        Total for {watch("numTravellers")} Traveler(s):
                      </span>
                      <span className="font-bold text-orange-700 text-lg sm:text-xl">
                        ₹{calculateTotalAmount().toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="bg-white/80 backdrop-blur-xl p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl border border-white/20"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-xl sm:rounded-full flex items-center justify-center">
                    <FileText className="text-orange-600 w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Required Documents</h2>
                    <p className="text-gray-600 text-sm sm:text-base">Prepare these documents for your application</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {[
                    { name: "Passport (Front & Back)", icon: <FaPassport className="text-orange-500" size={20} /> },
                    { name: "Aadhaar Card (Front & Back)", icon: <FileText className="text-orange-500" size={20} /> },
                    { name: "Recent Passport Photo", icon: <Camera className="text-orange-500" size={20} /> },
                    {
                      name: "Bank Statement (Last 6 Months)",
                      icon: <CreditCard className="text-orange-500" size={20} />,
                    },
                    { name: "Travel Itinerary", icon: <Plane className="text-orange-500" size={20} /> },
                    { name: "Accommodation Proof", icon: <Hotel className="text-orange-500" size={20} /> },
                    { name: "Travel Insurance", icon: <Shield className="text-orange-500" size={20} /> },
                  ].map((item, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ scale: 1.05 }}
                      className="group bg-gradient-to-br from-orange-50 to-orange-100 p-3 sm:p-4 rounded-xl flex flex-col items-center gap-2 sm:gap-3 shadow-sm hover:shadow-md transition-all duration-300 border border-orange-200 hover:border-orange-300"
                    >
                      <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-orange-100 group-hover:bg-orange-200 flex items-center justify-center transition-colors duration-300">
                        {item.icon}
                      </div>
                      <span className="text-gray-700 font-medium text-xs sm:text-sm text-center leading-tight">
                        {item.name}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="bg-white/80 backdrop-blur-xl p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl border border-white/20"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-xl sm:rounded-full flex items-center justify-center">
                    <AlertCircle className="text-orange-600 w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Frequently Asked Questions</h2>
                    <p className="text-gray-600 text-sm sm:text-base">Get answers to common visa questions</p>
                  </div>
                </div>

                <div className="space-y-3 sm:space-y-4">
                  {faqs.map((faq, index) => (
                    <div
                      key={index}
                      className="border border-orange-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                    >
                      <button
                        type="button"
                        className="w-full p-4 sm:p-6 flex justify-between items-center bg-orange-50 hover:bg-orange-100 text-left transition-colors duration-300"
                        onClick={() => handleAccordionClick(index)}
                      >
                        <span className="text-base sm:text-lg font-semibold text-gray-900 pr-4">{faq.question}</span>
                        {openAccordion === index ? (
                          <ChevronUp className="text-orange-500 flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6" />
                        ) : (
                          <ChevronDown className="text-orange-500 flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6" />
                        )}
                      </button>
                      {openAccordion === index && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="p-4 sm:p-6 bg-white border-t border-orange-100"
                        >
                          <p className="text-gray-700 leading-relaxed text-sm sm:text-base">{faq.answer}</p>
                        </motion.div>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-1 space-y-4 sm:space-y-6">
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="bg-white/80 backdrop-blur-xl p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl border border-white/20 sticky top-6"
              >
                <h2 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 text-orange-600 flex items-center gap-2">
                  <CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="text-sm sm:text-base">Inquiry Summary</span>
                </h2>

                <div className="space-y-3 sm:space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:gap-4">
                    <div className="p-3 rounded-lg bg-orange-50 border border-orange-100">
                      <p className="text-xs text-gray-500 mb-1">Country</p>
                      <div className="font-semibold text-gray-900 text-sm truncate">
                        {countryName || "Not Selected"}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-orange-50 border border-orange-100">
                      <p className="text-xs text-gray-500 mb-1">Visa Type</p>
                      <div className="font-semibold text-gray-900 text-sm truncate">
                        {watch("visaType") || "Not Selected"}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-orange-50 border border-orange-100">
                      <p className="text-xs text-gray-500 mb-1">Travelers</p>
                      <div className="font-semibold text-gray-900 text-sm truncate">{watch("numTravellers") || 0}</div>
                    </div>

                    <div className="p-3 rounded-lg bg-orange-50 border border-orange-100">
                      <p className="text-xs text-gray-500 mb-1">Processing Type</p>
                      <div className="font-semibold text-gray-900 text-sm truncate">
                        {watch("processingType") || "Standard"}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-orange-50 border border-orange-100">
                      <p className="text-xs text-gray-500 mb-1">Additional Services</p>
                      <div className="font-semibold text-gray-900 text-sm truncate">
                        {watch("odmv") && "ODMV, "} {watch("premiumLounge") && "Premium Lounge"}
                        {!watch("odmv") && !watch("premiumLounge") && "None"}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 text-white">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-sm sm:text-base">Total Amount:</span>
                      <span className="font-bold text-base sm:text-lg">₹{calculateTotalAmount().toLocaleString()}</span>
                    </div>
                    <p className="text-orange-100 text-xs">
                      For {watch("numTravellers")} traveler(s) • {watch("processingType")} processing
                    </p>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="mt-4 sm:mt-6 w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-3 sm:py-4 px-4 sm:px-6 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <span>Proceed to Review</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.button>
              </motion.div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}