"use client"

import React, { useState, useEffect, useRef } from "react"
import { Plus, X, KeyRound, BookOpen, AlertCircle, Info, User, MapPin, DollarSign, Plane, CreditCard, MessageSquare, ChevronDown, Download, EyeOff, Mail, PlaneTakeoff, Ticket, Hash, Eye, Sparkles, Clock, Users, Globe, FileText, EllipsisVertical, Clapperboard, FolderKanban, ListPlus } from "lucide-react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "react-hot-toast"
import { importPNR, saveSearchRequest, saveCreateReservation, airportsCityCodeByCity, updateSearchRequest, API_URL, AssignProject} from "../api/api"

// Configure axios to send cookies
axios.defaults.withCredentials = true

function CorporateImportPNR() {
  const navigate = useNavigate()
  const [staffId, setStaffId] = useState()
  const [staffUniqueKey, setStaffUniqueKey] = useState("")
  const [error, setError] = useState("")
  const [importPNRModalOpen, setImportPNRModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [responseData, setResponseData] = useState(null)
  const [responseSaveData, setResponseSaveData] = useState(null)
  const [responseModalOpen, setResponseModalOpen] = useState(false)
  const [searchRequests, setSearchRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLogs, setSelectedLogs] = useState([])
  const [expandedLog, setExpandedLog] = useState(null)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [ticketModalOpen, setTicketModalOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [openMenu, setOpenMenu] = useState(null)
  const menuRef = useRef(null)
  const [openAssignProjectModal, setOpenAssignProjectModal] = useState(false)
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState();

  const [pnrFormData, setPnrFormData] = useState({
    providerCode: "",
    staffUniqueKey: ""
  })

  // Load staff info from localStorage
  useEffect(() => {
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
    const key = staff.staffUniqueKey    
    if (!key) {
      setError("Please log in as a corporate user to import PNRs")
      toast.error("Please log in as a corporate user to import PNRs")
      navigate("/corporate/login")
      return
    }
    setStaffUniqueKey(key)
    setStaffId(staff.staffId)
    setPnrFormData((prev) => ({ ...prev, staffUniqueKey: key }))
    getAllProjects()
    fetchSearchRequests(staff.staffId)
  }, [navigate])

  // Close menu if clicked outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const fetchSearchRequests = async (staffId) => {
    setLoading(true)
    setError(null)
    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
      const staffUniqueKey = staff?.staffUniqueKey

      if (!staffUniqueKey || !staffId) {
        throw new Error("Authentication details missing")
      }

      const response = await axios.get(`http://192.168.1.31:3000/api/importbookings/staff/${staffId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
        },
        withCredentials: true,
      })
      console.log(response)
      setSearchRequests(response.data.searchRequests || [])
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load search requests.")
      toast.error(err.response?.data?.error || "Failed to load search requests.")
      if (err.response?.status === 401) {
        localStorage.removeItem("cooperateInfo")
        localStorage.removeItem("userRole")
        navigate("/corporate/login", { replace: true })
      }
    } finally {
      setLoading(false)
    }
  }

  const getAllProjects = async () => {
    setLoading(true);
    setError(null);

    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");
      const staffUniqueKey = staff?.staffUniqueKey;

      if (!staffUniqueKey) {
        throw new Error("Authentication details missing");
      }

      const url = `${API_URL}/corporate/projects?staffUniqueKey=${staffUniqueKey}`;
      console.log(`Sending request to: ${url}`);
      console.log("staffUniqueKey:", staffUniqueKey);

      const config = {
        withCredentials: true, // required for cookies
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
        },
      };
      console.log("Axios request config:", config);

      const response = await axios.get(url, config);
      console.log("Projects response:", response.data);

      setProjects(response.data?.Projects || []);

    } catch (err) {
      console.error("Error fetching projects:", err);

      const errorMessage = err.response?.data?.error || err.message || "Failed to load projects.";
      setError(errorMessage);
      toast.error(errorMessage);

      if (err.response?.status === 401) {
        localStorage.removeItem("cooperateInfo");
        localStorage.removeItem("userRole");
        navigate("/corporate/login", { replace: true });
      }

    } finally {
      setLoading(false);
    }
  };

  const toggleLog = (logId) => {
    setExpandedLog(expandedLog === logId ? null : logId)
  }

  const handleSelectLog = (logId) => {
    setSelectedLogs((prev) =>
      prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]
    )
  }

  const openDetailsModal = (booking) => {
    setSelectedBooking(booking)
    setDetailsModalOpen(true)
  }

  const parseIfString = (value) => {
    if (typeof value === "string") {
      try {
        return JSON.parse(value)
      } catch (e) {
        console.error(`Failed to parse JSON: ${e.message}`)
        return value || null
      }
    }
    return value || null
  }
  
  const openImportPNRModal = () => {
    setPnrFormData({
      providerCode: "",
      staffUniqueKey
    })
    setImportPNRModalOpen(true)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setPnrFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImportPNR = async (e) => {
    e.preventDefault()
    if (!pnrFormData.providerCode) {
      toast.error("Provider Locator Code is required")
      return
    }
    setIsLoading(true)
    try {
      console.log("Import Request Data :",pnrFormData)
      const response = await importPNR(pnrFormData)
      console.log("Import Response data :",response)
      setResponseSaveData(response?.data)
      setResponseData(response.data?.UniversalRecordImportRsp)
      toast.success("PNR imported successfully!")
      setImportPNRModalOpen(false)
      setResponseModalOpen(true)
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Failed to import PNR"
      setError(errorMsg)
      toast.error(errorMsg)
      console.error("Error importing PNR:", err.message, err.response?.data)
    } finally {
      setIsLoading(false)
    }
  }

  const renderTravelerInfo = (traveler) => {
    const name = traveler["common_v52_0:BookingTravelerName"]
    const email = traveler["common_v52_0:Email"]
    const ssrs = traveler["common_v52_0:SSR"]
    const seats = traveler["common_v52_0:AirSeatAssignment"]

    return (
      <div className="mb-4">
        {name && (
          <p><strong>Name:</strong> {name.First} {name.Last}</p>
        )}
        {traveler.TravelerType && (
          <p><strong>Traveler Type:</strong> {traveler.TravelerType}</p>
        )}
        {traveler.VIP && (
          <p><strong>VIP:</strong> {traveler.VIP}</p>
        )}
        {email && email.EmailID && (
          <p><strong>Email:</strong> {email.EmailID}</p>
        )}
        {ssrs && ssrs.length > 0 && (
          <div>
            <strong>Special Service Requests:</strong>
            <ul className="list-disc pl-5">
              {ssrs.map((ssr, index) => (
                <li key={index}>
                  {ssr.Type}: {ssr.Status}
                  {ssr.FreeText && ` - ${ssr.FreeText}`}
                  {ssr.Carrier && ` (Carrier: ${ssr.Carrier})`}
                </li>
              ))}
            </ul>
          </div>
        )}
        {seats && seats.length > 0 && (
          <div>
            <strong>Seat Assignments:</strong>
            <ul className="list-disc pl-5">
              {seats.map((seat, index) => (
                <li key={index}>
                  Seat: {seat.Seat} (Status: {seat.Status})
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  const renderFlightSegments = (segments) => {
    const segment = Array.isArray(segments) ? segments : [segments];
    return segment.map((segment, index) => (
      <div key={index} className="mb-4">
        {segment.Carrier && (
          <p><strong>Carrier:</strong> {segment.Carrier}</p>
        )}
        {segment.FlightNumber && (
          <p><strong>Flight Number:</strong> {segment.FlightNumber}</p>
        )}
        {segment.Origin && segment.Destination && (
          <p><strong>Route:</strong> {segment.Origin} to {segment.Destination}</p>
        )}
        {segment.DepartureTime && (
          <p><strong>Departure:</strong> {new Date(segment.DepartureTime).toLocaleString()}</p>
        )}
        {segment.ArrivalTime && (
          <p><strong>Arrival:</strong> {new Date(segment.ArrivalTime).toLocaleString()}</p>
        )}
        {segment.TravelTime && (
          <p><strong>Travel Time:</strong> {segment.TravelTime} minutes</p>
        )}
        {segment.ClassOfService && (
          <p><strong>Class:</strong> {segment.ClassOfService}</p>
        )}
        {segment.Status && (
          <p><strong>Status:</strong> {segment.Status}</p>
        )}
      </div>
    ))
  }

  const renderPricingInfo = (pricing) => {
    const pricings = Array.isArray(pricing) ? pricing : [pricing]
    return pricings.map((price, index) => (
      <div key={index} className="mb-4">
        {price.TotalPrice && (
          <p><strong>Total Price:</strong> {price.TotalPrice}</p>
        )}
        {price.BasePrice && (
          <p><strong>Base Price:</strong> {price.BasePrice}</p>
        )}
        {price.Taxes && (
          <p><strong>Taxes:</strong> {price.Taxes}</p>
        )}
        {price.FareCalc && (
          <p><strong>Fare Calculation:</strong> {price.FareCalc}</p>
        )}
      </div>
    ))
  }

  const getTripTyps = (segments = []) => {
    if (segments.length === 0) return null

    const firstOrigin = segments[0].Origin
    const lastDestination = segments[segments.length - 1].Destination

    const uniqueCities = new Set()
    segments.forEach(seg => {
      uniqueCities.add(seg.Origin)
      uniqueCities.add(seg.Destination)
    })

    if (firstOrigin === lastDestination) {
      return "round-trip"
    }

    if (uniqueCities.size > 2) {
      return "multi-city"
    }

    return "one-way"
  }

  const getTripType = (segments = []) => {
    if (segments.length === 0) return null
    const groups = new Set(segments.map(seg => seg.Group))
    if (groups.size === 1) {
      return "one-way"
    } else if (groups.size === 2) {
      return "round-trip"
    } else if (groups.size > 2) {
      return "multi-city"
    }
    return null
  }

  const [results, setResults] = useState([])

  const getIsInternationalTrip = (segments, airportInfoMap) => {
    if (!segments || segments.length === 0) return false

    const countries = new Set()
    segments.forEach(seg => {
      const originCountry = airportInfoMap[seg.Origin]?.country
      const destCountry = airportInfoMap[seg.Destination]?.country
      if (originCountry) countries.add(originCountry)
      if (destCountry) countries.add(destCountry)
    })

    return countries.size > 1
  }

  const fetchAirportsForSegments = async (segments) => {
    const uniqueCodes = new Set()
    segments.forEach(seg => {
      uniqueCodes.add(seg.Origin)
      uniqueCodes.add(seg.Destination)
    })

    const airportInfoMap = {}

    for (const code of uniqueCodes) {
      try {
        const data = await airportsCityCodeByCity(code)
        const airports = data.cityAirports || []
        airports.forEach(airport => {
          airportInfoMap[airport.code] = {
            code: airport.code,
            name: airport.airportName,
            city: airport.cityName,
            country: airport.country || airport.countryCode,
          }
        })
      } catch (err) {
        console.error(`Error fetching airport for ${code}`, err)
      }
    }

    setResults(Object.values(airportInfoMap))
    return airportInfoMap
  }

  function buildSectorListFromSegments(segments, airportInfoMap, tripType) {
    if (!Array.isArray(segments) || segments.length === 0) return []

    if (tripType === "one-way") {
      const firstSeg = segments[0]
      return [{
        origin: firstSeg.Origin,
        destination: firstSeg.Destination,
        originAirport: JSON.stringify(airportInfoMap[firstSeg.Origin] || {}),
        destinationAirport: JSON.stringify(airportInfoMap[firstSeg.Destination] || {}),
        departureDate: firstSeg.DepartureTime
      }]
    }

    if (tripType === "round-trip") {
      const group0 = segments.filter(seg => seg.Group === "0")
      const group1 = segments.filter(seg => seg.Group === "1")

      const firstSeg = group0[0]
      const lastSeg = group0[group1.length - 1]

      return [{
        origin: firstSeg?.Origin || "",
        destination: lastSeg?.Destination || "",
        originAirport: JSON.stringify(airportInfoMap[firstSeg?.Origin] || {}),
        destinationAirport: JSON.stringify(airportInfoMap[lastSeg?.Destination] || {}),
        departureDate: firstSeg?.DepartureTime || null,
        returnDate: lastSeg?.ArrivalTime || null
      }]
    }

    if (tripType === "multi-city") {
      return segments.map(seg => ({
        origin: seg.Origin,
        destination: seg.Destination,
        originAirport: JSON.stringify(airportInfoMap[seg.Origin] || {}),
        destinationAirport: JSON.stringify(airportInfoMap[seg.Destination] || {}),
        departureDate: seg.DepartureTime
      }))
    }

    return segments.map(seg => ({
      origin: seg.Origin,
      destination: seg.Destination,
      originAirport: JSON.stringify(airportInfoMap[seg.Origin] || {}),
      destinationAirport: JSON.stringify(airportInfoMap[seg.Destination] || {}),
      departureDate: seg.DepartureTime
    }))
  }

  const handleSaveImportPNRTODatabase = async () => {
    console.log("responseSaveData ", responseSaveData);
    const AirReservation = responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['air:AirReservation']
    const BookingTravelers = responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['common_v52_0:BookingTraveler']
    const BookingTraveler = Array.isArray(BookingTravelers) ? BookingTravelers : [BookingTravelers]
    const AirSegment = AirReservation?.['air:AirSegment']
    const segments = Array.isArray(AirSegment) ? AirSegment : [AirSegment]
    let adults = 0
    let children = 0
    let infants = 0
    console.log("BookingTraveler ", BookingTraveler);
    BookingTraveler.forEach(traveler => {
      switch (traveler.TravelerType) {
        case "ADT":
          adults++;
          break;
        case "CNN":
        case "CHD":
          children++;
          break;
        case "INF":
          infants++;
          break;
        default:
          adults++;
          break;
      }
    });
    const tripType = getTripType(segments)
    const airportInfoMap = await fetchAirportsForSegments(segments)
    const isInternationalTrip = getIsInternationalTrip(segments, airportInfoMap)

    const sectorList = buildSectorListFromSegments(segments, airportInfoMap, tripType)

    const searchRequest = {
      staffId: staffId,
      staffUniqueKey: staffUniqueKey,
      adults: adults,
      children: children,
      infants: infants,
      bookingClass: segments[0]?.CabinClass,
      tripType: tripType,
      isInternationalTrip: isInternationalTrip,
      origin: segments[0]?.Origin,
      destination: segments[segments.length - 1].Destination,
      departureDate: segments[0].DepartureTime,
      returnData: segments[segments.length - 1].ArrivalTime,
      IsImportPNR: true,
    }
    const requestData = {
      searchRequest: searchRequest,
      sectorList: sectorList
    }
    const response = await saveSearchRequest(requestData)
    console.log("Search Request Response : ", response);
    const reservationData = {
      responseSaveData,
      IsImportPNR: true,
      searchId: response?.data?.searchId,
    }
    console.log("reservationData Create Reservation ", reservationData);
    const saveResponse = await saveCreateReservation(reservationData)
    console.log("reservationData Create Reservation Response ", saveResponse);
    const flightBookings = saveResponse?.data?.flightBooking
    const flightBookingIds = []
    const locatorCodes = []
    const airlineLocatorCodes = []
    const gdsLocatorCodes = []
    flightBookingIds.push(flightBookings?.flightBookingId)
    locatorCodes.push(responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.LocatorCode)
    airlineLocatorCodes.push(responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['common_v52_0:SupplierLocator'].SupplierLocatorCode)
    gdsLocatorCodes.push(responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo']?.LocatorCode)
    const reqData = {
      searchId: response.data?.searchId,
      flightBookingIds: flightBookingIds,
      locatorCodes: locatorCodes,
      airlineLocatorCodes: airlineLocatorCodes,
      gdsLocatorCodes: gdsLocatorCodes,
    }
    console.log("Update the Search Request : ", reqData);
    const updateSearchRequestResp = await updateSearchRequest(reqData)
    console.log("Update the Search Response : ", updateSearchRequestResp);
  }

  const handleAddMarkUp = (searchRequestId) => {
    console.log("searchRequestId", searchRequestId);
    const staffInfo = JSON.parse(localStorage.getItem("staffInfo") || "{}")
    const payload = {
      staffInfo,
    }
    console.log(payload)
    sessionStorage.setItem("bookingContext", JSON.stringify(payload))    
    const url = `/corporate/importPNR/addMarkUp/${searchRequestId}`;
    window.open(url, "_blank"); // ✅ opens in new tab
  };

  // const handleAssignProject = async () => {
  //   console.log("selectedProject ",selectedProject)
  //   if (!selectedProject) {
  //     toast.error("Please Select the Project")
  //     return
  //   }
  //   setIsLoading(true)
  //   try {
  //     console.log("Assign Request Data :",selectedProject)
  //     const response = await AssignProject(selectedProject)
  //     console.log("Assign Response data :",response)
  //     setResponseSaveData(response?.data)
  //     setResponseData(response.data?.UniversalRecordImportRsp)
  //     toast.success("PNR imported successfully!")
  //     setImportPNRModalOpen(false)
  //     setResponseModalOpen(true)
  //   } catch (err) {
  //     const errorMsg = err.response?.data?.error || "Failed to import PNR"
  //     setError(errorMsg)
  //     toast.error(errorMsg)
  //     console.error("Error importing PNR:", err.message, err.response?.data)
  //   } finally {
  //     setIsLoading(false)
  //   }
  // };

  // ✅ Add this state
  const [selectedSearchRequestId, setSelectedSearchRequestId] = useState(null);

  // ✅ Modify handleOpenAssignModal to save the searchRequestId
  const handleOpenAssignModal = (searchRequestId) => {
    setSelectedSearchRequestId(searchRequestId);
    setOpenAssignProjectModal(true);
  };

  // ✅ Update handleAssignProject to send both values
  const handleAssignProject = async () => {
    const projectObj = JSON.parse(selectedProject);

    console.log("selectedProject:", projectObj);
    console.log("selectedSearchRequestId:", selectedSearchRequestId);

    if (!projectObj) {
      toast.error("Please Select the Project");
      return;
    }

    setIsLoading(true);
    try {
      const requestData = {
        projectDetails: projectObj,
        searchRequestId: selectedSearchRequestId, // ✅ include here
      };

      console.log("Assign Request Data:", requestData);
      const response = await AssignProject(requestData); // ✅ pass object
      console.log("Assign Response data:", response);

      setResponseSaveData(response?.data);
      setResponseData(response.data?.UniversalRecordImportRsp);
    
      toast.success(response.data.message);

      setOpenAssignProjectModal(false); // ✅ close Assign modal
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Failed to assign project";
      setError(errorMsg);
      toast.error(errorMsg);
      console.error("Error assigning project:", err.message, err.response?.data);
    } finally {
      setIsLoading(false);
    }
  };

  // console.log("searchRequests : ", searchRequests);
  return (
    <div className="p-4 md:p-8 bg-gray-50">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-10 p-6 bg-white rounded-3xl shadow-lg border border-indigo-100">
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
          Import PNR
        </h1>
        <button
          onClick={openImportPNRModal}
          className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          <span className="font-semibold">Import PNR</span>
        </button>
      </div>

      {error && (
        <div className="mb-8 p-5 bg-red-50 border border-red-200 text-red-700 rounded-2xl shadow-md">
          <div className="flex items-center gap-3">
            <X className="w-5 h-5" />
            <span className="font-medium">{error}</span>
          </div>
        </div>
      )}

      <div className="bg-white rounded-md border border-gray-200 ">
        {/* <div className="overflow-x-auto"> */}
          <table className="min-w-full">
            <thead className="bg-gray-100 border-b border-gray-300">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <input
                    type="checkbox"
                    className="rounded border-gray-400 text-blue-700 focus:ring-blue-600"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedLogs(searchRequests.map((log) => log.searchRequestId))
                      } else {
                        setSelectedLogs([])
                      }
                    }}
                    checked={selectedLogs.length === searchRequests.length && searchRequests.length > 0}
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-blue-700" /> Origin
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-green-700" /> Destination
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4 text-blue-700" /> Passengers
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <PlaneTakeoff className="w-4 h-4 text-green-700" /> Trip Type
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Ticket className="w-4 h-4 text-blue-700" /> Travel Type
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Plane className="w-4 h-4 text-green-700" />
                    <span>Class</span>
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Hash className="w-4 h-4 text-blue-700" /> Airline PNR
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Hash className="w-4 h-4 text-green-700" /> GDS PNR
                  </div>
                </th>
                
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Eye className="w-4 h-4 text-red-700" /> Actions
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="10" className="px-6 py-12 text-center text-gray-600">
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-700"></div>
                      <span>Loading flight data...</span>
                    </div>
                  </td>
                </tr>
              ) : searchRequests.length === 0 ? (
                <tr>
                  <td colSpan="10" className="px-6 py-12 text-center text-gray-600">
                    <div className="flex flex-col items-center gap-2">
                      <Plane className="w-8 h-8 text-gray-400" />
                      <span>No flight booking logs found</span>
                    </div>
                  </td>
                </tr>
              ) : (
                searchRequests.map((log) => {
                  let destinationList = []
                  let originList = []
                  let parsedList = []

                  try {
                    if (Array.isArray(log.sectorDetailsList)) {
                      parsedList = log.sectorDetailsList
                    } else if (typeof log.sectorDetailsList === "string") {
                      parsedList = JSON.parse(log.sectorDetailsList)
                    }

                    if (Array.isArray(parsedList)) {
                      destinationList = parsedList.map((sector) => sector.destination || "No destination found").filter(Boolean)
                      originList = parsedList.map((sector) => sector.origin || "No origin found").filter(Boolean)
                    }
                  } catch (e) {
                    console.error("Error parsing sector details:", e)
                  }

                  return (
                    <React.Fragment key={log.searchRequestId}>
                      <tr key={log.searchRequestId} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            className="rounded border-gray-400 text-blue-700 focus:ring-blue-600"
                            checked={selectedLogs.includes(log.searchRequestId)}
                            onChange={() => handleSelectLog(log.searchRequestId)}
                          />
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          <div className="flex items-center gap-1">
                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            {originList.length > 0 ? originList.join(", ") : "No origin data available"}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          <div className="flex items-center gap-1">
                            <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                            {destinationList.length > 0 ? destinationList.join(", ") : "No destination data available"}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          <div className="flex items-center gap-1">
                            <Users className="w-3 h-3 text-blue-700" />
                            <span className="font-medium">{(log.adults || 0) + (log.children || 0) + (log.infants || 0)}</span>
                            <span className="text-xs text-gray-500">
                              ({log.adults || 0}A {log.children || 0}C {log.infants || 0}I)
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium ${
                              log.tripType === "round-trip"
                                ? "bg-blue-200 text-blue-900"
                                : "bg-green-200 text-green-900"
                            }`}
                          >
                            {log.tripType ? (log.tripType || "").toUpperCase() : "No trip type data available"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium ${
                              log.isInternationalTrip
                                ? "bg-purple-200 text-purple-900"
                                : "bg-green-200 text-green-900"
                            }`}
                          >
                            {log.isInternationalTrip ? "INTERNATIONAL" : (log.isInternationalTrip === false ? "DOMESTIC" : "No travel type data available")}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          <span className="inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium bg-gray-200 text-gray-900">
                            {log.bookingClass || "No class data available"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-mono text-gray-900">
                          <div className="flex flex-col gap-1">
                            {log.airlineLocatorCodes?.length > 0 ? (
                              log.airlineLocatorCodes.map((code, index) => (
                                <span
                                  key={index}
                                  className="bg-blue-100 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium"
                                >
                                  {code || "No code available"}
                                </span>
                              ))
                            ) : (
                              <span className="text-gray-400">No airline locator codes available</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm font-mono text-gray-900">
                          <div className="flex flex-col gap-1">
                            {log.gdsLocatorCodes?.length > 0 ? (
                              log.gdsLocatorCodes.map((code, index) => (
                                <span
                                  key={index}
                                  className="bg-green-100 text-green-900 px-2 py-1 rounded-sm text-xs font-medium"
                                >
                                  {code || "No code available"}
                                </span>
                              ))
                            ) : (
                              <span className="text-gray-400">No GDS locator codes available</span>
                            )}
                          </div>
                        </td>                      
                        <td className="px-4 py-3 text-sm relative">
                          <button
                            onClick={() =>
                              setOpenMenu(openMenu === log.searchRequestId ? null : log.searchRequestId)
                            }
                            className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded-sm text-xs"
                          >
                            <EllipsisVertical className="w-3 h-3" />
                          </button>
                          {openMenu === log.searchRequestId && (
                            <div ref={menuRef} className="absolute top-full right-0 mt-1 w-40 bg-white shadow-lg rounded-md border border-gray-200 z-50">
                              <ul className="text-sm">
                                <li>
                                  <button
                                    onClick={() => {
                                      toggleLog(log.searchRequestId)
                                      setOpenMenu(null)
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-100 text-gray-700"
                                  >
                                    {expandedLog === log.searchRequestId ? (
                                      <EyeOff className="w-4 h-4" />
                                    ) : (
                                      <Eye className="w-4 h-4" />
                                    )}
                                    {expandedLog === log.searchRequestId ? "Hide" : "Show"}
                                  </button>
                                </li>
                                <li>
                                  <button
                                    onClick={() => {
                                      console.log("Add markup for", log.searchRequestId)
                                      handleAddMarkUp(log.searchRequestId)
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-100 text-gray-700"
                                  >
                                    <Plus className="w-4 h-4" />
                                    Add Markup
                                  </button>
                                </li>
                                <li>
                                  <button
                                    onClick={() => {
                                      console.log("Add markup for", log.searchRequestId)
                                      handleOpenAssignModal(log.searchRequestId)
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-100 text-gray-700"
                                  >
                                    <ListPlus className="w-4 h-4" />
                                    Assign Project
                                  </button>
                                </li>
                              </ul>
                            </div>
                          )}
                        </td>
                      </tr>
                      {expandedLog === log.searchRequestId &&
                        Array.isArray(log.flightBookingList) &&
                        log.flightBookingList.length > 0 && (
                          <tr className="bg-gray-50">
                            <td colSpan="10" className="p-4">
                              <div className="bg-white rounded-sm border border-gray-300 p-4">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                  <Plane className="w-5 h-5 text-blue-700" />
                                  Flight Booking Details
                                </h3>
                                <div className="overflow-x-auto">
                                  <table className="min-w-full divide-y divide-gray-300">
                                    <thead className="bg-gray-100">
                                      <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                                          <div className="flex items-center gap-1">
                                            <Hash className="w-4 h-4 text-green-700" /> Staff Name
                                          </div>
                                        </th>
                                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                                          <div className="flex items-center gap-1">
                                            <Clapperboard className="w-4 h-4 text-purple-700" /> Production Name
                                          </div>
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                                          <div className="flex items-center gap-1">
                                            <FolderKanban className="w-4 h-4 text-lime-700" /> Project Name
                                          </div>
                                        </th>

                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                                          <div className="flex items-center gap-1">
                                            <Hash className="w-3 h-3 text-blue-700" /> Locator Code
                                          </div>
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                                          <div className="flex items-center gap-1">
                                            <Users className="w-3 h-3 text-green-700" /> Travelers
                                          </div>
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                                          <div className="flex items-center gap-1">
                                            <Plane className="w-3 h-3 text-blue-700" /> Segments
                                          </div>
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                                          <div className="flex items-center gap-1">
                                            <Info className="w-3 h-3 text-green-700" /> Status
                                          </div>
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                                          <div className="flex items-center gap-1">
                                            <DollarSign className="w-3 h-3 text-green-700" /> Pricing
                                          </div>
                                        </th>                                  
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                                            <div className="flex items-center gap-1">
                                              <Ticket className="w-3 h-3 text-blue-700" /> View Ticket
                                            </div>
                                        </th>                                      
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                                          <div className="flex items-center gap-1">
                                            <Eye className="w-3 h-3 text-blue-700" /> Actions
                                          </div>
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                      {log.flightBookingList.map((booking) => (
                                        <tr
                                          key={booking.flightBookingId}
                                          className="hover:bg-gray-50 transition-colors"
                                        >
                                        <td className="px-2 py-3">                        
                                            <span className="bg-green-100 px-2 py-1 rounded-sm text-xs font-medium" >
                                              {log?.StaffDetails?.name}
                                            </span>
                                          </td>
                                           <td className="px-2 py-3">                        
                                            <span className="bg-purple-100 px-2 py-1 rounded-sm text-xs font-medium" >
                                              {log?.Productions ? log?.Productions.productionName : "Not Assigned"}
                                            </span>
                                          </td>
                                           <td className="px-2 py-3">                        
                                            <span className="bg-lime-100 px-2 py-1 rounded-sm text-xs font-medium" >
                                              {log?.Projects ? log?.Projects?.name : "Not Assigned"}
                                            </span>
                                          </td>
                                          <td className="px-4 py-3 text-sm font-mono text-gray-900">
                                            <div className="flex items-center gap-1">
                                              <Hash className="w-3 h-3 text-blue-700" />
                                              <span className="bg-blue-200 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium">
                                                {booking.LocatorCode || "No locator code available"}
                                              </span>
                                            </div>
                                          </td>
                                          <td className="px-4 py-3 text-sm text-gray-700">
                                            <div className="flex items-center gap-1">
                                              <Users className="w-3 h-3 text-green-700" />
                                              <span className="font-medium">
                                                {booking.FlightTravelersList?.length || "No travelers data available"}
                                              </span>
                                            </div>
                                          </td>
                                          <td className="px-4 py-3 text-sm text-gray-700">
                                            <div className="flex items-center gap-1">
                                              <Plane className="w-3 h-3 text-blue-700" />
                                              <span className="font-medium">
                                                {booking.AirSegmentList?.length || "No segments data available"} segments
                                              </span>
                                            </div>
                                          </td>
                                          <td className="px-4 py-3 text-sm">
                                            <span
                                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm text-xs font-medium ${
                                                booking.Status === "1"
                                                  ? "bg-green-200 text-green-900"
                                                  : "bg-yellow-200 text-yellow-900"
                                              }`}
                                            >
                                              <Info className="w-3 h-3" />
                                              {booking.Status === "1" ? "Confirmed" : (booking.Status ? "Pending" : "No status data available")}
                                            </span>
                                          </td>
                                          <td className="px-4 py-3 text-sm text-gray-700">
                                            {booking.AirPricingInfo ? (
                                              <div className="flex flex-col gap-1">
                                                <span className="font-medium text-green-700">
                                                  {booking.AirPricingInfo[0].TotalPrice || "No total price available"}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                  Base: {booking.AirPricingInfo[0].BasePrice || "No base price available"}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                  Tax: {booking.AirPricingInfo[0].Taxes || "No tax data available"}
                                                </span>
                                              </div>
                                            ) : (
                                              <span className="text-gray-400 text-xs">No pricing info available</span>
                                            )}
                                          </td>
                                          {booking?.TicketList &&                                      
                                            // booking.TicketList.map((ticket, index) => (       
                                            <td className="px-4 py-3 text-sm">                                                                             
                                              <button
                                                onClick={() => {
                                                  setSelectedTicket(booking?.TicketList[0]);
                                                  setTicketModalOpen(true);
                                                  setSelectedBooking(booking)
                                                }}
                                                className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded-sm text-xs"
                                              >
                                                <Ticket className="w-4 h-4" /> View Ticket
                                              </button>
                                            </td>
                                            // ))
                                          }
                                          <td className="px-4 py-3 text-sm">
                                            <button
                                              onClick={() => openDetailsModal(booking)}
                                              className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded-sm text-xs"
                                            >
                                              <Eye className="w-3 h-3" /> View Details
                                            </button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </td>
                          </tr>
                      )}
                    </React.Fragment>
                  )
                })
              )}
            </tbody>
          </table>
        {/* </div> */}
      </div>

      {importPNRModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">Import PNR</h2>
              <button
                onClick={() => setImportPNRModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleImportPNR} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Provider Locator Code
                </label>
                <input
                  type="text"
                  name="providerCode"
                  value={pnrFormData.providerCode}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter Provider Locator Code / GDS PNR"
                  maxLength={8}
                />
              </div>              
              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <KeyRound className="w-5 h-5" />
                {isLoading ? "Importing..." : "IMPORT"}
              </button>
            </form>
          </div>
        </div>
      )}

      {responseModalOpen && responseData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">PNR Import Response</h2>
              <button
                onClick={() => setResponseModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-6">
              {responseData["common_v52_0:ResponseMessage"] ? (
                <div>
                  <h3 className="text-lg font-semibold">Response Message</h3>
                  <p><strong>Message:</strong> {responseData["common_v52_0:ResponseMessage"]._ || "No message available"}</p>
                  <p><strong>Code:</strong> {responseData["common_v52_0:ResponseMessage"].Code || "No code available"}</p>
                  <p><strong>Type:</strong> {responseData["common_v52_0:ResponseMessage"].Type || "No type available"}</p>
                  <p><strong>Provider Code:</strong> {responseData["common_v52_0:ResponseMessage"].ProviderCode || "No provider code available"}</p>
                </div>
              ) : (
                <p>No response message data available</p>
              )}
              {responseData["universal:UniversalRecord"] ? (
                <div>
                  <h3 className="text-lg font-semibold">Universal Record</h3>
                  <p><strong>Locator Code:</strong> {responseData["universal:UniversalRecord"].LocatorCode || "No locator code available"}</p>
                  <p><strong>Version:</strong> {responseData["universal:UniversalRecord"].Version || "No version available"}</p>
                  <p><strong>Status:</strong> {responseData["universal:UniversalRecord"].Status || "No status available"}</p>
                  {responseData["universal:UniversalRecord"]["common_v52_0:BookingTraveler"] && (
                    <div>
                      <h4 className="text-md font-semibold mt-4">Travelers</h4>
                      {/* {responseData["universal:UniversalRecord"]["common_v52_0:BookingTraveler"].map(renderTravelerInfo)} */}
                    </div>
                  )}
                  {responseData["universal:UniversalRecord"]["air:AirReservation"] && (
                    <div>
                      <h4 className="text-md font-semibold mt-4">Air Reservation</h4>
                      <p><strong>Locator Code:</strong> {responseData["universal:UniversalRecord"]["air:AirReservation"].LocatorCode || "No locator code available"}</p>
                      {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirSegment"] ? (
                        <div>
                          <h5 className="text-sm font-semibold mt-2">Flight Segments</h5>
                          {renderFlightSegments(responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirSegment"])}
                        </div>
                      ) : (
                        <p>No flight segments available</p>
                      )}
                      {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"] ? (
                        <div>
                          <h5 className="text-sm font-semibold mt-2">Pricing Information</h5>
                          {renderPricingInfo(responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"])}
                        </div>
                      ) : (
                        <p>No pricing information available</p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <p>No universal record data available</p>
              )}
            </div>
            <button
              onClick={() => handleSaveImportPNRTODatabase()}
              className="mt-6 w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all duration-300"
            >
              Save
            </button>
            <button
              onClick={() => setResponseModalOpen(false)}
              className="mt-6 w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all duration-300"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {detailsModalOpen && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-6xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-8 p-6 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl text-white">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <Info className="w-6 h-6" />
                Booking Details #{selectedBooking?.LocatorCode || "No locator code available"}
              </h2>
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg" open>
                <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                  <Info className="w-5 h-5" />
                  Booking Information
                  <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                </summary>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">PNR</span>
                    <p className="text-sm font-semibold text-slate-800">{selectedBooking?.LocatorCode || "No PNR data available"}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</span>
                    <p className="text-sm font-semibold text-slate-800">{selectedBooking?.Status || "No status data available"}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Trace ID</span>
                    <p className="text-sm text-slate-700">{selectedBooking?.TraceId || "No trace ID available"}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Transaction ID</span>
                    <p className="text-sm text-slate-700">{selectedBooking?.TransactionId || "No transaction ID available"}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Response Time</span>
                    <p className="text-sm text-slate-700 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-indigo-500" />
                      {selectedBooking?.ResponseTime ? `${selectedBooking.ResponseTime} ms` : "No response time available"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Version</span>
                    <p className="text-sm text-slate-700">{selectedBooking?.Version || "No version available"}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Created At</span>
                    <p className="text-sm text-slate-700">
                      {selectedBooking?.createdAt ? new Date(selectedBooking.createdAt).toLocaleString() : "No creation date available"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Updated At</span>
                    <p className="text-sm text-slate-700">
                      {selectedBooking?.updatedAt ? new Date(selectedBooking.updatedAt).toLocaleString() : "No update date available"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Corporate Name</span>
                    <p className="text-sm text-slate-700">{selectedBooking?.cooperateName || "No corporate name available"}</p>
                  </div>
                  {selectedBooking?.ActionStatus && (
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Action Status</span>
                      <p className="text-sm text-slate-700">
                        {parseIfString(selectedBooking.ActionStatus).Type || "No action status data available"}
                      </p>
                    </div>
                  )}
                </div>
                {Array.isArray(selectedBooking?.ResponseMessage) && selectedBooking.ResponseMessage.length > 0 ? (
                  <div className="mt-6 p-4 bg-indigo-50 rounded-xl">
                    <span className="text-sm font-semibold text-indigo-700 flex items-center gap-2 mb-3">
                      <MessageSquare className="w-4 h-4" />
                      Response Messages
                    </span>
                    <ul className="space-y-2">
                      {selectedBooking.ResponseMessage.map((msg, index) => (
                        <li key={index} className="text-sm text-slate-700 bg-white p-3 rounded-lg">
                          {msg._ || "No message content"} (Code: {msg.Code || "No code"}, Type: {msg.Type || "No type"}, Provider: {msg.ProviderCode || "No provider"})
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="mt-6 p-4 bg-indigo-50 rounded-xl text-sm text-slate-700">
                    No response messages available
                  </div>
                )}
              </details>

              {selectedBooking?.ProviderReservationInfo ? (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <Info className="w-5 h-5" />
                    Provider Reservation Info
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Key</span>
                      <p className="text-sm text-slate-700">{selectedBooking.ProviderReservationInfo.Key || "No key available"}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Owning PCC</span>
                      <p className="text-sm text-slate-700">{selectedBooking.ProviderReservationInfo.OwningPCC || "No owning PCC available"}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Create Date</span>
                      <p className="text-sm text-slate-700">
                        {selectedBooking.ProviderReservationInfo.CreateDate ? new Date(selectedBooking.ProviderReservationInfo.CreateDate).toLocaleString() : "No create date available"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Locator Code</span>
                      <p className="text-sm text-slate-700">{selectedBooking.ProviderReservationInfo.LocatorCode || "No locator code available"}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Modified Date</span>
                      <p className="text-sm text-slate-700">
                        {selectedBooking.ProviderReservationInfo.ModifiedDate ? new Date(selectedBooking.ProviderReservationInfo.ModifiedDate).toLocaleString() : "No modified date available"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Provider Code</span>
                      <p className="text-sm text-slate-700">{selectedBooking.ProviderReservationInfo.ProviderCode || "No provider code available"}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Host Create Date</span>
                      <p className="text-sm text-slate-700">{selectedBooking.ProviderReservationInfo.HostCreateDate || "No host create date available"}</p>
                    </div>
                    {/* Add more fields as needed */}
                  </div>
                </details>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg text-sm text-slate-700">
                  No provider reservation info available
                </div>
              )}

              {selectedBooking?.AgencyInfo ? (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <User className="w-5 h-5" />
                    Agency Information
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {Array.isArray(parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"]) ? (
                      parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].map((action, index) => (
                        <div key={index} className="space-y-1">
                          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Action {index + 1}
                          </span>
                          <p className="text-sm text-slate-700">
                            {action.ActionType || "No action type"} by {action.AgentCode || "No agent code"} at{" "}
                            {action.EventTime ? new Date(action.EventTime).toLocaleString() : "No event time"}
                          </p>
                          <p className="text-sm text-slate-700">Agency Code: {action.AgencyCode || "No agency code"}</p>
                          <p className="text-sm text-slate-700">Branch Code: {action.BranchCode || "No branch code"}</p>
                        </div>
                      ))
                    ) : parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"] ? (
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</span>
                        <p className="text-sm text-slate-700">
                          {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].ActionType || "No action type"} by{" "}
                          {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].AgentCode || "No agent code"} at{" "}
                          {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].EventTime ? new Date(
                            parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].EventTime,
                          ).toLocaleString() : "No event time"}
                        </p>
                        <p className="text-sm text-slate-700">Agency Code: {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].AgencyCode || "No agency code"}</p>
                        <p className="text-sm text-slate-700">Branch Code: {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].BranchCode || "No branch code"}</p>
                      </div>
                    ) : (
                      <p>No agent action data available</p>
                    )}
                  </div>
                </details>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg text-sm text-slate-700">
                  No agency information available
                </div>
              )}

              {selectedBooking?.AgencyContactInfo ? (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <User className="w-5 h-5" />
                    Agency Contact Info
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"]?.length > 0 ? (
                      selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"].map((phone, index) => (
                        <div key={index} className="space-y-1">
                          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone {index + 1}</span>
                          <p className="text-sm text-slate-700">Type: {phone.Type || "No type"}</p>
                          <p className="text-sm text-slate-700">Number: {phone.Number || "No number"}</p>
                          <p className="text-sm text-slate-700">Location: {phone.Location || "No location"}</p>
                        </div>
                      ))
                    ) : (
                      <p>No phone numbers available</p>
                    )}
                  </div>
                </details>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg text-sm text-slate-700">
                  No agency contact info available
                </div>
              )}

              {selectedBooking?.FlightTravelersList?.length > 0 ? (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg" open>
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <Users className="w-5 h-5" />
                    Traveler Information
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <div className="mt-6 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Name
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Type
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Email
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Phone
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Address
                          </th>
                          {/* <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            SSR
                          </th> */}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                         {selectedBooking.FlightTravelersList.map((traveler, index) => {
                          const travelerName =
                            typeof traveler.BookingTravelerName === "string"
                              ? parseIfString(traveler.BookingTravelerName)
                              : traveler.BookingTravelerName || {}
                          const travelerAddress =
                            typeof traveler.Address === "string"
                              ? parseIfString(traveler.Address)
                              : traveler.Address || {}
                          const travelerSSR = Array.isArray(traveler.TravelerSSRList) ? traveler.TravelerSSRList : parseIfString(traveler.TravelerSSRList) || []
                          const travelerEmail = traveler.EmailID ? (Array.isArray(traveler.EmailID) ? traveler.EmailID[0] : traveler.EmailID) : traveler.Email ? (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : traveler.Email?.EmailID) : null
                          const travelerPhone = traveler.PhoneNumber ? (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : traveler.PhoneNumber?.Number) : null                          
                          return (
                            <tr key={index} className="hover:bg-indigo-50 transition-colors duration-200">
                              <td className="px-4 py-3 text-sm text-slate-800 font-medium">
                                {traveler?.Prefix || ""} {traveler.FirstName || ""} {traveler.LastName || ""}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-700">{traveler.TravelerType || "ADT"}</td>
                               <td className="px-4 py-3 text-sm text-slate-700">
                                {travelerEmail?.EmailID || "No email available"}
                              </td>                             
                              <td className="px-4 py-3 text-sm text-slate-700">
                                {travelerPhone || "No phone available"}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-700">
                                {travelerAddress["common_v52_0:AddressName"] ? (
                                  <>
                                    {travelerAddress["common_v52_0:AddressName"]},{" "}
                                    {travelerAddress["common_v52_0:Street"] || "No street"},{" "} {travelerAddress["common_v52_0:City"] || "No city"},{" "}
                                    {travelerAddress["common_v52_0:State"] || "No state"},{" "}
                                    {travelerAddress["common_v52_0:PostalCode"] || "No postal code"},{" "}
                                    {travelerAddress["common_v52_0:Country"] || "No country"}
                                  </>
                                ) : (
                                  "No address available"
                                )}
                              </td>
                              {/* <td className="px-4 py-3 text-sm text-slate-700">
                                {travelerSSR.length > 0 ? (
                                  <ul className="space-y-1">
                                    {travelerSSR.map((ssr, i) => (
                                      <li key={i} className="text-xs bg-indigo-50 p-2 rounded">
                                        {ssr.FreeText || "No free text"} (Status: {ssr.Status || "No status"}, Carrier: {ssr.Carrier || "No carrier"})
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  "No SSR available"
                                )}
                              </td>  */}
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </details>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg text-sm text-slate-700">
                  No traveler information available
                </div>
              )}

              {selectedBooking?.AirSegmentList?.length > 0 ? (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <Plane className="w-5 h-5" />
                    Flight Segments
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <div className="mt-6 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Flight
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Route
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Departure
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Arrival
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Details
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.AirSegmentList.map((segment, index) => {
                          const flightDetails =
                            typeof segment.FlightDetails === "string"
                              ? parseIfString(segment.FlightDetails)
                              : segment.FlightDetails || {}
                          return (
                            <tr key={index} className="hover:bg-indigo-50 transition-colors duration-200">
                              <td className="px-4 py-3 text-sm font-semibold text-slate-800">
                                {segment.Carrier || "No carrier"} {segment.FlightNumber || "No flight number"}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-700">
                                {segment.Origin || "No origin"} → {segment.Destination || "No destination"}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-700">
                                {segment.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "No departure time"}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-700">
                                {segment.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "No arrival time"}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-700">
                                <div className="space-y-1">
                                  <div>Cabin: {segment.CabinClass || "No cabin class"}</div>
                                  <div>Equipment: {segment.Equipment || "No equipment"}</div>
                                  <div>Status: {segment.Status || "No status"}</div>
                                  <div>Terminal: {flightDetails.OriginTerminal || "No terminal"}</div>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </details>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg text-sm text-slate-700">
                  No flight segments available
                </div>
              )}

              {selectedBooking?.AirPricingInfo?.length > 0 ? (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <DollarSign className="w-5 h-5" />
                    Pricing Information
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <div className="mt-6 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Total Price
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Base Price
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Taxes
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Refundable
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Latest Ticketing
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Fare Basis
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.AirPricingInfo.map((pricing, index) => {
                          const fareInfo = Array.isArray(pricing.FareInfoList)
                            ? pricing.FareInfoList
                            : parseIfString(pricing.FareInfoList) || []
                          const fareBasis = fareInfo[0]?.FareBasis || "No fare basis"
                          return (
                            <tr key={index} className="hover:bg-indigo-50 transition-colors duration-200">
                              <td className="px-4 py-3 text-sm font-semibold text-green-600">{pricing.TotalPrice || "No total price"}</td>
                              <td className="px-4 py-3 text-sm text-slate-700">{pricing.BasePrice || "No base price"}</td>
                              <td className="px-4 py-3 text-sm text-slate-700">{pricing.Taxes || "No taxes"}</td>
                              <td className="px-4 py-3 text-sm text-slate-700">{pricing.Refundable || "No refundable info"}</td>
                              <td className="px-4 py-3 text-sm text-slate-700">
                                {pricing.LatestTicketingTime ? new Date(pricing.LatestTicketingTime).toLocaleString() : "No ticketing time"}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-700">{fareBasis}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                  {selectedBooking.AirPricingInfo[0]?.TaxInfoList?.length > 0 ? (
                    <div className="mt-6 p-4 bg-indigo-50 rounded-xl">
                      <span className="text-sm font-semibold text-indigo-700 flex items-center gap-2 mb-3">
                        <DollarSign className="w-4 h-4" />
                        Tax Breakdown
                      </span>
                      <ul className="space-y-2">
                        {selectedBooking.AirPricingInfo[0].TaxInfoList.map((tax, index) => (
                          <li key={index} className="text-sm text-slate-700 bg-white p-2 rounded">
                            {tax.category || "No category"}: {tax.amount || "No amount"}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="mt-6 p-4 bg-indigo-50 rounded-xl text-sm text-slate-700">
                      No tax breakdown available
                    </div>
                  )}
                </details>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg text-sm text-slate-700">
                  No pricing information available
                </div>
              )}

              {selectedBooking?.GeneralRemark?.length > 0 ? (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <MessageSquare className="w-5 h-5" />
                    General Remarks
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <ul className="mt-6 space-y-3">
                    {selectedBooking.GeneralRemark.map((remark, index) => (
                      <li key={index} className="bg-indigo-50 p-4 rounded-xl text-sm text-slate-700">
                        {remark["common_v52_0:RemarkData"] || remark.RemarkData || "No remark data"} (Category:{" "}
                        {remark.Category || "No category"}, Created: {remark.CreateDate ? new Date(remark.CreateDate).toLocaleString() : "No create date"})
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg text-sm text-slate-700">
                  No general remarks available
                </div>
              )}

              {selectedBooking?.FormOfPayment ? (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <CreditCard className="w-5 h-5" />
                    Form of Payment
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</span>
                      <p className="text-sm text-slate-700">
                        {parseIfString(selectedBooking.FormOfPayment).Type || "No type available"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Card Type</span>
                      <p className="text-sm text-slate-700">
                        {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.Type || "No card type available"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Card Number</span>
                      <p className="text-sm text-slate-700">
                        {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.Number || "No card number available"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Expiry Date</span>
                      <p className="text-sm text-slate-700">
                        {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.ExpDate || "No expiry date available"}
                      </p>
                    </div>
                  </div>
                </details>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg text-sm text-slate-700">
                  No form of payment available
                </div>
              )}

              {selectedBooking?.TicketList?.length > 0 ? (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <Ticket className="w-5 h-5" />
                    Ticket Information
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <div className="mt-6 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Ticket Number
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Passenger
                          </th>
                          {/* <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Status
                          </th> */}
                          <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.TicketList.map((ticket, index) => (
                          <tr key={index} className="hover:bg-indigo-50 transition-colors duration-200">
                            <td className="px-4 py-3 text-sm text-slate-800 font-medium">
                              {ticket.TicketNumber || "No ticket number available"}
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-700">
                              {ticket.FirstName || ""} {ticket.LastName || "No passenger name available"}
                            </td>
                            {/* <td className="px-4 py-3 text-sm text-slate-700">
                              {ticket.Status === "N" ? "New" : (ticket.Status || "No status available")}
                            </td> */}
                            <td className="px-4 py-3 text-sm">
                              <button
                                onClick={() => {
                                  setSelectedTicket(ticket);
                                  setTicketModalOpen(true);
                                }}
                                className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded-sm text-xs"
                              >
                                <Eye className="w-3 h-3" /> View Ticket
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg text-sm text-slate-700">
                  No ticket information available
                </div>
              )}

              {selectedBooking?.SSRsList?.length > 0 ? (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <Info className="w-5 h-5" />
                    SSRs List
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <ul className="mt-6 space-y-3">
                    {selectedBooking.SSRsList.map((ssr, index) => (
                      <li key={index} className="bg-indigo-50 p-4 rounded-xl text-sm text-slate-700">
                        Type: {ssr.Type || "No type"}, Status: {ssr.Status || "No status"}, FreeText: {ssr.FreeText || "No free text"}, Carrier: {ssr.Carrier || "No carrier"}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg text-sm text-slate-700">
                  No SSRs list available
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {ticketModalOpen && selectedTicket && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-4xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-8 p-6 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl text-white">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <Ticket className="w-6 h-6" />
                E-Ticket #{selectedTicket.TicketNumber || "No ticket number"}
              </h2>
              <button
                onClick={() => setTicketModalOpen(false)}
                className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6 border-2 border-indigo-300 p-6 rounded-2xl bg-white shadow-inner">
              {/* Passenger Details */}
              <section className="border-b border-indigo-200 pb-4">
                <h3 className="text-lg font-semibold text-indigo-700 mb-4">Passenger Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm font-medium text-slate-600">Name:</span>
                    <p className="text-base font-semibold">{selectedTicket.FirstName || ""} {selectedTicket.LastName || "No name available"}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-slate-600">Ticket Number:</span>
                    <p className="text-base font-semibold">{selectedTicket.TicketNumber || "No ticket number available"}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-slate-600">Status:</span>
                    <p className="text-base font-semibold">{selectedTicket.Status === "N" ? "New" : (selectedTicket.Status || "No status available")}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-slate-600">PNR:</span>
                    <p className="text-base font-semibold">{selectedBooking.LocatorCode || "No PNR available"}</p>
                  </div>
                </div>
              </section>

              {/* Flight Details */}
              <section className="border-b border-indigo-200 pb-4">
                <h3 className="text-lg font-semibold text-indigo-700 mb-4">Flight Details</h3>
                {selectedBooking.AirSegmentList?.length > 0 ? (
                  <div className="space-y-4">
                    {selectedBooking.AirSegmentList.map((segment, index) => (
                      <div key={index} className="bg-indigo-50 p-4 rounded-xl">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <span className="text-sm font-medium text-slate-600">Flight:</span>
                            <p className="text-base font-semibold">{segment.Carrier || "No carrier"} {segment.FlightNumber || "No flight number"}</p>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-slate-600">Route:</span>
                            <p className="text-base font-semibold">{segment.Origin || "No origin"} to {segment.Destination || "No destination"}</p>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-slate-600">Departure:</span>
                            <p className="text-base font-semibold">{segment.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "No departure time"}</p>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-slate-600">Arrival:</span>
                            <p className="text-base font-semibold">{segment.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "No arrival time"}</p>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-slate-600">Cabin Class:</span>
                            <p className="text-base font-semibold">{segment.CabinClass || "No cabin class"}</p>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-slate-600">Status:</span>
                            <p className="text-base font-semibold">{segment.Status || "No status"}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-700">No flight details available</p>
                )}
              </section>

              {/* Pricing Details */}
              <section className="border-b border-indigo-200 pb-4">
                <h3 className="text-lg font-semibold text-indigo-700 mb-4">Pricing Details</h3>
                {selectedBooking.AirPricingInfo?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <span className="text-sm font-medium text-slate-600">Total Price:</span>
                      <p className="text-base font-semibold text-green-600">{selectedBooking.AirPricingInfo[0].TotalPrice || "No total price"}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-slate-600">Base Price:</span>
                      <p className="text-base font-semibold">{selectedBooking.AirPricingInfo[0].BasePrice || "No base price"}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-slate-600">Taxes:</span>
                      <p className="text-base font-semibold">{selectedBooking.AirPricingInfo[0].Taxes || "No taxes"}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-700">No pricing details available</p>
                )}
              </section>

              {/* Additional Info */}
              <section>
                <h3 className="text-lg font-semibold text-indigo-700 mb-4">Additional Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm font-medium text-slate-600">Booking Created At:</span>
                    <p className="text-base">{selectedBooking.createdAt ? new Date(selectedBooking.createdAt).toLocaleString() : "No creation date"}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-slate-600">Agency:</span>
                    <p className="text-base">{selectedBooking.orgName || "No agency name"}</p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {openAssignProjectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">Assign Project</h2>
              <button
                onClick={() => setOpenAssignProjectModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {/* ✅ Added onSubmit */}
           <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              handleAssignProject(JSON.parse(selectedProject)); // send whole object
            }}
          >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Select Project
              </label>
              <select
                name="project"
                id="project"
                className="w-full border border-gray-300 rounded-lg p-2"
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)} // keep JSON string
              >
                <option value="">-- Select a Project --</option>
                {projects.map((project, index) => (
                  <option key={project.id || index} value={JSON.stringify(project)}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={isLoading || !selectedProject}
              className={`w-full px-6 py-3 text-white rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                isLoading || !selectedProject
                  ? "bg-slate-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              <ListPlus className="w-5 h-5" />
              {isLoading ? "Assigning..." : "Assign"}
            </button>
          </form>

          </div>
        </div>
      )}
    </div>
  )
}

export default CorporateImportPNR



// "use client"

// import { useState, useEffect, useRef } from "react"
// import { Plus, X, KeyRound, BookOpen, AlertCircle, Info, User, MapPin, DollarSign, Plane, CreditCard, MessageSquare, ChevronDown, Download, EyeOff, Mail, PlaneTakeoff, Ticket, Hash, Eye, Sparkles, Clock, Users, Globe, FileText, EllipsisVertical } from "lucide-react"
// import { useNavigate } from "react-router-dom"
// import axios from "axios"
// import { toast } from "react-hot-toast"
// import { importPNR, saveSearchRequest, saveCreateReservation, airportsCityCodeByCity, updateSearchRequest } from "../api/api"

// // Configure axios to send cookies
// axios.defaults.withCredentials = true

// function CorporateImportPNR() {
//   const navigate = useNavigate()
//   const [staffId, setStaffId] = useState()
//   const [staffUniqueKey, setStaffUniqueKey] = useState("")
//   const [error, setError] = useState("")
//   const [importPNRModalOpen, setImportPNRModalOpen] = useState(false)
//   const [isLoading, setIsLoading] = useState(false)
//   const [responseData, setResponseData] = useState(null)
//   const [responseSaveData, setResponseSaveData] = useState(null)
//   const [responseModalOpen, setResponseModalOpen] = useState(false)
//   const [searchRequests, setSearchRequests] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [selectedLogs, setSelectedLogs] = useState([])
//   const [expandedLog, setExpandedLog] = useState(null)
//   const [selectedBooking, setSelectedBooking] = useState(null)
//   const [detailsModalOpen, setDetailsModalOpen] = useState(false)
//   const [openMenu, setOpenMenu] = useState(null)
//   const menuRef = useRef(null)

//   const [pnrFormData, setPnrFormData] = useState({
//     providerCode: "",
//     staffUniqueKey: ""
//   })

//   // Load staff info from localStorage
//   useEffect(() => {
//     const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
//     const key = staff.staffUniqueKey    
//     if (!key) {
//       setError("Please log in as a corporate user to import PNRs")
//       toast.error("Please log in as a corporate user to import PNRs")
//       navigate("/corporate/login")
//       return
//     }
//     setStaffUniqueKey(key)
//     setStaffId(staff.staffId)
//     setPnrFormData((prev) => ({ ...prev, staffUniqueKey: key }))
//     fetchSearchRequests(staff.staffId)
//   }, [navigate])

//   // Close menu if clicked outside
//   useEffect(() => {
//     function handleClickOutside(e) {
//       if (menuRef.current && !menuRef.current.contains(e.target)) {
//         setOpenMenu(null)
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside)
//     return () => document.removeEventListener("mousedown", handleClickOutside)
//   }, [])

//   const fetchSearchRequests = async (staffId) => {
//     setLoading(true)
//     setError(null)
//     try {
//       const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
//       const staffUniqueKey = staff?.staffUniqueKey

//       if (!staffUniqueKey || !staffId) {
//         throw new Error("Authentication details missing")
//       }

//       const response = await axios.get(`http://192.168.1.31:3000/api/importbookings/staff/${staffId}`, {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
//         },
//         withCredentials: true,
//       })
//       setSearchRequests(response.data.searchRequests || [])
//     } catch (err) {
//       setError(err.response?.data?.error || "Failed to load search requests.")
//       toast.error(err.response?.data?.error || "Failed to load search requests.")
//       if (err.response?.status === 401) {
//         localStorage.removeItem("cooperateInfo")
//         localStorage.removeItem("userRole")
//         navigate("/corporate/login", { replace: true })
//       }
//     } finally {
//       setLoading(false)
//     }
//   }

//   const toggleLog = (logId) => {
//     setExpandedLog(expandedLog === logId ? null : logId)
//   }

//   const handleSelectLog = (logId) => {
//     setSelectedLogs((prev) =>
//       prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]
//     )
//   }

//   const openDetailsModal = (booking) => {
//     setSelectedBooking(booking)
//     setDetailsModalOpen(true)
//   }

//   const parseIfString = (value) => {
//     if (typeof value === "string") {
//       try {
//         return JSON.parse(value)
//       } catch (e) {
//         console.error(`Failed to parse JSON: ${e.message}`)
//         return value || []
//       }
//     }
//     return value || []
//   }
  
//   const openImportPNRModal = () => {
//     setPnrFormData({
//       providerCode: "",
//       staffUniqueKey
//     })
//     setImportPNRModalOpen(true)
//   }

//   const handleInputChange = (e) => {
//     const { name, value } = e.target
//     setPnrFormData((prev) => ({ ...prev, [name]: value }))
//   }

//   const handleImportPNR = async (e) => {
//     e.preventDefault()
//     if (!pnrFormData.providerCode) {
//       toast.error("Provider Locator Code is required")
//       return
//     }
//     setIsLoading(true)
//     try {
//       console.log("Import Request Data :",pnrFormData)
//       const response = await importPNR(pnrFormData)
//       console.log("Import Response data :",response)
//       setResponseSaveData(response?.data)
//       setResponseData(response.data?.UniversalRecordImportRsp)
//       toast.success("PNR imported successfully!")
//       setImportPNRModalOpen(false)
//       setResponseModalOpen(true)
//     } catch (err) {
//       const errorMsg = err.response?.data?.error || "Failed to import PNR"
//       setError(errorMsg)
//       toast.error(errorMsg)
//       console.error("Error importing PNR:", err.message, err.response?.data)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   const renderTravelerInfo = (traveler) => {
//     const name = traveler["common_v52_0:BookingTravelerName"]
//     const email = traveler["common_v52_0:Email"]
//     const ssrs = traveler["common_v52_0:SSR"]
//     const seats = traveler["common_v52_0:AirSeatAssignment"]

//     return (
//       <div className="mb-4">
//         {name && (
//           <p><strong>Name:</strong> {name.First} {name.Last}</p>
//         )}
//         {traveler.TravelerType && (
//           <p><strong>Traveler Type:</strong> {traveler.TravelerType}</p>
//         )}
//         {traveler.VIP && (
//           <p><strong>VIP:</strong> {traveler.VIP}</p>
//         )}
//         {email && email.EmailID && (
//           <p><strong>Email:</strong> {email.EmailID}</p>
//         )}
//         {ssrs && ssrs.length > 0 && (
//           <div>
//             <strong>Special Service Requests:</strong>
//             <ul className="list-disc pl-5">
//               {ssrs.map((ssr, index) => (
//                 <li key={index}>
//                   {ssr.Type}: {ssr.Status}
//                   {ssr.FreeText && ` - ${ssr.FreeText}`}
//                   {ssr.Carrier && ` (Carrier: ${ssr.Carrier})`}
//                 </li>
//               ))}
//             </ul>
//           </div>
//         )}
//         {seats && seats.length > 0 && (
//           <div>
//             <strong>Seat Assignments:</strong>
//             <ul className="list-disc pl-5">
//               {seats.map((seat, index) => (
//                 <li key={index}>
//                   Seat: {seat.Seat} (Status: {seat.Status})
//                 </li>
//               ))}
//             </ul>
//           </div>
//         )}
//       </div>
//     )
//   }

//   const renderFlightSegments = (segments) => {
//     const segment = Array.isArray(segments) ? segments : [segments];
//     return segment.map((segment, index) => (
//       <div key={index} className="mb-4">
//         {segment.Carrier && (
//           <p><strong>Carrier:</strong> {segment.Carrier}</p>
//         )}
//         {segment.FlightNumber && (
//           <p><strong>Flight Number:</strong> {segment.FlightNumber}</p>
//         )}
//         {segment.Origin && segment.Destination && (
//           <p><strong>Route:</strong> {segment.Origin} to {segment.Destination}</p>
//         )}
//         {segment.DepartureTime && (
//           <p><strong>Departure:</strong> {new Date(segment.DepartureTime).toLocaleString()}</p>
//         )}
//         {segment.ArrivalTime && (
//           <p><strong>Arrival:</strong> {new Date(segment.ArrivalTime).toLocaleString()}</p>
//         )}
//         {segment.TravelTime && (
//           <p><strong>Travel Time:</strong> {segment.TravelTime} minutes</p>
//         )}
//         {segment.ClassOfService && (
//           <p><strong>Class:</strong> {segment.ClassOfService}</p>
//         )}
//         {segment.Status && (
//           <p><strong>Status:</strong> {segment.Status}</p>
//         )}
//       </div>
//     ))
//   }

//   const renderPricingInfo = (pricing) => {
//     const pricings = Array.isArray(pricing) ? pricing : [pricing]
//     return pricings.map((price, index) => (
//       <div key={index} className="mb-4">
//         {price.TotalPrice && (
//           <p><strong>Total Price:</strong> {price.TotalPrice}</p>
//         )}
//         {price.BasePrice && (
//           <p><strong>Base Price:</strong> {price.BasePrice}</p>
//         )}
//         {price.Taxes && (
//           <p><strong>Taxes:</strong> {price.Taxes}</p>
//         )}
//         {price.FareCalc && (
//           <p><strong>Fare Calculation:</strong> {price.FareCalc}</p>
//         )}
//       </div>
//     ))
//   }

//   const getTripTyps = (segments = []) => {
//     if (segments.length === 0) return null

//     const firstOrigin = segments[0].Origin
//     const lastDestination = segments[segments.length - 1].Destination

//     const uniqueCities = new Set()
//     segments.forEach(seg => {
//       uniqueCities.add(seg.Origin)
//       uniqueCities.add(seg.Destination)
//     })

//     if (firstOrigin === lastDestination) {
//       return "round-trip"
//     }

//     if (uniqueCities.size > 2) {
//       return "multi-city"
//     }

//     return "one-way"
//   }

//   const getTripType = (segments = []) => {
//     if (segments.length === 0) return null
//     const groups = new Set(segments.map(seg => seg.Group))
//     if (groups.size === 1) {
//       return "one-way"
//     } else if (groups.size === 2) {
//       return "round-trip"
//     } else if (groups.size > 2) {
//       return "multi-city"
//     }
//     return null
//   }

//   const [results, setResults] = useState([])

//   const getIsInternationalTrip = (segments, airportInfoMap) => {
//     if (!segments || segments.length === 0) return false

//     const countries = new Set()
//     segments.forEach(seg => {
//       const originCountry = airportInfoMap[seg.Origin]?.country
//       const destCountry = airportInfoMap[seg.Destination]?.country
//       if (originCountry) countries.add(originCountry)
//       if (destCountry) countries.add(destCountry)
//     })

//     return countries.size > 1
//   }

//   const fetchAirportsForSegments = async (segments) => {
//     const uniqueCodes = new Set()
//     segments.forEach(seg => {
//       uniqueCodes.add(seg.Origin)
//       uniqueCodes.add(seg.Destination)
//     })

//     const airportInfoMap = {}

//     for (const code of uniqueCodes) {
//       try {
//         const data = await airportsCityCodeByCity(code)
//         const airports = data.cityAirports || []
//         airports.forEach(airport => {
//           airportInfoMap[airport.code] = {
//             code: airport.code,
//             name: airport.airportName,
//             city: airport.cityName,
//             country: airport.country || airport.countryCode,
//           }
//         })
//       } catch (err) {
//         console.error(`Error fetching airport for ${code}`, err)
//       }
//     }

//     setResults(Object.values(airportInfoMap))
//     return airportInfoMap
//   }

//   function buildSectorListFromSegments(segments, airportInfoMap, tripType) {
//     if (!Array.isArray(segments) || segments.length === 0) return []

//     if (tripType === "one-way") {
//       const firstSeg = segments[0]
//       return [{
//         origin: firstSeg.Origin,
//         destination: firstSeg.Destination,
//         originAirport: JSON.stringify(airportInfoMap[firstSeg.Origin] || {}),
//         destinationAirport: JSON.stringify(airportInfoMap[firstSeg.Destination] || {}),
//         departureDate: firstSeg.DepartureTime
//       }]
//     }

//     if (tripType === "round-trip") {
//       const group0 = segments.filter(seg => seg.Group === "0")
//       const group1 = segments.filter(seg => seg.Group === "1")

//       const firstSeg = group0[0]
//       const lastSeg = group0[group1.length - 1]

//       return [{
//         origin: firstSeg?.Origin || "",
//         destination: lastSeg?.Destination || "",
//         originAirport: JSON.stringify(airportInfoMap[firstSeg?.Origin] || {}),
//         destinationAirport: JSON.stringify(airportInfoMap[lastSeg?.Destination] || {}),
//         departureDate: firstSeg?.DepartureTime || null,
//         returnDate: lastSeg?.ArrivalTime || null
//       }]
//     }

//     if (tripType === "multi-city") {
//       return segments.map(seg => ({
//         origin: seg.Origin,
//         destination: seg.Destination,
//         originAirport: JSON.stringify(airportInfoMap[seg.Origin] || {}),
//         destinationAirport: JSON.stringify(airportInfoMap[seg.Destination] || {}),
//         departureDate: seg.DepartureTime
//       }))
//     }

//     return segments.map(seg => ({
//       origin: seg.Origin,
//       destination: seg.Destination,
//       originAirport: JSON.stringify(airportInfoMap[seg.Origin] || {}),
//       destinationAirport: JSON.stringify(airportInfoMap[seg.Destination] || {}),
//       departureDate: seg.DepartureTime
//     }))
//   }

//   const handleSaveImportPNRTODatabase = async () => {
//     console.log("responseSaveData ", responseSaveData);
//     const AirReservation = responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['air:AirReservation']
//     const BookingTravelers = responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['common_v52_0:BookingTraveler']
//     const BookingTraveler = Array.isArray(BookingTravelers) ? BookingTravelers : [BookingTravelers]
//     const AirSegment = AirReservation?.['air:AirSegment']
//     const segments = Array.isArray(AirSegment) ? AirSegment : [AirSegment]
//     let adults = 0
//     let children = 0
//     let infants = 0
//     console.log("BookingTraveler ", BookingTraveler);
//     BookingTraveler.forEach(traveler => {
//       switch (traveler.TravelerType) {
//         case "ADT":
//           adults++;
//           break;
//         case "CNN":
//         case "CHD":
//           children++;
//           break;
//         case "INF":
//           infants++;
//           break;
//         default:
//           adults++;
//           break;
//       }
//     });
//     const tripType = getTripType(segments)
//     const airportInfoMap = await fetchAirportsForSegments(segments)
//     const isInternationalTrip = getIsInternationalTrip(segments, airportInfoMap)

//     const sectorList = buildSectorListFromSegments(segments, airportInfoMap, tripType)

//     const searchRequest = {
//       staffId: staffId,
//       staffUniqueKey: staffUniqueKey,
//       adults: adults,
//       children: children,
//       infants: infants,
//       bookingClass: segments[0]?.CabinClass,
//       tripType: tripType,
//       isInternationalTrip: isInternationalTrip,
//       origin: segments[0]?.Origin,
//       destination: segments[segments.length - 1].Destination,
//       departureDate: segments[0].DepartureTime,
//       returnData: segments[segments.length - 1].ArrivalTime,
//       IsImportPNR: true,
//     }
//     const requestData = {
//       searchRequest: searchRequest,
//       sectorList: sectorList
//     }
//     const response = await saveSearchRequest(requestData)
//     console.log("Search Request Response : ", response);
//     const reservationData = {
//       responseSaveData,
//       IsImportPNR: true,
//       searchId: response?.data?.searchId,
//     }
//     console.log("reservationData Create Reservation ", reservationData);
//     const saveResponse = await saveCreateReservation(reservationData)
//     console.log("reservationData Create Reservation Response ", saveResponse);
//     const flightBookings = saveResponse?.data?.flightBooking
//     const flightBookingIds = []
//     const locatorCodes = []
//     const airlineLocatorCodes = []
//     const gdsLocatorCodes = []
//     flightBookingIds.push(flightBookings?.flightBookingId)
//     locatorCodes.push(responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.LocatorCode)
//     airlineLocatorCodes.push(responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['common_v52_0:SupplierLocator'].SupplierLocatorCode)
//     gdsLocatorCodes.push(responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo']?.LocatorCode)
//     const reqData = {
//       searchId: response.data?.searchId,
//       flightBookingIds: flightBookingIds,
//       locatorCodes: locatorCodes,
//       airlineLocatorCodes: airlineLocatorCodes,
//       gdsLocatorCodes: gdsLocatorCodes,
//     }
//     console.log("Update the Search Request : ", reqData);
//     const updateSearchRequestResp = await updateSearchRequest(reqData)
//     console.log("Update the Search Response : ", updateSearchRequestResp);
//   }

//   const handleAddMarkUp = (searchRequestId) => {
//     console.log("searchRequestId", searchRequestId);
//     const url = `/corporate/importPNR/addMarkUp/${searchRequestId}`;
//     window.open(url, "_blank"); // ✅ opens in new tab
//   };

//   // console.log("searchRequests : ", searchRequests);
//   return (
//     <div className="p-4 md:p-8 bg-gray-50">
//       <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-10 p-6 bg-white rounded-3xl shadow-lg border border-indigo-100">
//         <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
//           Import PNR
//         </h1>
//         <button
//           onClick={openImportPNRModal}
//           className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
//         >
//           <Plus className="w-5 h-5" />
//           <span className="font-semibold">Import PNR</span>
//         </button>
//       </div>

//       {error && (
//         <div className="mb-8 p-5 bg-red-50 border border-red-200 text-red-700 rounded-2xl shadow-md">
//           <div className="flex items-center gap-3">
//             <X className="w-5 h-5" />
//             <span className="font-medium">{error}</span>
//           </div>
//         </div>
//       )}

//       <div className="bg-white rounded-md border border-gray-200 ">
//         {/* <div className="overflow-x-auto"> */}
//           <table className="min-w-full">
//             <thead className="bg-gray-100 border-b border-gray-300">
//               <tr>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                   <input
//                     type="checkbox"
//                     className="rounded border-gray-400 text-blue-700 focus:ring-blue-600"
//                     onChange={(e) => {
//                       if (e.target.checked) {
//                         setSelectedLogs(searchRequests.map((log) => log.searchRequestId))
//                       } else {
//                         setSelectedLogs([])
//                       }
//                     }}
//                     checked={selectedLogs.length === searchRequests.length && searchRequests.length > 0}
//                   />
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                   <div className="flex items-center gap-1">
//                     <MapPin className="w-3 h-3 text-blue-700" /> Origin
//                   </div>
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                   <div className="flex items-center gap-1">
//                     <MapPin className="w-3 h-3 text-green-700" /> Destination
//                   </div>
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                   <div className="flex items-center gap-1">
//                     <Users className="w-3 h-3 text-blue-700" /> Passengers
//                   </div>
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                   <div className="flex items-center gap-1">
//                     <PlaneTakeoff className="w-3 h-3 text-green-700" /> Trip Type
//                   </div>
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                   <div className="flex items-center gap-1">
//                     <Ticket className="w-3 h-3 text-blue-700" /> Travel Type
//                   </div>
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                   <div className="flex items-center gap-1">
//                     <Plane className="w-3 h-3 text-green-700" />
//                     <span>Class</span>
//                   </div>
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                   <div className="flex items-center gap-1">
//                     <Hash className="w-3 h-3 text-blue-700" /> Airline PNR
//                   </div>
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                   <div className="flex items-center gap-1">
//                     <Hash className="w-3 h-3 text-green-700" /> GDS PNR
//                   </div>
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                   <div className="flex items-center gap-1">
//                     <Eye className="w-3 h-3 text-blue-700" /> Actions
//                   </div>
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="bg-white divide-y divide-gray-200">
//               {loading ? (
//                 <tr>
//                   <td colSpan="10" className="px-6 py-12 text-center text-gray-600">
//                     <div className="flex items-center justify-center gap-2">
//                       <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-700"></div>
//                       <span>Loading flight data...</span>
//                     </div>
//                   </td>
//                 </tr>
//               ) : searchRequests.length === 0 ? (
//                 <tr>
//                   <td colSpan="10" className="px-6 py-12 text-center text-gray-600">
//                     <div className="flex flex-col items-center gap-2">
//                       <Plane className="w-8 h-8 text-gray-400" />
//                       <span>No flight booking logs found</span>
//                     </div>
//                   </td>
//                 </tr>
//               ) : (
//                 searchRequests.map((log) => {
//                   let destinationList = []
//                   let originList = []
//                   let parsedList = []

//                   try {
//                     if (Array.isArray(log.sectorDetailsList)) {
//                       parsedList = log.sectorDetailsList
//                     } else if (typeof log.sectorDetailsList === "string") {
//                       parsedList = JSON.parse(log.sectorDetailsList)
//                     }

//                     if (Array.isArray(parsedList)) {
//                       destinationList = parsedList.map((sector) => sector.destination).filter(Boolean)
//                       originList = parsedList.map((sector) => sector.origin).filter(Boolean)
//                     }
//                   } catch (e) {
//                     console.error("Error parsing sector details:", e)
//                   }

//                   return (
//                     <>
//                       <tr key={log.searchRequestId} className="hover:bg-gray-50 transition-colors">
//                         <td className="px-4 py-3">
//                           <input
//                             type="checkbox"
//                             className="rounded border-gray-400 text-blue-700 focus:ring-blue-600"
//                             checked={selectedLogs.includes(log.searchRequestId)}
//                             onChange={() => handleSelectLog(log.searchRequestId)}
//                           />
//                         </td>
//                         <td className="px-4 py-3 text-sm text-gray-900">
//                           <div className="flex items-center gap-1">
//                             <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
//                             {originList.join(", ") || "N/A"}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 text-sm text-gray-900">
//                           <div className="flex items-center gap-1">
//                             <div className="w-2 h-2 bg-green-600 rounded-full"></div>
//                             {destinationList.join(", ") || "N/A"}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 text-sm text-gray-700">
//                           <div className="flex items-center gap-1">
//                             <Users className="w-3 h-3 text-blue-700" />
//                             <span className="font-medium">{log.adults + log.children + log.infants}</span>
//                             <span className="text-xs text-gray-500">
//                               ({log.adults}A {log.children}C {log.infants}I)
//                             </span>
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 text-sm text-gray-700">
//                           <span
//                             className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium ${
//                               log.tripType === "round-trip"
//                                 ? "bg-blue-200 text-blue-900"
//                                 : "bg-green-200 text-green-900"
//                             }`}
//                           >
//                             {(log.tripType || "").toUpperCase()}
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 text-sm text-gray-700">
//                           <span
//                             className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium ${
//                               log.isInternationalTrip
//                                 ? "bg-purple-200 text-purple-900"
//                                 : "bg-green-200 text-green-900"
//                             }`}
//                           >
//                             {log.isInternationalTrip ? "INTERNATIONAL" : "DOMESTIC"}
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 text-sm text-gray-700">
//                           <span className="inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium bg-gray-200 text-gray-900">
//                             {log.bookingClass}
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 text-sm font-mono text-gray-900">
//                           <div className="flex flex-col gap-1">
//                             {log.airlineLocatorCodes?.map((code, index) => (
//                               <span
//                                 key={index}
//                                 className="bg-blue-100 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium"
//                               >
//                                 {code}
//                               </span>
//                             )) || <span className="text-gray-400">N/A</span>}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 text-sm font-mono text-gray-900">
//                           <div className="flex flex-col gap-1">
//                             {log.gdsLocatorCodes?.map((code, index) => (
//                               <span
//                                 key={index}
//                                 className="bg-green-100 text-green-900 px-2 py-1 rounded-sm text-xs font-medium"
//                               >
//                                 {code}
//                               </span>
//                             )) || <span className="text-gray-400">N/A</span>}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 text-sm relative">
//                           <button
//                             onClick={() =>
//                               setOpenMenu(openMenu === log.searchRequestId ? null : log.searchRequestId)
//                             }
//                             className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded-sm text-xs"
//                           >
//                             <EllipsisVertical className="w-3 h-3" />
//                           </button>
//                           {openMenu === log.searchRequestId && (
//                             <div ref={menuRef} className="absolute top-full right-0 mt-1 w-40 bg-white shadow-lg rounded-md border border-gray-200 z-50">
//                               <ul className="text-sm">
//                                 <li>
//                                   <button
//                                     onClick={() => {
//                                       toggleLog(log.searchRequestId)
//                                       setOpenMenu(null)
//                                     }}
//                                     className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-100 text-gray-700"
//                                   >
//                                     {expandedLog === log.searchRequestId ? (
//                                       <EyeOff className="w-4 h-4" />
//                                     ) : (
//                                       <Eye className="w-4 h-4" />
//                                     )}
//                                     {expandedLog === log.searchRequestId ? "Hide" : "Show"}
//                                   </button>
//                                 </li>
//                                 <li>
//                                   <button
//                                     onClick={() => {
//                                       console.log("Add markup for", log.searchRequestId)
//                                       handleAddMarkUp(log.searchRequestId)
//                                     }}
//                                     className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-100 text-gray-700"
//                                   >
//                                     <Plus className="w-4 h-4" />
//                                     Add Markup
//                                   </button>
//                                 </li>
//                               </ul>
//                             </div>
//                           )}
//                         </td>
//                       </tr>
//                       {expandedLog === log.searchRequestId &&
//                         Array.isArray(log.flightBookingList) &&
//                         log.flightBookingList.length > 0 && (
//                           <tr className="bg-gray-50">
//                             <td colSpan="10" className="p-4">
//                               <div className="bg-white rounded-sm border border-gray-300 p-4">
//                                 <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                                   <Plane className="w-5 h-5 text-blue-700" />
//                                   Flight Booking Details
//                                 </h3>
//                                 <div className="overflow-x-auto">
//                                   <table className="min-w-full divide-y divide-gray-300">
//                                     <thead className="bg-gray-100">
//                                       <tr>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                           <div className="flex items-center gap-1">
//                                             <Hash className="w-3 h-3 text-blue-700" /> Locator Code
//                                           </div>
//                                         </th>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                           <div className="flex items-center gap-1">
//                                             <Users className="w-3 h-3 text-green-700" /> Travelers
//                                           </div>
//                                         </th>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                           <div className="flex items-center gap-1">
//                                             <Plane className="w-3 h-3 text-blue-700" /> Segments
//                                           </div>
//                                         </th>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                           <div className="flex items-center gap-1">
//                                             <Info className="w-3 h-3 text-green-700" /> Status
//                                           </div>
//                                         </th>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                           <div className="flex items-center gap-1">
//                                             <DollarSign className="w-3 h-3 text-green-700" /> Pricing
//                                           </div>
//                                         </th>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                           <div className="flex items-center gap-1">
//                                             <Eye className="w-3 h-3 text-blue-700" /> Actions
//                                           </div>
//                                         </th>
//                                       </tr>
//                                     </thead>
//                                     <tbody className="bg-white divide-y divide-gray-200">
//                                       {log.flightBookingList.map((booking) => (
//                                         <tr
//                                           key={booking.flightBookingId}
//                                           className="hover:bg-gray-50 transition-colors"
//                                         >
//                                           <td className="px-4 py-3 text-sm font-mono text-gray-900">
//                                             <div className="flex items-center gap-1">
//                                               <Hash className="w-3 h-3 text-blue-700" />
//                                               <span className="bg-blue-200 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium">
//                                                 {booking.LocatorCode}
//                                               </span>
//                                             </div>
//                                           </td>
//                                           <td className="px-4 py-3 text-sm text-gray-700">
//                                             <div className="flex items-center gap-1">
//                                               <Users className="w-3 h-3 text-green-700" />
//                                               <span className="font-medium">
//                                                 {booking.FlightTravelersList?.length || 0}
//                                               </span>
//                                             </div>
//                                           </td>
//                                           <td className="px-4 py-3 text-sm text-gray-700">
//                                             <div className="flex items-center gap-1">
//                                               <Plane className="w-3 h-3 text-blue-700" />
//                                               <span className="font-medium">
//                                                 {booking.AirSegmentList?.length || 0} segments
//                                               </span>
//                                             </div>
//                                           </td>
//                                           <td className="px-4 py-3 text-sm">
//                                             <span
//                                               className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm text-xs font-medium ${
//                                                 booking.Status === "1"
//                                                   ? "bg-green-200 text-green-900"
//                                                   : "bg-yellow-200 text-yellow-900"
//                                               }`}
//                                             >
//                                               <Info className="w-3 h-3" />
//                                               {booking.Status === "1" ? "Confirmed" : "Pending"}
//                                             </span>
//                                           </td>
//                                           <td className="px-4 py-3 text-sm text-gray-700">
//                                             {booking.AirPricingInfo ? (
//                                               <div className="flex flex-col gap-1">
//                                                 <span className="font-medium text-green-700">
//                                                   {booking.AirPricingInfo.TotalPrice}
//                                                 </span>
//                                                 <span className="text-xs text-gray-500">
//                                                   Base: {booking.AirPricingInfo.BasePrice}
//                                                 </span>
//                                                 <span className="text-xs text-gray-500">
//                                                   Tax: {booking.AirPricingInfo.Taxes}
//                                                 </span>
//                                               </div>
//                                             ) : (
//                                               <span className="text-gray-400 text-xs">No pricing info</span>
//                                             )}
//                                           </td>
//                                           <td className="px-4 py-3 text-sm">
//                                             <button
//                                               onClick={() => openDetailsModal(booking)}
//                                               className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded-sm text-xs"
//                                             >
//                                               <Eye className="w-3 h-3" /> View Details
//                                             </button>
//                                           </td>
//                                         </tr>
//                                       ))}
//                                     </tbody>
//                                   </table>
//                                 </div>
//                               </div>
//                             </td>
//                           </tr>
//                         )}
//                     </>
//                   )
//                 })
//               )}
//             </tbody>
//           </table>
//         {/* </div> */}
//       </div>

//       {importPNRModalOpen && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold text-slate-800">Import PNR</h2>
//               <button
//                 onClick={() => setImportPNRModalOpen(false)}
//                 className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
//               >
//                 <X className="w-5 h-5 text-slate-500" />
//               </button>
//             </div>
//             <form onSubmit={handleImportPNR} className="space-y-6">
//               <div>
//                 <label className="block text-sm font-medium text-slate-700 mb-1">
//                   Provider Locator Code
//                 </label>
//                 <input
//                   type="text"
//                   name="providerCode"
//                   value={pnrFormData.providerCode}
//                   onChange={handleInputChange}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                   placeholder="Enter Provider Locator Code / GDS PNR"
//                   maxLength={8}
//                 />
//               </div>              
//               <button
//                 type="submit"
//                 disabled={isLoading}
//                 className="w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all duration-300 flex items-center justify-center gap-2"
//               >
//                 <KeyRound className="w-5 h-5" />
//                 {isLoading ? "Importing..." : "IMPORT"}
//               </button>
//             </form>
//           </div>
//         </div>
//       )}

//       {responseModalOpen && responseData && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl max-h-[80vh] overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold text-slate-800">PNR Import Response</h2>
//               <button
//                 onClick={() => setResponseModalOpen(false)}
//                 className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
//               >
//                 <X className="w-5 h-5 text-slate-500" />
//               </button>
//             </div>
//             <div className="space-y-6">
//               {responseData["common_v52_0:ResponseMessage"] && (
//                 <div>
//                   <h3 className="text-lg font-semibold">Response Message</h3>
//                   <p><strong>Message:</strong> {responseData["common_v52_0:ResponseMessage"]._}</p>
//                   {responseData["common_v52_0:ResponseMessage"].Code && (
//                     <p><strong>Code:</strong> {responseData["common_v52_0:ResponseMessage"].Code}</p>
//                   )}
//                   {responseData["common_v52_0:ResponseMessage"].Type && (
//                     <p><strong>Type:</strong> {responseData["common_v52_0:ResponseMessage"].Type}</p>
//                   )}
//                   {responseData["common_v52_0:ResponseMessage"].ProviderCode && (
//                     <p><strong>Provider Code:</strong> {responseData["common_v52_0:ResponseMessage"].ProviderCode}</p>
//                   )}
//                 </div>
//               )}
//               {responseData["universal:UniversalRecord"] && (
//                 <div>
//                   <h3 className="text-lg font-semibold">Universal Record</h3>
//                   {responseData["universal:UniversalRecord"].LocatorCode && (
//                     <p><strong>Locator Code:</strong> {responseData["universal:UniversalRecord"].LocatorCode}</p>
//                   )}
//                   {responseData["universal:UniversalRecord"].Version && (
//                     <p><strong>Version:</strong> {responseData["universal:UniversalRecord"].Version}</p>
//                   )}
//                   {responseData["universal:UniversalRecord"].Status && (
//                     <p><strong>Status:</strong> {responseData["universal:UniversalRecord"].Status}</p>
//                   )}
//                   {responseData["universal:UniversalRecord"]["common_v52_0:BookingTraveler"] && (
//                     <div>
//                       <h4 className="text-md font-semibold mt-4">Travelers</h4>
//                       {/* {responseData["universal:UniversalRecord"]["common_v52_0:BookingTraveler"].map(renderTravelerInfo)} */}
//                     </div>
//                   )}
//                   {responseData["universal:UniversalRecord"]["air:AirReservation"] && (
//                     <div>
//                       <h4 className="text-md font-semibold mt-4">Air Reservation</h4>
//                       {responseData["universal:UniversalRecord"]["air:AirReservation"].LocatorCode && (
//                         <p><strong>Locator Code:</strong> {responseData["universal:UniversalRecord"]["air:AirReservation"].LocatorCode}</p>
//                       )}
//                       {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirSegment"] && (
//                         <div>
//                           <h5 className="text-sm font-semibold mt-2">Flight Segments</h5>
//                           {renderFlightSegments(responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirSegment"])}
//                         </div>
//                       )}
//                       {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"] && (
//                         <div>
//                           <h5 className="text-sm font-semibold mt-2">Pricing Information</h5>
//                           {renderPricingInfo(responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"])}
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//             <button
//               onClick={() => handleSaveImportPNRTODatabase()}
//               className="mt-6 w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all duration-300"
//             >
//               Save
//             </button>
//             <button
//               onClick={() => setResponseModalOpen(false)}
//               className="mt-6 w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all duration-300"
//             >
//               Close
//             </button>
//           </div>
//         </div>
//       )}

//       {detailsModalOpen && selectedBooking && (
//         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
//           <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-6xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
//             <div className="flex justify-between items-center mb-8 p-6 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl text-white">
//               <h2 className="text-2xl font-bold flex items-center gap-3">
//                 <Info className="w-6 h-6" />
//                 Booking Details #{selectedBooking?.LocatorCode}
//               </h2>
//               <button
//                 onClick={() => setDetailsModalOpen(false)}
//                 className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors duration-200"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             <div className="space-y-6">
//               <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg" open>
//                 <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                   <Info className="w-5 h-5" />
//                   Booking Information
//                   <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                 </summary>
//                 <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">PNR</span>
//                     <p className="text-sm font-semibold text-slate-800">{selectedBooking?.LocatorCode}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</span>
//                     <p className="text-sm font-semibold text-slate-800">{selectedBooking?.Status}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Trace ID</span>
//                     <p className="text-sm text-slate-700">{selectedBooking?.TraceId || "N/A"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Transaction ID</span>
//                     <p className="text-sm text-slate-700">{selectedBooking?.TransactionId || "N/A"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Response Time</span>
//                     <p className="text-sm text-slate-700 flex items-center gap-1">
//                       <Clock className="w-3 h-3 text-indigo-500" />
//                       {selectedBooking?.ResponseTime || "N/A"} ms
//                     </p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Version</span>
//                     <p className="text-sm text-slate-700">{selectedBooking?.Version || "N/A"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Created At</span>
//                     <p className="text-sm text-slate-700">
//                       {new Date(selectedBooking?.createdAt).toLocaleString() || "N/A"}
//                     </p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Updated At</span>
//                     <p className="text-sm text-slate-700">
//                       {new Date(selectedBooking?.updatedAt).toLocaleString() || "N/A"}
//                     </p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Corporate Name</span>
//                     <p className="text-sm text-slate-700">{selectedBooking?.cooperateName || "N/A"}</p>
//                   </div>
//                   {selectedBooking?.ActionStatus && (
//                     <div className="space-y-1">
//                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Action Status</span>
//                       <p className="text-sm text-slate-700">
//                         {parseIfString(selectedBooking.ActionStatus).Type || "N/A"}
//                       </p>
//                     </div>
//                   )}
//                 </div>
//                 {Array.isArray(selectedBooking?.ResponseMessage) && selectedBooking.ResponseMessage.length > 0 && (
//                   <div className="mt-6 p-4 bg-indigo-50 rounded-xl">
//                     <span className="text-sm font-semibold text-indigo-700 flex items-center gap-2 mb-3">
//                       <MessageSquare className="w-4 h-4" />
//                       Response Messages
//                     </span>
//                     <ul className="space-y-2">
//                       {selectedBooking.ResponseMessage.map((msg, index) => (
//                         <li key={index} className="text-sm text-slate-700 bg-white p-3 rounded-lg">
//                           {msg._} (Code: {msg.Code}, Type: {msg.Type}, Provider: {msg.ProviderCode})
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}
//               </details>

//               {selectedBooking?.ProviderReservationInfo && (
//                 <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                   <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                     <Info className="w-5 h-5" />
//                     Provider Reservation Info
//                     <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                   </summary>
//                   <div className="ed-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                     <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                       <User className="w-5 h-5" />
//                       Agency Information
//                       <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                     </summary>
//                     <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
//                       {Array.isArray(parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"]) ? (
//                         parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].map((action, index) => (
//                           <div key={index} className="space-y-1">
//                             <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
//                               Action {index + 1}
//                             </span>
//                             <p className="text-sm text-slate-700">
//                               {action.ActionType} by {action.AgentCode} at{" "}
//                               {new Date(action.EventTime).toLocaleString()}
//                             </p>
//                           </div>
//                         ))
//                       ) : (
//                         <div className="space-y-1">
//                           <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</span>
//                           <p className="text-sm text-slate-700">
//                             {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].ActionType} by{" "}
//                             {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].AgentCode} at{" "}
//                             {new Date(
//                               parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].EventTime,
//                             ).toLocaleString()}
//                           </p>
//                         </div>
//                       )}
//                     </div>
//                     </div>
//                   </details>
//                 )}

//                 {Array.isArray(selectedBooking?.FlightTravellers) && selectedBooking.FlightTravellers.length > 0 && (
//                   <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg" open>
//                     <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                       <Users className="w-5 h-5" />
//                       Traveler Information
//                       <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                     </summary>
//                     <div className="mt-6 overflow-x-auto">
//                       <table className="min-w-full divide-y divide-indigo-100">
//                         <thead className="bg-indigo-50">
//                           <tr>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Name
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Type
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Email
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Phone
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Address
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               SSR
//                             </th>
//                           </tr>
//                         </thead>
//                         <tbody className="bg-white divide-y divide-indigo-50">
//                           {selectedBooking.FlightTravellers.map((traveler, index) => {
//                             const travelerName =
//                               typeof traveler.BookingTravelerName === "string"
//                                 ? parseIfString(traveler.BookingTravelerName)
//                                 : traveler.BookingTravelerName || {}
//                             const travelerAddress =
//                               typeof traveler.Address === "string"
//                                 ? parseIfString(traveler.Address)
//                                 : traveler.Address || {}
//                             const travelerSSR = Array.isArray(traveler.SSR) ? traveler.SSR : parseIfString(traveler.SSR)
//                             return (
//                               <tr key={traveler.id} className="hover:bg-indigo-50 transition-colors duration-200">
//                                 <td className="px-4 py-3 text-sm text-slate-800 font-medium">
//                                   {travelerName.Prefix || ""} {travelerName.First || ""} {travelerName.Last || ""}
//                                 </td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">{traveler.TravelerType}</td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">
//                                   {traveler.Email?.EmailID ||
//                                     (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : "N/A")}
//                                 </td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">
//                                   {traveler.PhoneNumber?.Number ||
//                                     (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : "N/A")}
//                                 </td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">
//                                   {travelerAddress["common_v52_0:AddressName"] ? (
//                                     <>
//                                       {travelerAddress["common_v52_0:AddressName"]},{" "}
//                                       {travelerAddress["common_v52_0:Street"]}, {travelerAddress["common_v52_0:City"]},{" "}
//                                       {travelerAddress["common_v52_0:State"]},{" "}
//                                       {travelerAddress["common_v52_0:PostalCode"]},{" "}
//                                       {travelerAddress["common_v52_0:Country"]}
//                                     </>
//                                   ) : (
//                                     "N/A"
//                                   )}
//                                 </td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">
//                                   {Array.isArray(travelerSSR) && travelerSSR.length > 0 ? (
//                                     <ul className="space-y-1">
//                                       {travelerSSR.map((ssr, i) => (
//                                         <li key={i} className="text-xs bg-indigo-50 p-2 rounded">
//                                           {ssr.FreeText} (Status: {ssr.Status}, Carrier: {ssr.Carrier})
//                                         </li>
//                                       ))}
//                                     </ul>
//                                   ) : (
//                                     "N/A"
//                                   )}
//                                 </td>
//                               </tr>
//                             )
//                           })}
//                         </tbody>
//                       </table>
//                     </div>
//                   </details>
//                 )}

//                 {Array.isArray(selectedBooking?.AirSegments) && selectedBooking.AirSegments.length > 0 && (
//                   <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                     <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                       <Plane className="w-5 h-5" />
//                       Flight Segments
//                       <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                     </summary>
//                     <div className="mt-6 overflow-x-auto">
//                       <table className="min-w-full divide-y divide-indigo-100">
//                         <thead className="bg-indigo-50">
//                           <tr>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Flight
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Route
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Departure
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Arrival
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Details
//                             </th>
//                           </tr>
//                         </thead>
//                         <tbody className="bg-white divide-y divide-indigo-50">
//                           {selectedBooking.AirSegments.map((segment, index) => {
//                             const flightDetails =
//                               typeof segment.FlightDetails === "string"
//                                 ? parseIfString(segment.FlightDetails)
//                                 : segment.FlightDetails || {}
//                             return (
//                               <tr key={segment.id} className="hover:bg-indigo-50 transition-colors duration-200">
//                                 <td className="px-4 py-3 text-sm font-semibold text-slate-800">
//                                   {segment.Carrier} {segment.FlightNumber}
//                                 </td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">
//                                   {segment.Origin} → {segment.Destination}
//                                 </td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">
//                                   {new Date(segment.DepartureTime).toLocaleString()}
//                                 </td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">
//                                   {new Date(segment.ArrivalTime).toLocaleString()}
//                                 </td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">
//                                   <div className="space-y-1">
//                                     <div>Cabin: {segment.CabinClass}</div>
//                                     <div>Equipment: {segment.Equipment}</div>
//                                     <div>Status: {segment.Status}</div>
//                                     <div>Terminal: {flightDetails.OriginTerminal || "N/A"}</div>
//                                   </div>
//                                 </td>
//                               </tr>
//                             )
//                           })}
//                         </tbody>
//                       </table>
//                     </div>
//                   </details>
//                 )}

//                 {Array.isArray(selectedBooking?.AirPricingInfos) && selectedBooking.AirPricingInfos.length > 0 && (
//                   <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                     <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                       <DollarSign className="w-5 h-5" />
//                       Pricing Information
//                       <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                     </summary>
//                     <div className="mt-6 overflow-x-auto">
//                       <table className="min-w-full divide-y divide-indigo-100">
//                         <thead className="bg-indigo-50">
//                           <tr>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Total Price
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Base Price
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Taxes
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Refundable
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Latest Ticketing
//                             </th>
//                             <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                               Fare Basis
//                             </th>
//                           </tr>
//                         </thead>
//                         <tbody className="bg-white divide-y divide-indigo-50">
//                           {selectedBooking.AirPricingInfos.map((pricing, index) => {
//                             const fareInfo = Array.isArray(pricing.FareInfo)
//                               ? pricing.FareInfo
//                               : parseIfString(pricing.FareInfo)
//                             return (
//                               <tr key={pricing.id} className="hover:bg-indigo-50 transition-colors duration-200">
//                                 <td className="px-4 py-3 text-sm font-semibold text-green-600">{pricing.TotalPrice}</td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">{pricing.BasePrice}</td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">{pricing.Taxes}</td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">{pricing.Refundable || "N/A"}</td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">
//                                   {new Date(pricing.LatestTicketingTime).toLocaleString() || "N/A"}
//                                 </td>
//                                 <td className="px-4 py-3 text-sm text-slate-700">{fareInfo.FareBasis || "N/A"}</td>
//                               </tr>
//                             )
//                           })}
//                         </tbody>
//                       </table>
//                     </div>
//                     {selectedBooking.AirPricingInfos[0]?.TaxInfo && (
//                       <div className="mt-6 p-4 bg-indigo-50 rounded-xl">
//                         <span className="text-sm font-semibold text-indigo-700 flex items-center gap-2 mb-3">
//                           <DollarSign className="w-4 h-4" />
//                           Tax Breakdown
//                         </span>
//                         <ul className="space-y-2">
//                           {Array.isArray(selectedBooking.AirPricingInfos[0].TaxInfo) &&
//                             selectedBooking.AirPricingInfos[0].TaxInfo.map((tax, index) => (
//                               <li key={index} className="text-sm text-slate-700 bg-white p-2 rounded">
//                                 {tax.Category}: {tax.Amount}
//                               </li>
//                             ))}
//                         </ul>
//                       </div>
//                     )}
//                   </details>
//                 )}

//                 {Array.isArray(selectedBooking?.GeneralRemark) && selectedBooking.GeneralRemark.length > 0 && (
//                   <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                     <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                       <MessageSquare className="w-5 h-5" />
//                       General Remarks
//                       <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                     </summary>
//                     <ul className="mt-6 space-y-3">
//                       {selectedBooking.GeneralRemark.map((remark, index) => (
//                         <li key={index} className="bg-indigo-50 p-4 rounded-xl text-sm text-slate-700">
//                           {remark["common_v52_0:RemarkData"] || remark.RemarkData || "N/A"} (Category:{" "}
//                           {remark.Category || "N/A"}, Created: {new Date(remark.CreateDate).toLocaleString() || "N/A"})
//                         </li>
//                       ))}
//                     </ul>
//                   </details>
//                 )}

//                 {selectedBooking?.FormOfPayment && (
//                   <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                     <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                       <CreditCard className="w-5 h-5" />
//                       Form of Payment
//                       <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                     </summary>
//                     <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
//                       <div className="space-y-1">
//                         <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</span>
//                         <p className="text-sm text-slate-700">
//                           {parseIfString(selectedBooking.FormOfPayment).Type || "N/A"}
//                         </p>
//                       </div>
//                       <div className="space-y-1">
//                         <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Card Type</span>
//                         <p className="text-sm text-slate-700">
//                           {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.Type || "N/A"}
//                         </p>
//                       </div>
//                       <div className="space-y-1">
//                         <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Card Number</span>
//                         <p className="text-sm text-slate-700">
//                           {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.Number || "N/A"}
//                         </p>
//                       </div>
//                       <div className="space-y-1">
//                         <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Expiry Date</span>
//                         <p className="text-sm text-slate-700">
//                           {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.ExpDate || "N/A"}
//                         </p>
//                       </div>
//                     </div>
//                   </details>
//                 )}
//               </div>
//             </div>
//           </div>      
//       )}
//     </div>
//   )
// }

// export default CorporateImportPNR
// "use client"

// import { useState, useEffect, useRef} from "react"
// import { Plus, X, KeyRound, BookOpen, AlertCircle, Info, User, MapPin, DollarSign, Plane, CreditCard, MessageSquare, ChevronDown, Download, EyeOff, Mail, PlaneTakeoff, Ticket, Hash, Eye, Sparkles, Clock, Users, Globe, FileText, EllipsisVertical } from "lucide-react"
// import { useNavigate } from "react-router-dom"
// import axios from "axios"
// import { toast } from "react-hot-toast"
// import { importPNR, saveSearchRequest, saveCreateReservation, airportsCityCodeByCity, updateSearchRequest} from "../api/api"

// // Configure axios to send cookies
// axios.defaults.withCredentials = true

// function CorporateImportPNR() {
//   const navigate = useNavigate()
//   const [staffId, setStaffId] = useState()
//   const [staffUniqueKey, setStaffUniqueKey] = useState("")
//   const [error, setError] = useState("")
//   const [importPNRModalOpen, setImportPNRModalOpen] = useState(false)
//   const [isLoading, setIsLoading] = useState(false)
//   const [responseData, setResponseData] = useState(null)
//   const [responseSaveData, setResponseSaveData] = useState(null)
//   const [responseModalOpen, setResponseModalOpen] = useState(false)
//   const [searchRequests, setSearchRequests] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [selectedLogs, setSelectedLogs] = useState([])
//   const [expandedLog, setExpandedLog] = useState(null)
//   const [selectedBooking, setSelectedBooking] = useState(null)
//   const [detailsModalOpen, setDetailsModalOpen] = useState(false)

//   const [pnrFormData, setPnrFormData] = useState({
//     providerCode: "",
//     staffUniqueKey: ""
//   })

//   // Load staff info from localStorage
//   useEffect(() => {
//     const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
//     const key = staff.staffUniqueKey    
//     if (!key) {
//       setError("Please log in as a corporate user to import PNRs")
//       toast.error("Please log in as a corporate user to import PNRs")
//       navigate("/corporate/login")
//       return
//     }
//     setStaffUniqueKey(key)
//     setStaffId(staff.staffId)
//     setPnrFormData((prev) => ({ ...prev, staffUniqueKey: key }))
//     fetchSearchRequests(staff.staffId)
//   }, [navigate])

//   const fetchSearchRequests = async (staffId) => {
//     setLoading(true)
//     setError(null)
//     try {
//       const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
//       const staffUniqueKey = staff?.staffUniqueKey

//       if (!staffUniqueKey || !staffId) {
//         throw new Error("Authentication details missing")
//       }

//       const response = await axios.get(`http://192.168.1.31:3000/api/importbookings/staff/${staffId}`, {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
//         },
//         withCredentials: true,
//       })
//       console.log(response.data.searchRequests)
//       setSearchRequests(response.data.searchRequests || [])
//     } catch (err) {
//       setError(err.response?.data?.error || "Failed to load search requests.")
//       toast.error(err.response?.data?.error || "Failed to load search requests.")
//       if (err.response?.status === 401) {
//         localStorage.removeItem("cooperateInfo")
//         localStorage.removeItem("userRole")
//         navigate("/cooperate", { replace: true })
//       }
//     } finally {
//       setLoading(false)
//     }
//   }

//   const toggleLog = (logId) => {
//     setExpandedLog(expandedLog === logId ? null : logId)
//   }

//   const openDetailsModal = (booking) => {
//     setSelectedBooking(booking)
//     setDetailsModalOpen(true)
//   }

//   const parseIfString = (value) => {
//     if (typeof value === "string") {
//       try {
//         return JSON.parse(value)
//       } catch (e) {
//         console.error(`Failed to parse JSON: ${e.message}`)
//         return value || []
//       }
//     }
//     return value || []
//   }
  
//   const openImportPNRModal = () => {
//     setPnrFormData({
//       providerCode: "",
//       staffUniqueKey
//     })
//     setImportPNRModalOpen(true)
//   }

//   const handleInputChange = (e) => {
//     const { name, value } = e.target
//     setPnrFormData((prev) => ({ ...prev, [name]: value }))
//   }

//   const handleImportPNR = async (e) => {
//     e.preventDefault()
//     if (!pnrFormData.providerCode) {
//       toast.error("Provider Locator Code is required")
//       return
//     }
//     setIsLoading(true)
//     try {
//       console.log("Submitting import PNR payload:", pnrFormData)
//       const response = await importPNR(pnrFormData)
//       console.log("PNR import response:", response)
//       setResponseSaveData(response?.data)
//       setResponseData(response.data?.UniversalRecordImportRsp)
//       toast.success("PNR imported successfully!")
//       setImportPNRModalOpen(false)
//       setResponseModalOpen(true)
//     } catch (err) {
//       const errorMsg = err.response?.data?.error || "Failed to import PNR"
//       setError(errorMsg)
//       toast.error(errorMsg)
//       console.error("Error importing PNR:", err.message, err.response?.data)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   const renderTravelerInfo = (traveler) => {
//     const name = traveler["common_v52_0:BookingTravelerName"]
//     const email = traveler["common_v52_0:Email"]
//     const ssrs = traveler["common_v52_0:SSR"]
//     const seats = traveler["common_v52_0:AirSeatAssignment"]

//     return (
//       <div className="mb-4">
//         {name && (
//           <p><strong>Name:</strong> {name.First} {name.Last}</p>
//         )}
//         {traveler.TravelerType && (
//           <p><strong>Traveler Type:</strong> {traveler.TravelerType}</p>
//         )}
//         {traveler.VIP && (
//           <p><strong>VIP:</strong> {traveler.VIP}</p>
//         )}
//         {email && email.EmailID && (
//           <p><strong>Email:</strong> {email.EmailID}</p>
//         )}
//         {ssrs && ssrs.length > 0 && (
//           <div>
//             <strong>Special Service Requests:</strong>
//             <ul className="list-disc pl-5">
//               {ssrs.map((ssr, index) => (
//                 <li key={index}>
//                   {ssr.Type}: {ssr.Status}
//                   {ssr.FreeText && ` - ${ssr.FreeText}`}
//                   {ssr.Carrier && ` (Carrier: ${ssr.Carrier})`}
//                 </li>
//               ))}
//             </ul>
//           </div>
//         )}
//         {seats && seats.length > 0 && (
//           <div>
//             <strong>Seat Assignments:</strong>
//             <ul className="list-disc pl-5">
//               {seats.map((seat, index) => (
//                 <li key={index}>
//                   Seat: {seat.Seat} (Status: {seat.Status})
//                 </li>
//               ))}
//             </ul>
//           </div>
//         )}
//       </div>
//     )
//   }

//   // Helper function to render flight segments
//   const renderFlightSegments = (segments) => {
//     return segments.map((segment, index) => (
//       <div key={index} className="mb-4">
//         {segment.Carrier && (
//           <p><strong>Carrier:</strong> {segment.Carrier}</p>
//         )}
//         {segment.FlightNumber && (
//           <p><strong>Flight Number:</strong> {segment.FlightNumber}</p>
//         )}
//         {segment.Origin && segment.Destination && (
//           <p><strong>Route:</strong> {segment.Origin} to {segment.Destination}</p>
//         )}
//         {segment.DepartureTime && (
//           <p><strong>Departure:</strong> {new Date(segment.DepartureTime).toLocaleString()}</p>
//         )}
//         {segment.ArrivalTime && (
//           <p><strong>Arrival:</strong> {new Date(segment.ArrivalTime).toLocaleString()}</p>
//         )}
//         {segment.TravelTime && (
//           <p><strong>Travel Time:</strong> {segment.TravelTime} minutes</p>
//         )}
//         {segment.ClassOfService && (
//           <p><strong>Class:</strong> {segment.ClassOfService}</p>
//         )}
//         {segment.Status && (
//           <p><strong>Status:</strong> {segment.Status}</p>
//         )}
//       </div>
//     ))
//   }

//   // Helper function to render pricing information
//   const renderPricingInfo = (pricing) => {
//     const pricings = Array.isArray(pricing) ? pricing : [pricing];
//     return pricings.map((price, index) => (
//       <div key={index} className="mb-4">
//         {price.TotalPrice && (
//           <p><strong>Total Price:</strong> {price.TotalPrice}</p>
//         )}
//         {price.BasePrice && (
//           <p><strong>Base Price:</strong> {price.BasePrice}</p>
//         )}
//         {price.Taxes && (
//           <p><strong>Taxes:</strong> {price.Taxes}</p>
//         )}
//         {price.FareCalc && (
//           <p><strong>Fare Calculation:</strong> {price.FareCalc}</p>
//         )}
//       </div>
//     ))
//   }

//   //trip type according to the first and last origin and destination
//   const getTripTyps = (segments = []) => {
//     if (segments.length === 0) return null;

//     const firstOrigin = segments[0].Origin;
//     const lastDestination = segments[segments.length - 1].Destination;

//     // Collect unique airports
//     const uniqueCities = new Set();
//     segments.forEach(seg => {
//       uniqueCities.add(seg.Origin);
//       uniqueCities.add(seg.Destination);
//     });

//     // Round-trip check
//     if (firstOrigin === lastDestination) {
//       return "round-trip";
//     }

//     // Multi-city check
//     if (uniqueCities.size > 2) {
//       return "multi-city";
//     }

//     // One-way check
//     return "one-way";
//   };

//   const getTripType = (segments = []) => {
//     if (segments.length === 0) return null;
//     // Collect distinct group values
//     const groups = new Set(segments.map(seg => seg.Group));
//     if (groups.size === 1) {
//       return "one-way";
//     } else if (groups.size === 2) {
//       return "round-trip";
//     } else if (groups.size > 2) {
//       return "multi-city";
//     }
//     return null;
//   };

//   const [results, setResults] = useState([]);

//   // ✅ Get whether trip is international
//   const getIsInternationalTrip = (segments, airportInfoMap) => {
//     if (!segments || segments.length === 0) return false

//     const countries = new Set()
//     segments.forEach(seg => {
//         const originCountry = airportInfoMap[seg.Origin]?.country
//         const destCountry = airportInfoMap[seg.Destination]?.country
//         if (originCountry) countries.add(originCountry)
//         if (destCountry) countries.add(destCountry)
//     })

//     return countries.size > 1
//   }
//   // ✅ Fetch airport details for multiple codes
//   const fetchAirportsForSegments = async (segments) => {
//     const uniqueCodes = new Set()
//     segments.forEach(seg => {
//         uniqueCodes.add(seg.Origin)
//         uniqueCodes.add(seg.Destination)
//     })

//     const airportInfoMap = {}

//     // Fetch airports one by one (or parallelize if API supports it)
//     for (const code of uniqueCodes) {
//         try {
//         const data = await airportsCityCodeByCity(code)
//         const airports = data.cityAirports || []
//         airports.forEach(airport => {
//             airportInfoMap[airport.code] = {
//             code: airport.code,
//             name: airport.airportName,
//             city: airport.cityName,
//             country: airport.country || airport.countryCode,
//             }
//         })
//         } catch (err) {
//         console.error(`Error fetching airport for ${code}`, err)
//         }
//     }

//     setResults(Object.values(airportInfoMap)) // optional, if you need in state
//     return airportInfoMap
//   }

//   // ✅ Build sector list based on tripType
//   function buildSectorListFromSegments(segments, airportInfoMap, tripType) {
//     if (!Array.isArray(segments) || segments.length === 0) return []

//     if (tripType === "one-way") {
//       const firstSeg = segments[0]
//       return [{
//         origin: firstSeg.Origin,
//         destination: firstSeg.Destination,
//         originAirport: JSON.stringify(airportInfoMap[firstSeg.Origin] || {}),
//         destinationAirport: JSON.stringify(airportInfoMap[firstSeg.Destination] || {}),
//         departureDate: firstSeg.DepartureTime
//       }]
//     }

//     if (tripType === "round-trip") {
//       // Get all segments by group
//       const group0 = segments.filter(seg => seg.Group === "0")
//       const group1 = segments.filter(seg => seg.Group === "1")

//       const firstSeg = group0[0] // first departure segment
//       const lastSeg = group0[group1.length - 1] // last return segment

//       return [{
//         origin: firstSeg?.Origin || "",
//         destination: lastSeg?.Destination || "",
//         originAirport: JSON.stringify(airportInfoMap[firstSeg?.Origin] || {}),
//         destinationAirport: JSON.stringify(airportInfoMap[lastSeg?.Destination] || {}),
//         departureDate: firstSeg?.DepartureTime || null,
//         returnDate: lastSeg?.ArrivalTime || null
//       }]
//     }

//     if (tripType === "multi-city") {
//       return segments.map(seg => ({
//         origin: seg.Origin,
//         destination: seg.Destination,
//         originAirport: JSON.stringify(airportInfoMap[seg.Origin] || {}),
//         destinationAirport: JSON.stringify(airportInfoMap[seg.Destination] || {}),
//         departureDate: seg.DepartureTime
//       }))
//     }

//     // Default fallback
//     return segments.map(seg => ({
//       origin: seg.Origin,
//       destination: seg.Destination,
//       originAirport: JSON.stringify(airportInfoMap[seg.Origin] || {}),
//       destinationAirport: JSON.stringify(airportInfoMap[seg.Destination] || {}),
//       departureDate: seg.DepartureTime
//     }))
//   }

//   const handleSaveImportPNRTODatabase = async () => {
//     console.log(responseSaveData)
//     const AirReservation = responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['air:AirReservation']
//     const BookingTraveler = responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['common_v52_0:BookingTraveler']
//     const AirSegment = AirReservation?.['air:AirSegment']
//     console.log(AirSegment)
//     const segments = Array.isArray(AirSegment) ? AirSegment : [AirSegment]
//     let adults = 0
//     let children = 0
//     let infants = 0
//     BookingTraveler.forEach(traveler => {
//         switch (traveler.TravelerType) {
//             case "ADT":
//             adults++
//             break
//             case "CNN": // sometimes CHD or CNN
//             case "CHD":
//             children++
//             break
//             case "INF":
//             infants++
//             break
//         }
//     })
//     const tripType = getTripType(segments) 
//     // ✅ Fetch airport info for all segments
//     const airportInfoMap = await fetchAirportsForSegments(segments)
//     // ✅ Determine international trip
//     const isInternationalTrip = getIsInternationalTrip(segments, airportInfoMap)
//     console.log("TripType:", tripType)
//     console.log("Adults:", adults, "Children:", children, "Infants:", infants)
//     console.log("AirportInfoMap:", airportInfoMap)
//     console.log("IsInternationalTrip:", isInternationalTrip)

//     const sectorList = buildSectorListFromSegments(segments, airportInfoMap, tripType)
//     console.log("SectorList:", sectorList)

//     const searchRequest = {
//       staffId: staffId,
//       staffUniqueKey: staffUniqueKey,
//       adults: adults,
//       children: children,
//       infants: infants,
//       bookingClass: segments[0]?.CabinClass,
//       tripType: tripType,
//       isInternationalTrip: isInternationalTrip,
//       origin: segments[0]?.Origin,
//       destination: segments[segments.length - 1].Destination,
//       departureDate: segments[0].DepartureTime,
//       returnData: segments[segments.length - 1].ArrivalTime,
//       IsImportPNR: true,
//     }
//     const requestData = {
//       searchRequest: searchRequest,
//       sectorList: sectorList
//     }
//     console.log("request Search Request", requestData)
//     const response = await saveSearchRequest(requestData)
//     console.log("Response Search Request", response.data)
//     const reservationData = {
//       responseSaveData,
//       IsImportPNR: true,
//     }
//     console.log("saved Create Reservation Request ", reservationData)
//     const saveResponse = await saveCreateReservation(reservationData)
//     console.log("saved Create Reservation Response ", saveResponse.data)
//     const flightBookingIds = [];
//     const locatorCodes = [];
//     const airlineLocatorCodes = [];
//     const gdsLocatorCodes = [];
//     flightBookingIds.push(saveResponse?.data?.flightBookingId);
//     locatorCodes.push(responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.LocatorCode);
//     airlineLocatorCodes.push(responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['common_v52_0:SupplierLocator'].SupplierLocatorCode);
//     gdsLocatorCodes.push(responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo']?.LocatorCode);
//     const reqData = {
//       searchId: response.data?.searchId,
//       flightBookingIds: flightBookingIds,
//       locatorCodes: locatorCodes,
//       airlineLocatorCodes: airlineLocatorCodes,
//       gdsLocatorCodes: gdsLocatorCodes,
//     }
//     console.log("Request Data of the updateSearch request", reqData)
//     const updateSearchRequestResp = await updateSearchRequest(reqData)
//     console.log("updateSearchRequestResp Response ", updateSearchRequestResp)
//   }

//   const [openMenu, setOpenMenu] = useState(null);
//   const menuRef = useRef(null);

//   // Close menu if clicked outside
//   useEffect(() => {
//     function handleClickOutside(e) {
//       if (menuRef.current && !menuRef.current.contains(e.target)) {
//         setOpenMenu(null);
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   return (
//     <div className="min-h-screen p-4 md:p-8 bg-gray-50">
//       {/* Header */}
//       <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-10 p-6 bg-white rounded-3xl shadow-lg border border-indigo-100">
//         <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
//           Import PNR
//         </h1>
//         <button
//           onClick={openImportPNRModal}
//           className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
//         >
//           <Plus className="w-5 h-5" />
//           <span className="font-semibold">Import PNR</span>
//         </button>
//       </div>

//       {/* Error */}
//       {error && (
//         <div className="mb-8 p-5 bg-red-50 border border-red-200 text-red-700 rounded-2xl shadow-md">
//           <div className="flex items-center gap-3">
//             <X className="w-5 h-5" />
//             <span className="font-medium">{error}</span>
//           </div>
//         </div>
//       )}

//       <div className="bg-white rounded-sm border border-gray-300 overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="min-w-full">
//               <thead className="bg-gray-100 border-b border-gray-300">
//                 <tr>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                     <input
//                       type="checkbox"
//                       className="rounded border-gray-400 text-blue-700 focus:ring-blue-600"
//                       onChange={(e) => {
//                         if (e.target.checked) {
//                           setSelectedLogs(searchRequests.map((log) => log.searchRequestId))
//                         } else {
//                           setSelectedLogs([])
//                         }
//                       }}
//                       checked={selectedLogs.length === searchRequests.length && searchRequests.length > 0}
//                     />
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                     <div className="flex items-center gap-1">
//                       <MapPin className="w-3 h-3 text-blue-700" /> Origin
//                     </div>
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                     <div className="flex items-center gap-1">
//                       <MapPin className="w-3 h-3 text-green-700" /> Destination
//                     </div>
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                     <div className="flex items-center gap-1">
//                       <Users className="w-3 h-3 text-blue-700" /> Passengers
//                     </div>
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                     <div className="flex items-center gap-1">
//                       <PlaneTakeoff className="w-3 h-3 text-green-700" /> Trip Type
//                     </div>
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                     <div className="flex items-center gap-1">
//                       <Ticket className="w-3 h-3 text-blue-700" /> Travel Type
//                     </div>
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                     <div className="flex items-center gap-1">
//                       <Plane className="w-3 h-3 text-green-700" />
//                       <span>Class</span>
//                     </div>
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                     <div className="flex items-center gap-1">
//                       <Hash className="w-3 h-3 text-blue-700" /> Airline PNR
//                     </div>
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                     <div className="flex items-center gap-1">
//                       <Hash className="w-3 h-3 text-green-700" /> GDS PNR
//                     </div>
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                     <div className="flex items-center gap-1">
//                       <Eye className="w-3 h-3 text-blue-700" /> Actions
//                     </div>
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {loading ? (
//                   <tr>
//                     <td colSpan="10" className="px-6 py-12 text-center text-gray-600">
//                       <div className="flex items-center justify-center gap-2">
//                         <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-700"></div>
//                         <span>Loading flight data...</span>
//                       </div>
//                     </td>
//                   </tr>
//                 ) : searchRequests.length === 0 ? (
//                   <tr>
//                     <td colSpan="10" className="px-6 py-12 text-center text-gray-600">
//                       <div className="flex flex-col items-center gap-2">
//                         <Plane className="w-8 h-8 text-gray-400" />
//                         <span>No flight booking logs found</span>
//                       </div>
//                     </td>
//                   </tr>
//                 ) : (
//                   searchRequests.map((log) => {
//                     let destinationList = []
//                     let originList = []
//                     let parsedList = []

//                     try {
//                       if (Array.isArray(log.sectorDetailsList)) {
//                         parsedList = log.sectorDetailsList
//                       } else if (typeof log.sectorDetailsList === "string") {
//                         parsedList = JSON.parse(log.sectorDetailsList)
//                       }

//                       if (Array.isArray(parsedList)) {
//                         destinationList = parsedList.map((sector) => sector.destination).filter(Boolean)
//                         originList = parsedList.map((sector) => sector.origin).filter(Boolean)
//                       }
//                     } catch (e) {
//                       console.error("Error parsing sector details:", e)
//                     }

//                     return (
//                       <>
//                         <tr key={log.searchRequestId} className="hover:bg-gray-50 transition-colors">
//                           <td className="px-4 py-3">
//                             <input
//                               type="checkbox"
//                               className="rounded border-gray-400 text-blue-700 focus:ring-blue-600"
//                               checked={selectedLogs.includes(log.searchRequestId)}
//                               onChange={() => handleSelectLog(log.searchRequestId)}
//                             />
//                           </td>
//                           <td className="px-4 py-3 text-sm text-gray-900">
//                             <div className="flex items-center gap-1">
//                               <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
//                               {originList.join(", ") || "N/A"}
//                             </div>
//                           </td>
//                           <td className="px-4 py-3 text-sm text-gray-900">
//                             <div className="flex items-center gap-1">
//                               <div className="w-2 h-2 bg-green-600 rounded-full"></div>
//                               {destinationList.join(", ") || "N/A"}
//                             </div>
//                           </td>
//                           <td className="px-4 py-3 text-sm text-gray-700">
//                             <div className="flex items-center gap-1">
//                               <Users className="w-3 h-3 text-blue-700" />
//                               <span className="font-medium">{log.adults + log.children + log.infants}</span>
//                               <span className="text-xs text-gray-500">
//                                 ({log.adults}A {log.children}C {log.infants}I)
//                               </span>
//                             </div>
//                           </td>
//                           <td className="px-4 py-3 text-sm text-gray-700">
//                             <span
//                               className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium ${
//                                 log.tripType === "round-trip"
//                                   ? "bg-blue-200 text-blue-900"
//                                   : "bg-green-200 text-green-900"
//                               }`}
//                             >
//                               {(log.tripType || "").toUpperCase()}
//                             </span>
//                           </td>
//                           <td className="px-4 py-3 text-sm text-gray-700">
//                             <span
//                               className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium ${
//                                 log.isInternationalTrip
//                                   ? "bg-purple-200 text-purple-900"
//                                   : "bg-green-200 text-green-900"
//                               }`}
//                             >
//                               {log.isInternationalTrip ? "INTERNATIONAL" : "DOMESTIC"}
//                             </span>
//                           </td>
//                           <td className="px-4 py-3 text-sm text-gray-700">
//                             <span className="inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium bg-gray-200 text-gray-900">
//                               {log.bookingClass}
//                             </span>
//                           </td>
//                           <td className="px-4 py-3 text-sm font-mono text-gray-900">
//                             <div className="flex flex-col gap-1">
//                               {log.airlineLocatorCodes?.map((code, index) => (
//                                 <span
//                                   key={index}
//                                   className="bg-blue-100 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium"
//                                 >
//                                   {code}
//                                 </span>
//                               )) || <span className="text-gray-400">N/A</span>}
//                             </div>
//                           </td>
//                           <td className="px-4 py-3 text-sm font-mono text-gray-900">
//                             <div className="flex flex-col gap-1">
//                               {log.gdsLocatorCodes?.map((code, index) => (
//                                 <span
//                                   key={index}
//                                   className="bg-green-100 text-green-900 px-2 py-1 rounded-sm text-xs font-medium"
//                                 >
//                                   {code}
//                                 </span>
//                               )) || <span className="text-gray-400">N/A</span>}
//                             </div>
//                           </td>
//                           <td className="px-4 py-3 text-sm">                      
//                             <button
//                               onClick={() => toggleLog(log.searchRequestId)}
//                               className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded-sm text-xs"
//                             >
//                               {expandedLog === log.searchRequestId ? (
//                                 <EyeOff className="w-3 h-3" />
//                               ) : (
//                                 <Eye className="w-3 h-3" />
//                               )}
//                               {expandedLog === log.searchRequestId ? "Hide" : "Show"}
//                             </button>
//                           </td>
//                         </tr>
//                         {expandedLog === log.searchRequestId &&
//                           Array.isArray(log.flightBookingList) &&
//                           log.flightBookingList.length > 0 && (
//                             <tr className="bg-gray-50">
//                               <td colSpan="10" className="p-4">
//                                 <div className="bg-white rounded-sm border border-gray-300 p-4">
//                                   <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                                     <Plane className="w-5 h-5 text-blue-700" />
//                                     Flight Booking Details
//                                   </h3>
//                                   <div className="overflow-x-auto">
//                                     <table className="min-w-full divide-y divide-gray-300">
//                                       <thead className="bg-gray-100">
//                                         <tr>
//                                           <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                             <div className="flex items-center gap-1">
//                                               <Hash className="w-3 h-3 text-blue-700" /> Locator Code
//                                             </div>
//                                           </th>
//                                           <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                             <div className="flex items-center gap-1">
//                                               <Users className="w-3 h-3 text-green-700" /> Travelers
//                                             </div>
//                                           </th>
//                                           <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                             <div className="flex items-center gap-1">
//                                               <Plane className="w-3 h-3 text-blue-700" /> Segments
//                                             </div>
//                                           </th>
//                                           <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                             <div className="flex items-center gap-1">
//                                               <Info className="w-3 h-3 text-green-700" /> Status
//                                             </div>
//                                           </th>
//                                           <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                             <div className="flex items-center gap-1">
//                                               <DollarSign className="w-3 h-3 text-green-700" /> Pricing
//                                             </div>
//                                           </th>
//                                           <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
//                                             <div className="flex items-center gap-1">
//                                               <Eye className="w-3 h-3 text-blue-700" /> Actions
//                                             </div>
//                                           </th>
//                                         </tr>
//                                       </thead>
//                                       <tbody className="bg-white divide-y divide-gray-200">
//                                         {log.flightBookingList.map((booking) => (
//                                           <tr
//                                             key={booking.flightBookingId}
//                                             className="hover:bg-gray-50 transition-colors"
//                                           >
//                                             <td className="px-4 py-3 text-sm font-mono text-gray-900">
//                                               <div className="flex items-center gap-1">
//                                                 <Hash className="w-3 h-3 text-blue-700" />
//                                                 <span className="bg-blue-200 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium">
//                                                   {booking.LocatorCode}
//                                                 </span>
//                                               </div>
//                                             </td>
//                                             <td className="px-4 py-3 text-sm text-gray-700">
//                                               <div className="flex items-center gap-1">
//                                                 <Users className="w-3 h-3 text-green-700" />
//                                                 <span className="font-medium">
//                                                   {booking.FlightTravelersList?.length || 0}
//                                                 </span>
//                                               </div>
//                                             </td>
//                                             <td className="px-4 py-3 text-sm text-gray-700">
//                                               <div className="flex items-center gap-1">
//                                                 <Plane className="w-3 h-3 text-blue-700" />
//                                                 <span className="font-medium">
//                                                   {booking.AirSegmentList?.length || 0} segments
//                                                 </span>
//                                               </div>
//                                             </td>
//                                             <td className="px-4 py-3 text-sm">
//                                               <span
//                                                 className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm text-xs font-medium ${
//                                                   booking.Status === "1"
//                                                     ? "bg-green-200 text-green-900"
//                                                     : "bg-yellow-200 text-yellow-900"
//                                                 }`}
//                                               >
//                                                 <Info className="w-3 h-3" />
//                                                 {booking.Status === "1" ? "Confirmed" : "Pending"}
//                                               </span>
//                                             </td>
//                                             <td className="px-4 py-3 text-sm text-gray-700">
//                                               {booking.AirPricingInfo ? (
//                                                 <div className="flex flex-col gap-1">
//                                                   <span className="font-medium text-green-700">
//                                                     {booking.AirPricingInfo.TotalPrice}
//                                                   </span>
//                                                   <span className="text-xs text-gray-500">
//                                                     Base: {booking.AirPricingInfo.BasePrice}
//                                                   </span>
//                                                   <span className="text-xs text-gray-500">
//                                                     Tax: {booking.AirPricingInfo.Taxes}
//                                                   </span>
//                                                 </div>
//                                               ) : (
//                                                 <span className="text-gray-400 text-xs">No pricing info</span>
//                                               )}
//                                             </td>
//                                             <td className="px-4 py-3 text-sm">
//                                               <button
//                                                 onClick={() => openDetailsModal(booking)}
//                                                 className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded-sm text-xs"
//                                               >
//                                                 <Eye className="w-3 h-3" /> View Details
//                                               </button>
//                                             </td>
//                                           </tr>
//                                         ))}
//                                       </tbody>
//                                     </table>
//                                   </div>
//                                 </div>
//                               </td>
//                             </tr>
//                           )}
//                       </>
//                     )
//                   })
//                 )}
//               </tbody>
//             </table>
//           </div>
//       </div>

//       {/* Import PNR Modal */}
//       {importPNRModalOpen && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold text-slate-800">Import PNR</h2>
//               <button
//                 onClick={() => setImportPNRModalOpen(false)}
//                 className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
//               >
//                 <X className="w-5 h-5 text-slate-500" />
//               </button>
//             </div>
//             <form onSubmit={handleImportPNR} className="space-y-6">
//               <div>
//                 <label className="block text-sm font-medium text-slate-700 mb-1">
//                   Provider Locator Code
//                 </label>
//                 <input
//                   type="text"
//                   name="providerCode"
//                   value={pnrFormData.providerCode}
//                   onChange={handleInputChange}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                   placeholder="Enter Provider Locator Code / GDS PNR"
//                   maxLength={8}
//                 />
//               </div>              
//               <button
//                 type="submit"
//                 disabled={isLoading}
//                 className="w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all duration-300 flex items-center justify-center gap-2"
//               >
//                 <KeyRound className="w-5 h-5" />
//                 {isLoading ? "Importing..." : "IMPORT"}
//               </button>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* Response Modal */}
//       {responseModalOpen && responseData && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl max-h-[80vh] overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold text-slate-800">PNR Import Response</h2>
//               <button
//                 onClick={() => setResponseModalOpen(false)}
//                 className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
//               >
//                 <X className="w-5 h-5 text-slate-500" />
//               </button>
//             </div>
//             <div className="space-y-6">
//               {responseData["common_v52_0:ResponseMessage"] && (
//                 <div>
//                   <h3 className="text-lg font-semibold">Response Message</h3>
//                   <p><strong>Message:</strong> {responseData["common_v52_0:ResponseMessage"]._}</p>
//                   {responseData["common_v52_0:ResponseMessage"].Code && (
//                     <p><strong>Code:</strong> {responseData["common_v52_0:ResponseMessage"].Code}</p>
//                   )}
//                   {responseData["common_v52_0:ResponseMessage"].Type && (
//                     <p><strong>Type:</strong> {responseData["common_v52_0:ResponseMessage"].Type}</p>
//                   )}
//                   {responseData["common_v52_0:ResponseMessage"].ProviderCode && (
//                     <p><strong>Provider Code:</strong> {responseData["common_v52_0:ResponseMessage"].ProviderCode}</p>
//                   )}
//                 </div>
//               )}
//               {responseData["universal:UniversalRecord"] && (
//                 <div>
//                   <h3 className="text-lg font-semibold">Universal Record</h3>
//                   {responseData["universal:UniversalRecord"].LocatorCode && (
//                     <p><strong>Locator Code:</strong> {responseData["universal:UniversalRecord"].LocatorCode}</p>
//                   )}
//                   {responseData["universal:UniversalRecord"].Version && (
//                     <p><strong>Version:</strong> {responseData["universal:UniversalRecord"].Version}</p>
//                   )}
//                   {responseData["universal:UniversalRecord"].Status && (
//                     <p><strong>Status:</strong> {responseData["universal:UniversalRecord"].Status}</p>
//                   )}
//                   {responseData["universal:UniversalRecord"]["common_v52_0:BookingTraveler"] && (
//                     <div>
//                       <h4 className="text-md font-semibold mt-4">Travelers</h4>
//                       {responseData["universal:UniversalRecord"]["common_v52_0:BookingTraveler"].map(renderTravelerInfo)}
//                     </div>
//                   )}
//                   {responseData["universal:UniversalRecord"]["air:AirReservation"] && (
//                     <div>
//                       <h4 className="text-md font-semibold mt-4">Air Reservation</h4>
//                       {responseData["universal:UniversalRecord"]["air:AirReservation"].LocatorCode && (
//                         <p><strong>Locator Code:</strong> {responseData["universal:UniversalRecord"]["air:AirReservation"].LocatorCode}</p>
//                       )}
//                       {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirSegment"] && (
//                         <div>
//                           <h5 className="text-sm font-semibold mt-2">Flight Segments</h5>
//                           {renderFlightSegments(responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirSegment"])}
//                         </div>
//                       )}
//                       {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"] && (
//                         <div>
//                           <h5 className="text-sm font-semibold mt-2">Pricing Information</h5>
//                           {renderPricingInfo(responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"])}
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//               <button
//               onClick={() => handleSaveImportPNRTODatabase(false)}
//               className="mt-6 w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all duration-300"
//             >
//               Save
//             </button>
//             <button
//               onClick={() => setResponseModalOpen(false)}
//               className="mt-6 w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all duration-300"
//             >
//               Close
//             </button>
//           </div>
//         </div>
//       )}

//         {/* Booking Details Modal */}
//       {detailsModalOpen && selectedBooking && (
//         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
//           <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-6xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
//             {/* Modal Header */}
//             <div className="flex justify-between items-center mb-8 p-6 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl text-white">
//               <h2 className="text-2xl font-bold flex items-center gap-3">
//                 <Info className="w-6 h-6" />
//                 Booking Details #{selectedBooking?.LocatorCode}
//               </h2>
//               <button
//                 onClick={() => setDetailsModalOpen(false)}
//                 className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors duration-200"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             <div className="space-y-6">
//               {/* Booking Information */}
//               <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg" open>
//                 <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                   <Info className="w-5 h-5" />
//                   Booking Information
//                   <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                 </summary>
//                 <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">PNR</span>
//                     <p className="text-sm font-semibold text-slate-800">{selectedBooking?.LocatorCode}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</span>
//                     <p className="text-sm font-semibold text-slate-800">{selectedBooking?.Status}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Trace ID</span>
//                     <p className="text-sm text-slate-700">{selectedBooking?.TraceId || "N/A"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Transaction ID</span>
//                     <p className="text-sm text-slate-700">{selectedBooking?.TransactionId || "N/A"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Response Time</span>
//                     <p className="text-sm text-slate-700 flex items-center gap-1">
//                       <Clock className="w-3 h-3 text-indigo-500" />
//                       {selectedBooking?.ResponseTime || "N/A"} ms
//                     </p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Version</span>
//                     <p className="text-sm text-slate-700">{selectedBooking?.Version || "N/A"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Created At</span>
//                     <p className="text-sm text-slate-700">
//                       {new Date(selectedBooking?.createdAt).toLocaleString() || "N/A"}
//                     </p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Updated At</span>
//                     <p className="text-sm text-slate-700">
//                       {new Date(selectedBooking?.updatedAt).toLocaleString() || "N/A"}
//                     </p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Corporate Name</span>
//                     <p className="text-sm text-slate-700">{selectedBooking?.cooperateName || "N/A"}</p>
//                   </div>
//                   {selectedBooking?.ActionStatus && (
//                     <div className="space-y-1">
//                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Action Status</span>
//                       <p className="text-sm text-slate-700">
//                         {parseIfString(selectedBooking.ActionStatus).Type || "N/A"}
//                       </p>
//                     </div>
//                   )}
//                 </div>
//                 {Array.isArray(selectedBooking?.ResponseMessage) && selectedBooking.ResponseMessage.length > 0 && (
//                   <div className="mt-6 p-4 bg-indigo-50 rounded-xl">
//                     <span className="text-sm font-semibold text-indigo-700 flex items-center gap-2 mb-3">
//                       <MessageSquare className="w-4 h-4" />
//                       Response Messages
//                     </span>
//                     <ul className="space-y-2">
//                       {selectedBooking.ResponseMessage.map((msg, index) => (
//                         <li key={index} className="text-sm text-slate-700 bg-white p-3 rounded-lg">
//                           {msg._} (Code: {msg.Code}, Type: {msg.Type}, Provider: {msg.ProviderCode})
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}
//               </details>

//               {/* Provider Reservation Info */}
//               {selectedBooking?.ProviderReservationInfo && (
//                 <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                   <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                     <Info className="w-5 h-5" />
//                     Provider Reservation Info
//                     <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                   </summary>
//                   <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
//                     <div className="space-y-1">
//                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Provider Code</span>
//                       <p className="text-sm text-slate-700">
//                         {parseIfString(selectedBooking.ProviderReservationInfo).ProviderCode || "N/A"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Locator Code</span>
//                       <p className="text-sm text-slate-700">
//                         {parseIfString(selectedBooking.ProviderReservationInfo).LocatorCode || "N/A"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Create Date</span>
//                       <p className="text-sm text-slate-700">
//                         {new Date(parseIfString(selectedBooking.ProviderReservationInfo).CreateDate).toLocaleString() ||
//                           "N/A"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Owning PCC</span>
//                       <p className="text-sm text-slate-700">
//                         {parseIfString(selectedBooking.ProviderReservationInfo).OwningPCC || "N/A"}
//                       </p>
//                     </div>
//                   </div>
//                 </details>
//               )}

//               {/* Agency Info */}
//               {selectedBooking?.AgencyInfo?.["common_v52_0:AgentAction"] && (
//                 <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                   <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                     <User className="w-5 h-5" />
//                     Agency Information
//                     <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                   </summary>
//                   <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
//                     {Array.isArray(parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"]) ? (
//                       parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].map((action, index) => (
//                         <div key={index} className="space-y-1">
//                           <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
//                             Action {index + 1}
//                           </span>
//                           <p className="text-sm text-slate-700">
//                             {action.ActionType} by {action.AgentCode} at{" "}
//                             {new Date(action.EventTime).toLocaleString()}
//                           </p>
//                         </div>
//                       ))
//                     ) : (
//                       <div className="space-y-1">
//                         <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</span>
//                         <p className="text-sm text-slate-700">
//                           {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].ActionType} by{" "}
//                           {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].AgentCode} at{" "}
//                           {new Date(
//                             parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].EventTime,
//                           ).toLocaleString()}
//                         </p>
//                       </div>
//                     )}
//                   </div>
//                 </details>
//               )}

//               {/* Traveler Information */}
//               {Array.isArray(selectedBooking?.FlightTravellers) && selectedBooking.FlightTravellers.length > 0 && (
//                 <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg" open>
//                   <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                     <Users className="w-5 h-5" />
//                     Traveler Information
//                     <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                   </summary>
//                   <div className="mt-6 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-indigo-100">
//                       <thead className="bg-indigo-50">
//                         <tr>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Name
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Type
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Email
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Phone
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Address
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             SSR
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-indigo-50">
//                         {selectedBooking.FlightTravellers.map((traveler, index) => {
//                           const travelerName =
//                             typeof traveler.BookingTravelerName === "string"
//                               ? parseIfString(traveler.BookingTravelerName)
//                               : traveler.BookingTravelerName || {}
//                           const travelerAddress =
//                             typeof traveler.Address === "string"
//                               ? parseIfString(traveler.Address)
//                               : traveler.Address || {}
//                           const travelerSSR = Array.isArray(traveler.SSR) ? traveler.SSR : parseIfString(traveler.SSR)
//                           return (
//                             <tr key={traveler.id} className="hover:bg-indigo-50 transition-colors duration-200">
//                               <td className="px-4 py-3 text-sm text-slate-800 font-medium">
//                                 {travelerName.Prefix || ""} {travelerName.First || ""} {travelerName.Last || ""}
//                               </td>
//                               <td className="px-4 py-3 text-sm text-slate-700">{traveler.TravelerType}</td>
//                               <td className="px-4 py-3 text-sm text-slate-700">
//                                 {traveler.Email?.EmailID ||
//                                   (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : "N/A")}
//                               </td>
//                               <td className="px-4 py-3 text-sm text-slate-700">
//                                 {traveler.PhoneNumber?.Number ||
//                                   (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : "N/A")}
//                               </td>
//                               <td className="px-4 py-3 text-sm text-slate-700">
//                                 {travelerAddress["common_v52_0:AddressName"] ? (
//                                   <>
//                                     {travelerAddress["common_v52_0:AddressName"]},{" "}
//                                     {travelerAddress["common_v52_0:Street"]}, {travelerAddress["common_v52_0:City"]},{" "}
//                                     {travelerAddress["common_v52_0:State"]},{" "}
//                                     {travelerAddress["common_v52_0:PostalCode"]},{" "}
//                                     {travelerAddress["common_v52_0:Country"]}
//                                   </>
//                                 ) : (
//                                   "N/A"
//                                 )}
//                               </td>
//                               <td className="px-4 py-3 text-sm text-slate-700">
//                                 {Array.isArray(travelerSSR) && travelerSSR.length > 0 ? (
//                                   <ul className="space-y-1">
//                                     {travelerSSR.map((ssr, i) => (
//                                       <li key={i} className="text-xs bg-indigo-50 p-2 rounded">
//                                         {ssr.FreeText} (Status: {ssr.Status}, Carrier: {ssr.Carrier})
//                                       </li>
//                                     ))}
//                                   </ul>
//                                 ) : (
//                                   "N/A"
//                                 )}
//                               </td>
//                             </tr>
//                           )
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 </details>
//               )}

//               {/* Flight Segments */}
//               {Array.isArray(selectedBooking?.AirSegments) && selectedBooking.AirSegments.length > 0 && (
//                 <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                   <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                     <Plane className="w-5 h-5" />
//                     Flight Segments
//                     <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                   </summary>
//                   <div className="mt-6 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-indigo-100">
//                       <thead className="bg-indigo-50">
//                         <tr>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Flight
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Route
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Departure
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Arrival
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Details
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-indigo-50">
//                         {selectedBooking.AirSegments.map((segment, index) => {
//                           const flightDetails =
//                             typeof segment.FlightDetails === "string"
//                               ? parseIfString(segment.FlightDetails)
//                               : segment.FlightDetails || {}
//                           return (
//                             <tr key={segment.id} className="hover:bg-indigo-50 transition-colors duration-200">
//                               <td className="px-4 py-3 text-sm font-semibold text-slate-800">
//                                 {segment.Carrier} {segment.FlightNumber}
//                               </td>
//                               <td className="px-4 py-3 text-sm text-slate-700">
//                                 {segment.Origin} → {segment.Destination}
//                               </td>
//                               <td className="px-4 py-3 text-sm text-slate-700">
//                                 {new Date(segment.DepartureTime).toLocaleString()}
//                               </td>
//                               <td className="px-4 py-3 text-sm text-slate-700">
//                                 {new Date(segment.ArrivalTime).toLocaleString()}
//                               </td>
//                               <td className="px-4 py-3 text-sm text-slate-700">
//                                 <div className="space-y-1">
//                                   <div>Cabin: {segment.CabinClass}</div>
//                                   <div>Equipment: {segment.Equipment}</div>
//                                   <div>Status: {segment.Status}</div>
//                                   <div>Terminal: {flightDetails.OriginTerminal || "N/A"}</div>
//                                 </div>
//                               </td>
//                             </tr>
//                           )
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 </details>
//               )}

//               {/* Pricing Information */}
//               {Array.isArray(selectedBooking?.AirPricingInfos) && selectedBooking.AirPricingInfos.length > 0 && (
//                 <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                   <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                     <DollarSign className="w-5 h-5" />
//                     Pricing Information
//                     <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                   </summary>
//                   <div className="mt-6 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-indigo-100">
//                       <thead className="bg-indigo-50">
//                         <tr>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Total Price
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Base Price
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Taxes
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Refundable
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Latest Ticketing
//                           </th>
//                           <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
//                             Fare Basis
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-indigo-50">
//                         {selectedBooking.AirPricingInfos.map((pricing, index) => {
//                           const fareInfo = Array.isArray(pricing.FareInfo)
//                             ? pricing.FareInfo
//                             : parseIfString(pricing.FareInfo)
//                           return (
//                             <tr key={pricing.id} className="hover:bg-indigo-50 transition-colors duration-200">
//                               <td className="px-4 py-3 text-sm font-semibold text-green-600">{pricing.TotalPrice}</td>
//                               <td className="px-4 py-3 text-sm text-slate-700">{pricing.BasePrice}</td>
//                               <td className="px-4 py-3 text-sm text-slate-700">{pricing.Taxes}</td>
//                               <td className="px-4 py-3 text-sm text-slate-700">{pricing.Refundable || "N/A"}</td>
//                               <td className="px-4 py-3 text-sm text-slate-700">
//                                 {new Date(pricing.LatestTicketingTime).toLocaleString() || "N/A"}
//                               </td>
//                               <td className="px-4 py-3 text-sm text-slate-700">{fareInfo.FareBasis || "N/A"}</td>
//                             </tr>
//                           )
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                   {selectedBooking.AirPricingInfos[0]?.TaxInfo && (
//                     <div className="mt-6 p-4 bg-indigo-50 rounded-xl">
//                       <span className="text-sm font-semibold text-indigo-700 flex items-center gap-2 mb-3">
//                         <DollarSign className="w-4 h-4" />
//                         Tax Breakdown
//                       </span>
//                       <ul className="space-y-2">
//                         {Array.isArray(selectedBooking.AirPricingInfos[0].TaxInfo) &&
//                           selectedBooking.AirPricingInfos[0].TaxInfo.map((tax, index) => (
//                             <li key={index} className="text-sm text-slate-700 bg-white p-2 rounded">
//                               {tax.Category}: {tax.Amount}
//                             </li>
//                           ))}
//                       </ul>
//                     </div>
//                   )}
//                 </details>
//               )}

//               {/* General Remarks */}
//               {Array.isArray(selectedBooking?.GeneralRemark) && selectedBooking.GeneralRemark.length > 0 && (
//                 <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                   <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                     <MessageSquare className="w-5 h-5" />
//                     General Remarks
//                     <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                   </summary>
//                   <ul className="mt-6 space-y-3">
//                     {selectedBooking.GeneralRemark.map((remark, index) => (
//                       <li key={index} className="bg-indigo-50 p-4 rounded-xl text-sm text-slate-700">
//                         {remark["common_v52_0:RemarkData"] || remark.RemarkData || "N/A"} (Category:{" "}
//                         {remark.Category || "N/A"}, Created: {new Date(remark.CreateDate).toLocaleString() || "N/A"})
//                       </li>
//                     ))}
//                   </ul>
//                 </details>
//               )}

//               {/* Form of Payment */}
//               {selectedBooking?.FormOfPayment && (
//                 <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
//                   <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
//                     <CreditCard className="w-5 h-5" />
//                     Form of Payment
//                     <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
//                   </summary>
//                   <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
//                     <div className="space-y-1">
//                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</span>
//                       <p className="text-sm text-slate-700">
//                         {parseIfString(selectedBooking.FormOfPayment).Type || "N/A"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Card Type</span>
//                       <p className="text-sm text-slate-700">
//                         {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.Type || "N/A"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Card Number</span>
//                       <p className="text-sm text-slate-700">
//                         {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.Number || "N/A"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Expiry Date</span>
//                       <p className="text-sm text-slate-700">
//                         {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.ExpDate || "N/A"}
//                       </p>
//                     </div>
//                   </div>
//                 </details>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }

// export default CorporateImportPNR

  