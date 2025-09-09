"use client";
import { useState, useEffect } from "react";
import {
  User,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  Shield,
  Award,
  Briefcase,
  Mail,
  Phone,
  Calendar,
  Plane,
  Flag,
  FileText
} from "lucide-react";
import CustomDatePicker from "../services/CustomDatePicker";
import {
  getUrbaneGST
} from "../api/api" // Adjust the path as needed

function TravelerDetails({
  travelers,
  setPassengerDetails,
  isInternational = false,
  savedTravelerDetails,
  setLocalPassengerDetails,
  originAirport,
  destinationAirport,
  searchParams,
  error,
  useGST,
  setUseGST,
}) {
  // console.log("Parent Errors:", error); // For debugging

  // console.log(travelers)
  const isInternationalTrip = originAirport?.country !== "IN" || destinationAirport?.country !== "IN";
  isInternational = isInternationalTrip;
  // console.log("isInternational ", isInternational); // For debugging

  const [activeTab, setActiveTab] = useState("adults");
  const [expandedSections, setExpandedSections] = useState({
    adults: { basic: true },
    children: { basic: true },
    infants: { basic: true },
    contact: true,
    preferences: false,
  });
  const [showModal, setShowModal] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [errors, setErrors] = useState({
    adults: [],
    children: [],
    infants: [],
    contact: {},
  });

  const [passengerDetails, setLocalPassengerDetail] = useState({
    ...(savedTravelerDetails || {}),
    adults: [],
    children: [],
    infants: [],
    contact: {
      email: "",
      phone: "",
      gstNumber: "",
      gstCompanyName: "",
      gstAddress: "",
      gstArea: "",
      gstCity: "",
      gstPostalCode: "",
      gstEmail: "",
      gstPhoneNumber: "",
    },
  });

  const [gstModalOpen, setGstModalOpen] = useState(false)
  const [gstDetails, setGstDetails] = useState(null)

  useEffect(() => {
    if (error) {
      setErrors(error);
      if (
        Object.keys(error.adults?.[0] || {}).length > 0 ||
        Object.keys(error.children?.[0] || {}).length > 0 ||
        Object.keys(error.infants?.[0] || {}).length > 0 ||
        Object.keys(error.contact || {}).length > 0
      ) {
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
      }
    }
  }, [error]);

  useEffect(() => {
    const fetchGSTData = async () => {
      if (useGST) {
        const bookingContext = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
        console.log("Booking Context:", bookingContext)
        const productionInfo = bookingContext?.productionInfo
        console.log("Production GST:", productionInfo?.GST)
        try {
          const urbaneGST = await getUrbaneGST()
          console.log("Fetched GST Details:", urbaneGST?.gstDetails)
          setGstDetails(urbaneGST?.gstDetails)
        } catch (error) {
          console.error("Error fetching GST details:", error)
        }
      }
    }
    fetchGSTData()
  }, [useGST, getUrbaneGST])
  
  const bookingContext = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
  const productionGST = bookingContext?.productionInfo?.GST
  // console.log("gstDetails ", gstDetails);

  const handleImportGST = (gstData) => {
    const fields = [
      "gstNumber",
      "gstCompanyName",
      "gstAddress",
      "gstArea",
      "gstCity",
      "gstPostalCode",
      "gstEmail",
      "gstPhoneNumber",
    ]
    fields.forEach((field) => {
      if (gstData[field]) {
        const sanitized = field === "gstEmail" ? gstData[field] : sanitizeAlphaNumeric(gstData[field])
        handleContactInputChange(field, sanitized)
      }
    })
    setGstModalOpen(false)
  }

  const defaultAdult = {
    title: "",
    firstName: "",
    lastName: "",
    dob: "",
    email: "",
    phone: "",
    frequentFlyerNo: "",
    passportNumber: "",
    nationality: "",
    expiryDate: "",
  };

  const defaultChild = {
    title: "",
    firstName: "",
    lastName: "",
    dob: "",
    email: "",
    phone: "",
    frequentFlyerNo: "",
    passportNumber: "",
    nationality: "",
    expiryDate: "",
  };

  const defaultInfant = {
    title: "",
    firstName: "",
    lastName: "",
    dob: "",
    email: "",
    phone: "",
    frequentFlyerNo: "",
    passportNumber: "",
    nationality: "",
    expiryDate: "",
  };

  const validateEmail = (email) => {
    if (!email) return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassportNumber = (passportNumber) => {
    if (!passportNumber) return false;
    const passportRegex = /^[A-Za-z0-9]{6,12}$/;
    return passportRegex.test(passportNumber);
  };

  const validateFrequentFlyerNumber = (frequentFlyerNo) => {
    if (!frequentFlyerNo) return true;
    const ffRegex = /^[A-Za-z0-9]{6,20}$/;
    return ffRegex.test(frequentFlyerNo);
  };

  const validateGSTNumber = (gstNumber) => {
    if (!gstNumber) return true;
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstRegex.test(gstNumber);
  };

  const validateExpiryDate = (expiryDate, travelDate) => {
    if (!expiryDate || !travelDate) return false;
    const months = {
      JAN: 0,
      FEB: 1,
      MAR: 2,
      APR: 3,
      MAY: 4,
      JUN: 5,
      JUL: 6,
      AUG: 7,
      SEP: 8,
      OCT: 9,
      NOV: 10,
      DEC: 11,
    };
    const day = parseInt(expiryDate.slice(0, 2), 10);
    const monthStr = expiryDate.slice(2, 5).toUpperCase();
    const yearStr = expiryDate.slice(5, 7);
    const month = months[monthStr];
    if (month === undefined) return false;
    const year = parseInt(`20${yearStr}`, 10);
    const expiryDateDate = new Date(year, month, day);
    const travel = new Date(travelDate);
    if (isNaN(expiryDateDate) || isNaN(travel)) return false;
    const minValidExpiryDate = new Date(travel);
    minValidExpiryDate.setMonth(travel.getMonth() + 6);
    return expiryDateDate >= minValidExpiryDate;
  };

  const validateAdultAge = (dob, travelDate) => {
    if (!dob || !travelDate) return false;
    const dobDate = new Date(dob);
    const travel = new Date(travelDate);
    const ageInYears = (travel - dobDate) / (1000 * 60 * 60 * 24 * 365.25);
    return ageInYears >= 12;
  };

  const validateChildAge = (dob, travelDate) => {
    if (!dob || !travelDate) return false;
    const dobDate = new Date(dob);
    const travel = new Date(travelDate);
    const ageInYears = (travel - dobDate) / (1000 * 60 * 60 * 24 * 365.25);
    return ageInYears >= 2 && ageInYears < 12;
  };

  const validateInfantAge = (dob, travelDate) => {
    if (!dob || !travelDate) return false;
    const dobDate = new Date(dob);
    const travel = new Date(travelDate);
    const ageInYears = (travel - dobDate) / (1000 * 60 * 60 * 24 * 365.25);
    return ageInYears < 2;
  };

  const validateUniqueNames = (passengerDetails) => {
    const allPassengers = [
      ...passengerDetails.adults.map((p, i) => ({ ...p, type: "adult", index: i })),
      ...passengerDetails.children.map((p, i) => ({ ...p, type: "child", index: i })),
      ...passengerDetails.infants.map((p, i) => ({ ...p, type: "infant", index: i })),
    ];
    const nameSet = new Set();
    const duplicates = [];

    allPassengers.forEach((passenger, index) => {
      const fullName = `${passenger.title} ${passenger.firstName} ${passenger.lastName}`.trim().toLowerCase();
      if (nameSet.has(fullName)) {
        duplicates.push({ type: passenger.type, index: passenger.index, fullName });
      } else {
        nameSet.add(fullName);
      }
    });

    return duplicates;
  };

  const validateForm = () => {
    const newErrors = {
      adults: Array(passengerDetails.adults.length).fill({}),
      children: Array(passengerDetails.children.length).fill({}),
      infants: Array(passengerDetails.infants.length).fill({}),
      contact: {},
    };

    passengerDetails.adults.forEach((adult, index) => {
      const adultErrors = {};
      if (!adult.title) adultErrors.title = "Title is required";
      if (!adult.firstName) adultErrors.firstName = "First name is required";
      if (!adult.lastName) adultErrors.lastName = "Last name is required";
      if (isInternational) {
        if (!adult.dob) adultErrors.dob = "Date of birth is required";
        else if (!validateAdultAge(adult.dob, searchParams?.departureDate))
          adultErrors.dob = "Adult must be greater than 12 years old on travel date";
        if (!adult.passportNumber) adultErrors.passportNumber = "Passport number is required";
        else if (!validatePassportNumber(adult.passportNumber))
          adultErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)";
        if (!adult.nationality) adultErrors.nationality = "Nationality is required";
        if (!adult.expiryDate) adultErrors.expiryDate = "Passport expiry date is required";
        else if (!validateExpiryDate(adult.expiryDate, searchParams?.departureDate))
          adultErrors.expiryDate = "Expiry date must be after 6 months of the travel date";
      }
      if (adult.email && !validateEmail(adult.email)) adultErrors.email = "Invalid email format";
      if (adult.frequentFlyerNo && !validateFrequentFlyerNumber(adult.frequentFlyerNo))
        adultErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)";
      newErrors.adults[index] = adultErrors;
    });

    passengerDetails.children.forEach((child, index) => {
      const childErrors = {};
      if (!child.title) childErrors.title = "Title is required";
      if (!child.firstName) childErrors.firstName = "First name is required";
      if (!child.lastName) childErrors.lastName = "Last name is required";
      if (isInternational) {
        if (!child.dob) childErrors.dob = "Date of birth is required";
        else if (!validateChildAge(child.dob, searchParams?.departureDate))
          childErrors.dob = "Child must be between 2 and 12 years old on travel date";
        if (!child.passportNumber) childErrors.passportNumber = "Passport number is required";
        else if (!validatePassportNumber(child.passportNumber))
          childErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)";
        if (!child.nationality) childErrors.nationality = "Nationality is required";
        if (!child.expiryDate) childErrors.expiryDate = "Passport expiry date is required";
        else if (!validateExpiryDate(child.expiryDate, searchParams?.departureDate))
          childErrors.expiryDate = "Expiry date must be after 6 months of the travel date";
      }
      if (child.email && !validateEmail(child.email)) childErrors.email = "Invalid email format";
      if (child.frequentFlyerNo && !validateFrequentFlyerNumber(child.frequentFlyerNo))
        childErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)";
      newErrors.children[index] = childErrors;
    });

    passengerDetails.infants.forEach((infant, index) => {
      const infantErrors = {};
      if (!infant.title) infantErrors.title = "Title is required";
      if (!infant.firstName) infantErrors.firstName = "First name is required";
      if (!infant.lastName) infantErrors.lastName = "Last name is required";
      if (isInternational) {
        if (!infant.dob) infantErrors.dob = "Date of birth is required";
        else if (!validateInfantAge(infant.dob, searchParams?.departureDate))
          infantErrors.dob = "Infant must be under 2 years old on travel date";
        if (!infant.passportNumber) infantErrors.passportNumber = "Passport number is required";
        else if (!validatePassportNumber(infant.passportNumber))
          infantErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)";
        if (!infant.nationality) infantErrors.nationality = "Nationality is required";
        if (!infant.expiryDate) infantErrors.expiryDate = "Passport expiry date is required";
        else if (!validateExpiryDate(infant.expiryDate, searchParams?.departureDate))
          infantErrors.expiryDate = "Expiry date must be after 6 months of the travel date";
      }
      if (infant.email && !validateEmail(infant.email)) infantErrors.email = "Invalid email format";
      if (infant.frequentFlyerNo && !validateFrequentFlyerNumber(infant.frequentFlyerNo))
        infantErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)";
      newErrors.infants[index] = infantErrors;
    });

    const contactErrors = {};
    if (!passengerDetails.contact.email) contactErrors.email = "Email is required";
    else if (!validateEmail(passengerDetails.contact.email)) contactErrors.email = "Invalid email format";
    if (!passengerDetails.contact.phone) contactErrors.phone = "Phone number is required";
    if (useGST) {
      if (!passengerDetails.contact.gstNumber) contactErrors.gstNumber = "GST number is required";
      else if (!validateGSTNumber(passengerDetails.contact.gstNumber))
        contactErrors.gstNumber = "Invalid GST number (15 characters, e.g., 27ABCDE1234F1Z5)";
      if (!passengerDetails.contact.gstCompanyName) contactErrors.gstCompanyName = "Company name is required";
      if (!passengerDetails.contact.gstAddress) contactErrors.gstAddress = "GST address is required";
      if (!passengerDetails.contact.gstArea) contactErrors.gstAddress = "GST area is required";
      if (!passengerDetails.contact.gstCity) contactErrors.gstAddress = "GST city is required";
      if (!passengerDetails.contact.gstPostalCode) contactErrors.gstAddress = "GST postal code is required";
      if (!passengerDetails.contact.gstEmail) contactErrors.gstEmail = "GST email is required";
      else if (!validateEmail(passengerDetails.contact.gstEmail)) contactErrors.gstEmail = "Invalid GST email format";
    }
    newErrors.contact = contactErrors;

    const duplicates = validateUniqueNames(passengerDetails);
    duplicates.forEach(({ type, index }) => {
      newErrors[type][index] = {
        ...newErrors[type][index],
        firstName: "This name is already used by another passenger",
        lastName: "This name is already used by another passenger",
      };
    });

    setErrors(newErrors);
    const hasErrors = [
      ...newErrors.adults,
      ...newErrors.children,
      ...newErrors.infants,
      newErrors.contact,
    ].some((errorObj) => Object.keys(errorObj).length > 0);

    return !hasErrors;
  };

  const formatDate = (date, shortYear = false) => {
    if (!date) return "";
    const parsedDate = new Date(date);
    if (isNaN(parsedDate)) return "";
    const day = parsedDate.getDate().toString().padStart(2, "0");
    const month = parsedDate.toLocaleString("en-US", { month: "short" }).toUpperCase();
    const year = shortYear ? parsedDate.getFullYear().toString().slice(-2) : parsedDate.getFullYear();
    return `${day}${month}${year}`;
  };

  useEffect(() => {
    const initialPassengerDetails = {
      adults: [],
      children: [],
      infants: [],
      contact: {
        email: "gayatri251101@gmail.com",
        phone: "7250736309",
        gstNumber: "",
        gstCompanyName: "",
        gstAddress: "",
        gstArea: "",
        gstCity: "",
        gstPostalCode: "",
        gstEmail: "",
        gstPhoneNumber: "",
      },
    };

    const adultCount = travelers?.adults || 0;
    const childCount = travelers?.children || 0;
    const infantCount = travelers?.infants || 0;

    // If saved details are provided, use them; otherwise use default
    const savedAdults = savedTravelerDetails?.adults || [];
    const savedChildren = savedTravelerDetails?.children || [];
    const savedInfants = savedTravelerDetails?.infants || [];
    const savedContact = savedTravelerDetails?.contact || {};

    for (let i = 0; i < adultCount; i++) {
      initialPassengerDetails.adults.push(savedAdults[i] || { ...defaultAdult });
    }

    for (let i = 0; i < childCount; i++) {
      initialPassengerDetails.children.push(savedChildren[i] || { ...defaultChild });
    }

    for (let i = 0; i < infantCount; i++) {
      initialPassengerDetails.infants.push(savedInfants[i] || { ...defaultInfant });
    }

    // Override contact if saved
    initialPassengerDetails.contact = {
      ...initialPassengerDetails.contact,
      ...savedContact,
    };

    // Set errors structure
    setErrors({
      adults: Array(adultCount).fill({}),
      children: Array(childCount).fill({}),
      infants: Array(infantCount).fill({}),
      contact: {},
    });

    // Final set to states
    setLocalPassengerDetails(initialPassengerDetails);
    setLocalPassengerDetail(initialPassengerDetails);
    setPassengerDetails(initialPassengerDetails);
  }, [travelers, setPassengerDetails, savedTravelerDetails]);

  const toggleSection = (section, subsection = null) => {
    if (subsection) {
      setExpandedSections((prev) => ({
        ...prev,
        [section]: {
          ...prev[section],
          [subsection]: !prev[section][subsection],
        },
      }));
    } else {
      setExpandedSections((prev) => ({
        ...prev,
        [section]: !prev[section],
      }));
    }
  };

  const handlePassengerInputChange = (type, index, field, value) => {
    setLocalPassengerDetails((prev) => {
      const newDetails = { ...prev };
      const typeKey = type === "adult" ? "adults" : type === "child" ? "children" : "infants";
      const updatedTraveler = { ...newDetails[typeKey][index] };
      updatedTraveler[field] = value;
      newDetails[typeKey][index] = updatedTraveler;
      return newDetails;
    });

    setLocalPassengerDetail((prev) => {
      const newDetails = { ...prev };
      const typeKey = type === "adult" ? "adults" : type === "child" ? "children" : "infants";
      const updatedTraveler = { ...newDetails[typeKey][index] };
      updatedTraveler[field] = value;
      newDetails[typeKey][index] = updatedTraveler;
      return newDetails;
    });

    setErrors((prev) => {
      const newErrors = { ...prev };
      const typeKey = type === "adult" ? "adults" : type === "child" ? "children" : "infants";
      newErrors[typeKey][index] = { ...newErrors[typeKey][index], [field]: "" };
      return newErrors;
    });
  };

  const handleContactInputChange = (field, value) => {
    setLocalPassengerDetails((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value,
      },
    }));
    setLocalPassengerDetail((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value,
      },
    }));

    setErrors((prev) => ({
      ...prev,
      contact: { ...prev.contact, [field]: "" },
    }));
  };

  const openDetailsModal = () => {
    if (validateForm()) {
      setShowModal(true);
    } else {
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
    }
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const savePassengerDetails = () => {
    if (validateForm()) {
      setPassengerDetails(passengerDetails);
      setShowModal(false);
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
    }
  };

  const formatGender = (code) => {
    if (code === "M") return "Male";
    if (code === "F") return "Female";
    return code;
  };

  const getCountryName = (code) => {
    const countries = {
      IN: "India",
      US: "United States",
      UK: "United Kingdom",
      CA: "Canada",
      AU: "Australia",
      SG: "Singapore",
      AE: "United Arab Emirates",
    };
    return countries[code] || code;
  };

  const PassengerCard = ({ passenger, type, index }) => {
    const typeColors = {
      adult: "border-amber-300 bg-gradient-to-br from-amber-100 to-orange-100",
      child: "border-sky-300 bg-gradient-to-br from-sky-100 to-blue-100",
      infant: "border-purple-300 bg-gradient-to-br from-purple-100 to-pink-100",
    };

    const iconColors = {
      adult: "bg-amber-200 text-amber-700",
      child: "bg-sky-200 text-sky-700",
      infant: "bg-purple-200 text-purple-700",
    };

    return (
      <div
        className={`border-2 rounded-xl p-6 ${typeColors[type]} shadow-md hover:shadow-lg transition-all duration-300 w-full max-w-sm`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className={`w-10 h-10 rounded-full ${iconColors[type]} flex items-center justify-center mr-3`}>
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800 capitalize">
                {type} {index + 1}
              </h3>
              <p className="text-sm text-gray-600">
                {type === "child" ? "(2-11 yrs)" : type === "infant" ? "(under 2 yrs)" : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="bg-white/80 rounded-lg p-4 border border-white/50">
            <h4 className="text-lg font-semibold text-gray-800 mb-1">
              {passenger.title} {passenger.firstName} {passenger.lastName}
            </h4>
            {isInternational && passenger.dob && (
              <div className="flex items-center text-gray-600 text-sm">
                <Calendar className="w-4 h-4 mr-2" />
                <span>DOB: {passenger.dob}</span>
              </div>
            )}
            {passenger.email && (
              <div className="flex items-center text-gray-600 text-sm mt-2">
                <Mail className="w-4 h-4 mr-2" />
                <span>Email: {passenger.email}</span>
              </div>
            )}
            {passenger.phone && (
              <div className="flex items-center text-gray-600 text-sm mt-2">
                <Phone className="w-4 h-4 mr-2" />
                <span>Phone: {passenger.phone}</span>
              </div>
            )}
            {passenger.frequentFlyerNo && (
              <div className="flex items-center text-gray-600 text-sm mt-2">
                <Award className="w-4 h-4 mr-2" />
                <span>Frequent Flyer No.: {passenger.frequentFlyerNo}</span>
              </div>
            )}
            {isInternational && passenger.passportNumber && (
              <div className="flex items-center text-gray-600 text-sm mt-2">
                <Briefcase className="w-4 h-4 mr-2" />
                <span>Passport: {passenger.passportNumber}</span>
              </div>
            )}
            {isInternational && passenger.nationality && (
              <div className="flex items-center text-gray-600 text-sm mt-2">
                <Flag className="w-4 h-4 mr-2" />
                <span>Nationality: {getCountryName(passenger.nationality)}</span>
              </div>
            )}
            {isInternational && passenger.expiryDate && (
              <div className="flex items-center text-gray-600 text-sm mt-2">
                <Calendar className="w-4 h-4 mr-2" />
                <span>Expiry Date: {passenger.expiryDate}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderPassengerFields = (type) => {
    const passengers =  type === "adults"
        ? passengerDetails.adults
        : type === "children"
        ? passengerDetails.children
        : passengerDetails.infants;

    if (!passengers || passengers.length === 0) {
      return (
        <div className="p-6 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-600">No {type} travelers added.</p>
        </div>
      );
    }

    return (
      <div className="w-full">
        <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
          <div
            className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
              expandedSections[type]?.basic ? "bg-amber-100" : "bg-gray-50 hover:bg-amber-100"
            }`}
            onClick={() => toggleSection(type, "basic")}
          >
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <div className="bg-amber-200 p-2 rounded-full mr-3">
                <User className="w-5 h-5 text-amber-700" />
              </div>
              Basic Information
            </h3>
            {expandedSections[type]?.basic ? (
              <ChevronUp className="w-5 h-5 text-amber-600" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </div>

          {expandedSections[type]?.basic && (
            <div className="p-6 bg-white">
              {passengers.map((passenger, index) => (
                <div key={`${type}-${index}`} className="mb-8 last:mb-0">
                  <h4 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b">
                    {type === "adults" ? "Adult" : type === "children" ? "Child" : "Infant"} {index + 1}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Title*</label>
                      <select
                        className={`w-full p-3 border rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
                          errors[type] && errors[type][index]?.title ? "border-red-500" : "border-gray-300"
                        }`}
                        required
                        value={passenger?.title || ""}
                        onChange={(e) =>
                          handlePassengerInputChange(
                            type === "adults" ? "adult" : type === "children" ? "child" : "infant",
                            index,
                            "title",
                            e.target.value.trim()
                          )
                        }
                      >
                        <option value="">Select Title</option>
                        {type === "adults" && (
                          <>
                            <option value="Mr">Mr.</option>
                            <option value="Mrs">Mrs.</option>
                            <option value="Ms">Ms.</option>
                            <option value="Dr">Dr.</option>
                          </>
                        )}
                        {type === "children" && (
                          <>
                            <option value="Master">Master</option>
                            <option value="Miss">Miss</option>
                          </>
                        )}
                        {type === "infants" && (
                          <>
                            <option value="Baby">Baby</option>
                          </>
                        )}
                      </select>
                      {errors[type] && errors[type][index]?.title && (
                        <p className="text-red-500 text-xs mt-1">{errors[type][index].title}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">First Name*</label>
                      <input
                        type="text"
                        className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
                          errors[type] && errors[type][index]?.firstName ? "border-red-500" : "border-gray-300"
                        }`}
                        required
                        value={passenger?.firstName || ""}
                        onChange={(e) =>
                          handlePassengerInputChange(
                            type === "adults" ? "adult" : type === "children" ? "child" : "infant",
                            index,
                            "firstName",
                            e.target.value
                          )
                        }
                      />
                      {errors[type] && errors[type][index]?.firstName && (
                        <p className="text-red-500 text-xs mt-1">{errors[type][index].firstName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Last Name*</label>
                      <input
                        type="text"
                        className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
                          errors[type] && errors[type][index]?.lastName ? "border-red-500" : "border-gray-300"
                        }`}
                        required
                        value={passenger?.lastName || ""}
                        onChange={(e) =>
                          handlePassengerInputChange(
                            type === "adults" ? "adult" : type === "children" ? "child" : "infant",
                            index,
                            "lastName",
                            e.target.value
                          )
                        }
                      />
                      {errors[type] && errors[type][index]?.lastName && (
                        <p className="text-red-500 text-xs mt-1">{errors[type][index].lastName}</p>
                      )}
                    </div>

                    {isInternational && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth*</label>
                          <CustomDatePicker
                            selectedDate={passenger?.dob || ""}
                            onChange={(date) =>
                              handlePassengerInputChange(
                                type === "adults" ? "adult" : type === "children" ? "child" : "infant",
                                index,
                                "dob",
                                date
                              )
                            }
                            required
                            isDOB={true}
                            placeholderText="Select DOB (e.g., 10AUG01)"
                            className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
                              errors[type] && errors[type][index]?.dob ? "border-red-500" : "border-gray-300"
                            }`}
                          />
                          {errors[type] && errors[type][index]?.dob && (
                            <p className="text-red-500 text-xs mt-1">{errors[type][index].dob}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Passport Number*</label>
                          <input
                            type="text"
                            className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
                              errors[type] && errors[type][index]?.passportNumber ? "border-red-500" : "border-gray-300"
                            }`}
                            required
                            value={passenger?.passportNumber || ""}
                            onChange={(e) =>
                              handlePassengerInputChange(
                                type === "adults" ? "adult" : type === "children" ? "child" : "infant",
                                index,
                                "passportNumber",
                                e.target.value
                              )
                            }
                          />
                          {errors[type] && errors[type][index]?.passportNumber && (
                            <p className="text-red-500 text-xs mt-1">{errors[type][index].passportNumber}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Nationality*</label>
                          <select
                            className={`w-full p-3 border rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
                              errors[type] && errors[type][index]?.nationality ? "border-red-500" : "border-gray-300"
                            }`}
                            required
                            value={passenger?.nationality || ""}
                            onChange={(e) =>
                              handlePassengerInputChange(
                                type === "adults" ? "adult" : type === "children" ? "child" : "infant",
                                index,
                                "nationality",
                                e.target.value
                              )
                            }
                          >
                            <option value="">Select Nationality</option>
                            <option value="IN">India</option>
                            <option value="US">United States</option>
                            <option value="UK">United Kingdom</option>
                            <option value="CA">Canada</option>
                            <option value="AU">Australia</option>
                          </select>
                          {errors[type] && errors[type][index]?.nationality && (
                            <p className="text-red-500 text-xs mt-1">{errors[type][index].nationality}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Passport Expiry Date*</label>
                          <CustomDatePicker
                            selectedDate={passenger?.expiryDate || ""}
                            onChange={(date) =>
                              handlePassengerInputChange(
                                type === "adults" ? "adult" : type === "children" ? "child" : "infant",
                                index,
                                "expiryDate",
                                date
                              )
                            }
                            required
                            isDOB={false}
                            placeholderText="Select Expiry Date (e.g., 10AUG27)"
                            className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
                              errors[type] && errors[type][index]?.expiryDate ? "border-red-500" : "border-gray-300"
                            }`}
                          />
                          {errors[type] && errors[type][index]?.expiryDate && (
                            <p className="text-red-500 text-xs mt-1">{errors[type][index].expiryDate}</p>
                          )}
                        </div>
                      </>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email (Optional)</label>
                      <input
                        type="email"
                        className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
                          errors[type] && errors[type][index]?.email ? "border-red-500" : "border-gray-300"
                        }`}
                        value={passenger?.email || ""}
                        onChange={(e) =>
                          handlePassengerInputChange(
                            type === "adults" ? "adult" : type === "children" ? "child" : "infant",
                            index,
                            "email",
                            e.target.value
                          )
                        }
                      />
                      {errors[type] && errors[type][index]?.email && (
                        <p className="text-red-500 text-xs mt-1">{errors[type][index].email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number (Optional)</label>
                      <input
                        type="tel"
                        className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                        value={passenger?.phone || ""}
                        onChange={(e) =>
                          handlePassengerInputChange(
                            type === "adults" ? "adult" : type === "children" ? "child" : "infant",
                            index,
                            "phone",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Frequent Flyer No. (Optional)</label>
                      <input
                        type="text"
                        className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
                          errors[type] && errors[type][index]?.frequentFlyerNo ? "border-red-500" : "border-gray-300"
                        }`}
                        value={passenger?.frequentFlyerNo || ""}
                        onChange={(e) =>
                          handlePassengerInputChange(
                            type === "adults" ? "adult" : type === "children" ? "child" : "infant",
                            index,
                            "frequentFlyerNo",
                            e.target.value
                          )
                        }
                      />
                      {errors[type] && errors[type][index]?.frequentFlyerNo && (
                        <p className="text-red-500 text-xs mt-1">{errors[type][index].frequentFlyerNo}</p>
                      )}
                    </div>
                  </div>
                  {isInternational && (
                    <div className="mt-5 bg-sky-50 border border-sky-200 rounded-lg p-4 text-sm text-sky-800 flex items-start">
                      <Shield className="w-5 h-5 text-sky-600 mr-3 mt-0.5 flex-shrink-0" />
                      <p>
                        Passport must be valid for at least 6 months from the date of travel. Please ensure all details
                        match your passport exactly.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const sanitizeAlphaNumeric = (value) => {
    return value.replace(/[^a-zA-Z0-9\s]/g, ""); // allows letters, numbers, spaces
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 bg-red-100 border border-red-300 text-red-800 px-6 py-4 rounded-xl z-50 shadow-lg flex items-center animate-fade-in">
          <div className="bg-red-200 rounded-full p-1 mr-3">
            <X className="w-5 h-5 text-red-700" />
          </div>
          <div>
            <p className="font-semibold">Validation Errors</p>
            <p className="text-sm text-red-700">Please correct the errors in the form before proceeding.</p>
          </div>
        </div>
      )}

      <div className="mb-6 flex items-center">
        <div className={`p-2 rounded-lg ${isInternational ? "bg-blue-100" : "bg-green-100"} mr-3`}>
          <Plane className={`w-5 h-5 ${isInternational ? "text-blue-700" : "text-green-700"}`} />
        </div>
        <span className="font-semibold text-gray-800">
          {isInternational ? "International Flight" : "Domestic Flight"}
        </span>
      </div>

      <div className="flex overflow-x-auto pb-2 mb-6 border-b border-gray-200 scrollbar-hide">
        {travelers?.adults > 0 && (
          <button
            className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
              activeTab === "adults"
                ? "bg-amber-100 text-amber-800 font-semibold border-b-2 border-amber-600 shadow-sm"
                : "text-gray-600 hover:text-amber-700 hover:bg-amber-50"
            }`}
            onClick={() => setActiveTab("adults")}
          >
            <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-700 flex items-center justify-center mr-2">
              <User className="w-4 h-4" />
            </div>
            <span className={activeTab === "adults" ? "font-semibold" : ""}>Adults ({travelers.adults})</span>
          </button>
        )}

        {travelers?.children > 0 && (
          <button
            className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
              activeTab === "children"
                ? "bg-sky-100 text-sky-800 font-semibold border-b-2 border-sky-600 shadow-sm"
                : "text-gray-600 hover:text-sky-700 hover:bg-sky-50"
            }`}
            onClick={() => setActiveTab("children")}
          >
            <div className="w-8 h-8 rounded-full bg-sky-200 text-sky-700 flex items-center justify-center mr-2">
              <User className="w-4 h-4" />
            </div>
            <span className={activeTab === "children" ? "font-semibold" : ""}>Children ({travelers.children})</span>
          </button>
        )}

        {travelers?.infants > 0 && (
          <button
            className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
              activeTab === "infants"
                ? "bg-purple-100 text-purple-800 font-semibold border-b-2 border-purple-600 shadow-sm"
                : "text-gray-600 hover:text-purple-700 hover:bg-purple-50"
            }`}
            onClick={() => setActiveTab("infants")}
          >
            <div className="w-8 h-8 rounded-full bg-purple-200 text-purple-700 flex items-center justify-center mr-2">
              <User className="w-4 h-4" />
            </div>
            <span className={activeTab === "infants" ? "font-semibold" : ""}>Infants ({travelers.infants})</span>
          </button>
        )}
      </div>

      <div className={activeTab === "adults" ? "block" : "hidden"}>{renderPassengerFields("adults")}</div>
      <div className={activeTab === "children" ? "block" : "hidden"}>{renderPassengerFields("children")}</div>
      <div className={activeTab === "infants" ? "block" : "hidden"}>{renderPassengerFields("infants")}</div>

      <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
        <div
          className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
            expandedSections.contact ? "bg-blue-100" : "bg-gray-50 hover:bg-blue-100"
          }`}
          onClick={() => toggleSection("contact")}
        >
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <div className="bg-blue-200 p-2 rounded-full mr-3">
              <Mail className="w-5 h-5 text-blue-700" />
            </div>
            Contact Information
          </h3>
          {expandedSections.contact ? (
            <ChevronUp className="w-5 h-5 text-blue-600" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-500" />
          )}
        </div>

        {/* {expandedSections.contact && (
          <div className="p-6 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email*</label>
                <input
                  type="email"
                  className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
                    errors.contact?.email ? "border-red-500" : "border-gray-300"
                  }`}
                  required
                  value={passengerDetails.contact?.email || ""}
                  onChange={(e) => handleContactInputChange("email", e.target.value)}
                />
                <p className="text-sm text-gray-500 mt-1">Ticket details will be sent to this email</p>
                {errors.contact?.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.contact.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number*</label>
                <input
                  type="tel"
                  className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
                    errors.contact?.phone ? "border-red-500" : "border-gray-300"
                  }`}
                  required
                  value={passengerDetails.contact?.phone || ""}
                  onChange={(e) => handleContactInputChange("phone", e.target.value)}
                />
                <p className="text-sm text-gray-500 mt-1">For important travel updates</p>
                {errors.contact?.phone && (
                  <p className="text-red-500 text-xs mt-1">{errors.contact.phone}</p>
                )}
              </div>
            </div>

            <div className="mt-5">
              <div>
                <input
                  type="checkbox"
                  id="gst-checkbox"
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  checked={useGST}
                  onChange={() => setUseGST(!useGST)}
                />
                <label htmlFor="gst-checkbox" className="ml-2 text-sm font-medium text-gray-700">
                  Add GST details for this booking
                </label>
              </div>
            </div>

            {useGST && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">GST Number*</label>
                    <input
                      type="text"
                      className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all ${
                        errors.contact?.gstNumber ? "border-red-500" : "border-gray-300"
                      }`}
                      required
                      value={passengerDetails.contact?.gstNumber || ""}
                      onChange={(e) => handleContactInputChange("gstNumber", e.target.value)}
                      placeholder="Enter your 15-digit GST number"
                      onKeyUp={(e) => {                      
                        const sanitized = sanitizeAlphaNumeric(e.currentTarget.value);
                        if (sanitized !== e.currentTarget.value) {
                          e.currentTarget.value = sanitized;
                        }
                        handleContactInputChange("gstNumber", sanitized); // or the appropriate field key
                      }} 
                    />
                    {errors.contact?.gstNumber && (
                      <p className="text-red-500 text-xs mt-1">{errors.contact.gstNumber}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Company Name*</label>
                    <input
                      type="text"
                      className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all ${
                        errors.contact?.gstCompanyName ? "border-red-500" : "border-gray-300"
                      }`}
                      required
                      value={passengerDetails.contact?.gstCompanyName || ""}
                      onChange={(e) => handleContactInputChange("gstCompanyName", e.target.value)}
                       onKeyUp={(e) => {                      
                        const sanitized = sanitizeAlphaNumeric(e.currentTarget.value);
                        if (sanitized !== e.currentTarget.value) {
                          e.currentTarget.value = sanitized;
                        }
                        handleContactInputChange("gstCompanyName", sanitized); // or the appropriate field key
                      }} 
                      placeholder="Enter company name"
                    />
                    {errors.contact?.gstCompanyName && (
                      <p className="text-red-500 text-xs mt-1">{errors.contact.gstCompanyName}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">GST Address*</label>
                    <input
                      type="text"
                      className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all ${
                        errors.contact?.gstAddress ? "border-red-500" : "border-gray-300"
                      }`}
                      required
                      value={passengerDetails.contact?.gstAddress || ""}
                      onChange={(e) => handleContactInputChange("gstAddress", e.target.value)}
                        onKeyUp={(e) => {                      
                        const sanitized = sanitizeAlphaNumeric(e.currentTarget.value);
                        if (sanitized !== e.currentTarget.value) {
                          e.currentTarget.value = sanitized;
                        }
                        handleContactInputChange("gstAddress", sanitized); // or the appropriate field key
                      }} 
                      placeholder="Enter GST address"
                    />
                    {errors.contact?.gstAddress && (
                      <p className="text-red-500 text-xs mt-1">{errors.contact.gstAddress}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">GST Area/Street*</label>
                    <input
                      type="text"
                      className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all ${
                        errors.contact?.gstArea ? "border-red-500" : "border-gray-300"
                      }`}
                      required
                      value={passengerDetails.contact?.gstArea || ""}
                      onChange={(e) => handleContactInputChange("gstArea", e.target.value)}
                      onKeyUp={(e) => {                      
                        const sanitized = sanitizeAlphaNumeric(e.currentTarget.value);
                        if (sanitized !== e.currentTarget.value) {
                          e.currentTarget.value = sanitized;
                        }
                        handleContactInputChange("gstArea", sanitized); // or the appropriate field key
                      }} 
                      placeholder="Enter GST Area/Street"
                    />
                    {errors.contact?.gstArea && (
                      <p className="text-red-500 text-xs mt-1">{errors.contact.gstArea}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">GST City*</label>
                    <input
                      type="text"
                      className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all ${
                        errors.contact?.gstCity ? "border-red-500" : "border-gray-300"
                      }`}
                      required
                      value={passengerDetails.contact?.gstCity || ""}
                      onChange={(e) => handleContactInputChange("gstCity", e.target.value)}
                      onKeyUp={(e) => {                      
                        const sanitized = sanitizeAlphaNumeric(e.currentTarget.value);
                        if (sanitized !== e.currentTarget.value) {
                          e.currentTarget.value = sanitized;
                        }
                        handleContactInputChange("gstCity", sanitized); // or the appropriate field key
                      }} 
                      placeholder="Enter GST City"
                    />
                    {errors.contact?.gstCity && (
                      <p className="text-red-500 text-xs mt-1">{errors.contact.gstCity}</p>
                    )}
                  </div>    
                   <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">GST Postal Code*</label>
                    <input
                      type="text"
                      className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all ${
                        errors.contact?.gstPostalCode ? "border-red-500" : "border-gray-300"
                      }`}
                      required
                      value={passengerDetails.contact?.gstPostalCode || ""}
                      onChange={(e) => handleContactInputChange("gstPostalCode", e.target.value)}
                      onKeyUp={(e) => {                      
                        const sanitized = sanitizeAlphaNumeric(e.currentTarget.value);
                        if (sanitized !== e.currentTarget.value) {
                          e.currentTarget.value = sanitized;
                        }
                        handleContactInputChange("gstPostalCode", sanitized); // or the appropriate field key
                      }} 
                      placeholder="Enter GST Postal Code"
                    />
                    {errors.contact?.gstPostalCode && (
                      <p className="text-red-500 text-xs mt-1">{errors.contact.gstPostalCode}</p>
                    )}
                  </div>                
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">GST Email*</label>
                    <input
                      type="email"
                      className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all ${
                        errors.contact?.gstEmail ? "border-red-500" : "border-gray-300"
                      }`}
                      required
                      value={passengerDetails.contact?.gstEmail || ""}
                      onChange={(e) => handleContactInputChange("gstEmail", e.target.value)}               
                      placeholder="Enter GST email"
                    />
                    {errors.contact?.gstEmail && (
                      <p className="text-red-500 text-xs mt-1">{errors.contact.gstEmail}</p>
                    )}
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">GST Phone Number*</label>
                    <input
                      type="tel"
                      className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all ${
                        errors.contact?.gstPhoneNumber ? "border-red-500" : "border-gray-300"
                      }`}
                      required
                      value={passengerDetails.contact?.gstPhoneNumber || ""}
                      onChange={(e) => handleContactInputChange("gstPhoneNumber", e.target.value)}
                      onKeyUp={(e) => {                      
                        const sanitized = sanitizeAlphaNumeric(e.currentTarget.value);
                        if (sanitized !== e.currentTarget.value) {
                          e.currentTarget.value = sanitized;
                        }
                        handleContactInputChange("gstPhoneNumber", sanitized); // or the appropriate field key
                      }} 
                      placeholder="Enter GST Phone Number"
                    />
                    {errors.contact?.gstPhoneNumber && (
                      <p className="text-red-500 text-xs mt-1">{errors.contact.gstPhoneNumber}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )} */}

      {expandedSections.contact && (
        <div className="p-6 bg-white rounded-3xl shadow-lg border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email*</label>
              <input
                type="email"
                className={`w-full p-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 ${
                  errors.contact?.email ? "border-red-500" : "border-gray-300"
                }`}
                required
                value={passengerDetails.contact?.email || ""}
                onChange={(e) => handleContactInputChange("email", e.target.value)}
              />
              <p className="text-sm text-gray-500 mt-1">Ticket details will be sent to this email</p>
              {errors.contact?.email && (
                <p className="text-red-500 text-xs mt-1">{errors.contact.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number*</label>
              <input
                type="tel"
                className={`w-full p-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 ${
                  errors.contact?.phone ? "border-red-500" : "border-gray-300"
                }`}
                required
                value={passengerDetails.contact?.phone || ""}
                onChange={(e) => handleContactInputChange("phone", e.target.value)}
              />
              <p className="text-sm text-gray-500 mt-1">For important travel updates</p>
              {errors.contact?.phone && (
                <p className="text-red-500 text-xs mt-1">{errors.contact.phone}</p>
              )}
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="gst-checkbox"
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                checked={useGST}
                onChange={() => setUseGST(!useGST)}
              />
              <label htmlFor="gst-checkbox" className="ml-2 text-sm font-semibold text-gray-700">
                Add GST details for this booking
              </label>
            </div>
          </div>

          {useGST && (
            <div className="mt-4 p-5 bg-gray-50 rounded-2xl border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">GST Details</h3>
                <button
                  onClick={() => setGstModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-all duration-300 shadow-sm hover:shadow-md font-semibold"
                >
                  <FileText className="w-4 h-4" />
                  Import GST
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">GST Number*</label>
                  <input
                    type="text"
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-300 ${
                      errors.contact?.gstNumber ? "border-red-500" : "border-gray-300"
                    }`}
                    required
                    value={passengerDetails.contact?.gstNumber || ""}
                    onChange={(e) => handleContactInputChange("gstNumber", e.target.value)}
                    onKeyUp={(e) => {
                      const sanitized = sanitizeAlphaNumeric(e.currentTarget.value)
                      if (sanitized !== e.currentTarget.value) {
                        e.currentTarget.value = sanitized
                      }
                      handleContactInputChange("gstNumber", sanitized)
                    }}
                    placeholder="Enter your 15-digit GST number"
                  />
                  {errors.contact?.gstNumber && (
                    <p className="text-red-500 text-xs mt-1">{errors.contact.gstNumber}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name*</label>
                  <input
                    type="text"
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-300 ${
                      errors.contact?.gstCompanyName ? "border-red-500" : "border-gray-300"
                    }`}
                    required
                    value={passengerDetails.contact?.gstCompanyName || ""}
                    onChange={(e) => handleContactInputChange("gstCompanyName", e.target.value)}
                    onKeyUp={(e) => {
                      const sanitized = sanitizeAlphaNumeric(e.currentTarget.value)
                      if (sanitized !== e.currentTarget.value) {
                        e.currentTarget.value = sanitized
                      }
                      handleContactInputChange("gstCompanyName", sanitized)
                    }}
                    placeholder="Enter company name"
                  />
                  {errors.contact?.gstCompanyName && (
                    <p className="text-red-500 text-xs mt-1">{errors.contact.gstCompanyName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">GST Address*</label>
                  <input
                    type="text"
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-300 ${
                      errors.contact?.gstAddress ? "border-red-500" : "border-gray-300"
                    }`}
                    required
                    value={passengerDetails.contact?.gstAddress || ""}
                    onChange={(e) => handleContactInputChange("gstAddress", e.target.value)}
                    onKeyUp={(e) => {
                      const sanitized = sanitizeAlphaNumeric(e.currentTarget.value)
                      if (sanitized !== e.currentTarget.value) {
                        e.currentTarget.value = sanitized
                      }
                      handleContactInputChange("gstAddress", sanitized)
                    }}
                    placeholder="Enter GST address"
                  />
                  {errors.contact?.gstAddress && (
                    <p className="text-red-500 text-xs mt-1">{errors.contact.gstAddress}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">GST Area/Street*</label>
                  <input
                    type="text"
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-300 ${
                      errors.contact?.gstArea ? "border-red-500" : "border-gray-300"
                    }`}
                    required
                    value={passengerDetails.contact?.gstArea || ""}
                    onChange={(e) => handleContactInputChange("gstArea", e.target.value)}
                    onKeyUp={(e) => {
                      const sanitized = sanitizeAlphaNumeric(e.currentTarget.value)
                      if (sanitized !== e.currentTarget.value) {
                        e.currentTarget.value = sanitized
                      }
                      handleContactInputChange("gstArea", sanitized)
                    }}
                    placeholder="Enter GST Area/Street"
                  />
                  {errors.contact?.gstArea && (
                    <p className="text-red-500 text-xs mt-1">{errors.contact.gstArea}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">GST City*</label>
                  <input
                    type="text"
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-300 ${
                      errors.contact?.gstCity ? "border-red-500" : "border-gray-300"
                    }`}
                    required
                    value={passengerDetails.contact?.gstCity || ""}
                    onChange={(e) => handleContactInputChange("gstCity", e.target.value)}
                    onKeyUp={(e) => {
                      const sanitized = sanitizeAlphaNumeric(e.currentTarget.value)
                      if (sanitized !== e.currentTarget.value) {
                        e.currentTarget.value = sanitized
                      }
                      handleContactInputChange("gstCity", sanitized)
                    }}
                    placeholder="Enter GST City"
                  />
                  {errors.contact?.gstCity && (
                    <p className="text-red-500 text-xs mt-1">{errors.contact.gstCity}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">GST Postal Code*</label>
                  <input
                    type="text"
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-300 ${
                      errors.contact?.gstPostalCode ? "border-red-500" : "border-gray-300"
                    }`}
                    required
                    value={passengerDetails.contact?.gstPostalCode || ""}
                    onChange={(e) => handleContactInputChange("gstPostalCode", e.target.value)}
                    onKeyUp={(e) => {
                      const sanitized = sanitizeAlphaNumeric(e.currentTarget.value)
                      if (sanitized !== e.currentTarget.value) {
                        e.currentTarget.value = sanitized
                      }
                      handleContactInputChange("gstPostalCode", sanitized)
                    }}
                    placeholder="Enter GST Postal Code"
                  />
                  {errors.contact?.gstPostalCode && (
                    <p className="text-red-500 text-xs mt-1">{errors.contact.gstPostalCode}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">GST Email*</label>
                  <input
                    type="email"
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-300 ${
                      errors.contact?.gstEmail ? "border-red-500" : "border-gray-300"
                    }`}
                    required
                    value={passengerDetails.contact?.gstEmail || ""}
                    onChange={(e) => handleContactInputChange("gstEmail", e.target.value)}
                    placeholder="Enter GST email"
                  />
                  {errors.contact?.gstEmail && (
                    <p className="text-red-500 text-xs mt-1">{errors.contact.gstEmail}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">GST Phone Number*</label>
                  <input
                    type="tel"
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-300 ${
                      errors.contact?.gstPhoneNumber ? "border-red-500" : "border-gray-300"
                    }`}
                    required
                    value={passengerDetails.contact?.gstPhoneNumber || ""}
                    onChange={(e) => handleContactInputChange("gstPhoneNumber", e.target.value)}
                    onKeyUp={(e) => {
                      const sanitized = sanitizeAlphaNumeric(e.currentTarget.value)
                      if (sanitized !== e.currentTarget.value) {
                        e.currentTarget.value = sanitized
                      }
                      handleContactInputChange("gstPhoneNumber", sanitized)
                    }}
                    placeholder="Enter GST Phone Number"
                  />
                  {errors.contact?.gstPhoneNumber && (
                    <p className="text-red-500 text-xs mt-1">{errors.contact.gstPhoneNumber}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* GST Import Modal */}
      {gstModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl border border-indigo-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
                Import GST Details
              </h2>
              <button
                onClick={() => setGstModalOpen(false)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors duration-200"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <div className="space-y-4">
              {productionGST && (
                <div
                  onClick={() => handleImportGST(productionGST)}
                  className="p-4 bg-indigo-50 rounded-xl shadow-sm hover:bg-indigo-100 transition-all duration-300 cursor-pointer"
                >
                  <h3 className="text-lg font-semibold text-indigo-700">Production GST</h3>
                  <p className="text-sm text-gray-600">GST Number: {productionGST.gstNumber}</p>
                  <p className="text-sm text-gray-600">Company: {productionGST.gstCompanyName}</p>
                  <p className="text-sm text-gray-600">
                    Address: {productionGST.gstAddress}, {productionGST.gstArea}, {productionGST.gstCity}, {productionGST.gstPostalCode}
                  </p>
                  <p className="text-sm text-gray-600">Email: {productionGST.gstEmail}</p>
                  <p className="text-sm text-gray-600">Phone: {productionGST.gstPhoneNumber}</p>
                </div>
              )}
              {gstDetails && (
                <div
                  onClick={() => handleImportGST(gstDetails)}
                  className="p-4 bg-purple-50 rounded-xl shadow-sm hover:bg-purple-100 transition-all duration-300 cursor-pointer"
                >
                  <h3 className="text-lg font-semibold text-purple-700">Urbane GST</h3>
                  <p className="text-sm text-gray-600">GST Number: {gstDetails.gstNumber}</p>
                  <p className="text-sm text-gray-600">Company: {gstDetails.gstCompanyName}</p>
                  <p className="text-sm text-gray-600">
                    Address: {gstDetails.gstAddress}, {gstDetails.gstArea}, {gstDetails.gstCity}, {gstDetails.gstPostalCode}
                  </p>
                  <p className="text-sm text-gray-600">Email: {gstDetails.gstEmail}</p>
                  <p className="text-sm text-gray-600">Phone: {gstDetails.gstPhoneNumber}</p>
                </div>
              )}
              {(!productionGST && !gstDetails) && (
                <p className="text-gray-500 text-center">No GST details available to import</p>
              )}
            </div>

            <button
              onClick={() => setGstModalOpen(false)}
              className="w-full mt-6 px-6 py-3 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-all duration-300 shadow-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      </div>

      <div className="mt-6 bg-amber-100 border border-amber-300 rounded-xl p-5 shadow-sm">
        <div className="flex items-start">
          <div className="bg-amber-200 rounded-full p-2 mr-4 flex-shrink-0">
            <Shield className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <p className="font-semibold text-amber-800 mb-1">Important Information</p>
            <p className="text-sm text-amber-700">
              Please ensure that all names match exactly as they appear on your passport. Discrepancies may result in
              denied boarding or additional fees.
            </p>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                  <Award className="w-6 h-6 text-amber-600 mr-2" />
                  Passenger Details Summary
                </h2>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
                <div className="mb-8">
                  <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2 flex items-center">
                    <div className="bg-blue-200 p-2 rounded-full mr-3">
                      <Mail className="w-5 h-5 text-blue-700" />
                    </div>
                    Contact Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-xl">
                    <div className="flex items-center">
                      <div className="bg-white p-2 rounded-lg mr-3">
                        <Mail className="w-5 h-5 text-blue-700" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">{passengerDetails.contact.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="bg-white p-2 rounded-lg mr-3">
                        <Phone className="w-5 h-5 text-green-700" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium">{passengerDetails.contact.phone}</p>
                      </div>
                    </div>

                    {useGST && (
                      <>
                        <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Briefcase className="w-5 h-5 text-amber-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">GST Number</p>
                            <p className="font-medium">{passengerDetails.contact.gstNumber}</p>
                          </div>
                        </div>
                        <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Briefcase className="w-5 h-5 text-amber-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Company Name</p>
                            <p className="font-medium">{passengerDetails.contact.gstCompanyName}</p>
                          </div>
                        </div>
                        <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Briefcase className="w-5 h-5 text-amber-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">GST Address</p>
                            <p className="font-medium">{passengerDetails.contact.gstAddress}</p>
                          </div>
                        </div>
                        <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Mail className="w-5 h-5 text-blue-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">GST Email</p>
                            <p className="font-medium">{passengerDetails.contact.gstEmail}</p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {passengerDetails.adults.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
                      <div className="bg-amber-200 p-2 rounded-full mr-3">
                        <User className="w-5 h-5 text-amber-700" />
                      </div>
                      Adults ({passengerDetails.adults.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {passengerDetails.adults.map((adult, index) => (
                        <PassengerCard key={`adult-${index}`} passenger={adult} type="adult" index={index} />
                      ))}
                    </div>
                  </div>
                )}

                {passengerDetails.children.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
                      <div className="bg-sky-200 p-2 rounded-full mr-3">
                        <User className="w-5 h-5 text-sky-700" />
                      </div>
                      Children ({passengerDetails.children.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {passengerDetails.children.map((child, index) => (
                        <PassengerCard key={`child-${index}`} passenger={child} type="child" index={index} />
                      ))}
                    </div>
                  </div>
                )}

                {passengerDetails.infants.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
                      <div className="bg-purple-200 p-2 rounded-full mr-3">
                        <User className="w-5 h-5 text-purple-700" />
                      </div>
                      Infants ({passengerDetails.infants.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {passengerDetails.infants.map((infant, index) => (
                        <PassengerCard key={`infant-${index}`} passenger={infant} type="infant" index={index} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100">
                <button
                  onClick={closeModal}
                  className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 shadow-sm transition-all duration-200 font-medium"
                >
                  Edit Details
                </button>
                <button
                  onClick={savePassengerDetails}
                  className="px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-opacity-50 shadow-md hover:shadow-lg transition-all duration-200 font-medium flex items-center"
                >
                  <Check className="w-5 h-5 mr-2" />
                  Confirm & Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* <button
        onClick={openDetailsModal}
        className="mt-6 px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-opacity-50 shadow-md hover:shadow-lg transition-all duration-200 font-medium flex items-center w-full sm:w-auto"
      >
        <Check className="w-5 h-5 mr-2" />
        Review Details
      </button> */}
    </div>
  );
}

export default TravelerDetails;


















{/* Travel Preferences Section 
// "use client";
// import { useState, useEffect } from "react";
// import {
//   User,
//   ChevronDown,
//   ChevronUp,
//   X,
//   Check,
//   Shield,
//   Award,
//   Briefcase,
//   Mail,
//   Phone,
//   Calendar,
//   Plane,
//   Flag,
// } from "lucide-react";
// import CustomDatePicker from "../services/CustomDatePicker";

// function TravelerDetails({
//   travelers,
//   setPassengerDetails,
//   isInternational = false,
//   savedTravelerDetails,
//   setLocalPassengerDetails,
//   originAirport,
//   destinationAirport,
//   searchParams,
//   error, // Renamed prop from `error` to `errors`
//   useGST, // Added prop
//   setUseGST, // Added prop
// }) {
//   // console.log("Parent Errors:", error); // For debugging
//   const isInternationalTrip = originAirport?.country !== "IN" || destinationAirport?.country !== "IN";
//   isInternational = isInternationalTrip;

//   const [activeTab, setActiveTab] = useState("adults");
//   const [expandedSections, setExpandedSections] = useState({
//     adults: { basic: true, passport: isInternational },
//     children: { basic: true, passport: isInternational },
//     infants: { basic: true, passport: isInternational },
//     contact: true,
//     preferences: false,
//   });
//   const [showModal, setShowModal] = useState(false);
//   const [showSuccessMessage, setShowSuccessMessage] = useState(false);
//   const [errors, setErrors] = useState({
//     adults: [],
//     children: [],
//     infants: [],
//     contact: {},
//   });

//   const [passengerDetails, setLocalPassengerDetail] = useState({
//     adults: [],
//     children: [],
//     infants: [],
//     contact: {
//       email: "",
//       phone: "",
//       gstNumber: "",
//     },
//   });

//   // Sync parent errors with local errors state
//   useEffect(() => {
//     if (error) {
//       setErrors(error); // Update local errors with parent errors
//       if (
//         Object.keys(error.adults?.[0] || {}).length > 0 ||
//         Object.keys(error.children?.[0] || {}).length > 0 ||
//         Object.keys(error.infants?.[0] || {}).length > 0 ||
//         Object.keys(error.contact || {}).length > 0
//       ) {
//         setShowSuccessMessage(true); // Show error message if there are any errors
//         setTimeout(() => setShowSuccessMessage(false), 3000);
//       }
//     }
//   }, [error]);

//   const defaultAdult = {
//     title: "",
//     firstName: "",
//     lastName: "",
//     dob: "",
//     email: "",
//     phone: "",
//     frequentFlyerNo: "",
//     passportNumber: "",
//     nationality: "",
//     expiryDate: "",
//   };

//   const defaultChild = {
//     title: "",
//     firstName: "",
//     lastName: "",
//     dob: "",
//     email: "",
//     phone: "",
//     frequentFlyerNo: "",
//     passportNumber: "",
//     nationality: "",
//     expiryDate: "",
//   };

//   const defaultInfant = {
//     title: "",
//     firstName: "",
//     lastName: "",
//     dob: "",
//     email: "",
//     phone: "",
//     frequentFlyerNo: "",
//     passportNumber: "",
//     nationality: "",
//     expiryDate: "",
//   };

//   // Validation functions (unchanged)
//   const validateEmail = (email) => {
//     if (!email) return false;
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return emailRegex.test(email);
//   };

//   const validatePassportNumber = (passportNumber) => {
//     if (!passportNumber) return false;
//     const passportRegex = /^[A-Za-z0-9]{6,12}$/;
//     return passportRegex.test(passportNumber);
//   };

//   const validateFrequentFlyerNumber = (frequentFlyerNo) => {
//     if (!frequentFlyerNo) return true; // Optional field
//     const ffRegex = /^[A-Za-z0-9]{6,20}$/;
//     return ffRegex.test(frequentFlyerNo);
//   };

//   const validateGSTNumber = (gstNumber) => {
//     if (!gstNumber) return true; // Optional if not using GST
//     const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
//     return gstRegex.test(gstNumber);
//   };

//   const validateExpiryDate = (expiryDate, travelDate) => {
//     if (!expiryDate || !travelDate) return false;
//       // Parse expiryDate (format: ddMMMyy, e.g., "01JAN27")
//       const months = {
//         JAN: 0,
//         FEB: 1,
//         MAR: 2,
//         APR: 3,
//         MAY: 4,
//         JUN: 5,
//         JUL: 6,
//         AUG: 7,
//         SEP: 8,
//         OCT: 9,
//         NOV: 10,
//         DEC: 11,
//       };
//       const day = parseInt(expiryDate.slice(0, 2), 10);
//       const monthStr = expiryDate.slice(2, 5).toUpperCase();
//       const yearStr = expiryDate.slice(5, 7);
//       const month = months[monthStr];
//       if (month === undefined) return false; // Invalid month
//       const year = parseInt(`20${yearStr}`, 10); // Assume 20xx for yy format
//       const expiryDateDate = new Date(year, month, day);

//       // Parse travelDate (assume format: YYYY-MM-DD or ISO string)
//       const travel = new Date(travelDate);

//       // Check if dates are valid
//       if (isNaN(expiryDateDate) || isNaN(travel)) return false;

//       // Calculate the date 6 months after travelDate
//       const minValidExpiryDate = new Date(travel);
//       minValidExpiryDate.setMonth(travel.getMonth() + 6);

//       // Return true if expiryDate is on or after minValidExpiryDate
//       return expiryDateDate >= minValidExpiryDate;
//   };

//   const validateAdultAge = (dob, travelDate) => {
//     if (!dob || !travelDate) return false;
//     const dobDate = new Date(dob);
//     const travel = new Date(travelDate);
//     const ageInYears = (travel - dobDate) / (1000 * 60 * 60 * 24 * 365.25);
//     return ageInYears >= 12;
//   };

//   const validateChildAge = (dob, travelDate) => {
//     if (!dob || !travelDate) return false;
//     const dobDate = new Date(dob);
//     const travel = new Date(travelDate);
//     const ageInYears = (travel - dobDate) / (1000 * 60 * 60 * 24 * 365.25);
//     return ageInYears >= 2 && ageInYears < 12;
//   };

//   const validateInfantAge = (dob, travelDate) => {
//     if (!dob || !travelDate) return false;
//     const dobDate = new Date(dob);
//     const travel = new Date(travelDate);
//     const ageInYears = (travel - dobDate) / (1000 * 60 * 60 * 24 * 365.25);
//     return ageInYears < 2;
//   };

//   const validateUniqueNames = (passengerDetails) => {
//     const allPassengers = [
//       ...passengerDetails.adults.map((p, i) => ({ ...p, type: "adult", index: i })),
//       ...passengerDetails.children.map((p, i) => ({ ...p, type: "child", index: i })),
//       ...passengerDetails.infants.map((p, i) => ({ ...p, type: "infant", index: i })),
//     ];
//     const nameSet = new Set();
//     const duplicates = [];

//     allPassengers.forEach((passenger, index) => {
//       const fullName = `${passenger.title} ${passenger.firstName} ${passenger.lastName}`.trim().toLowerCase();
//       if (nameSet.has(fullName)) {
//         duplicates.push({ type: passenger.type, index: passenger.index, fullName });
//       } else {
//         nameSet.add(fullName);
//       }
//     });

//     return duplicates;
//   };

//   const validateForm = () => {
//     const newErrors = {
//       adults: Array(passengerDetails.adults.length).fill({}),
//       children: Array(passengerDetails.children.length).fill({}),
//       infants: Array(passengerDetails.infants.length).fill({}),
//       contact: {},
//     };

//     // Validate adults
//     passengerDetails.adults.forEach((adult, index) => {
//       const adultErrors = {};
//       if (!adult.title) adultErrors.title = "Title is required";
//       if (!adult.firstName) adultErrors.firstName = "First name is required";
//       if (!adult.lastName) adultErrors.lastName = "Last name is required";
//       if (!adult.dob) adultErrors.dob = "Date of birth is required";
//       else if (!validateAdultAge(adult.dob, searchParams?.departureDate))
//         adultErrors.dob = "Adult must be greater than 12 years old on travel date";
//       if (adult.email && !validateEmail(adult.email)) adultErrors.email = "Invalid email format";
//       if (adult.frequentFlyerNo && !validateFrequentFlyerNumber(adult.frequentFlyerNo))
//         adultErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)";
//       if (isInternational) {
//         if (!adult.passportNumber) adultErrors.passportNumber = "Passport number is required";
//         else if (!validatePassportNumber(adult.passportNumber))
//           adultErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)";
//         if (!adult.nationality) adultErrors.nationality = "Nationality is required";
//         if (!adult.expiryDate) adultErrors.expiryDate = "Passport expiry date is required";
//           else if (!validateExpiryDate(adult.expiryDate, searchParams?.departureDate))
//         adultErrors.expiryDate = "Expiry date must be after 6 months of the travel date";
//       }
//       newErrors.adults[index] = adultErrors;
//     });

//     // Validate children
//     passengerDetails.children.forEach((child, index) => {
//       const childErrors = {};
//       if (!child.title) childErrors.title = "Title is required";
//       if (!child.firstName) childErrors.firstName = "First name is required";
//       if (!child.lastName) childErrors.lastName = "Last name is required";
//       if (!child.dob) childErrors.dob = "Date of birth is required";
//       else if (!validateChildAge(child.dob, searchParams?.departureDate))
//         childErrors.dob = "Child must be between 2 and 12 years old on travel date";
//       if (child.email && !validateEmail(child.email)) childErrors.email = "Invalid email format";
//       if (child.frequentFlyerNo && !validateFrequentFlyerNumber(child.frequentFlyerNo))
//         childErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)";
//       if (isInternational) {
//         if (!child.passportNumber) childErrors.passportNumber = "Passport number is required";
//         else if (!validatePassportNumber(child.passportNumber))
//           childErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)";
//         if (!child.nationality) childErrors.nationality = "Nationality is required";
//         if (!child.expiryDate) childErrors.expiryDate = "Passport expiry date is required";
//            else if (!validateExpiryDate(child.expiryDate, searchParams?.departureDate))
//         childErrors.expiryDate = "Expiry date must be after 6 months of the travel date";
//       }
//       newErrors.children[index] = childErrors;
//     });

//     // Validate infants
//     passengerDetails.infants.forEach((infant, index) => {
//       const infantErrors = {};
//       if (!infant.title) infantErrors.title = "Title is required";
//       if (!infant.firstName) infantErrors.firstName = "First name is required";
//       if (!infant.lastName) infantErrors.lastName = "Last name is required";
//       if (!infant.dob) infantErrors.dob = "Date of birth is required";
//       else if (!validateInfantAge(infant.dob, searchParams?.departureDate))
//         infantErrors.dob = "Infant must be under 2 years old on travel date";
//       if (infant.email && !validateEmail(infant.email)) infantErrors.email = "Invalid email format";
//       if (infant.frequentFlyerNo && !validateFrequentFlyerNumber(infant.frequentFlyerNo))
//         infantErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)";
//       if (isInternational) {
//         if (!infant.passportNumber) infantErrors.passportNumber = "Passport number is required";
//         else if (!validatePassportNumber(infant.passportNumber))
//           infantErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)";
//         if (!infant.nationality) infantErrors.nationality = "Nationality is required";
//         if (!infant.expiryDate) infantErrors.expiryDate = "Passport expiry date is required";
//          else if (!validateExpiryDate(infant.expiryDate, searchParams?.departureDate))
//         infantErrors.expiryDate = "Expiry date must be after 6 months of the travel date";
//       }
//       newErrors.infants[index] = infantErrors;
//     });

//     // Validate contact information
//     const contactErrors = {};
//     if (!passengerDetails.contact.email) contactErrors.email = "Email is required";
//     else if (!validateEmail(passengerDetails.contact.email)) contactErrors.email = "Invalid email format";
//     if (!passengerDetails.contact.phone) contactErrors.phone = "Phone number is required";
//     if (useGST && !passengerDetails.contact.gstNumber) contactErrors.gstNumber = "GST number is required";
//     else if (useGST && !validateGSTNumber(passengerDetails.contact.gstNumber))
//       contactErrors.gstNumber = "Invalid GST number (15 characters, e.g., 27ABCDE1234F1Z5)";
//     newErrors.contact = contactErrors;

//     // Validate unique names
//     const duplicates = validateUniqueNames(passengerDetails);
//     duplicates.forEach(({ type, index }) => {
//       newErrors[type][index] = {
//         ...newErrors[type][index],
//         firstName: "This name is already used by another passenger",
//         lastName: "This name is already used by another passenger",
//       };
//     });

//     setErrors(newErrors);
//     const hasErrors = [
//       ...newErrors.adults,
//       ...newErrors.children,
//       ...newErrors.infants,
//       newErrors.contact,
//     ].some((errorObj) => Object.keys(errorObj).length > 0);

//     return !hasErrors;
//   };

//   // Date formatting function
//   const formatDate = (date, shortYear = false) => {
//     if (!date) return "";
//     const parsedDate = new Date(date);
//     if (isNaN(parsedDate)) return "";
//     const day = parsedDate.getDate().toString().padStart(2, "0");
//     const month = parsedDate.toLocaleString("en-US", { month: "short" }).toUpperCase();
//     const year = shortYear ? parsedDate.getFullYear().toString().slice(-2) : parsedDate.getFullYear();
//     return `${day}${month}${year}`;
//   };

//   // Initialize passenger details
//   useEffect(() => {
//     const initialPassengerDetails = {
//       adults: [],
//       children: [],
//       infants: [],
//       contact: {
//         email: "gayatri251101@gmail.com",
//         phone: "7250736309",
//         gstNumber: "",
//       },
//     };

//     const adultCount = travelers?.adults || 0;
//     const childCount = travelers?.children || 0;
//     const infantCount = travelers?.infants || 0;

//     for (let i = 0; i < adultCount; i++) {
//       initialPassengerDetails.adults.push({ ...defaultAdult });
//     }

//     for (let i = 0; i < childCount; i++) {
//       initialPassengerDetails.children.push({ ...defaultChild });
//     }

//     for (let i = 0; i < infantCount; i++) {
//       initialPassengerDetails.infants.push({ ...defaultInfant });
//     }

//     // Initialize errors state based on traveler counts
//     setErrors({
//       adults: Array(adultCount).fill({}),
//       children: Array(childCount).fill({}),
//       infants: Array(infantCount).fill({}),
//       contact: {},
//     });

//     if (savedTravelerDetails) {
//       setLocalPassengerDetails(savedTravelerDetails);
//       setLocalPassengerDetail(savedTravelerDetails);
//       setPassengerDetails(savedTravelerDetails);
//     } else {
//       setLocalPassengerDetails(initialPassengerDetails);
//       setLocalPassengerDetail(initialPassengerDetails);
//       setPassengerDetails(initialPassengerDetails);
//     }
//   }, [travelers, setPassengerDetails, savedTravelerDetails]);

//   const toggleSection = (section, subsection = null) => {
//     if (subsection) {
//       setExpandedSections((prev) => ({
//         ...prev,
//         [section]: {
//           ...prev[section],
//           [subsection]: !prev[section][subsection],
//         },
//       }));
//     } else {
//       setExpandedSections((prev) => ({
//         ...prev,
//         [section]: !prev[section],
//       }));
//     }
//   };

//   const handlePassengerInputChange = (type, index, field, value) => {
//     setLocalPassengerDetails((prev) => {
//       const newDetails = { ...prev };
//       const typeKey = type === "adult" ? "adults" : type === "child" ? "children" : "infants";
//       const updatedTraveler = { ...newDetails[typeKey][index] };
//       updatedTraveler[field] = value;
//       newDetails[typeKey][index] = updatedTraveler;
//       return newDetails;
//     });

//     setLocalPassengerDetail((prev) => {
//       const newDetails = { ...prev };
//       const typeKey = type === "adult" ? "adults" : type === "child" ? "children" : "infants";
//       const updatedTraveler = { ...newDetails[typeKey][index] };
//       updatedTraveler[field] = value;
//       newDetails[typeKey][index] = updatedTraveler;
//       return newDetails;
//     });

//     // Clear errors for the field being updated
//     setErrors((prev) => {
//       const newErrors = { ...prev };
//       const typeKey = type === "adult" ? "adults" : type === "child" ? "children" : "infants";
//       newErrors[typeKey][index] = { ...newErrors[typeKey][index], [field]: "" };
//       return newErrors;
//     });
//   };

//   const handleContactInputChange = (field, value) => {
//     setLocalPassengerDetails((prev) => ({
//       ...prev,
//       contact: {
//         ...prev.contact,
//         [field]: value,
//       },
//     }));
//     setLocalPassengerDetail((prev) => ({
//       ...prev,
//       contact: {
//         ...prev.contact,
//         [field]: value,
//       },
//     }));

//     // Clear errors for the contact field being updated
//     setErrors((prev) => ({
//       ...prev,
//       contact: { ...prev.contact, [field]: "" },
//     }));
//   };

//   const openDetailsModal = () => {
//     if (validateForm()) {
//       setShowModal(true);
//     } else {
//       setShowSuccessMessage(true);
//       setTimeout(() => setShowSuccessMessage(false), 3000);
//     }
//   };

//   const closeModal = () => {
//     setShowModal(false);
//   };

//   const savePassengerDetails = () => {
//     if (validateForm()) {
//       setPassengerDetails(passengerDetails);
//       setShowModal(false);
//       setShowSuccessMessage(true);
//       setTimeout(() => setShowSuccessMessage(false), 3000);
//     }
//   };

//   const formatGender = (code) => {
//     if (code === "M") return "Male";
//     if (code === "F") return "Female";
//     return code;
//   };

//   const getCountryName = (code) => {
//     const countries = {
//       IN: "India",
//       US: "United States",
//       UK: "United Kingdom",
//       CA: "Canada",
//       AU: "Australia",
//       SG: "Singapore",
//       AE: "United Arab Emirates",
//     };
//     return countries[code] || code;
//   };

//   const PassengerCard = ({ passenger, type, index }) => {
//     const typeColors = {
//       adult: "border-amber-300 bg-gradient-to-br from-amber-100 to-orange-100",
//       child: "border-sky-300 bg-gradient-to-br from-sky-100 to-blue-100",
//       infant: "border-purple-300 bg-gradient-to-br from-purple-100 to-pink-100",
//     };

//     const iconColors = {
//       adult: "bg-amber-200 text-amber-700",
//       child: "bg-sky-200 text-sky-700",
//       infant: "bg-purple-200 text-purple-700",
//     };

//     return (
//       <div
//         className={`border-2 rounded-xl p-6 ${typeColors[type]} shadow-md hover:shadow-lg transition-all duration-300 w-full max-w-sm`}
//       >
//         <div className="flex items-center justify-between mb-4">
//           <div className="flex items-center">
//             <div className={`w-10 h-10 rounded-full ${iconColors[type]} flex items-center justify-center mr-3`}>
//               <User className="w-5 h-5" />
//             </div>
//             <div>
//               <h3 className="text-lg font-semibold text-gray-800 capitalize">
//                 {type} {index + 1}
//               </h3>
//               <p className="text-sm text-gray-600">
//                 {type === "child" ? "(2-11 yrs)" : type === "infant" ? "(under 2 yrs)" : ""}
//               </p>
//             </div>
//           </div>
//         </div>

//         <div className="mb-4">
//           <div className="bg-white/80 rounded-lg p-4 border border-white/50">
//             <h4 className="text-lg font-semibold text-gray-800 mb-1">
//               {passenger.title} {passenger.firstName} {passenger.lastName}
//             </h4>
//             <div className="flex items-center text-gray-600 text-sm">
//               <Calendar className="w-4 h-4 mr-2" />
//               <span>DOB: {passenger.dob}</span>
//             </div>
//             {passenger.email && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Mail className="w-4 h-4 mr-2" />
//                 <span>Email: {passenger.email}</span>
//               </div>
//             )}
//             {passenger.phone && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Phone className="w-4 h-4 mr-2" />
//                 <span>Phone: {passenger.phone}</span>
//               </div>
//             )}
//             {passenger.frequentFlyerNo && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Award className="w-4 h-4 mr-2" />
//                 <span>Frequent Flyer No.: {passenger.frequentFlyerNo}</span>
//               </div>
//             )}
//           </div>
//         </div>

//         {isInternational && passenger.passportNumber && (
//           <div className="mt-4 pt-4 border-t border-white/50">
//             <div className="flex items-center text-gray-700">
//               <div className="bg-white/80 rounded-lg p-2 mr-3">
//                 <Briefcase className="w-4 h-4 text-gray-600" />
//               </div>
//               <div className="flex-1">
//                 <p className="text-xs text-gray-500 uppercase tracking-wide">Passport</p>
//                 <p className="text-sm font-medium">{passenger.passportNumber}</p>
//               </div>
//             </div>
//             {passenger.nationality && (
//               <div className="flex items-center text-gray-700 mt-2">
//                 <div className="bg-white/80 rounded-lg p-2 mr-3">
//                   <Flag className="w-4 h-4 text-gray-600" />
//                 </div>
//                 <div className="flex-1">
//                   <p className="text-xs text-gray-500 uppercase tracking-wide">Nationality</p>
//                   <p className="text-sm font-medium">{getCountryName(passenger.nationality)}</p>
//                 </div>
//               </div>
//             )}
//             {passenger.expiryDate && (
//               <div className="flex items-center text-gray-700 mt-2">
//                 <div className="bg-white/80 rounded-lg p-2 mr-3">
//                   <Calendar className="w-4 h-4 text-gray-600" />
//                 </div>
//                 <div className="flex-1">
//                   <p className="text-xs text-gray-500 uppercase tracking-wide">Expiry Date</p>
//                   <p className="text-sm font-medium">{passenger.expiryDate}</p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     );
//   };

//   const renderPassengerFields = (type) => {
//     const passengers =
//       type === "adults"
//         ? passengerDetails.adults
//         : type === "children"
//         ? passengerDetails.children
//         : passengerDetails.infants;

//     if (!passengers || passengers.length === 0) {
//       return (
//         <div className="p-6 bg-white rounded-xl border border-gray-200">
//           <p className="text-gray-600">No {type} travelers added.</p>
//         </div>
//       );
//     }

//     return (
//       <div className="w-full">
//         <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
//           <div
//             className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
//               expandedSections[type]?.basic ? "bg-amber-100" : "bg-gray-50 hover:bg-amber-100"
//             }`}
//             onClick={() => toggleSection(type, "basic")}
//           >
//             <h3 className="text-lg font-semibold text-gray-800 flex items-center">
//               <div className="bg-amber-200 p-2 rounded-full mr-3">
//                 <User className="w-5 h-5 text-amber-700" />
//               </div>
//               Basic Information
//             </h3>
//             {expandedSections[type]?.basic ? (
//               <ChevronUp className="w-5 h-5 text-amber-600" />
//             ) : (
//               <ChevronDown className="w-5 h-5 text-gray-500" />
//             )}
//           </div>

//           {expandedSections[type]?.basic && (
//             <div className="p-6 bg-white">
//               {passengers.map((passenger, index) => (
//                 <div key={`${type}-${index}`} className="mb-8 last:mb-0">
//                   <h4 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b">
//                     {type === "adults" ? "Adult" : type === "children" ? "Child" : "Infant"} {index + 1}
//                   </h4>
//                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Title*</label>
//                       <select
//                         className={`w-full p-3 border rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
//                           errors[type] && errors[type][index]?.title ? "border-red-500" : "border-gray-300"
//                         }`}
//                         required
//                         value={passenger?.title || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "title",
//                             e.target.value.trim()
//                           )
//                         }
//                       >
//                         <option value="">Select Title</option>
//                         {type === "adults" && (
//                           <>
//                             <option value="Mr">Mr.</option>
//                             <option value="Mrs">Mrs.</option>
//                             <option value="Ms">Ms.</option>
//                             <option value="Dr">Dr.</option>
//                           </>
//                         )}
//                         {type === "children" && (
//                           <>
//                             <option value="Master">Master</option>
//                             <option value="Miss">Miss</option>
//                           </>
//                         )}
//                         {type === "infants" && (
//                           <>
//                             <option value="Baby">Baby</option>
//                           </>
//                         )}
//                       </select>
//                       {errors[type] && errors[type][index]?.title && (
//                         <p className="text-red-500 text-xs mt-1">{errors[type][index].title}</p>
//                       )}
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">First Name*</label>
//                       <input
//                         type="text"
//                         className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
//                           errors[type] && errors[type][index]?.firstName ? "border-red-500" : "border-gray-300"
//                         }`}
//                         required
//                         value={passenger?.firstName || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "firstName",
//                             e.target.value
//                           )
//                         }
//                       />
//                       {errors[type] && errors[type][index]?.firstName && (
//                         <p className="text-red-500 text-xs mt-1">{errors[type][index].firstName}</p>
//                       )}
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Last Name*</label>
//                       <input
//                         type="text"
//                         className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
//                           errors[type] && errors[type][index]?.lastName ? "border-red-500" : "border-gray-300"
//                         }`}
//                         required
//                         value={passenger?.lastName || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "lastName",
//                             e.target.value
//                           )
//                         }
//                       />
//                       {errors[type] && errors[type][index]?.lastName && (
//                         <p className="text-red-500 text-xs mt-1">{errors[type][index].lastName}</p>
//                       )}
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth*</label>
//                       {/* <CustomDatePicker
//                         selectedDate={passenger?.dob || ""}
//                         onChange={(date) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "dob",
//                             date
//                           )
//                         }
//                         required
//                         minDate={new Date("1900-01-01")}
//                         placeholderText="Select DOB (e.g., 10AUG01)"
//                         className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
//                           errors[type] && errors[type][index]?.dob ? "border-red-500" : "border-gray-300"
//                         }`}
//                       />                    
//                       <CustomDatePicker
//                         selectedDate={passenger?.dob || ""}
//                         onChange={(date) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "dob",
//                             date
//                           )
//                         }
//                         required
//                         isDOB={true} // Add isDOB prop
//                         placeholderText="Select DOB (e.g., 10AUG01)"
//                         className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
//                           errors[type] && errors[type][index]?.dob ? "border-red-500" : "border-gray-300"
//                         }`}
//                       />
//                        {errors[type] && errors[type][index]?.dob && (
//                         <p className="text-red-500 text-xs mt-1">{errors[type][index].dob}</p>
//                       )}
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Email (Optional)</label>
//                       <input
//                         type="email"
//                         className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
//                           errors[type] && errors[type][index]?.email ? "border-red-500" : "border-gray-300"
//                         }`}
//                         value={passenger?.email || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "email",
//                             e.target.value
//                           )
//                         }
//                       />
//                       {errors[type] && errors[type][index]?.email && (
//                         <p className="text-red-500 text-xs mt-1">{errors[type][index].email}</p>
//                       )}
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number (Optional)</label>
//                       <input
//                         type="tel"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
//                         value={passenger?.phone || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "phone",
//                             e.target.value
//                           )
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Frequent Flyer No. (Optional)</label>
//                       <input
//                         type="text"
//                         className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all ${
//                           errors[type] && errors[type][index]?.frequentFlyerNo ? "border-red-500" : "border-gray-300"
//                         }`}
//                         value={passenger?.frequentFlyerNo || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "frequentFlyerNo",
//                             e.target.value
//                           )
//                         }
//                       />
//                       {errors[type] && errors[type][index]?.frequentFlyerNo && (
//                         <p className="text-red-500 text-xs mt-1">{errors[type][index].frequentFlyerNo}</p>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {isInternational && (
//           <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
//             <div
//               className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
//                 expandedSections[type]?.passport ? "bg-sky-100" : "bg-gray-50 hover:bg-sky-100"
//               }`}
//               onClick={() => toggleSection(type, "passport")}
//             >
//               <h3 className="text-lg font-semibold text-gray-800 flex items-center">
//                 <div className="bg-sky-200 p-2 rounded-full mr-3">
//                   <Briefcase className="w-5 h-5 text-sky-700" />
//                 </div>
//                 Passport Information
//               </h3>
//               {expandedSections[type]?.passport ? (
//                 <ChevronUp className="w-5 h-5 text-sky-600" />
//               ) : (
//                 <ChevronDown className="w-5 h-5 text-gray-500" />
//               )}
//             </div>

//             {expandedSections[type]?.passport && (
//               <div className="p-6 bg-white">
//                 {passengers.map((passenger, index) => (
//                   <div key={`${type}-passport-${index}`} className="mb-8 last:mb-0">
//                     <h4 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b">
//                       {type === "adults" ? "Adult" : type === "children" ? "Child" : "Infant"} {index + 1}
//                     </h4>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-2">Passport Number*</label>
//                         <input
//                           type="text"
//                           className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all ${
//                             errors[type] && errors[type][index]?.passportNumber ? "border-red-500" : "border-gray-300"
//                           }`}
//                           required
//                           value={passenger?.passportNumber || ""}
//                           onChange={(e) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "passportNumber",
//                               e.target.value
//                             )
//                           }
//                         />
//                         {errors[type] && errors[type][index]?.passportNumber && (
//                           <p className="text-red-500 text-xs mt-1">{errors[type][index].passportNumber}</p>
//                         )}
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-2">Nationality*</label>
//                         <select
//                           className={`w-full p-3 border rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all ${
//                             errors[type] && errors[type][index]?.nationality ? "border-red-500" : "border-gray-300"
//                           }`}
//                           required
//                           value={passenger?.nationality || ""}
//                           onChange={(e) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "nationality",
//                               e.target.value
//                             )
//                           }
//                         >
//                           <option value="">Select Nationality</option>
//                           <option value="IN">India</option>
//                           <option value="US">United States</option>
//                           <option value="UK">United Kingdom</option>
//                           <option value="CA">Canada</option>
//                           <option value="AU">Australia</option>
//                         </select>
//                         {errors[type] && errors[type][index]?.nationality && (
//                           <p className="text-red-500 text-xs mt-1">{errors[type][index].nationality}</p>
//                         )}
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date*</label>
//                         {/* <CustomDatePicker
//                           selectedDate={passenger?.expiryDate || ""}
//                           onChange={(date) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "expiryDate",
//                               date
//                             )
//                           }
//                           required
//                           minDate={new Date()}
//                           placeholderText="Select Expiry Date (e.g., 10AUG27)"
//                           className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all ${
//                             errors[type] && errors[type][index]?.expiryDate ? "border-red-500" : "border-gray-300"
//                           }`}
//                         /> 
//                         <CustomDatePicker
//                           selectedDate={passenger?.expiryDate || ""}
//                           onChange={(date) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "expiryDate",
//                               date
//                             )
//                           }
//                           required
//                           isDOB={false} // Add isDOB prop
//                           placeholderText="Select Expiry Date (e.g., 10AUG27)"
//                           className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all ${
//                             errors[type] && errors[type][index]?.expiryDate ? "border-red-500" : "border-gray-300"
//                           }`}
//                         />
//                            {errors[type] && errors[type][index]?.expiryDate && (
//                           <p className="text-red-500 text-xs mt-1">{errors[type][index].expiryDate}</p>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//                 <div className="mt-5 bg-sky-50 border border-sky-200 rounded-lg p-4 text-sm text-sky-800 flex items-start">
//                   <Shield className="w-5 h-5 text-sky-600 mr-3 mt-0.5 flex-shrink-0" />
//                   <p>
//                     Passport must be valid for at least 6 months from the date of travel. Please ensure all details
//                     match your passport exactly.
//                   </p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     );
//   };

//   return (
//     <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//       {showSuccessMessage && (
//         <div className="fixed top-4 right-4 bg-red-100 border border-red-300 text-red-800 px-6 py-4 rounded-xl z-50 shadow-lg flex items-center animate-fade-in">
//           <div className="bg-red-200 rounded-full p-1 mr-3">
//             <X className="w-5 h-5 text-red-700" />
//           </div>
//           <div>
//             <p className="font-semibold">Validation Errors</p>
//             <p className="text-sm text-red-700">Please correct the errors in the form before proceeding.</p>
//           </div>
//         </div>
//       )}

//       <div className="mb-6 flex items-center">
//         <div className={`p-2 rounded-lg ${isInternational ? "bg-blue-100" : "bg-green-100"} mr-3`}>
//           <Plane className={`w-5 h-5 ${isInternational ? "text-blue-700" : "text-green-700"}`} />
//         </div>
//         <span className="font-semibold text-gray-800">
//           {isInternational ? "International Flight" : "Domestic Flight"}
//         </span>
//       </div>

//       <div className="flex overflow-x-auto pb-2 mb-6 border-b border-gray-200 scrollbar-hide">
//         {travelers?.adults > 0 && (
//           <button
//             className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
//               activeTab === "adults"
//                 ? "bg-amber-100 text-amber-800 font-semibold border-b-2 border-amber-600 shadow-sm"
//                 : "text-gray-600 hover:text-amber-700 hover:bg-amber-50"
//             }`}
//             onClick={() => setActiveTab("adults")}
//           >
//             <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-700 flex items-center justify-center mr-2">
//               <User className="w-4 h-4" />
//             </div>
//             <span className={activeTab === "adults" ? "font-semibold" : ""}>Adults ({travelers.adults})</span>
//           </button>
//         )}

//         {travelers?.children > 0 && (
//           <button
//             className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
//               activeTab === "children"
//                 ? "bg-sky-100 text-sky-800 font-semibold border-b-2 border-sky-600 shadow-sm"
//                 : "text-gray-600 hover:text-sky-700 hover:bg-sky-50"
//             }`}
//             onClick={() => setActiveTab("children")}
//           >
//             <div className="w-8 h-8 rounded-full bg-sky-200 text-sky-700 flex items-center justify-center mr-2">
//               <User className="w-4 h-4" />
//             </div>
//             <span className={activeTab === "children" ? "font-semibold" : ""}>Children ({travelers.children})</span>
//           </button>
//         )}

//         {travelers?.infants > 0 && (
//           <button
//             className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
//               activeTab === "infants"
//                 ? "bg-purple-100 text-purple-800 font-semibold border-b-2 border-purple-600 shadow-sm"
//                 : "text-gray-600 hover:text-purple-700 hover:bg-purple-50"
//             }`}
//             onClick={() => setActiveTab("infants")}
//           >
//             <div className="w-8 h-8 rounded-full bg-purple-200 text-purple-700 flex items-center justify-center mr-2">
//               <User className="w-4 h-4" />
//             </div>
//             <span className={activeTab === "infants" ? "font-semibold" : ""}>Infants ({travelers.infants})</span>
//           </button>
//         )}
//       </div>

//       <div className={activeTab === "adults" ? "block" : "hidden"}>{renderPassengerFields("adults")}</div>
//       <div className={activeTab === "children" ? "block" : "hidden"}>{renderPassengerFields("children")}</div>
//       <div className={activeTab === "infants" ? "block" : "hidden"}>{renderPassengerFields("infants")}</div>

//       <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
//         <div
//           className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
//             expandedSections.contact ? "bg-blue-100" : "bg-gray-50 hover:bg-blue-100"
//           }`}
//           onClick={() => toggleSection("contact")}
//         >
//           <h3 className="text-lg font-semibold text-gray-800 flex items-center">
//             <div className="bg-blue-200 p-2 rounded-full mr-3">
//               <Mail className="w-5 h-5 text-blue-700" />
//             </div>
//             Contact Information
//           </h3>
//           {expandedSections.contact ? (
//             <ChevronUp className="w-5 h-5 text-blue-600" />
//           ) : (
//             <ChevronDown className="w-5 h-5 text-gray-500" />
//           )}
//         </div>

//         {expandedSections.contact && (
//           <div className="p-6 bg-white">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Email*</label>
//                 <input
//                   type="email"
//                   className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
//                     errors.contact?.email ? "border-red-500" : "border-gray-300"
//                   }`}
//                   required
//                   value={passengerDetails.contact?.email || ""}
//                   onChange={(e) => handleContactInputChange("email", e.target.value)}
//                 />
//                 <p className="text-sm text-gray-500 mt-1">Ticket details will be sent to this email</p>
//                 {errors.contact?.email && (
//                   <p className="text-red-500 text-xs mt-1">{errors.contact.email}</p>
//                 )}
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number*</label>
//                 <input
//                   type="tel"
//                   className={`w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
//                     errors.contact?.phone ? "border-red-500" : "border-gray-300"
//                   }`}
//                   required
//                   value={passengerDetails.contact?.phone || ""}
//                   onChange={(e) => handleContactInputChange("phone", e.target.value)}
//                 />
//                 <p className="text-sm text-gray-500 mt-1">For important travel updates</p>
//                 {errors.contact?.phone && (
//                   <p className="text-red-500 text-xs mt-1">{errors.contact.phone}</p>
//                 )}
//               </div>
//             </div>

//             <div className="mt-5">
//               <div>
//                 <input
//                   type="checkbox"
//                   id="gst-checkbox"
//                   className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
//                   checked={useGST}
//                   onChange={() => setUseGST(!useGST)}
//                 />
//                 <label htmlFor="gst-checkbox" className="ml-2 text-sm font-medium text-gray-700">
//                   Add GST details for this booking
//                 </label>
//               </div>
//             </div>

//             {useGST && (
//               <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">GST Number*</label>
//                   <input
//                     type="text"
//                     className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all ${
//                       errors.contact?.gstNumber ? "border-red-500" : "border-gray-300"
//                     }`}
//                     required
//                     value={passengerDetails.contact?.gstNumber || ""}
//                     onChange={(e) => handleContactInputChange("gstNumber", e.target.value)}
//                     placeholder="Enter your 15-digit GST number"
//                   />
//                   {errors.contact?.gstNumber && (
//                     <p className="text-red-500 text-xs mt-1">{errors.contact.gstNumber}</p>
//                   )}
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       <div className="mt-6 bg-amber-100 border border-amber-300 rounded-xl p-5 shadow-sm">
//         <div className="flex items-start">
//           <div className="bg-amber-200 rounded-full p-2 mr-4 flex-shrink-0">
//             <Shield className="w-5 h-5 text-amber-700" />
//           </div>
//           <div>
//             <p className="font-semibold text-amber-800 mb-1">Important Information</p>
//             <p className="text-sm text-amber-700">
//               Please ensure that all names match exactly as they appear on your passport. Discrepancies may result in
//               denied boarding or additional fees.
//             </p>
//           </div>
//         </div>
//       </div>

//       {showModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden">
//             <div className="p-6">
//               <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
//                 <h2 className="text-2xl font-bold text-gray-800 flex items-center">
//                   <Award className="w-6 h-6 text-amber-600 mr-2" />
//                   Passenger Details Summary
//                 </h2>
//                 <button
//                   onClick={closeModal}
//                   className="text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
//                 >
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>

//               <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
//                 <div className="mb-8">
//                   <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2 flex items-center">
//                     <div className="bg-blue-200 p-2 rounded-full mr-3">
//                       <Mail className="w-5 h-5 text-blue-700" />
//                     </div>
//                     Contact Information
//                   </h3>

//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-xl">
//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Mail className="w-5 h-5 text-blue-700" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Email</p>
//                         <p className="font-medium">{passengerDetails.contact.email}</p>
//                       </div>
//                     </div>

//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Phone className="w-5 h-5 text-green-700" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Phone</p>
//                         <p className="font-medium">{passengerDetails.contact.phone}</p>
//                       </div>
//                     </div>

//                     {useGST && passengerDetails.contact.gstNumber && (
//                       <div className="flex items-center md:col-span-2">
//                         <div className="bg-white p-2 rounded-lg mr-3">
//                           <Briefcase className="w-5 h-5 text-amber-700" />
//                         </div>
//                         <div>
//                           <p className="text-sm text-gray-500">GST Number</p>
//                           <p className="font-medium">{passengerDetails.contact.gstNumber}</p>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>

//                 {passengerDetails.adults.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-amber-200 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-amber-700" />
//                       </div>
//                       Adults ({passengerDetails.adults.length})
//                     </h3>
//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                       {passengerDetails.adults.map((adult, index) => (
//                         <PassengerCard key={`adult-${index}`} passenger={adult} type="adult" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {passengerDetails.children.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-sky-200 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-sky-700" />
//                       </div>
//                       Children ({passengerDetails.children.length})
//                     </h3>
//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                       {passengerDetails.children.map((child, index) => (
//                         <PassengerCard key={`child-${index}`} passenger={child} type="child" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {passengerDetails.infants.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-purple-200 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-purple-700" />
//                       </div>
//                       Infants ({passengerDetails.infants.length})
//                     </h3>
//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                       {passengerDetails.infants.map((infant, index) => (
//                         <PassengerCard key={`infant-${index}`} passenger={infant} type="infant" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}
//               </div>

//               <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100">
//                 <button
//                   onClick={closeModal}
//                   className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 shadow-sm transition-all duration-200 font-medium"
//                 >
//                   Edit Details
//                 </button>
//                 <button
//                   onClick={savePassengerDetails}
//                   className="px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-opacity-50 shadow-md hover:shadow-lg transition-all duration-200 font-medium flex items-center"
//                 >
//                   <Check className="w-5 h-5 mr-2" />
//                   Confirm & Save
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       <button
//         onClick={openDetailsModal}
//         className="mt-6 px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-opacity-50 shadow-md hover:shadow-lg transition-all duration-200 font-medium flex items-center w-full sm:w-auto"
//       >
//         <Check className="w-5 h-5 mr-2" />
//         Review Details
//       </button>
//     </div>
//   );
// }

// export default TravelerDetails;




// "use client"
// import { useState, useEffect } from "react"
// import {
//   User,
//   ChevronDown,
//   ChevronUp,
//   X,
//   Check,
//   Shield,
//   Award,
//   Briefcase,
//   Mail,
//   Phone,
//   Calendar,
//   Plane,
//   MapPin,
//   Building,
//   Globe2,
//   LocateFixed,
//   Flag,
// } from "lucide-react"
// import DatePicker from "react-datepicker"
// import "react-datepicker/dist/react-datepicker.css"
// import CustomDatePicker from "../services/CustomDatePicker"

// function TravelerDetails({
//   travelers,
//   setPassengerDetails,
//   isInternational = false,
//   savedTravelerDetails,
//   setLocalPassengerDetails,
//   originAirport,
//   destinationAirport
// }) {
//   const isInternationalTrip = originAirport?.country !== 'IN' || destinationAirport?.country !== 'IN';
//   isInternational = isInternationalTrip;
//   const [activeTab, setActiveTab] = useState("adults")
//   const [expandedSections, setExpandedSections] = useState({
//     adults: { basic: true, passport: isInternational },
//     children: { basic: true, passport: isInternational },
//     infants: { basic: true, passport: isInternational },
//     contact: true,
//     preferences: false,
//   })
//   const [showModal, setShowModal] = useState(false)
//   const [showSuccessMessage, setShowSuccessMessage] = useState(false)
//   const [useGST, setUseGST] = useState(false)

//   const [passengerDetails, setLocalPassengerDetail] = useState({
//     adults: [],
//     children: [],
//     infants: [],
//     contact: {
//       email: "",
//       phone: "",
//     },
//   })

//   const defaultAdult = {
//     title: "",
//     firstName: "",
//     lastName: "",
//     dob: "",
//     email: "",
//     phone: "",
//     frequentFlyerNo: "",
//   }

//   const defaultChild = {
//     title: "",
//     firstName: "",
//     lastName: "",
//     age: "",
//     dob: "",
//     email: "",
//     phone: "",
//     frequentFlyerNo: "",
//   }

//   const defaultInfant = {
//     title: "",
//     firstName: "",
//     lastName: "",
//     dob: "",
//     email: "",
//     phone: "",
//     frequentFlyerNo: "",
//   }

//   // Date formatting functions
//   const formatDate = (date, shortYear = false) => {
//     if (!date) return "";
//     const day = date.getDate().toString().padStart(2, "0");
//     const month = date.toLocaleString("en-US", { month: "short" }).toUpperCase();
//     const year = shortYear ? date.getFullYear().toString().slice(-2) : date.getFullYear();
//     return `${day}${month}${year}`;
//   }

//   useEffect(() => {
//     const initialPassengerDetails = {
//       adults: [],
//       children: [],
//       infants: [],
//       contact: {
//         email: "gayatri251101@gmail.com",
//         phone: "7250736309",
//       },
//     }

//     for (let i = 0; i < travelers.adults; i++) {
//       initialPassengerDetails.adults.push({ ...defaultAdult })
//     }

//     for (let i = 0; i < travelers.children; i++) {
//       initialPassengerDetails.children.push({ ...defaultChild })
//     }

//     for (let i = 0; i < travelers.infants; i++) {
//       initialPassengerDetails.infants.push({ ...defaultInfant })
//     }

//     if (savedTravelerDetails) {
//       setLocalPassengerDetails(savedTravelerDetails)
//       setLocalPassengerDetail(savedTravelerDetails)
//       setPassengerDetails(savedTravelerDetails)
//     } else {
//       setLocalPassengerDetails(initialPassengerDetails)
//       setLocalPassengerDetail(initialPassengerDetails)
//       setPassengerDetails(initialPassengerDetails)
//     }
//   }, [travelers, setPassengerDetails])

//   const toggleSection = (section, subsection = null) => {
//     if (subsection) {
//       setExpandedSections((prev) => ({
//         ...prev,
//         [section]: {
//           ...prev[section],
//           [subsection]: !prev[section][subsection],
//         },
//       }))
//     } else {
//       setExpandedSections((prev) => ({
//         ...prev,
//         [section]: !prev[section],
//       }))
//     }
//   }

//   const handlePassengerInputChange = (type, index, field, value) => {
//     setLocalPassengerDetails((prev) => {
//       const newDetails = { ...prev }
//       const typeKey = type === "adult" ? "adults" : type === "child" ? "children" : "infants"
//       const updatedTraveler = { ...newDetails[typeKey][index] }

//       updatedTraveler[field] = value
//       newDetails[typeKey][index] = updatedTraveler

//       return newDetails
//     })

//     setLocalPassengerDetail((prev) => {
//       const newDetails = { ...prev }
//       const typeKey = type === "adult" ? "adults" : type === "child" ? "children" : "infants"
//       const updatedTraveler = { ...newDetails[typeKey][index] }

//       updatedTraveler[field] = value
//       newDetails[typeKey][index] = updatedTraveler

//       return newDetails
//     })
//   }

//   const handleContactInputChange = (field, value) => {
//     setLocalPassengerDetails((prev) => ({
//       ...prev,
//       contact: {
//         ...prev.contact,
//         [field]: value,
//       },
//     }))
//     setLocalPassengerDetail((prev) => ({
//       ...prev,
//       contact: {
//         ...prev.contact,
//         [field]: value,
//       },
//     }))
//   }

//   const openDetailsModal = () => {
//     setShowModal(true)
//   }

//   const closeModal = () => {
//     setShowModal(false)
//   }

//   const savePassengerDetails = () => {
//     setPassengerDetails(passengerDetails)
//     setShowModal(false)
//     setShowSuccessMessage(true)

//     setTimeout(() => {
//       setShowSuccessMessage(false)
//     }, 3000)
//   }

//   const formatGender = (code) => {
//     if (code === "M") return "Male"
//     if (code === "F") return "Female"
//     return code
//   }

//   const getCountryName = (code) => {
//     const countries = {
//       IN: "India",
//       US: "United States",
//       UK: "United Kingdom",
//       CA: "Canada",
//       AU: "Australia",
//       SG: "Singapore",
//       AE: "United Arab Emirates",
//     }
//     return countries[code] || code
//   }

//   const PassengerCard = ({ passenger, type, index }) => {
//     const typeColors = {
//       adult: "border-amber-300 bg-gradient-to-br from-amber-100 to-orange-100",
//       child: "border-sky-300 bg-gradient-to-br from-sky-100 to-blue-100",
//       infant: "border-purple-300 bg-gradient-to-br from-purple-100 to-pink-100",
//     }

//     const iconColors = {
//       adult: "bg-amber-200 text-amber-700",
//       child: "bg-sky-200 text-sky-700",
//       infant: "bg-purple-200 text-purple-700",
//     }

//     return (
//       <div
//         className={`border-2 rounded-xl p-6 ${typeColors[type]} shadow-md hover:shadow-lg transition-all duration-300 w-full max-w-sm`}
//       >
//         <div className="flex items-center justify-between mb-4">
//           <div className="flex items-center">
//             <div className={`w-10 h-10 rounded-full ${iconColors[type]} flex items-center justify-center mr-3`}>
//               <User className="w-5 h-5" />
//             </div>
//             <div>
//               <h3 className="text-lg font-semibold text-gray-800 capitalize">
//                 {type} {index + 1}
//               </h3>
//               <p className="text-sm text-gray-600">
//                 {type === "child" ? "(2-11 yrs)" : type === "infant" ? "(under 2 yrs)" : ""}
//               </p>
//             </div>
//           </div>
//         </div>

//         <div className="mb-4">
//           <div className="bg-white/80 rounded-lg p-4 border border-white/50">
//             <h4 className="text-lg font-semibold text-gray-800 mb-1">
//               {passenger.firstName} {passenger.lastName}
//             </h4>
//             <div className="flex items-center text-gray-600 text-sm">
//               <Calendar className="w-4 h-4 mr-2" />
//               <span>DOB: {passenger.dob}</span>
//             </div>
//             {passenger.email && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Mail className="w-4 h-4 mr-2" />
//                 <span>Email: {passenger.email}</span>
//               </div>
//             )}
//             {passenger.phone && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Phone className="w-4 h-4 mr-2" />
//                 <span>Phone: {passenger.phone}</span>
//               </div>
//             )}
//             {passenger.frequentFlyerNo && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Award className="w-4 h-4 mr-2" />
//                 <span>Frequent Flyer No.: {passenger.frequentFlyerNo}</span>
//               </div>
//             )}
//           </div>
//         </div>

//         {isInternational && passenger.passportNumber && (
//           <div className="mt-4 pt-4 border-t border-white/50">
//             <div className="flex items-center text-gray-700">
//               <div className="bg-white/80 rounded-lg p-2 mr-3">
//                 <Briefcase className="w-4 h-4 text-gray-600" />
//               </div>
//               <div className="flex-1">
//                 <p className="text-xs text-gray-500 uppercase tracking-wide">Passport</p>
//                 <p className="text-sm font-medium">{passenger.passportNumber}</p>
//               </div>
//             </div>
//             {passenger.nationality && (
//               <div className="flex items-center text-gray-700 mt-2">
//                 <div className="bg-white/80 rounded-lg p-2 mr-3">
//                   <Flag className="w-4 h-4 text-gray-600" />
//                 </div>
//                 <div className="flex-1">
//                   <p className="text-xs text-gray-500 uppercase tracking-wide">Nationality</p>
//                   <p className="text-sm font-medium">{getCountryName(passenger.nationality)}</p>
//                 </div>
//               </div>
//             )}
//             {passenger.expiryDate && (
//               <div className="flex items-center text-gray-700 mt-2">
//                 <div className="bg-white/80 rounded-lg p-2 mr-3">
//                   <Calendar className="w-4 h-4 text-gray-600" />
//                 </div>
//                 <div className="flex-1">
//                   <p className="text-xs text-gray-500 uppercase tracking-wide">Expiry Date</p>
//                   <p className="text-sm font-medium">{passenger.expiryDate}</p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {(passenger.mealPreference || passenger.seatPreference) && (
//           <div className="mt-4 pt-4 border-t border-white/50">
//             <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Preferences</p>
//             <div className="space-y-1">
//               {passenger.mealPreference && (
//                 <span className="inline-block bg-white/80 text-gray-700 text-xs px-2 py-1 rounded-full mr-2">
//                   🍽️ {passenger.mealPreference}
//                 </span>
//               )}
//               {passenger.seatPreference && (
//                 <span className="inline-block bg-white/80 text-gray-700 text-xs px-2 py-1 rounded-full">
//                   💺 {passenger.seatPreference}
//                 </span>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     )
//   }

//   const renderPassengerFields = (type) => {
//     const passengers =
//       type === "adults"
//         ? passengerDetails.adults
//         : type === "children"
//           ? passengerDetails.children
//           : passengerDetails.infants

//     return (
//       <div className="w-full">
//         <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
//           <div
//             className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
//               expandedSections[type]?.basic ? "bg-amber-100" : "bg-gray-50 hover:bg-amber-100"
//             }`}
//             onClick={() => toggleSection(type, "basic")}
//           >
//             <h3 className="text-lg font-semibold text-gray-800 flex items-center">
//               <div className="bg-amber-200 p-2 rounded-full mr-3">
//                 <User className="w-5 h-5 text-amber-700" />
//               </div>
//               Basic Information
//             </h3>
//             {expandedSections[type]?.basic ? (
//               <ChevronUp className="w-5 h-5 text-amber-600" />
//             ) : (
//               <ChevronDown className="w-5 h-5 text-gray-500" />
//             )}
//           </div>

//           {expandedSections[type]?.basic && (
//             <div className="p-6 bg-white">
//               {passengers.map((passenger, index) => (
//                 <div key={`${type}-${index}`} className="mb-8 last:mb-0">
//                   <h4 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b">
//                     {type === "adults" ? "Adult" : type === "children" ? "Child" : "Infant"} {index + 1}
//                   </h4>
//                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                     {/* <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Title*</label>
//                       <select
//                         className="w-full p-3 border border-gray-300 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
//                         required
//                         value={passenger?.title || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "title",
//                             e.target.value
//                           )
//                         }
//                       >
//                         <option value="">Select Title</option>
//                         <option value=" Mr ">Mr.</option>
//                         <option value=" Mrs ">Mrs.</option>
//                         <option value=" Ms ">Ms.</option>
//                         <option value=" Miss ">Miss</option>
//                         <option value=" Dr ">Dr.</option>
//                       </select>
//                     </div> 

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Title*</label>
//                       <select
//                         className="w-full p-3 border border-gray-300 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
//                         required
//                         value={passenger?.title || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "title",
//                             e.target.value.trim()
//                           )
//                         }
//                       >
//                         <option value="">Select Title</option>

//                         {/* Adult Titles 
//                         {type === "adults" && (
//                           <>
//                             <option value="Mr">Mr.</option>
//                             <option value="Mrs">Mrs.</option>
//                             <option value="Ms">Ms.</option>
//                             <option value="Dr">Dr.</option>
//                           </>
//                         )}

//                         {/* Child Titles 
//                         {type === "children" && (
//                           <>
//                             <option value="Master">Master</option>
//                             <option value="Miss">Miss</option>
//                           </>
//                         )}

//                         {/* Infant Titles 
//                         {type === "infants" && (
//                           <>
//                             <option value="Baby">Baby</option>
//                           </>
//                         )}
//                       </select>
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">First Name*</label>
//                       <input
//                         type="text"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
//                         required
//                         value={passenger?.firstName || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "firstName",
//                             e.target.value,
//                           )
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Last Name*</label>
//                       <input
//                         type="text"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
//                         required
//                         value={passenger?.lastName || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "lastName",
//                             e.target.value,
//                           )
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth*</label>
//                       {/* <DatePicker
//                         selected={passenger?.dob ? new Date(passenger.dob) : null}
//                         onChange={(date) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "dob",
//                             date ? formatDate(date, true) : ""
//                           )
//                         }
//                         dateFormat="ddMMMyy"
//                         placeholderText="Select DOB (e.g., 10AUG01)"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
//                         required
//                         showYearDropdown
//                         yearDropdownItemNumber={100}
//                         scrollableYearDropdown
//                       /> 
//                      <CustomDatePicker
//                         selectedDate={passenger?.dob || ""}
//                         onChange={(date) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "dob",
//                             date
//                           )
//                         }                      
//                         required
//                         minDate={new Date("1900-01-01")}
//                         placeholderText="Select DOB (e.g., 10AUG01)"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Email (Optional)</label>
//                       <input
//                         type="email"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
//                         value={passenger?.email || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "email",
//                             e.target.value,
//                           )
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number (Optional)</label>
//                       <input
//                         type="tel"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
//                         value={passenger?.phone || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "phone",
//                             e.target.value,
//                           )
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Frequent Flyer No. (Optional)</label>
//                       <input
//                         type="text"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
//                         value={passenger?.frequentFlyerNo || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "frequentFlyerNo",
//                             e.target.value,
//                           )
//                         }
//                       />
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {isInternational && (
//           <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
//             <div
//               className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
//                 expandedSections[type]?.passport ? "bg-sky-100" : "bg-gray-50 hover:bg-sky-100"
//               }`}
//               onClick={() => toggleSection(type, "passport")}
//             >
//               <h3 className="text-lg font-semibold text-gray-800 flex items-center">
//                 <div className="bg-sky-200 p-2 rounded-full mr-3">
//                   <Briefcase className="w-5 h-5 text-sky-700" />
//                 </div>
//                 Passport Information
//               </h3>
//               {expandedSections[type]?.passport ? (
//                 <ChevronUp className="w-5 h-5 text-sky-600" />
//               ) : (
//                 <ChevronDown className="w-5 h-5 text-gray-500" />
//               )}
//             </div>

//             {expandedSections[type]?.passport && (
//               <div className="p-6 bg-white">
//                 {passengers.map((passenger, index) => (
//                   <div key={`${type}-passport-${index}`} className="mb-8 last:mb-0">
//                     <h4 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b">
//                       {type === "adults" ? "Adult" : type === "children" ? "Child" : "Infant"} {index + 1}
//                     </h4>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-2">Passport Number*</label>
//                         <input
//                           type="text"
//                           className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
//                           required
//                           value={passenger?.passportNumber || ""}
//                           onChange={(e) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "passportNumber",
//                               e.target.value,
//                             )
//                           }
//                         />
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-2">Nationality*</label>
//                         <select
//                           className="w-full p-3 border border-gray-300 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
//                           required
//                           value={passenger?.nationality || ""}
//                           onChange={(e) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "nationality",
//                               e.target.value,
//                             )
//                           }
//                         >
//                           <option value="">Select Nationality</option>
//                           <option value="IN">India</option>
//                           <option value="US">United States</option>
//                           <option value="UK">United Kingdom</option>
//                           <option value="CA">Canada</option>
//                           <option value="AU">Australia</option>
//                         </select>
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date*</label>
//                         {/* <DatePicker
//                           selected={passenger?.expiryDate ? new Date(passenger.expiryDate) : null}
//                           onChange={(date) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "expiryDate",
//                               date ? formatDate(date, true) : ""
//                             )
//                           }
//                           dateFormat="ddMMMyy"
//                           placeholderText="Select Expiry Date (e.g., 10AUG27)"
//                           className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
//                           required
//                           showYearDropdown
//                           yearDropdownItemNumber={20}
//                           scrollableYearDropdown
//                           minDate={new Date()}
//                         /> 
//                         <CustomDatePicker
//                           selectedDate={passenger?.expiryDate || ""}
//                           onChange={(date) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "expiryDate",
//                               date
//                             )
//                           }
//                           required
//                           minDate={new Date()}
//                           placeholderText="Select Expiry Date (e.g., 10AUG27)"
//                         />
//                       </div>
//                     </div>
//                   </div>
//                 ))}

//                 <div className="mt-5 bg-sky-50 border border-sky-200 rounded-lg p-4 text-sm text-sky-800 flex items-start">
//                   <Shield className="w-5 h-5 text-sky-600 mr-3 mt-0.5 flex-shrink-0" />
//                   <p>
//                     Passport must be valid for at least 6 months from the date of travel. Please ensure all details
//                     match your passport exactly.
//                   </p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     )
//   }

//   return (
//     <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//       {showSuccessMessage && (
//         <div className="fixed top-4 right-4 bg-emerald-100 border border-emerald-300 text-emerald-800 px-6 py-4 rounded-xl z-50 shadow-lg flex items-center animate-fade-in">
//           <div className="bg-emerald-200 rounded-full p-1 mr-3">
//             <Check className="w-5 h-5 text-emerald-700" />
//           </div>
//           <div>
//             <p className="font-semibold">Travelers data saved successfully</p>
//             <p className="text-sm text-emerald-700">Your information has been securely stored</p>
//           </div>
//         </div>
//       )}

//       <div className="mb-6 flex items-center">
//         <div className={`p-2 rounded-lg ${isInternational ? "bg-blue-100" : "bg-green-100"} mr-3`}>
//           <Plane className={`w-5 h-5 ${isInternational ? "text-blue-700" : "text-green-700"}`} />
//         </div>
//         <span className="font-semibold text-gray-800">
//           {isInternational ? "International Flight" : "Domestic Flight"}
//         </span>
//       </div>

//       <div className="flex overflow-x-auto pb-2 mb-6 border-b border-gray-200 scrollbar-hide">
//         {travelers.adults > 0 && (
//           <button
//             className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
//               activeTab === "adults"
//                 ? "bg-amber-100 text-amber-800 font-semibold border-b-2 border-amber-600 shadow-sm"
//                 : "text-gray-600 hover:text-amber-700 hover:bg-amber-50"
//             }`}
//             onClick={() => setActiveTab("adults")}
//           >
//             <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-700 flex items-center justify-center mr-2">
//               <User className="w-4 h-4" />
//             </div>
//             <span className={activeTab === "adults" ? "font-semibold" : ""}>Adults ({travelers.adults})</span>
//           </button>
//         )}

//         {travelers.children > 0 && (
//           <button
//             className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
//               activeTab === "children"
//                 ? "bg-sky-100 text-sky-800 font-semibold border-b-2 border-sky-600 shadow-sm"
//                 : "text-gray-600 hover:text-sky-700 hover:bg-sky-50"
//             }`}
//             onClick={() => setActiveTab("children")}
//           >
//             <div className="w-8 h-8 rounded-full bg-sky-200 text-sky-700 flex items-center justify-center mr-2">
//               <User className="w-4 h-4" />
//             </div>
//             <span className={activeTab === "children" ? "font-semibold" : ""}>Children ({travelers.children})</span>
//           </button>
//         )}

//         {travelers.infants > 0 && (
//           <button
//             className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
//               activeTab === "infants"
//                 ? "bg-purple-100 text-purple-800 font-semibold border-b-2 border-purple-600 shadow-sm"
//                 : "text-gray-600 hover:text-purple-700 hover:bg-purple-50"
//             }`}
//             onClick={() => setActiveTab("infants")}
//           >
//             <div className="w-8 h-8 rounded-full bg-purple-200 text-purple-700 flex items-center justify-center mr-2">
//               <User className="w-4 h-4" />
//             </div>
//             <span className={activeTab === "infants" ? "font-semibold" : ""}>Infants ({travelers.infants})</span>
//           </button>
//         )}
//       </div>

//       <div className={activeTab === "adults" ? "block" : "hidden"}>{renderPassengerFields("adults")}</div>
//       <div className={activeTab === "children" ? "block" : "hidden"}>{renderPassengerFields("children")}</div>
//       <div className={activeTab === "infants" ? "block" : "hidden"}>{renderPassengerFields("infants")}</div>

//       <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
//         <div
//           className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
//             expandedSections.contact ? "bg-blue-100" : "bg-gray-50 hover:bg-blue-100"
//           }`}
//           onClick={() => toggleSection("contact")}
//         >
//           <h3 className="text-lg font-semibold text-gray-800 flex items-center">
//             <div className="bg-blue-200 p-2 rounded-full mr-3">
//               <Mail className="w-5 h-5 text-blue-700" />
//             </div>
//             Contact Information
//           </h3>
//           {expandedSections.contact ? (
//             <ChevronUp className="w-5 h-5 text-blue-600" />
//           ) : (
//             <ChevronDown className="w-5 h-5 text-gray-500" />
//           )}
//         </div>

//         {expandedSections.contact && (
//           <div className="p-6 bg-white">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Email*</label>
//                 <input
//                   type="email"
//                   className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
//                   required
//                   value={passengerDetails.contact?.email || ""}
//                   onChange={(e) => handleContactInputChange("email", e.target.value)}
//                 />
//                 <p className="text-sm text-gray-500 mt-1">Ticket details will be sent to this email</p>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number*</label>
//                 <input
//                   type="tel"
//                   className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
//                   required
//                   value={passengerDetails.contact?.phone || ""}
//                   onChange={(e) => handleContactInputChange("phone", e.target.value)}
//                 />
//                 <p className="text-sm text-gray-500 mt-1">For important travel updates</p>
//               </div>
//             </div>

//             <div className="mt-5">
//               <div>
//                 <input
//                   type="checkbox"
//                   id="gst-checkbox"
//                   className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
//                   checked={useGST}
//                   onChange={() => setUseGST(!useGST)}
//                 />
//                 <label htmlFor="gst-checkbox" className="ml-2 text-sm font-medium text-gray-700">
//                   Add GST details for this booking
//                 </label>
//               </div>
//             </div>

//             {useGST && (
//               <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">GST Number*</label>
//                   <input
//                     type="text"
//                     className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all"
//                     required
//                     value={passengerDetails.contact?.gstNumber || ""}
//                     onChange={(e) => handleContactInputChange("gstNumber", e.target.value)}
//                     placeholder="Enter your 15-digit GST number"
//                   />
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       <div className="mt-6 bg-amber-100 border border-amber-300 rounded-xl p-5 shadow-sm">
//         <div className="flex items-start">
//           <div className="bg-amber-200 rounded-full p-2 mr-4 flex-shrink-0">
//             <Shield className="w-5 h-5 text-amber-700" />
//           </div>
//           <div>
//             <p className="font-semibold text-amber-800 mb-1">Important Information</p>
//             <p className="text-sm text-amber-700">
//               Please ensure that all names match exactly as they appear on your passport. Discrepancies may result in
//               denied boarding or additional fees.
//             </p>
//           </div>
//         </div>
//       </div>

//       {showModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden">
//             <div className="p-6">
//               <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
//                 <h2 className="text-2xl font-bold text-gray-800 flex items-center">
//                   <Award className="w-6 h-6 text-amber-600 mr-2" />
//                   Passenger Details Summary
//                 </h2>
//                 <button
//                   onClick={closeModal}
//                   className="text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
//                 >
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>

//               <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
//                 <div className="mb-8">
//                   <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2 flex items-center">
//                     <div className="bg-blue-200 p-2 rounded-full mr-3">
//                       <Mail className="w-5 h-5 text-blue-700" />
//                     </div>
//                     Contact Information
//                   </h3>

//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-xl">
//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Mail className="w-5 h-5 text-blue-700" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Email</p>
//                         <p className="font-medium">{passengerDetails.contact.email}</p>
//                       </div>
//                     </div>

//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Phone className="w-5 h-5 text-green-700" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Phone</p>
//                         <p className="font-medium">{passengerDetails.contact.phone}</p>
//                       </div>
//                     </div>

//                     {useGST && passengerDetails.contact.gstNumber && (
//                       <div className="flex items-center md:col-span-2">
//                         <div className="bg-white p-2 rounded-lg mr-3">
//                           <Briefcase className="w-5 h-5 text-amber-700" />
//                         </div>
//                         <div>
//                           <p className="text-sm text-gray-500">GST Number</p>
//                           <p className="font-medium">{passengerDetails.contact.gstNumber}</p>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>

//                 {passengerDetails.adults.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-amber-200 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-amber-700" />
//                       </div>
//                       Adults ({passengerDetails.adults.length})
//                     </h3>
//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                       {passengerDetails.adults.map((adult, index) => (
//                         <PassengerCard key={`adult-${index}`} passenger={adult} type="adult" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {passengerDetails.children.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-sky-200 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-sky-700" />
//                       </div>
//                       Children ({passengerDetails.children.length})
//                     </h3>
//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                       {passengerDetails.children.map((child, index) => (
//                         <PassengerCard key={`child-${index}`} passenger={child} type="child" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {passengerDetails.infants.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-purple-200 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-purple-700" />
//                       </div>
//                       Infants ({passengerDetails.infants.length})
//                     </h3>
//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                       {passengerDetails.infants.map((infant, index) => (
//                         <PassengerCard key={`infant-${index}`} passenger={infant} type="infant" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}
//               </div>

//               <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100">
//                 <button
//                   onClick={closeModal}
//                   className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 shadow-sm transition-all duration-200 font-medium"
//                 >
//                   Edit Details
//                 </button>
//                 <button
//                   onClick={savePassengerDetails}
//                   className="px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-opacity-50 shadow-md hover:shadow-lg transition-all duration-200 font-medium flex items-center"
//                 >
//                   <Check className="w-5 h-5 mr-2" />
//                   Confirm & Save
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       <button
//         onClick={openDetailsModal}
//         className="mt-6 px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-opacity-50 shadow-md hover:shadow-lg transition-all duration-200 font-medium flex items-center w-full sm:w-auto"
//       >
//         <Check className="w-5 h-5 mr-2" />
//         Review Details
//       </button>
//     </div>
//   )
// }

// export default TravelerDetails

        // <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
        //   <div
        //     className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
        //       expandedSections[type]?.preferences ? "bg-emerald-50" : "bg-gray-50 hover:bg-emerald-50"
        //     }`}
        //     onClick={() => toggleSection(type, "preferences")}
        //   >
        //     <h3 className="text-lg font-medium text-gray-800 flex items-center">
        //       <div className="bg-emerald-100 p-2 rounded-full mr-3">
        //         <Sparkles className="w-5 h-5 text-emerald-600" />
        //       </div>
        //       Travel Preferences (Optional)
        //     </h3>
        //     {expandedSections[type]?.preferences ? (
        //       <ChevronUp className="w-5 h-5 text-emerald-500" />
        //     ) : (
        //       <ChevronDown className="w-5 h-5 text-gray-500" />
        //     )}
        //   </div>

        //   {expandedSections[type]?.preferences && (
        //     <div className="p-6 bg-white">
        //       {passengers.map((passenger, index) => (
        //         <div key={`${type}-pref-${index}`} className="mb-8 last:mb-0">
        //           <h4 className="text-lg font-medium text-gray-700 mb-4 pb-2 border-b">
        //             {type === "adults" ? "Adult" : type === "children" ? "Child" : "Infant"} {index + 1}
        //           </h4>
        //           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        //             <div>
        //               <label className="block text-sm font-medium text-gray-700 mb-2">Meal Preference</label>
        //               <select
        //                 className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white shadow-sm transition-all"
        //                 value={passenger?.mealPreference || ""}
        //                 onChange={(e) =>
        //                   handlePassengerInputChange(
        //                     type === "adults" ? "adult" : type === "children" ? "child" : "infant",
        //                     index,
        //                     "mealPreference",
        //                     e.target.value,
        //                   )
        //                 }
        //               >
        //                 <option value="">No Preference</option>
        //                 <option value="vegetarian">Vegetarian</option>
        //                 <option value="vegan">Vegan</option>
        //                 <option value="halal">Halal</option>
        //                 <option value="kosher">Kosher</option>
        //               </select>
        //             </div>

        //             <div>
        //               <label className="block text-sm font-medium text-gray-700 mb-2">Seat Preference</label>
        //               <select
        //                 className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white shadow-sm transition-all"
        //                 value={passenger?.seatPreference || ""}
        //                 onChange={(e) =>
        //                   handlePassengerInputChange(
        //                     type === "adults" ? "adult" : type === "children" ? "child" : "infant",
        //                     index,
        //                     "seatPreference",
        //                     e.target.value,
        //                   )
        //                 }
        //               >
        //                 <option value="">No Preference</option>
        //                 <option value="window">Window</option>
        //                 <option value="aisle">Aisle</option>
        //                 <option value="middle">Middle</option>
        //               </select>
        //             </div>
        //           </div>

        //           <div className="mt-5">
        //             <label className="block text-sm font-medium text-gray-700 mb-2">Special Assistance</label>
        //             <textarea
        //               className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-sm transition-all"
        //               placeholder="Enter any special assistance requirements or requests"
        //               rows="3"
        //               value={passenger?.specialAssistance || ""}
        //               onChange={(e) =>
        //                 handlePassengerInputChange(
        //                   type === "adults" ? "adult" : type === "children" ? "child" : "infant",
        //                   index,
        //                   "specialAssistance",
        //                   e.target.value,
        //                 )
        //               }
        //             ></textarea>
        //           </div>
        //         </div>
        //       ))}
        //     </div>
        //   )}
        // </div>

        // "use client"
// import { useState, useEffect } from "react"
// import {
//   User,
//   ChevronDown,
//   ChevronUp,
//   X,
//   Check,
//   Shield,
//   Sparkles,
//   Award,
//   Briefcase,
//   Mail,
//   Phone,
//   Calendar,
//   Plane,
//   MapPin,
//   Building,
//   Globe2,
//   LocateFixed,
//   Flag,
// } from "lucide-react"

// function TravelerDetails({
//   travelers,
//   setPassengerDetails,
//   isInternational = false,
//   savedTravelerDetails,
//   setLocalPassengerDetails,
//   originAirport,
//   destinationAirport
// }) {
//   // Determine if the flight is international
//   const isInternationalTrip = originAirport?.country !== 'IN' || destinationAirport?.country !== 'IN';

//   // Override isInternational with calculated value
//   isInternational = isInternationalTrip;
//   const [activeTab, setActiveTab] = useState("adults")
//   const [expandedSections, setExpandedSections] = useState({
//     adults: { basic: true, passport: isInternational },
//     children: { basic: true, passport: isInternational },
//     infants: { basic: true, passport: isInternational },
//     contact: true,
//     preferences: false,
//   })
//   const [showModal, setShowModal] = useState(false)
//   const [showSuccessMessage, setShowSuccessMessage] = useState(false)
//   const [useGST, setUseGST] = useState(false)

//   const [passengerDetails, setLocalPassengerDetail] = useState({
//     adults: [],
//     children: [],
//     infants: [],
//     contact: {
//       email: "",
//       phone: "",
//     },
//   })

//   const defaultAdult = {
//     title: "",
//     firstName: "",
//     lastName: "",
//     dob: "",
//     email: "",
//     phone: "",
//     frequentFlyerNo: "",
//   }

//   const defaultChild = {
//     title: "",
//     firstName: "",
//     lastName: "",
//     age: "",
//     dob: "",
//     email: "",
//     phone: "",
//     frequentFlyerNo: "",
//   }

//   const defaultInfant = {
//     title: "",
//     firstName: "",
//     lastName: "",
//     dob: "",
//     email: "",
//     phone: "",
//     frequentFlyerNo: "",
//   }

//   useEffect(() => {
//     const initialPassengerDetails = {
//       adults: [],
//       children: [],
//       infants: [],
//       contact: {
//         email: "gayatri251101@gmail.com",
//         phone: "7250736309",
//       },
//     }

//     // Add adult forms
//     for (let i = 0; i < travelers.adults; i++) {
//       initialPassengerDetails.adults.push({ ...defaultAdult })
//     }

//     // Add children forms
//     for (let i = 0; i < travelers.children; i++) {
//       initialPassengerDetails.children.push({ ...defaultChild })
//     }

//     // Add infant forms
//     for (let i = 0; i < travelers.infants; i++) {
//       initialPassengerDetails.infants.push({ ...defaultInfant })
//     }

//     if (savedTravelerDetails) {
//       setLocalPassengerDetails(savedTravelerDetails)
//       setLocalPassengerDetail(savedTravelerDetails)
//       setPassengerDetails(savedTravelerDetails)
//     } else {
//       setLocalPassengerDetails(initialPassengerDetails)
//       setLocalPassengerDetail(initialPassengerDetails)
//       setPassengerDetails(initialPassengerDetails)
//     }
//   }, [travelers, setPassengerDetails])

//   const toggleSection = (section, subsection = null) => {
//     if (subsection) {
//       setExpandedSections((prev) => ({
//         ...prev,
//         [section]: {
//           ...prev[section],
//           [subsection]: !prev[section][subsection],
//         },
//       }))
//     } else {
//       setExpandedSections((prev) => ({
//         ...prev,
//         [section]: !prev[section],
//       }))
//     }
//   }

//   // Handle input changes for passengers
//   const handlePassengerInputChange = (type, index, field, value) => {
//     setLocalPassengerDetails((prev) => {
//       const newDetails = { ...prev }
//       const typeKey = type === "adult" ? "adults" : type === "child" ? "children" : "infants"
//       const updatedTraveler = { ...newDetails[typeKey][index] }

//       updatedTraveler[field] = value
//       newDetails[typeKey][index] = updatedTraveler

//       return newDetails
//     })

//     setLocalPassengerDetail((prev) => {
//       const newDetails = { ...prev }
//       const typeKey = type === "adult" ? "adults" : type === "child" ? "children" : "infants"
//       const updatedTraveler = { ...newDetails[typeKey][index] }

//       updatedTraveler[field] = value
//       newDetails[typeKey][index] = updatedTraveler

//       return newDetails
//     })
//   }

//   // Handle input changes for contact information
//   const handleContactInputChange = (field, value) => {
//     setLocalPassengerDetails((prev) => ({
//       ...prev,
//       contact: {
//         ...prev.contact,
//         [field]: value,
//       },
//     }))
//     setLocalPassengerDetail((prev) => ({
//       ...prev,
//       contact: {
//         ...prev.contact,
//         [field]: value,
//       },
//     }))
//   }

//   const openDetailsModal = () => {
//     setShowModal(true)
//   }

//   const closeModal = () => {
//     setShowModal(false)
//   }

//   const savePassengerDetails = () => {
//     // Update parent component's state with the current passenger details
//     setPassengerDetails(passengerDetails)
//     setShowModal(false)
//     // Show success message
//     setShowSuccessMessage(true)

//     // Hide success message after 3 seconds
//     setTimeout(() => {
//       setShowSuccessMessage(false)
//     }, 3000)
//   }

//   // Format gender code for display
//   const formatGender = (code) => {
//     if (code === "M") return "Male"
//     if (code === "F") return "Female"
//     return code
//   }

//   // Get country name from code
//   const getCountryName = (code) => {
//     const countries = {
//       IN: "India",
//       US: "United States",
//       UK: "United Kingdom",
//       CA: "Canada",
//       AU: "Australia",
//       SG: "Singapore",
//       AE: "United Arab Emirates",
//     }
//     return countries[code] || code
//   }

//   // Passenger Card Component for modal
//   const PassengerCard = ({ passenger, type, index }) => {
//     const typeColors = {
//       adult: "border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50",
//       child: "border-sky-200 bg-gradient-to-br from-sky-50 to-blue-50",
//       infant: "border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50",
//     }

//     const iconColors = {
//       adult: "bg-amber-100 text-amber-600",
//       child: "bg-sky-100 text-sky-600",
//       infant: "bg-purple-100 text-purple-600",
//     }

//     return (
//       <div
//         className={`border-2 rounded-2xl p-6 ${typeColors[type]} shadow-lg hover:shadow-xl transition-all duration-300 min-w-[320px] max-w-[380px]`}
//       >
//         {/* Header 
//         <div className="flex items-center justify-between mb-6">
//           <div className="flex items-center">
//             <div className={`w-12 h-12 rounded-full ${iconColors[type]} flex items-center justify-center mr-3`}>
//               <User className="w-6 h-6" />
//             </div>
//             <div>
//               <h3 className="text-lg font-bold text-gray-800 capitalize">
//                 {type} {index + 1}
//               </h3>
//               <p className="text-sm text-gray-600">
//                 {type === "child" ? "(2-11 yrs)" : type === "infant" ? "(under 2 yrs)" : ""}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Name Section 
//         <div className="mb-6">
//           <div className="bg-white/70 rounded-xl p-4 border border-white/50">
//             <h4 className="text-xl font-bold text-gray-800 mb-1">
//               {passenger.firstName} {passenger.lastName}
//             </h4>
//             <div className="flex items-center text-gray-600 text-sm">
//               <Calendar className="w-4 h-4 mr-2" />
//               <span>DOB: {passenger.dob}</span>
//             </div>
//             {passenger.email && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Mail className="w-4 h-4 mr-2" />
//                 <span>Email: {passenger.email}</span>
//               </div>
//             )}
//             {passenger.phone && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Phone className="w-4 h-4 mr-2" />
//                 <span>Phone: {passenger.phone}</span>
//               </div>
//             )}
//             {passenger.frequentFlyerNo && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Award className="w-4 h-4 mr-2" />
//                 <span>Frequent Flyer No.: {passenger.frequentFlyerNo}</span>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Passport Info (if available) 
//         {isInternational && passenger.passportNumber && (
//           <div className="mt-4 pt-4 border-t border-white/50">
//             <div className="flex items-center text-gray-700">
//               <div className="bg-white/70 rounded-lg p-2 mr-3">
//                 <Briefcase className="w-4 h-4 text-gray-600" />
//               </div>
//               <div className="flex-1">
//                 <p className="text-xs text-gray-500 uppercase tracking-wide">Passport</p>
//                 <p className="text-sm font-medium">{passenger.passportNumber}</p>
//               </div>
//             </div>
//             {passenger.nationality && (
//               <div className="flex items-center text-gray-700 mt-2">
//                 <div className="bg-white/70 rounded-lg p-2 mr-3">
//                   <Flag className="w-4 h-4 text-gray-600" />
//                 </div>
//                 <div className="flex-1">
//                   <p className="text-xs text-gray-500 uppercase tracking-wide">Nationality</p>
//                   <p className="text-sm font-medium">{getCountryName(passenger.nationality)}</p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {/* Travel Preferences (if available) 
//         {(passenger.mealPreference || passenger.seatPreference) && (
//           <div className="mt-4 pt-4 border-t border-white/50">
//             <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Preferences</p>
//             <div className="space-y-1">
//               {passenger.mealPreference && (
//                 <span className="inline-block bg-white/70 text-gray-700 text-xs px-2 py-1 rounded-full mr-2">
//                   🍽️ {passenger.mealPreference}
//                 </span>
//               )}
//               {passenger.seatPreference && (
//                 <span className="inline-block bg-white/70 text-gray-700 text-xs px-2 py-1 rounded-full">
//                   💺 {passenger.seatPreference}
//                 </span>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     )
//   }

//   // Render passenger form fields for a specific type
//   const renderPassengerFields = (type) => {
//     const passengers =
//       type === "adults"
//         ? passengerDetails.adults
//         : type === "children"
//           ? passengerDetails.children
//           : passengerDetails.infants

//     return (
//       <div>
//         {/* Basic Information Section 
//         <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
//           <div
//             className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
//               expandedSections[type]?.basic ? "bg-amber-50" : "bg-gray-50 hover:bg-amber-50"
//             }`}
//             onClick={() => toggleSection(type, "basic")}
//           >
//             <h3 className="text-lg font-medium text-gray-800 flex items-center">
//               <div className="bg-amber-100 p-2 rounded-full mr-3">
//                 <User className="w-5 h-5 text-amber-600" />
//               </div>
//               Basic Information
//             </h3>
//             {expandedSections[type]?.basic ? (
//               <ChevronUp className="w-5 h-5 text-amber-500" />
//             ) : (
//               <ChevronDown className="w-5 h-5 text-gray-500" />
//             )}
//           </div>

//           {expandedSections[type]?.basic && (
//             <div className="p-6 bg-white">
//               {passengers.map((passenger, index) => (
//                 <div key={`${type}-${index}`} className="mb-8 last:mb-0">
//                   <h4 className="text-lg font-medium text-gray-700 mb-4 pb-2 border-b">
//                     {type === "adults" ? "Adult" : type === "children" ? "Child" : "Infant"} {index + 1}
//                   </h4>
//                   <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Title*</label>
//                       <select
//                         className="w-full p-3 border border-gray-300 rounded-lg bg-white shadow-sm transition-all"
//                         required
//                         value={passenger?.title || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "title",
//                             e.target.value
//                           )
//                         }
//                       >
//                         <option value="">Select Title</option>
//                         <option value=" Mr ">Mr.</option>
//                         <option value=" Mrs ">Mrs.</option>
//                         <option value=" Ms ">Ms.</option>
//                         <option value=" Miss ">Miss</option>
//                         <option value=" Dr ">Dr.</option>
//                       </select>
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">First Name*</label>
//                       <input
//                         type="text"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm transition-all"
//                         required
//                         value={passenger?.firstName || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "firstName",
//                             e.target.value,
//                           )
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Last Name*</label>
//                       <input
//                         type="text"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm transition-all"
//                         required
//                         value={passenger?.lastName || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "lastName",
//                             e.target.value,
//                           )
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth*</label>
//                       <input
//                         type="text"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm transition-all"
//                         required
//                         value={passenger?.dob || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "dob",
//                             e.target.value,
//                           )
//                         }
//                         placeholder="Format: DDMMMYY (e.g. 23JUN89)"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Email (Optional)</label>
//                       <input
//                         type="email"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm transition-all"
//                         value={passenger?.email || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "email",
//                             e.target.value,
//                           )
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number (Optional)</label>
//                       <input
//                         type="tel"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm transition-all"
//                         value={passenger?.phone || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "phone",
//                             e.target.value,
//                           )
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Frequent Flyer No. (Optional)</label>
//                       <input
//                         type="text"
//                         className="w-full p-3 border border-gray-300 rounded-lg shadow-sm transition-all"
//                         value={passenger?.frequentFlyerNo || ""}
//                         onChange={(e) =>
//                           handlePassengerInputChange(
//                             type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                             index,
//                             "frequentFlyerNo",
//                             e.target.value,
//                           )
//                         }
//                       />
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Passport Information Section - Only for international flights 
//         {isInternational && (
//           <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
//             <div
//               className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
//                 expandedSections[type]?.passport ? "bg-sky-50" : "bg-gray-50 hover:bg-sky-50"
//               }`}
//               onClick={() => toggleSection(type, "passport")}
//             >
//               <h3 className="text-lg font-medium text-gray-800 flex items-center">
//                 <div className="bg-sky-100 p-2 rounded-full mr-3">
//                   <Briefcase className="w-5 h-5 text-sky-600" />
//                 </div>
//                 Passport Information
//               </h3>
//               {expandedSections[type]?.passport ? (
//                 <ChevronUp className="w-5 h-5 text-sky-500" />
//               ) : (
//                 <ChevronDown className="w-5 h-5 text-gray-500" />
//               )}
//             </div>

//             {expandedSections[type]?.passport && (
//               <div className="p-6 bg-white">
//                 {passengers.map((passenger, index) => (
//                   <div key={`${type}-passport-${index}`} className="mb-8 last:mb-0">
//                     <h4 className="text-lg font-medium text-gray-700 mb-4 pb-2 border-b">
//                       {type === "adults" ? "Adult" : type === "children" ? "Child" : "Infant"} {index + 1}
//                     </h4>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-2">Passport Number*</label>
//                         <input
//                           type="text"
//                           className="w-full p-3 border border-gray-300 rounded-lg shadow-sm transition-all"
//                           required
//                           value={passenger?.passportNumber || ""}
//                           onChange={(e) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "passportNumber",
//                               e.target.value,
//                             )
//                           }
//                         />
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-2">Nationality*</label>
//                         <select
//                           className="w-full p-3 border border-gray-300 rounded-lg bg-white shadow-sm transition-all"
//                           required
//                           value={passenger?.nationality || ""}
//                           onChange={(e) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "nationality",
//                               e.target.value,
//                             )
//                           }
//                         >
//                           <option value="">Select Nationality</option>
//                           <option value="IN">India</option>
//                           <option value="US">United States</option>
//                           <option value="UK">United Kingdom</option>
//                           <option value="CA">Canada</option>
//                           <option value="AU">Australia</option>
//                         </select>
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date*</label>
//                         <input
//                           type="date"
//                           className="w-full p-3 border border-gray-300 rounded-lg shadow-sm transition-all"
//                           required
//                           value={passenger?.expiryDate || ""}
//                           onChange={(e) =>
//                             handlePassengerInputChange(
//                               type === "adults" ? "adult" : type === "children" ? "child" : "infant",
//                               index,
//                               "expiryDate",
//                               e.target.value,
//                             )
//                           }
//                         />
//                       </div>
//                     </div>
//                   </div>
//                 ))}

//                 <div className="mt-5 bg-sky-50 border border-sky-200 rounded-lg p-4 text-sm text-sky-800 flex items-start">
//                   <Shield className="w-5 h-5 text-sky-500 mr-3 mt-0.5 flex-shrink-0" />
//                   <p>
//                     Passport must be valid for at least 6 months from the date of travel. Please ensure all details
//                     match your passport exactly.
//                   </p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}        
//       </div>
//     )
//   }

//   return (
//     <div>
//       {/* Success Message 
//       {showSuccessMessage && (
//         <div className="fixed top-4 right-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-6 py-4 rounded-xl z-50 shadow-lg flex items-center animate-fade-in">
//           <div className="bg-emerald-100 rounded-full p-1 mr-3">
//             <Check className="w-5 h-5 text-emerald-600" />
//           </div>
//           <div>
//             <p className="font-semibold">Travelers data saved successfully</p>
//             <p className="text-sm text-emerald-700">Your information has been securely stored</p>
//           </div>
//         </div>
//       )}

//       {/* Flight Type Indicator 
//       <div className="mb-6 flex items-center">
//         <div className={`p-2 rounded-lg ${isInternational ? "bg-blue-100" : "bg-green-100"} mr-3`}>
//           <Plane className={`w-5 h-5 ${isInternational ? "text-blue-600" : "text-green-600"}`} />
//         </div>
//         <span className="font-medium text-gray-700">
//           {isInternational ? "International Flight" : "Domestic Flight"}
//         </span>
//       </div>

//       {/* Traveler Type Tabs 
//       <div className="flex overflow-x-auto pb-2 mb-6 border-b border-gray-200 scrollbar-hide">
//         {travelers.adults > 0 && (
//           <button
//             className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
//               activeTab === "adults"
//                 ? "bg-amber-50 text-amber-800 font-medium border-b-2 border-amber-500 shadow-sm"
//                 : "text-gray-600 hover:text-amber-600 hover:bg-amber-50"
//             }`}
//             onClick={() => setActiveTab("adults")}
//           >
//             <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mr-2">
//               <User className="w-4 h-4" />
//             </div>
//             <span className={activeTab === "adults" ? "font-medium" : ""}>Adults ({travelers.adults})</span>
//           </button>
//         )}

//         {travelers.children > 0 && (
//           <button
//             className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
//               activeTab === "children"
//                 ? "bg-sky-50 text-sky-800 font-medium border-b-2 border-sky-500 shadow-sm"
//                 : "text-gray-600 hover:text-sky-600 hover:bg-sky-50"
//             }`}
//             onClick={() => setActiveTab("children")}
//           >
//             <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center mr-2">
//               <User className="w-4 h-4" />
//             </div>
//             <span className={activeTab === "children" ? "font-medium" : ""}>Children ({travelers.children})</span>
//           </button>
//         )}

//         {travelers.infants > 0 && (
//           <button
//             className={`flex items-center px-5 py-3 mr-3 rounded-t-xl whitespace-nowrap transition-all duration-200 ${
//               activeTab === "infants"
//                 ? "bg-purple-50 text-purple-800 font-medium border-b-2 border-purple-500 shadow-sm"
//                 : "text-gray-600 hover:text-purple-600 hover:bg-purple-50"
//             }`}
//             onClick={() => setActiveTab("infants")}
//           >
//             <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mr-2">
//               <User className="w-4 h-4" />
//             </div>
//             <span className={activeTab === "infants" ? "font-medium" : ""}>Infants ({travelers.infants})</span>
//           </button>
//         )}
//       </div>

//       {/* Active Traveler Type Form 
//       <div className={activeTab === "adults" ? "block" : "hidden"}>{renderPassengerFields("adults")}</div>
//       <div className={activeTab === "children" ? "block" : "hidden"}>{renderPassengerFields("children")}</div>
//       <div className={activeTab === "infants" ? "block" : "hidden"}>{renderPassengerFields("infants")}</div>

//       {/* Universal Contact Information 
//       <div className="mb-6 border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
//         <div
//           className={`flex justify-between items-center p-5 cursor-pointer transition-colors ${
//             expandedSections.contact ? "bg-blue-50" : "bg-gray-50 hover:bg-blue-50"
//           }`}
//           onClick={() => toggleSection("contact")}
//         >
//           <h3 className="text-lg font-medium text-gray-800 flex items-center">
//             <div className="bg-blue-100 p-2 rounded-full mr-3">
//               <Mail className="w-5 h-5 text-blue-600" />
//             </div>
//             Contact Information
//           </h3>
//           {expandedSections.contact ? (
//             <ChevronUp className="w-5 h-5 text-blue-500" />
//           ) : (
//             <ChevronDown className="w-5 h-5 text-gray-500" />
//           )}
//         </div>

//         {expandedSections.contact && (
//           <div className="p-6 bg-white">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Email*</label>
//                 <input
//                   type="email"
//                   className="w-full p-3 border border-gray-300 rounded-lg shadow-sm transition-all"
//                   required
//                   value={passengerDetails.contact?.email || ""}
//                   onChange={(e) => handleContactInputChange("email", e.target.value)}
//                 />
//                 <p className="text-sm text-gray-500 mt-1">Ticket details will be sent to this email</p>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number*</label>
//                 <input
//                   type="tel"
//                   className="w-full p-3 border border-gray-300 rounded-lg shadow-sm transition-all"
//                   required
//                   value={passengerDetails.contact?.phone || ""}
//                   onChange={(e) => handleContactInputChange("phone", e.target.value)}
//                 />
//                 <p className="text-sm text-gray-500 mt-1">For important travel updates</p>
//               </div>
//             </div>

//             <div className="mt-5">
//               <div>
//                 <input
//                   type="checkbox"
//                   id="gst-checkbox"
//                   className="w-4 h-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
//                   checked={useGST}
//                   onChange={() => setUseGST(!useGST)}
//                 />
//                 <label htmlFor="gst-checkbox" className="ml-2 text-sm font-medium text-gray-700">
//                   Add GST details for this booking
//                 </label>
//               </div>
//             </div>

//               {useGST && (
//                 <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">GST Number*</label>
//                     <input
//                       type="text"
//                       className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 shadow-sm transition-all"
//                       required
//                       value={passengerDetails.contact?.gstNumber || ""}
//                       onChange={(e) => handleContactInputChange("gstNumber", e.target.value)}
//                       placeholder="Enter your 15-digit GST number"
//                     />
//                   </div>
//                 </div>
//               )}
//             </div>        
//         )}
//       </div>

//       <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-sm">
//         <div className="flex items-start">
//           <div className="bg-amber-200 rounded-full p-2 mr-4 flex-shrink-0">
//             <Shield className="w-5 h-5 text-amber-700" />
//           </div>
//           <div>
//             <p className="font-medium text-amber-800 mb-1">Important Information</p>
//             <p className="text-sm text-amber-700">
//               Please ensure that all names match exactly as they appear on your passport. Discrepancies may result in
//               denied boarding or additional fees.
//             </p>
//           </div>
//         </div>
//       </div>
      
//       {/* Enhanced Modal with Updated Contact Information 
//       {showModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
//             <div className="p-6">
//               <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
//                 <h2 className="text-2xl font-bold text-gray-800 flex items-center">
//                   <Award className="w-6 h-6 text-amber-500 mr-2" />
//                   Passenger Details Summary
//                 </h2>
//                 <button
//                   onClick={closeModal}
//                   className="text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
//                 >
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>

//               <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
//                 {/* Contact Information 
//                 <div className="mb-8">
//                   <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2 flex items-center">
//                     <div className="bg-blue-100 p-2 rounded-full mr-3">
//                       <Mail className="w-5 h-5 text-blue-600" />
//                     </div>
//                     Contact Information
//                   </h3>

//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-xl">
//                     {/* Email 
//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Mail className="w-5 h-5 text-blue-600" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Email</p>
//                         <p className="font-medium">{passengerDetails.contact.email}</p>
//                       </div>
//                     </div>

//                     {/* Phone 
//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Phone className="w-5 h-5 text-green-600" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Phone</p>
//                         <p className="font-medium">{passengerDetails.contact.phone}</p>
//                       </div>
//                     </div>

//                     {/* GST Number - Only if useGST and gstNumber is available 
//                     {useGST && passengerDetails.contact.gstNumber && (
//                       <div className="flex items-center md:col-span-2">
//                         <div className="bg-white p-2 rounded-lg mr-3">
//                           <Briefcase className="w-5 h-5 text-amber-600" />
//                         </div>
//                         <div>
//                           <p className="text-sm text-gray-500">GST Number</p>
//                           <p className="font-medium">{passengerDetails.contact.gstNumber}</p>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>

//                 {/* Adults Section 
//                 {passengerDetails.adults.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-amber-100 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-amber-600" />
//                       </div>
//                       Adults ({passengerDetails.adults.length})
//                     </h3>
//                     <div className="flex gap-4 overflow-x-auto pb-4">
//                       {passengerDetails.adults.map((adult, index) => (
//                         <PassengerCard key={`adult-${index}`} passenger={adult} type="adult" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {/* Children Section 
//                 {passengerDetails.children.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-sky-100 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-sky-600" />
//                       </div>
//                       Children ({passengerDetails.children.length})
//                     </h3>
//                     <div className="flex gap-4 overflow-x-auto pb-4">
//                       {passengerDetails.children.map((child, index) => (
//                         <PassengerCard key={`child-${index}`} passenger={child} type="child" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {/* Infants Section 
//                 {passengerDetails.infants.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-purple-100 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-purple-600" />
//                       </div>
//                       Infants ({passengerDetails.infants.length})
//                     </h3>
//                     <div className="flex gap-4 overflow-x-auto pb-4">
//                       {passengerDetails.infants.map((infant, index) => (
//                         <PassengerCard key={`infant-${index}`} passenger={infant} type="infant" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}
//               </div>

//               <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100">
//                 <button
//                   onClick={closeModal}
//                   className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 shadow-sm transition-all duration-200 font-medium"
//                 >
//                   Edit Details
//                 </button>
//                 <button
//                   onClick={savePassengerDetails}
//                   className="px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50 shadow-md hover:shadow-lg transition-all duration-200 font-medium flex items-center"
//                 >
//                   <Check className="w-5 h-5 mr-2" />
//                   Confirm & Save
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }

// export default TravelerDetails
*/}
