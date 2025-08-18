import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Toaster, toast } from "react-hot-toast";
import { CheckCircleIcon, ArrowRight, ChevronDown, ChevronUp, Camera, FileText, CreditCard, Plane, Hotel, Shield, AlertTriangle, AlertCircle } from "lucide-react";
import { FaPassport } from "react-icons/fa";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function ApplyVisa({ onNext, handleBackStep, countryCode: propCountryCode, countryName: propCountryName }) {
  const [openAccordion, setOpenAccordion] = useState(null);
  const [visaTypes, setVisaTypes] = useState([]);
  const [visaFees, setVisaFees] = useState([]);
  const [selectedVisaType, setSelectedVisaType] = useState("");
  const [visaValidityOptions, setVisaValidityOptions] = useState([]);
  const [selectedFees, setSelectedFees] = useState({
    visaCost: 0,
    embassyFee: 0,
    vfsFee: 0,
    applicationFee: 0,
    superPriorityFee: 0,
    gstPercent: 0,
    totalPerTraveler: 0,
  });
  const [superPriority, setSuperPriority] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [countryName, setCountryName] = useState(propCountryName || "");
  const { country } = useParams();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({ defaultValues: { numTravellers: 1, visaType: "", visaValidity: "" } });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const countryCode = propCountryCode || country;
        if (!countryCode) {
          throw new Error("No country code specified");
        }
        const [countriesRes, visaTypesRes, visaFeesRes] = await Promise.all([
          axios.get(`http://localhost:2512/api/countries`),
          axios.get(`http://localhost:2512/api/visa-types`),
          axios.get(`http://localhost:2512/api/visa-fees`),
        ]);

        const countries = countriesRes.data.filter((c) => c.status === "ACTIVE");
        const selectedCountry = countries.find((c) => c.code.toLowerCase() === countryCode.toLowerCase());
        if (!selectedCountry) {
          throw new Error(`Country with code ${countryCode} not found`);
        }
        if (!propCountryName) {
          setCountryName(selectedCountry.name);
        }

        const countryVisaTypes = visaTypesRes.data.filter(
          (vt) => vt.countryId === selectedCountry.id && vt.status === "ACTIVE"
        );
        setVisaTypes(countryVisaTypes);

        setVisaFees(visaFeesRes.data.filter((vf) => vf.VisaType?.countryId === selectedCountry.id));
        setIsLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        toast.error(err.message || "Failed to load visa details.");
        setIsLoading(false);
      }
    };
    fetchData();
  }, [country, propCountryCode, propCountryName]);

  useEffect(() => {
    if (selectedVisaType) {
      const selectedType = visaTypes.find((vt) => vt.typeOfVisa === selectedVisaType);
      if (selectedType) {
        const validities = visaFees
          .filter((vf) => vf.visaTypeId === selectedType.id)
          .map((vf) => vf.validity);
        setVisaValidityOptions(validities);
        if (validities.length > 0) {
          setValue("visaValidity", validities[0]);
          updateFees(selectedType.id, validities[0]);
        } else {
          setValue("visaValidity", "");
          setSelectedFees({
            visaCost: 0,
            embassyFee: 0,
            vfsFee: 0,
            applicationFee: 0,
            superPriorityFee: 0,
            gstPercent: 0,
            totalPerTraveler: 0,
          });
        }
      }
    } else {
      setVisaValidityOptions([]);
      setValue("visaValidity", "");
      setSelectedFees({
        visaCost: 0,
        embassyFee: 0,
        vfsFee: 0,
        applicationFee: 0,
        superPriorityFee: 0,
        gstPercent: 0,
        totalPerTraveler: 0,
      });
    }
  }, [selectedVisaType, visaTypes, visaFees, setValue]);

  useEffect(() => {
    const selectedType = visaTypes.find((vt) => vt.typeOfVisa === selectedVisaType);
    if (selectedType && watch("visaValidity")) {
      updateFees(selectedType.id, watch("visaValidity"));
    }
  }, [watch("visaValidity"), selectedVisaType, visaTypes, visaFees, superPriority]);

  const updateFees = (visaTypeId, validity) => {
    const fee = visaFees.find((vf) => vf.visaTypeId === visaTypeId && vf.validity === validity);
    if (fee) {
      const baseFee = (fee.visaCost || 0) + (fee.embassyFee || 0) + (fee.vfsFee || 0) + (fee.applicationFee || 0);
      const superPriorityFee = superPriority ? (fee.superPriorityFee || 0) : 0;
      const gstAmount = (baseFee + superPriorityFee) * (fee.gstPercent || 0) / 100;
      const totalPerTraveler = baseFee + superPriorityFee + gstAmount;
      setSelectedFees({
        visaCost: fee.visaCost || 0,
        embassyFee: fee.embassyFee || 0,
        vfsFee: fee.vfsFee || 0,
        applicationFee: fee.applicationFee || 0,
        superPriorityFee,
        gstPercent: fee.gstPercent || 0,
        totalPerTraveler,
      });
    } else {
      setSelectedFees({
        visaCost: 0,
        embassyFee: 0,
        vfsFee: 0,
        applicationFee: 0,
        superPriorityFee: 0,
        gstPercent: 0,
        totalPerTraveler: 0,
      });
    }
  };

  const calculateTotalAmount = () => {
    return selectedFees.totalPerTraveler * watch("numTravellers");
  };

  const faqs = [
    { question: "How long does visa processing take?", answer: "Standard processing takes 15-30 business days. Super Priority processing reduces this to 2-5 business days for an additional fee." },
    { question: "Are the fees refundable?", answer: "Visa application fees are non-refundable, regardless of the outcome. Contact support for payment-related issues." },
    { question: "Can I apply for multiple visas?", answer: "Yes, but each visa type requires a separate application with its own documents and fees." },
    { question: "What if my visa is rejected?", answer: "You'll receive a rejection reason. You can reapply after addressing the issues or appeal within the allowed timeframe." },
    { question: "Is travel insurance mandatory?", answer: "Yes, most countries require travel insurance with at least $30,000 in medical coverage for the entire stay." },
  ];

  const handleAccordionClick = (index) => {
    setOpenAccordion(openAccordion === index ? null : index);
  };

  const onSubmit = (data) => {
    if (!data.visaType || !data.visaValidity || !data.numTravellers) {
      toast.error("Please fill all required fields");
      return;
    }
    const selectedType = visaTypes.find((vt) => vt.typeOfVisa === data.visaType);
    if (!selectedType) {
      toast.error("Invalid visa type selected");
      return;
    }
    if (!selectedFees || selectedFees.totalPerTraveler === 0) {
      toast.error("Invalid fee structure. Please select a valid visa type and validity.");
      return;
    }
    const payload = {
      selectedVisaType: data.visaType,
      visaValidity: data.visaValidity,
      numTravellers: parseInt(data.numTravellers),
      visaId: selectedType.id,
      fees: selectedFees,
      superPriority,
    };
    onNext(payload);
    toast.success("Visa details saved! Proceeding to application form.");
  };

  const countryImageMap = {
    GB: "https://images.pexels.com/photos/460672/pexels-photo-460672.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=2",
    US: "https://images.pexels.com/photos/378570/pexels-photo-378570.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=2",
    default: "https://images.pexels.com/photos/356807/pexels-photo-356807.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=2",
  };
  const backgroundImage = countryImageMap[country?.toUpperCase()] || countryImageMap.default;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-orange-50 flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500 mb-4"></div>
          <p className="text-orange-700 font-medium">Loading visa details...</p>
        </div>
      </div>
    );
  }

  if (!countryName) {
    return (
      <div className="min-h-screen bg-orange-50 flex justify-center items-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-orange-700 font-medium">Country not found.</p>
          <button
            onClick={handleBackStep}
            className="mt-4 inline-flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
          >
            Back to Instructions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#fff",
            color: "#333",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
            borderLeft: "4px solid #f97316",
            padding: "16px",
          },
          success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
          error: { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
        }}
      />

      <div
        className="relative w-full h-[50vh] bg-cover bg-center flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url("${backgroundImage}")`,
        }}
      >
        <button
          onClick={handleBackStep}
          className="absolute top-4 left-4 text-orange-600 hover:text-orange-500 flex items-center gap-2 transition-all duration-300 text-sm font-medium z-20"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Instructions
        </button>
        <div className="relative z-10 text-center max-w-full px-4 sm:px-6 lg:px-8 mt-8">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4 leading-tight drop-shadow-lg">
            {countryName} <span className="text-amber-400">Visa Selection</span>
          </h1>
          <p className="text-lg text-amber-50 max-w-2xl mx-auto leading-relaxed">
            Select your visa type and validity to proceed with your application
          </p>
          <div className="flex flex-wrap gap-3 justify-center mt-8">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-500/20 mb-4">
              <CheckCircleIcon className="w-5 h-5 text-orange-300 mr-2" size={16} />
              <span className="text-orange-100 text-sm font-medium">Fast Processing</span>
            </div>
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-500/20 mb-4">
              <CheckCircleIcon className="w-5 h-5 text-orange-300 mr-2" size={16} />
              <span className="text-orange-100 text-sm font-medium">Secure Payments</span>
            </div>
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-500/20 mb-4">
              <CheckCircleIcon className="w-5 h-5 text-orange-300 mr-2" size={16} />
              <span className="text-orange-100 text-sm font-medium">24/7 Support</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-6 py-8 md:py-12">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="lg:col-span-2 space-y-6 lg:space-y-8">
              <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-orange-100 transition-all duration-300 hover:shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <h2 className="text-2xl sm:text-3xl font-bold text-orange-600">
                    Select Visa Details for {countryName}
                  </h2>
                </div>
                <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">Visa Type *</label>
                    <div className="relative">
                      <select
                        {...register("visaType", { required: "Visa type is required" })}
                        onChange={(e) => setSelectedVisaType(e.target.value)}
                        className="mt-1 block w-full p-3 pl-4 pr-10 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-gray-700 bg-white appearance-none transition-colors duration-200 hover:border-orange-300 cursor-pointer"
                      >
                        <option value="">Select Visa Type</option>
                        {visaTypes.map((type) => (
                          <option key={type.id} value={type.typeOfVisa}>
                            {type.typeOfVisa}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                        <ChevronDown size={18} />
                      </div>
                    </div>
                    {errors.visaType && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.visaType.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">Visa Validity *</label>
                    <div className="relative">
                      <select
                        {...register("visaValidity", { required: "Visa validity is required" })}
                        className="mt-1 block w-full p-3 pl-4 pr-10 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-gray-700 bg-white appearance-none transition-colors duration-200 hover:border-orange-300 cursor-pointer"
                      >
                        <option value="">Select Validity</option>
                        {visaValidityOptions.map((v, i) => (
                          <option key={i} value={v}>{v}</option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                        <ChevronDown size={18} />
                      </div>
                    </div>
                    {errors.visaValidity && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.visaValidity.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">Number of Travelers *</label>
                    <div className="relative">
                      <select
                        {...register("numTravellers", { required: "Number of travelers is required" })}
                        className="mt-1 block w-full p-3 pl-4 pr-10 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-gray-700 bg-white appearance-none transition-colors duration-200 hover:border-orange-300 cursor-pointer"
                      >
                        {[...Array(10).keys()].map((i) => (
                          <option key={i + 1} value={i + 1}>{i + 1}</option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                        <ChevronDown size={18} />
                      </div>
                    </div>
                    {errors.numTravellers && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.numTravellers.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">Processing Type *</label>
                    <div className="flex gap-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="standard"
                          checked={!superPriority}
                          onChange={() => setSuperPriority(false)}
                          className="mr-2 text-orange-500 focus:ring-orange-500"
                        />
                        <span className="text-gray-700">Standard</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="superPriority"
                          checked={superPriority}
                          onChange={() => setSuperPriority(true)}
                          className="mr-2 text-orange-500 focus:ring-orange-500"
                        />
                        <span className="text-gray-700">Super Priority</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-orange-100 transition-all duration-300 hover:shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <h2 className="text-2xl sm:text-3xl font-bold text-orange-600">
                    Fee Breakdown
                  </h2>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-700">Visa Cost (per traveler):</span>
                    <span className="font-medium text-gray-900">₹{selectedFees.visaCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-700">Embassy Fee (per traveler):</span>
                    <span className="font-medium text-gray-900">₹{selectedFees.embassyFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-700">VFS Fee (per traveler):</span>
                    <span className="font-medium text-gray-900">₹{selectedFees.vfsFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-700">Application Fee (per traveler):</span>
                    <span className="font-medium text-gray-900">₹{selectedFees.applicationFee.toLocaleString()}</span>
                  </div>
                  {superPriority && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-medium text-gray-700">Super Priority Fee (per traveler):</span>
                      <span className="font-medium text-gray-900">₹{selectedFees.superPriorityFee.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-700">GST ({selectedFees.gstPercent}%):</span>
                    <span className="font-medium text-gray-900">₹{((selectedFees.visaCost + selectedFees.embassyFee + selectedFees.vfsFee + selectedFees.applicationFee + selectedFees.superPriorityFee) * selectedFees.gstPercent / 100).toLocaleString()}</span>
                  </div>
                  <div className="h-px bg-orange-200 my-2"></div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-700">Total per Traveler:</span>
                    <span className="font-medium text-gray-900">₹{selectedFees.totalPerTraveler.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-gray-900">Total for {watch("numTravellers")} Traveler(s):</span>
                    <span className="font-bold text-orange-700">₹{calculateTotalAmount().toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-orange-100 transition-all duration-300 hover:shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <h2 className="text-2xl sm:text-3xl font-bold text-orange-600">
                    Required Documents
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {[
                    { name: "Passport (Front & Back)", icon: <FaPassport className="text-orange-500" size={20} /> },
                    { name: "Aadhaar Card (Front & Back)", icon: <FileText className="text-orange-500" size={20} /> },
                    { name: "Recent Passport Photo", icon: <Camera className="text-orange-500" size={20} /> },
                    { name: "Bank Statement (Last 6 Months)", icon: <CreditCard className="text-orange-500" size={20} /> },
                    { name: "Travel Itinerary", icon: <Plane className="text-orange-500" size={20} /> },
                    { name: "Accommodation Proof", icon: <Hotel className="text-orange-500" size={20} /> },
                    { name: "Travel Insurance", icon: <Shield className="text-orange-500" size={20} /> },
                  ].map((item, idx) => (
                    <div 
                      key={idx} 
                      className="group bg-white p-3 sm:p-4 rounded-lg flex items-center gap-2 sm:gap-3 shadow-sm hover:shadow-md transition-all duration-300 border border-orange-100 hover:border-orange-200 hover:bg-orange-50"
                    >
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-orange-100 group-hover:bg-orange-200 flex items-center justify-center transition-colors duration-300">
                        {item.icon}
                      </div>
                      <span className="text-gray-700 font-medium text-xs sm:text-sm">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-orange-100 transition-all duration-300 hover:shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <h2 className="text-2xl sm:text-3xl font-bold text-orange-600">
                    Application Process
                  </h2>
                </div>
                <div className="relative">
                  <div className="space-y-6 md:space-y-0 md:grid md:grid-cols-4 gap-4">
                    {[
                      { step: 1, title: "Select Visa", desc: "Choose visa type and validity" },
                      { step: 2, title: "Enter Details", desc: "Provide traveler and document info" },
                      { step: 3, title: "Review & Pay", desc: "Confirm details and make payment" },
                      { step: 4, title: "Submit", desc: "Application sent for processing" },
                    ].map((item, i) => (
                      <div key={i} className="relative flex md:block">
                        <div className="flex items-center md:flex-col md:text-center">
                          <div className="z-10 h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-orange-500 flex items-center justify-center text-white shadow-lg text-xl sm:text-2xl font-bold">
                            {item.step}
                          </div>
                          <div className="ml-4 md:ml-0 md:mt-4">
                            <h3 className="font-bold text-base sm:text-lg text-gray-900">{item.title}</h3>
                            <p className="text-xs sm:text-sm text-gray-600 mt-1">{item.desc}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-orange-100 transition-all duration-300 hover:shadow-xl">
                <div className="flex items-center gap-3 mb-6 justify-center sm:justify-start">
                  <h2 className="text-2xl sm:text-3xl font-bold text-orange-600">
                    Frequently Asked Questions
                  </h2>
                </div>
                <div className="space-y-3 sm:space-y-4 mt-6">
                  {faqs.map((faq, index) => (
                    <div
                      key={index}
                      className="border border-orange-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                    >
                      <button
                        type="button"
                        className="w-full p-4 flex justify-between items-center bg-orange-50 hover:bg-orange-100 text-left transition-colors duration-300 cursor-pointer"
                        onClick={() => handleAccordionClick(index)}
                      >
                        <span className="text-base sm:text-lg font-semibold text-gray-900">{faq.question}</span>
                        {openAccordion === index ? (
                          <ChevronUp className="text-orange-500 flex-shrink-0" />
                        ) : (
                          <ChevronDown className="text-orange-500 flex-shrink-0" />
                        )}
                      </button>
                      {openAccordion === index && (
                        <div className="p-4 bg-white">
                          <p className="text-gray-700 text-sm sm:text-base">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:space-y-6">
              <div className="bg-white p-3 rounded-xl shadow-lg border border-orange-100 sticky top-4">
                <h2 className="text-lg font-bold mb-2 text-orange-600 flex items-center">
                  <span>Visa Summary</span>
                </h2>
                
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-lg bg-orange-50 border border-orange-100">
                      <p className="text-xs text-gray-500">Country</p>
                      <div className="font-medium text-gray-900 text-xs sm:text-sm truncate">
                        {countryName || "Not Selected"}
                      </div>
                    </div>
                    
                    <div className="p-2 rounded-lg bg-orange-50 border border-orange-100">
                      <p className="text-xs text-gray-500">Visa Type</p>
                      <div className="font-medium text-gray-900 text-xs sm:text-sm truncate">
                        {watch("visaType") || "Not Selected"}
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-lg bg-orange-50 border border-orange-100">
                      <p className="text-xs text-gray-500">Validity</p>
                      <div className="font-medium text-gray-900 text-xs sm:text-sm truncate">
                        {watch("visaValidity") || "Not Selected"}
                      </div>
                    </div>
                    
                    <div className="p-2 rounded-lg bg-orange-50 border border-orange-100">
                      <p className="text-xs text-gray-500">Travelers</p>
                      <div className="font-medium text-gray-900 text-xs sm:text-sm truncate">
                        {watch("numTravellers") || 0}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-3 rounded-lg bg-orange-50 border border-orange-100">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-gray-700">Visa Cost:</span>
                      <span className="font-medium text-gray-900">₹{(selectedFees.visaCost * watch("numTravellers")).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-gray-700">Embassy Fee:</span>
                      <span className="font-medium text-gray-900">₹{(selectedFees.embassyFee * watch("numTravellers")).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-gray-700">VFS Fee:</span>
                      <span className="font-medium text-gray-900">₹{(selectedFees.vfsFee * watch("numTravellers")).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-gray-700">Application Fee:</span>
                      <span className="font-medium text-gray-900">₹{(selectedFees.applicationFee * watch("numTravellers")).toLocaleString()}</span>
                    </div>
                    {superPriority && (
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium text-gray-700">Super Priority Fee:</span>
                        <span className="font-medium text-gray-900">₹{(selectedFees.superPriorityFee * watch("numTravellers")).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-gray-700">GST ({selectedFees.gstPercent}%):</span>
                      <span className="font-medium text-gray-900">₹{((selectedFees.visaCost + selectedFees.embassyFee + selectedFees.vfsFee + selectedFees.applicationFee + selectedFees.superPriorityFee) * watch("numTravellers") * selectedFees.gstPercent / 100).toLocaleString()}</span>
                    </div>
                    <div className="h-px bg-orange-200 my-1"></div>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-900 text-xs">Total:</span>
                      <span className="font-bold text-orange-700 text-sm">₹{calculateTotalAmount().toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-3 w-full bg-orange-500 hover:bg-orange-600 text-white py-2 px-4 rounded-lg font-bold text-sm shadow-md hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <span>Proceed to Application Form</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}