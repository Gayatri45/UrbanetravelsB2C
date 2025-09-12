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
  const [refreshKey, setRefreshKey] = useState(0);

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

  useEffect(() => {
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");
    const key = staff.staffUniqueKey;
    if (!key) return;

    setStaffUniqueKey(key);
    setStaffId(staff.staffId);
    fetchSearchRequests(staff.staffId);
  }, [refreshKey]); // 🔥 will run again when refreshKey changes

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
      console.log(response.data.searchRequests)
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
    setResponseModalOpen(false)
    fetchSearchRequests(staffId);
    setRefreshKey((prev) => prev + 1);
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
      
      {/* Booking Details Modal */}
      {detailsModalOpen && selectedBooking && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-3">
          <div className="bg-white rounded-xl max-w-5xl w-full p-5 max-h-[85vh] overflow-y-auto border border-indigo-200">
            <div className="flex justify-between items-center mb-4 p-4 bg-indigo-600 text-white rounded-t-xl">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Info className="w-5 h-5" />
                Booking Details #{selectedBooking?.LocatorCode || 'N/A'}
              </h2>
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="p-1 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Booking Information */}
              <details className="bg-white rounded-lg border border-indigo-100 p-4" open>
                <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                  <Info className="w-4 h-4" /> Booking Information
                  <ChevronDown className="w-4 h-4 ml-auto" />
                </summary>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">PNR</span>
                    <p className="text-sm text-slate-800">{selectedBooking?.LocatorCode || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Status</span>
                    <p className="text-sm text-slate-800">{selectedBooking?.Status || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Trace ID</span>
                    <p className="text-sm text-slate-800">{selectedBooking?.TraceId || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Transaction ID</span>
                    <p className="text-sm text-slate-800">{selectedBooking?.TransactionId || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Response Time</span>
                    <p className="text-sm text-slate-800 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-indigo-500" />
                      {selectedBooking?.ResponseTime ? `${selectedBooking.ResponseTime} ms` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Version</span>
                    <p className="text-sm text-slate-800">{selectedBooking?.Version || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Created At</span>
                    <p className="text-sm text-slate-800">
                      {selectedBooking?.createdAt ? new Date(selectedBooking.createdAt).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Updated At</span>
                    <p className="text-sm text-slate-800">
                      {selectedBooking?.updatedAt ? new Date(selectedBooking.updatedAt).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Corporate Name</span>
                    <p className="text-sm text-slate-800">{selectedBooking?.cooperateName || 'N/A'}</p>
                  </div>
                  {selectedBooking?.ActionStatus && (
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Action Status</span>
                      <p className="text-sm text-slate-800">{parseIfString(selectedBooking.ActionStatus).Type || 'N/A'}</p>
                    </div>
                  )}
                </div>
                {Array.isArray(selectedBooking?.ResponseMessage) && selectedBooking.ResponseMessage.length > 0 && (
                  <div className="mt-4">
                    <span className="text-sm font-semibold text-indigo-700 flex items-center gap-2 mb-2">
                      <MessageSquare className="w-4 h-4" /> Response Messages
                    </span>
                    <ul className="space-y-2">
                      {selectedBooking.ResponseMessage.map((msg, index) => (
                        <li key={index} className="text-sm text-slate-700 bg-indigo-50 p-2 rounded">
                          {msg._ || 'No message'} (Code: {msg.Code || 'N/A'}, Type: {msg.Type || 'N/A'}, Provider: {msg.ProviderCode || 'N/A'})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </details>

              {/* Provider Reservation Info */}
              {selectedBooking?.ProviderReservationInfo && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Globe className="w-4 h-4" /> Provider Reservation Info
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Key</span>
                      <p className="text-sm text-slate-800">{selectedBooking.ProviderReservationInfo.Key || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Owning PCC</span>
                      <p className="text-sm text-slate-800">{selectedBooking.ProviderReservationInfo.OwningPCC || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Create Date</span>
                      <p className="text-sm text-slate-800">
                        {selectedBooking.ProviderReservationInfo.CreateDate ? new Date(selectedBooking.ProviderReservationInfo.CreateDate).toLocaleString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Locator Code</span>
                      <p className="text-sm text-slate-800">{selectedBooking.ProviderReservationInfo.LocatorCode || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Modified Date</span>
                      <p className="text-sm text-slate-800">
                        {selectedBooking.ProviderReservationInfo.ModifiedDate ? new Date(selectedBooking.ProviderReservationInfo.ModifiedDate).toLocaleString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Provider Code</span>
                      <p className="text-sm text-slate-800">{selectedBooking.ProviderReservationInfo.ProviderCode || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Host Create Date</span>
                      <p className="text-sm text-slate-800">{selectedBooking.ProviderReservationInfo.HostCreateDate || 'N/A'}</p>
                    </div>
                  </div>
                </details>
              )}

              {/* Agency Information */}
              {selectedBooking?.AgencyInfo && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <User className="w-4 h-4" /> Agency Information
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Array.isArray(parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"]) ? (
                      parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].map((action, index) => (
                        <div key={index}>
                          <span className="text-xs font-medium text-slate-600 uppercase">Action {index + 1}</span>
                          <p className="text-sm text-slate-800">
                            {action.ActionType || 'N/A'} by {action.AgentCode || 'N/A'} at{' '}
                            {action.EventTime ? new Date(action.EventTime).toLocaleString() : 'N/A'}
                          </p>
                          <p className="text-sm text-slate-800">Agency Code: {action.AgencyCode || 'N/A'}</p>
                          <p className="text-sm text-slate-800">Branch Code: {action.BranchCode || 'N/A'}</p>
                        </div>
                      ))
                    ) : (
                      <div>
                        <span className="text-xs font-medium text-slate-600 uppercase">Action</span>
                        <p className="text-sm text-slate-800">
                          {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"]?.ActionType || 'N/A'} by{' '}
                          {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"]?.AgentCode || 'N/A'} at{' '}
                          {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"]?.EventTime
                            ? new Date(parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].EventTime).toLocaleString()
                            : 'N/A'}
                        </p>
                        <p className="text-sm text-slate-800">Agency Code: {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"]?.AgencyCode || 'N/A'}</p>
                        <p className="text-sm text-slate-800">Branch Code: {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"]?.BranchCode || 'N/A'}</p>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Agency Contact Info */}
              {selectedBooking?.AgencyContactInfo && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <User className="w-4 h-4" /> Agency Contact Info
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"]?.length > 0 ? (
                      selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"].map((phone, index) => (
                        <div key={index}>
                          <span className="text-xs font-medium text-slate-600 uppercase">Phone {index + 1}</span>
                          <p className="text-sm text-slate-800">Type: {phone.Type || 'N/A'}</p>
                          <p className="text-sm text-slate-800">Number: {phone.Number || 'N/A'}</p>
                          <p className="text-sm text-slate-800">Location: {phone.Location || 'N/A'}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-800">No phone numbers available</p>
                    )}
                  </div>
                </details>
              )}

              {/* Traveler Information */}
              {selectedBooking?.FlightTravelersList?.length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4" open>
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Users className="w-4 h-4" /> Traveler Information
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Name</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Type</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Email</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Phone</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Address</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">SSRs</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.FlightTravelersList.map((traveler, index) => {
                          const travelerName = typeof traveler.BookingTravelerName === 'string' ? parseIfString(traveler.BookingTravelerName) : traveler.BookingTravelerName || {};
                          const travelerAddress = typeof traveler.Address === 'string' ? parseIfString(traveler.Address) : traveler.Address || {};
                          const travelerSSR = Array.isArray(traveler.TravelerSSRList) ? traveler.TravelerSSRList : parseIfString(traveler.TravelerSSRList) || [];
                          const travelerEmail = traveler.EmailID
                            ? Array.isArray(traveler.EmailID)
                              ? traveler.EmailID[0]
                              : traveler.EmailID
                            : traveler.Email
                            ? Array.isArray(traveler.Email)
                              ? traveler.Email[0]?.EmailID
                              : traveler.Email?.EmailID
                            : null;
                          const travelerPhone = traveler.PhoneNumber
                            ? Array.isArray(traveler.PhoneNumber)
                              ? traveler.PhoneNumber[0]?.Number
                              : traveler.PhoneNumber?.Number
                            : null;
                          return (
                            <tr key={index} className="hover:bg-indigo-50">
                              <td className="px-3 py-2 text-sm text-slate-800 font-medium">
                                {traveler?.Prefix || ''} {traveler.FirstName || travelerName.First || ''} {traveler.LastName || travelerName.Last || ''}
                              </td>
                              <td className="px-3 py-2 text-sm text-slate-800">{traveler.TravelerType || 'ADT'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">{travelerEmail?.EmailID || 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">{travelerPhone || 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">
                                {travelerAddress["common_v52_0:AddressName"] ? (
                                  <>
                                    {travelerAddress["common_v52_0:AddressName"]}, {travelerAddress["common_v52_0:Street"] || 'N/A'},{' '}
                                    {travelerAddress["common_v52_0:City"] || 'N/A'}, {travelerAddress["common_v52_0:State"] || 'N/A'},{' '}
                                    {travelerAddress["common_v52_0:PostalCode"] || 'N/A'}, {travelerAddress["common_v52_0:Country"] || 'N/A'}
                                  </>
                                ) : (
                                  'N/A'
                                )}
                              </td>
                              <td className="px-3 py-2 text-sm text-slate-800">
                                {travelerSSR.length > 0 ? (
                                  <ul className="space-y-1">
                                    {travelerSSR.map((ssr, i) => (
                                      <li key={i} className="text-xs bg-indigo-50 p-1 rounded">
                                        {ssr.FreeText || 'N/A'} (Status: {ssr.Status || 'N/A'}, Carrier: {ssr.Carrier || 'N/A'})
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  'N/A'
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}

              {/* Flight Segments */}
              {selectedBooking?.AirSegmentList?.length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Plane className="w-4 h-4" /> Flight Segments
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Flight</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Route</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Departure</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Arrival</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Details</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.AirSegmentList.map((segment, index) => {
                          const flightDetails = typeof segment.FlightDetails === 'string' ? parseIfString(segment.FlightDetails) : segment.FlightDetails || {};
                          return (
                            <tr key={index} className="hover:bg-indigo-50">
                              <td className="px-3 py-2 text-sm text-slate-800 font-medium">{segment.Carrier || 'N/A'} {segment.FlightNumber || 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">{segment.Origin || 'N/A'} → {segment.Destination || 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">{segment.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">{segment.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">
                                <div className="space-y-1">
                                  <div>Cabin: {segment.CabinClass || 'N/A'}</div>
                                  <div>Equipment: {segment.Equipment || 'N/A'}</div>
                                  <div>Status: {segment.Status || 'N/A'}</div>
                                  <div>Terminal: {flightDetails.OriginTerminal || 'N/A'}</div>
                                  <div>Travel Time: {segment.TravelTime || 'N/A'} min</div>
                                  <div>Class of Service: {segment.ClassOfService || 'N/A'}</div>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}

              {/* Pricing Information */}
              {selectedBooking?.AirPricingInfo?.length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <DollarSign className="w-4 h-4" /> Pricing Information
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Total Price</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Base Price</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Taxes</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Refundable</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Latest Ticketing</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Fare Basis</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.AirPricingInfo.map((pricing, index) => {
                          const fareInfo = Array.isArray(pricing.FareInfoList) ? pricing.FareInfoList : parseIfString(pricing.FareInfoList) || [];
                          const fareBasis = fareInfo[0]?.FareBasis || 'N/A';
                          return (
                            <tr key={index} className="hover:bg-indigo-50">
                              <td className="px-3 py-2 text-sm text-green-600 font-medium">{pricing.TotalPrice || 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">{pricing.BasePrice || 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">{pricing.Taxes || 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">{pricing.Refundable || 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">{pricing.LatestTicketingTime ? new Date(pricing.LatestTicketingTime).toLocaleString() : 'N/A'}</td>
                              <td className="px-3 py-2 text-sm text-slate-800">{fareBasis}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {selectedBooking.AirPricingInfo[0]?.TaxInfoList?.length > 0 && (
                    <div className="mt-3">
                      <span className="text-sm font-semibold text-indigo-700 flex items-center gap-2 mb-2">
                        <DollarSign className="w-4 h-4" /> Tax Breakdown
                      </span>
                      <ul className="space-y-2">
                        {selectedBooking.AirPricingInfo[0].TaxInfoList.map((tax, index) => (
                          <li key={index} className="text-sm text-slate-800 bg-indigo-50 p-2 rounded">
                            {tax.Category || 'N/A'}: {tax.Amount || 'N/A'}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </details>
              )}

              {/* General Remarks */}
              {selectedBooking?.GeneralRemark?.length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <MessageSquare className="w-4 h-4" /> General Remarks
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <ul className="mt-3 space-y-2">
                    {selectedBooking.GeneralRemark.map((remark, index) => (
                      <li key={index} className="text-sm text-slate-800 bg-indigo-50 p-2 rounded">
                        {remark["common_v52_0:RemarkData"] || remark.RemarkData || 'N/A'} (Category: {remark.Category || 'N/A'}, Created:{' '}
                        {remark.CreateDate ? new Date(remark.CreateDate).toLocaleString() : 'N/A'})
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              {/* Form of Payment */}
              {selectedBooking?.FormOfPayment && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <CreditCard className="w-4 h-4" /> Form of Payment
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Type</span>
                      <p className="text-sm text-slate-800">{parseIfString(selectedBooking.FormOfPayment).Type || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Card Type</span>
                      <p className="text-sm text-slate-800">{parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.Type || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Card Number</span>
                      <p className="text-sm text-slate-800">{parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.Number || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Expiry Date</span>
                      <p className="text-sm text-slate-800">{parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.ExpDate || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Reusable</span>
                      <p className="text-sm text-slate-800">{parseIfString(selectedBooking.FormOfPayment).Reusable || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Profile Key</span>
                      <p className="text-sm text-slate-800">{parseIfString(selectedBooking.FormOfPayment).ProfileKey || 'N/A'}</p>
                    </div>
                  </div>
                </details>
              )}

              {/* Ticket Information */}
              {selectedBooking?.TicketList?.length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Ticket className="w-4 h-4" /> Ticket Information
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Ticket Number</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Passenger</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Status</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.TicketList.map((ticket, index) => (
                          <tr key={index} className="hover:bg-indigo-50">
                            <td className="px-3 py-2 text-sm text-slate-800 font-medium">{ticket.TicketNumber || 'N/A'}</td>
                            <td className="px-3 py-2 text-sm text-slate-800">{ticket.FirstName || ''} {ticket.LastName || 'N/A'}</td>
                            <td className="px-3 py-2 text-sm text-slate-800">{ticket.Status === 'N' ? 'New' : (ticket.Status || 'N/A')}</td>
                            <td className="px-3 py-2 text-sm">
                              <button
                                onClick={() => {
                                  setSelectedTicket(ticket);
                                  setTicketModalOpen(true);
                                }}
                                className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded-sm text-xs"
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
              )}

              {/* SSRs List */}
              {selectedBooking?.SSRsList?.length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Info className="w-4 h-4" /> SSRs List
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <ul className="mt-3 space-y-2">
                    {selectedBooking.SSRsList.map((ssr, index) => (
                      <li key={index} className="text-sm text-slate-800 bg-indigo-50 p-2 rounded">
                        Type: {ssr.Type || 'N/A'}, Status: {ssr.Status || 'N/A'}, FreeText: {ssr.FreeText || 'N/A'}, Carrier: {ssr.Carrier || 'N/A'}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Ticket Modal */}
      {ticketModalOpen && selectedTicket && selectedBooking && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-3">
          <div className="bg-white rounded-xl max-w-4xl w-full p-5 max-h-[85vh] overflow-y-auto border border-indigo-200">
            <div className="flex justify-between items-center mb-4 p-4 bg-indigo-600 text-white rounded-t-xl">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Ticket className="w-5 h-5" /> E-Ticket #{selectedTicket.TicketNumber || 'N/A'}
              </h2>
              <button
                onClick={() => setTicketModalOpen(false)}
                className="p-1 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Passenger Details */}
              <section>
                <h3 className="text-base font-semibold text-indigo-700 mb-2">Passenger Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-indigo-50 p-3 rounded">
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Name</span>
                    <p className="text-sm text-slate-800 font-medium">{selectedTicket.FirstName || ''} {selectedTicket.LastName || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Ticket Number</span>
                    <p className="text-sm text-slate-800 font-medium">{selectedTicket.TicketNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Status</span>
                    <p className="text-sm text-slate-800 font-medium">{selectedTicket.Status === 'N' ? 'New' : (selectedTicket.Status || 'N/A')}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">PNR</span>
                    <p className="text-sm text-slate-800 font-medium">{selectedBooking.LocatorCode || 'N/A'}</p>
                  </div>
                </div>
              </section>

              {/* Flight Details */}
              {selectedBooking.AirSegmentList?.length > 0 && (
                <section>
                  <h3 className="text-base font-semibold text-indigo-700 mb-2">Flight Details</h3>
                  <div className="space-y-3">
                    {selectedBooking.AirSegmentList.map((segment, index) => (
                      <div key={index} className="bg-indigo-50 p-3 rounded">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <span className="text-xs font-medium text-slate-600 uppercase">Flight</span>
                            <p className="text-sm text-slate-800 font-medium">{segment.Carrier || 'N/A'} {segment.FlightNumber || 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-slate-600 uppercase">Route</span>
                            <p className="text-sm text-slate-800">{segment.Origin || 'N/A'} to {segment.Destination || 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-slate-600 uppercase">Departure</span>
                            <p className="text-sm text-slate-800">{segment.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-slate-600 uppercase">Arrival</span>
                            <p className="text-sm text-slate-800">{segment.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-slate-600 uppercase">Cabin Class</span>
                            <p className="text-sm text-slate-800">{segment.CabinClass || 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-slate-600 uppercase">Status</span>
                            <p className="text-sm text-slate-800">{segment.Status || 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-slate-600 uppercase">Equipment</span>
                            <p className="text-sm text-slate-800">{segment.Equipment || 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-slate-600 uppercase">Terminal</span>
                            <p className="text-sm text-slate-800">{segment.FlightDetails?.OriginTerminal || 'N/A'}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Pricing Details */}
              {selectedBooking.AirPricingInfo?.length > 0 && (
                <section>
                  <h3 className="text-base font-semibold text-indigo-700 mb-2">Pricing Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-indigo-50 p-3 rounded">
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Total Price</span>
                      <p className="text-sm text-green-600 font-medium">{selectedBooking.AirPricingInfo[0].TotalPrice || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Base Price</span>
                      <p className="text-sm text-slate-800">{selectedBooking.AirPricingInfo[0].BasePrice || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Taxes</span>
                      <p className="text-sm text-slate-800">{selectedBooking.AirPricingInfo[0].Taxes || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Refundable</span>
                      <p className="text-sm text-slate-800">{selectedBooking.AirPricingInfo[0].Refundable || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Latest Ticketing</span>
                      <p className="text-sm text-slate-800">{selectedBooking.AirPricingInfo[0].LatestTicketingTime ? new Date(selectedBooking.AirPricingInfo[0].LatestTicketingTime).toLocaleString() : 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-600 uppercase">Fare Basis</span>
                      <p className="text-sm text-slate-800">{selectedBooking.AirPricingInfo[0].FareInfoList?.[0]?.FareBasis || 'N/A'}</p>
                    </div>
                  </div>
                </section>
              )}

              {/* Additional Information */}
              <section>
                <h3 className="text-base font-semibold text-indigo-700 mb-2">Additional Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-indigo-50 p-3 rounded">
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Booking Created At</span>
                    <p className="text-sm text-slate-800">{selectedBooking.createdAt ? new Date(selectedBooking.createdAt).toLocaleString() : 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-600 uppercase">Agency</span>
                    <p className="text-sm text-slate-800">{selectedBooking.orgName || 'N/A'}</p>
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

      {responseModalOpen && responseData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-5xl w-full p-4 max-h-[90vh] overflow-y-auto border border-indigo-100">
            <div className="flex justify-between items-center mb-4 p-4 bg-indigo-600 text-white rounded-t-lg">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Info className="w-5 h-5" />
                PNR Import Response
              </h2>
              <button
                onClick={() => setResponseModalOpen(false)}
                className="p-1 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Response Messages */}
              {/* {responseData["common_v52_0:ResponseMessage"] && Array.isArray(responseData["common_v52_0:ResponseMessage"]) && responseData["common_v52_0:ResponseMessage"].length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4" open>
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <MessageSquare className="w-4 h-4" /> Response Messages
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3">
                    <ul className="space-y-2">
                      {responseData["common_v52_0:ResponseMessage"].map((msg, index) => (
                        <li key={index} className="text-sm text-slate-700 bg-indigo-50 p-2 rounded">
                          {msg._} (Code: {msg.Code}, Type: {msg.Type}, Provider: {msg.ProviderCode})
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              )} */}

              {/* Universal Record */}
              {/* {responseData["universal:UniversalRecord"] && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4" open>
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Globe className="w-4 h-4" /> Universal Record
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Locator Code</span>
                      <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"].LocatorCode}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Version</span>
                      <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"].Version}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Status</span>
                      <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"].Status}</p>
                    </div>
                  </div>
                </details>
              )} */}

              {/* Booking Travelers */}
              {/* {responseData["universal:UniversalRecord"]?.["common_v52_0:BookingTraveler"] && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4" open>
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Users className="w-4 h-4" /> Booking Travelers
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Name</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Email</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">SSRs</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {Array.isArray(responseData["universal:UniversalRecord"]["common_v52_0:BookingTraveler"]) 
                          ? responseData["universal:UniversalRecord"]["common_v52_0:BookingTraveler"].map((traveler, index) => (
                              <tr key={index} className="hover:bg-indigo-50 transition-colors">
                                <td className="px-3 py-2 text-sm text-slate-800 font-medium">
                                  {traveler["common_v52_0:BookingTravelerName"].First} {traveler["common_v52_0:BookingTravelerName"].Last}
                                </td>
                                <td className="px-3 py-2 text-sm text-slate-700">
                                  {/* {traveler["common_v52_0:Email"].EmailID} 
                                </td>
                                <td className="px-3 py-2 text-sm text-slate-700">
                                  {Array.isArray(traveler["common_v52_0:SSR"]) && traveler["common_v52_0:SSR"].length > 0 ? (
                                    <ul className="space-y-1">
                                      {traveler["common_v52_0:SSR"].map((ssr, i) => (
                                        <li key={i} className="text-xs bg-indigo-50 p-1 rounded">
                                          {ssr.Type}: {ssr.FreeText} (Status: {ssr.Status}, Carrier: {ssr.Carrier})
                                        </li>
                                      ))}
                                    </ul>
                                  ) : "N/A"}
                                </td>
                              </tr>
                            ))
                          : <tr><td colSpan="3" className="px-3 py-2 text-sm text-slate-700">No traveler data</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </details>
              )} */}

              {/* OSI */}
              {/* {responseData["universal:UniversalRecord"]?.["common_v52_0:OSI"] && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Info className="w-4 h-4" /> OSI
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3">
                    <ul className="space-y-2">
                      {responseData["universal:UniversalRecord"]["common_v52_0:OSI"].map((osi, index) => (
                        <li key={index} className="text-sm text-slate-700 bg-indigo-50 p-2 rounded">
                          Carrier: {osi.Carrier}, Text: {osi.Text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              )} */}

              {/* Action Status */}
              {/* {responseData["universal:UniversalRecord"]?.["common_v52_0:ActionStatus"] && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Info className="w-4 h-4" /> Action Status
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Type</span>
                      <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["common_v52_0:ActionStatus"].Type}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Remark</span>
                      <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["common_v52_0:ActionStatus"]["common_v52_0:Remark"]}</p>
                    </div>
                  </div>
                </details>
              )} */}

              {/* Provider Reservation Info */}
              {/* {responseData["universal:UniversalRecord"]?.["universal:ProviderReservationInfo"] && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Info className="w-4 h-4" /> Provider Reservation Info
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Provider Code</span>
                      <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["universal:ProviderReservationInfo"].ProviderCode}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Locator Code</span>
                      <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["universal:ProviderReservationInfo"].LocatorCode}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Create Date</span>
                      <p className="text-sm text-slate-800">{new Date(responseData["universal:UniversalRecord"]["universal:ProviderReservationInfo"].CreateDate).toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Modified Date</span>
                      <p className="text-sm text-slate-800">{new Date(responseData["universal:UniversalRecord"]["universal:ProviderReservationInfo"].ModifiedDate).toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Host Create Date</span>
                      <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["universal:ProviderReservationInfo"].HostCreateDate}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Owning PCC</span>
                      <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["universal:ProviderReservationInfo"].OwningPCC}</p>
                    </div>
                  </div>
                </details>
              )} */}

              {/* Air Reservation */}
              {responseData["universal:UniversalRecord"]?.["air:AirReservation"] && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4" open>
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Plane className="w-4 h-4" /> Air Reservation
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Locator Code</span>
                      <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["air:AirReservation"].LocatorCode}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Create Date</span>
                      <p className="text-sm text-slate-800">{new Date(responseData["universal:UniversalRecord"]["air:AirReservation"].CreateDate).toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Modified Date</span>
                      <p className="text-sm text-slate-800">{new Date(responseData["universal:UniversalRecord"]["air:AirReservation"].ModifiedDate).toLocaleString()}</p>
                    </div>
                  </div>
                  {/* Document Info */}
                  {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:DocumentInfo"] && (
                    <div className="mt-4">
                      <h3 className="text-sm font-semibold text-indigo-600 mb-2">Document Info</h3>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-indigo-100">
                          <thead className="bg-indigo-50">
                            <tr>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Ticket Number</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Status</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Passenger</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-indigo-50">
                            {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:DocumentInfo"]["air:TicketInfo"].map((ticket, index) => (
                              <tr key={index}>
                                <td className="px-3 py-2 text-sm text-slate-700">{ticket.Number}</td>
                                <td className="px-3 py-2 text-sm text-slate-700">{ticket.Status}</td>
                                <td className="px-3 py-2 text-sm text-slate-700">{ticket["common_v52_0:Name"].First} {ticket["common_v52_0:Name"].Last}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  {/* Air Segments */}
                  {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirSegment"] && (
                    <div className="mt-4">
                      <h3 className="text-sm font-semibold text-indigo-600 mb-2">Air Segments</h3>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-indigo-100">
                          <thead className="bg-indigo-50">
                            <tr>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Flight</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Route</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Departure</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Arrival</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Duration</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Class</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-indigo-50">
                            {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirSegment"].map((segment, index) => (
                              <tr key={index}>
                                <td className="px-3 py-2 text-sm text-slate-700">{segment.Carrier} {segment.FlightNumber}</td>
                                <td className="px-3 py-2 text-sm text-slate-700">{segment.Origin} to {segment.Destination}</td>
                                <td className="px-3 py-2 text-sm text-slate-700">{new Date(segment.DepartureTime).toLocaleString()}</td>
                                <td className="px-3 py-2 text-sm text-slate-700">{new Date(segment.ArrivalTime).toLocaleString()}</td>
                                <td className="px-3 py-2 text-sm text-slate-700">{segment.TravelTime} min</td>
                                <td className="px-3 py-2 text-sm text-slate-700">{segment.ClassOfService}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  {/* Air Pricing Info */}
                  {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"] && (
                    <div className="mt-4">
                      <h3 className="text-sm font-semibold text-indigo-600 mb-2">Air Pricing Info</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Total Price</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"].TotalPrice}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Base Price</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"].BasePrice}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Taxes</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"].Taxes}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Fare Calc</span>
                          {/* <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"].air FareCalc}</p> */}
                          <p className="text-sm text-slate-800">
                            {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"]["air:FareCalc"]}
                          </p>
                        </div>
                      </div>
                      {/* Fare Info */}
                      {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"]["air:FareInfo"] && (
                        <div className="mt-4">
                          <h4 className="text-sm font-semibold text-indigo-600 mb-2">Fare Info</h4>
                          <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-indigo-100">
                              <thead className="bg-indigo-50">
                                <tr>
                                  <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Origin</th>
                                  <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Destination</th>
                                  <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Fare Basis</th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-indigo-50">
                                {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"]["air:FareInfo"].map((fare, index) => (
                                  <tr key={index}>
                                    <td className="px-3 py-2 text-sm text-slate-700">{fare.Origin}</td>
                                    <td className="px-3 py-2 text-sm text-slate-700">{fare.Destination}</td>
                                    <td className="px-3 py-2 text-sm text-slate-700">{fare.FareBasis}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                      {/* Tax Info */}
                      {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"]["air:TaxInfo"] && (
                        <div className="mt-4">
                          <h4 className="text-sm font-semibold text-indigo-600 mb-2">Tax Info</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"]["air:TaxInfo"].map((tax, index) => (
                              <div key={index}>
                                <span className="text-xs font-semibold text-slate-600 uppercase">{tax.Category}</span>
                                <p className="text-sm text-slate-800">{tax.Amount}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {/* Payment */}
                  {/* {responseData["universal:UniversalRecord"]["air:AirReservation"]["common_v52_0:Payment"] && (
                    <div className="mt-4">
                      <h3 className="text-sm font-semibold text-indigo-600 mb-2">Payment</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Type</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["air:AirReservation"]["common_v52_0:Payment"].Type}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Amount</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["air:AirReservation"]["common_v52_0:Payment"].Amount}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Approximate Amount</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["air:AirReservation"]["common_v52_0:Payment"].ApproximateAmount}</p>
                        </div>
                      </div>
                    </div>
                  )} */}
                  {/* Ticketing Modifiers */}
                  {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:TicketingModifiers"] && (
                    <div className="mt-4">
                      <h3 className="text-sm font-semibold text-indigo-600 mb-2">Ticketing Modifiers</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Plating Carrier</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["air:AirReservation"]["air:TicketingModifiers"].PlatingCarrier}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Issue Electronic Ticket</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["air:AirReservation"]["air:TicketingModifiers"]["air:DocumentSelect"].IssueElectronicTicket}</p>
                        </div>
                      </div>
                    </div>
                  )}                 
                  {/* Passive Reservation */}
                  {/* {responseData["universal:UniversalRecord"]["passive:PassiveReservation"] && (
                    <details className="bg-white rounded-lg border border-indigo-100 p-4">
                      <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                        <FileText className="w-4 h-4" /> Passive Reservation
                        <ChevronDown className="w-4 h-4 ml-auto" />
                      </summary>
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Locator Code</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["passive:PassiveReservation"].LocatorCode}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Create Date</span>
                          <p className="text-sm text-slate-800">{new Date(responseData["universal:UniversalRecord"]["passive:PassiveReservation"].CreateDate).toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Modified Date</span>
                          <p className="text-sm text-slate-800">{new Date(responseData["universal:UniversalRecord"]["passive:PassiveReservation"].ModifiedDate).toLocaleString()}</p>
                        </div>
                      </div>
                      {/* Passive Segment 
                      {responseData["universal:UniversalRecord"]["passive:PassiveReservation"]["passive:PassiveSegment"] && (
                        <div className="mt-4">
                          <h3 className="text-sm font-semibold text-indigo-600 mb-2">Passive Segment</h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <span className="text-xs font-semibold text-slate-600 uppercase">Segment Type</span>
                              <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["passive:PassiveReservation"]["passive:PassiveSegment"].SegmentType}</p>
                            </div>
                            <div>
                              <span className="text-xs font-semibold text-slate-600 uppercase">Status</span>
                              <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["passive:PassiveReservation"]["passive:PassiveSegment"].Status}</p>
                            </div>
                            <div>
                              <span className="text-xs font-semibold text-slate-600 uppercase">Supplier Code</span>
                              <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["passive:PassiveReservation"]["passive:PassiveSegment"].SupplierCode}</p>
                            </div>
                            <div>
                              <span className="text-xs font-semibold text-slate-600 uppercase">Start Date</span>
                              <p className="text-sm text-slate-800">{new Date(responseData["universal:UniversalRecord"]["passive:PassiveReservation"]["passive:PassiveSegment"].StartDate).toLocaleString()}</p>
                            </div>
                          </div>
                        </div>
                      )}
                      {/* Passive Remark 
                      {responseData["universal:UniversalRecord"]["passive:PassiveReservation"]["passive:PassiveRemark"] && (
                        <div className="mt-4">
                          <h3 className="text-sm font-semibold text-indigo-600 mb-2">Passive Remark</h3>
                          <p className="text-sm text-slate-700">{responseData["universal:UniversalRecord"]["passive:PassiveReservation"]["passive:PassiveRemark"].passive.Text}</p>
                        </div>
                      )}
                    </details>
                  )} */}
                  {/* General Remarks */}
                  {responseData["universal:UniversalRecord"]["common_v52_0:GeneralRemark"] && (
                    <details className="bg-white rounded-lg border border-indigo-100 p-4">
                      <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                        <MessageSquare className="w-4 h-4" /> General Remarks
                        <ChevronDown className="w-4 h-4 ml-auto" />
                      </summary>
                      <div className="mt-3">
                        <ul className="space-y-2">
                          {responseData["universal:UniversalRecord"]["common_v52_0:GeneralRemark"].map((remark, index) => (
                            <li key={index} className="text-sm text-slate-700 bg-indigo-50 p-2 rounded">
                              {remark["common_v52_0:RemarkData"]} (Category: {remark.Category}, Type: {remark.TypeInGds}, Supplier: {remark.SupplierCode})
                            </li>
                          ))}
                        </ul>
                      </div>
                    </details>
                  )}
                  {/* Agency Info */}
                  {responseData["universal:UniversalRecord"]["common_v52_0:AgencyInfo"] && (
                    <details className="bg-white rounded-lg border border-indigo-100 p-4">
                      <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                        <User className="w-4 h-4" /> Agency Info
                        <ChevronDown className="w-4 h-4 ml-auto" />
                      </summary>
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {responseData["universal:UniversalRecord"]["common_v52_0:AgencyInfo"]["common_v52_0:AgentAction"].map((action, index) => (
                          <div key={index}>
                            <span className="text-xs font-semibold text-slate-600 uppercase">Action {index + 1}</span>
                            <p className="text-sm text-slate-800">
                              {action.ActionType} by {action.AgentCode} at {new Date(action.EventTime).toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
                  {/* Agency Contact Info */}
                  {responseData["universal:UniversalRecord"]["common_v52_0:AgencyContactInfo"] && (
                    <details className="bg-white rounded-lg border border-indigo-100 p-4">
                      <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                        <User className="w-4 h-4" /> Agency Contact Info
                        <ChevronDown className="w-4 h-4 ml-auto" />
                      </summary>
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Number</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["common_v52_0:AgencyContactInfo"]["common_v52_0:PhoneNumber"].Number}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Location</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["common_v52_0:AgencyContactInfo"]["common_v52_0:PhoneNumber"].Location}</p>
                        </div>
                      </div>
                    </details>
                  )}
                  {/* SSR */}
                  {responseData["universal:UniversalRecord"]["common_v52_0:SSR"] && (
                    <details className="bg-white rounded-lg border border-indigo-100 p-4">
                      <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                        <Info className="w-4 h-4" /> SSR
                        <ChevronDown className="w-4 h-4 ml-auto" />
                      </summary>
                      <div className="mt-3">
                        <ul className="space-y-2">
                          {responseData["universal:UniversalRecord"]["common_v52_0:SSR"].map((ssr, index) => (
                            <li key={index} className="text-sm text-slate-700 bg-indigo-50 p-2 rounded">
                              Type: {ssr.Type}, FreeText: {ssr.FreeText}, Status: {ssr.Status}, Carrier: {ssr.Carrier}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </details>
                  )}
                  {/* Form of Payment */}
                  {responseData["universal:UniversalRecord"]["common_v52_0:FormOfPayment"] && (
                    <details className="bg-white rounded-lg border border-indigo-100 p-4">
                      <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                        <CreditCard className="w-4 h-4" /> Form of Payment
                        <ChevronDown className="w-4 h-4 ml-auto" />
                      </summary>
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Type</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["common_v52_0:FormOfPayment"].Type}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Reusable</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["common_v52_0:FormOfPayment"].Reusable}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Profile Key</span>
                          <p className="text-sm text-slate-800">{responseData["universal:UniversalRecord"]["common_v52_0:FormOfPayment"].ProfileKey}</p>
                        </div>
                      </div>
                    </details>
                  )}
              
                  <div className="flex gap-4 mt-6">
                    <button
                      onClick={handleSaveImportPNRTODatabase}
                      className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-medium"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setResponseModalOpen(false)}
                      className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-all font-medium"
                    >
                      Close
                    </button>
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CorporateImportPNR

