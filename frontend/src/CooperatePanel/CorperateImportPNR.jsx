"use client"

import { useState, useEffect, useRef } from "react"
import { Plus, X, KeyRound, BookOpen, AlertCircle, Info, User, MapPin, DollarSign, Plane, CreditCard, MessageSquare, ChevronDown, Download, EyeOff, Mail, PlaneTakeoff, Ticket, Hash, Eye, Sparkles, Clock, Users, Globe, FileText, EllipsisVertical } from "lucide-react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "react-hot-toast"
import { importPNR, saveSearchRequest, saveCreateReservation, airportsCityCodeByCity, updateSearchRequest } from "../api/api"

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
  const [openMenu, setOpenMenu] = useState(null)
  const menuRef = useRef(null)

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

      const response = await axios.get(`http://192.168.1.6:3000/api/importbookings/staff/${staffId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
        },
        withCredentials: true,
      })
      setSearchRequests(response.data.searchRequests || [])
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load search requests.")
      toast.error(err.response?.data?.error || "Failed to load search requests.")
      if (err.response?.status === 401) {
        localStorage.removeItem("cooperateInfo")
        localStorage.removeItem("userRole")
        navigate("/cooperate", { replace: true })
      }
    } finally {
      setLoading(false)
    }
  }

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
        return value || []
      }
    }
    return value || []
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
    return segments.map((segment, index) => (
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
    const AirReservation = responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['air:AirReservation']
    const BookingTraveler = responseSaveData?.UniversalRecordImportRsp?.['universal:UniversalRecord']?.['common_v52_0:BookingTraveler']
    const AirSegment = AirReservation?.['air:AirSegment']
    const segments = Array.isArray(AirSegment) ? AirSegment : [AirSegment]
    let adults = 0
    let children = 0
    let infants = 0
    BookingTraveler.forEach(traveler => {
      switch (traveler.TravelerType) {
        case "ADT":
          adults++
          break
        case "CNN":
        case "CHD":
          children++
          break
        case "INF":
          infants++
          break
      }
    })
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
    const reservationData = {
      responseSaveData,
      IsImportPNR: true,
    }
    const saveResponse = await saveCreateReservation(reservationData)
    const flightBookingIds = []
    const locatorCodes = []
    const airlineLocatorCodes = []
    const gdsLocatorCodes = []
    flightBookingIds.push(saveResponse?.data?.flightBookingId)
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
    const updateSearchRequestResp = await updateSearchRequest(reqData)
  }

  const handleAddMarkUp = (searchRequestId) => {
    console.log("searchRequestId", searchRequestId);
    const url = `/cooperate/importPNR/addMarkUp/${searchRequestId}`;
    window.open(url, "_blank"); // ✅ opens in new tab
  };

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
                    <MapPin className="w-3 h-3 text-blue-700" /> Origin
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-green-700" /> Destination
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3 text-blue-700" /> Passengers
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <PlaneTakeoff className="w-3 h-3 text-green-700" /> Trip Type
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Ticket className="w-3 h-3 text-blue-700" /> Travel Type
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Plane className="w-3 h-3 text-green-700" />
                    <span>Class</span>
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Hash className="w-3 h-3 text-blue-700" /> Airline PNR
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                  <div className="flex items-center gap-1">
                    <Hash className="w-3 h-3 text-green-700" /> GDS PNR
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
                      destinationList = parsedList.map((sector) => sector.destination).filter(Boolean)
                      originList = parsedList.map((sector) => sector.origin).filter(Boolean)
                    }
                  } catch (e) {
                    console.error("Error parsing sector details:", e)
                  }

                  return (
                    <>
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
                            {originList.join(", ") || "N/A"}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          <div className="flex items-center gap-1">
                            <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                            {destinationList.join(", ") || "N/A"}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          <div className="flex items-center gap-1">
                            <Users className="w-3 h-3 text-blue-700" />
                            <span className="font-medium">{log.adults + log.children + log.infants}</span>
                            <span className="text-xs text-gray-500">
                              ({log.adults}A {log.children}C {log.infants}I)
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
                            {(log.tripType || "").toUpperCase()}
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
                            {log.isInternationalTrip ? "INTERNATIONAL" : "DOMESTIC"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          <span className="inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium bg-gray-200 text-gray-900">
                            {log.bookingClass}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-mono text-gray-900">
                          <div className="flex flex-col gap-1">
                            {log.airlineLocatorCodes?.map((code, index) => (
                              <span
                                key={index}
                                className="bg-blue-100 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium"
                              >
                                {code}
                              </span>
                            )) || <span className="text-gray-400">N/A</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm font-mono text-gray-900">
                          <div className="flex flex-col gap-1">
                            {log.gdsLocatorCodes?.map((code, index) => (
                              <span
                                key={index}
                                className="bg-green-100 text-green-900 px-2 py-1 rounded-sm text-xs font-medium"
                              >
                                {code}
                              </span>
                            )) || <span className="text-gray-400">N/A</span>}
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
                                          <td className="px-4 py-3 text-sm font-mono text-gray-900">
                                            <div className="flex items-center gap-1">
                                              <Hash className="w-3 h-3 text-blue-700" />
                                              <span className="bg-blue-200 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium">
                                                {booking.LocatorCode}
                                              </span>
                                            </div>
                                          </td>
                                          <td className="px-4 py-3 text-sm text-gray-700">
                                            <div className="flex items-center gap-1">
                                              <Users className="w-3 h-3 text-green-700" />
                                              <span className="font-medium">
                                                {booking.FlightTravelersList?.length || 0}
                                              </span>
                                            </div>
                                          </td>
                                          <td className="px-4 py-3 text-sm text-gray-700">
                                            <div className="flex items-center gap-1">
                                              <Plane className="w-3 h-3 text-blue-700" />
                                              <span className="font-medium">
                                                {booking.AirSegmentList?.length || 0} segments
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
                                              {booking.Status === "1" ? "Confirmed" : "Pending"}
                                            </span>
                                          </td>
                                          <td className="px-4 py-3 text-sm text-gray-700">
                                            {booking.AirPricingInfo ? (
                                              <div className="flex flex-col gap-1">
                                                <span className="font-medium text-green-700">
                                                  {booking.AirPricingInfo.TotalPrice}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                  Base: {booking.AirPricingInfo.BasePrice}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                  Tax: {booking.AirPricingInfo.Taxes}
                                                </span>
                                              </div>
                                            ) : (
                                              <span className="text-gray-400 text-xs">No pricing info</span>
                                            )}
                                          </td>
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
                    </>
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
              {responseData["common_v52_0:ResponseMessage"] && (
                <div>
                  <h3 className="text-lg font-semibold">Response Message</h3>
                  <p><strong>Message:</strong> {responseData["common_v52_0:ResponseMessage"]._}</p>
                  {responseData["common_v52_0:ResponseMessage"].Code && (
                    <p><strong>Code:</strong> {responseData["common_v52_0:ResponseMessage"].Code}</p>
                  )}
                  {responseData["common_v52_0:ResponseMessage"].Type && (
                    <p><strong>Type:</strong> {responseData["common_v52_0:ResponseMessage"].Type}</p>
                  )}
                  {responseData["common_v52_0:ResponseMessage"].ProviderCode && (
                    <p><strong>Provider Code:</strong> {responseData["common_v52_0:ResponseMessage"].ProviderCode}</p>
                  )}
                </div>
              )}
              {responseData["universal:UniversalRecord"] && (
                <div>
                  <h3 className="text-lg font-semibold">Universal Record</h3>
                  {responseData["universal:UniversalRecord"].LocatorCode && (
                    <p><strong>Locator Code:</strong> {responseData["universal:UniversalRecord"].LocatorCode}</p>
                  )}
                  {responseData["universal:UniversalRecord"].Version && (
                    <p><strong>Version:</strong> {responseData["universal:UniversalRecord"].Version}</p>
                  )}
                  {responseData["universal:UniversalRecord"].Status && (
                    <p><strong>Status:</strong> {responseData["universal:UniversalRecord"].Status}</p>
                  )}
                  {responseData["universal:UniversalRecord"]["common_v52_0:BookingTraveler"] && (
                    <div>
                      <h4 className="text-md font-semibold mt-4">Travelers</h4>
                      {responseData["universal:UniversalRecord"]["common_v52_0:BookingTraveler"].map(renderTravelerInfo)}
                    </div>
                  )}
                  {responseData["universal:UniversalRecord"]["air:AirReservation"] && (
                    <div>
                      <h4 className="text-md font-semibold mt-4">Air Reservation</h4>
                      {responseData["universal:UniversalRecord"]["air:AirReservation"].LocatorCode && (
                        <p><strong>Locator Code:</strong> {responseData["universal:UniversalRecord"]["air:AirReservation"].LocatorCode}</p>
                      )}
                      {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirSegment"] && (
                        <div>
                          <h5 className="text-sm font-semibold mt-2">Flight Segments</h5>
                          {renderFlightSegments(responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirSegment"])}
                        </div>
                      )}
                      {responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"] && (
                        <div>
                          <h5 className="text-sm font-semibold mt-2">Pricing Information</h5>
                          {renderPricingInfo(responseData["universal:UniversalRecord"]["air:AirReservation"]["air:AirPricingInfo"])}
                        </div>
                      )}
                    </div>
                  )}
                </div>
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
                Booking Details #{selectedBooking?.LocatorCode}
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
                    <p className="text-sm font-semibold text-slate-800">{selectedBooking?.LocatorCode}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</span>
                    <p className="text-sm font-semibold text-slate-800">{selectedBooking?.Status}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Trace ID</span>
                    <p className="text-sm text-slate-700">{selectedBooking?.TraceId || "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Transaction ID</span>
                    <p className="text-sm text-slate-700">{selectedBooking?.TransactionId || "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Response Time</span>
                    <p className="text-sm text-slate-700 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-indigo-500" />
                      {selectedBooking?.ResponseTime || "N/A"} ms
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Version</span>
                    <p className="text-sm text-slate-700">{selectedBooking?.Version || "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Created At</span>
                    <p className="text-sm text-slate-700">
                      {new Date(selectedBooking?.createdAt).toLocaleString() || "N/A"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Updated At</span>
                    <p className="text-sm text-slate-700">
                      {new Date(selectedBooking?.updatedAt).toLocaleString() || "N/A"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Corporate Name</span>
                    <p className="text-sm text-slate-700">{selectedBooking?.cooperateName || "N/A"}</p>
                  </div>
                  {selectedBooking?.ActionStatus && (
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Action Status</span>
                      <p className="text-sm text-slate-700">
                        {parseIfString(selectedBooking.ActionStatus).Type || "N/A"}
                      </p>
                    </div>
                  )}
                </div>
                {Array.isArray(selectedBooking?.ResponseMessage) && selectedBooking.ResponseMessage.length > 0 && (
                  <div className="mt-6 p-4 bg-indigo-50 rounded-xl">
                    <span className="text-sm font-semibold text-indigo-700 flex items-center gap-2 mb-3">
                      <MessageSquare className="w-4 h-4" />
                      Response Messages
                    </span>
                    <ul className="space-y-2">
                      {selectedBooking.ResponseMessage.map((msg, index) => (
                        <li key={index} className="text-sm text-slate-700 bg-white p-3 rounded-lg">
                          {msg._} (Code: {msg.Code}, Type: {msg.Type}, Provider: {msg.ProviderCode})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </details>

              {selectedBooking?.ProviderReservationInfo && (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <Info className="w-5 h-5" />
                    Provider Reservation Info
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <div className="ed-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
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
                              {action.ActionType} by {action.AgentCode} at{" "}
                              {new Date(action.EventTime).toLocaleString()}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</span>
                          <p className="text-sm text-slate-700">
                            {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].ActionType} by{" "}
                            {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].AgentCode} at{" "}
                            {new Date(
                              parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].EventTime,
                            ).toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>
                    </div>
                  </details>
                )}

                {Array.isArray(selectedBooking?.FlightTravellers) && selectedBooking.FlightTravellers.length > 0 && (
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
                            <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
                              SSR
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-indigo-50">
                          {selectedBooking.FlightTravellers.map((traveler, index) => {
                            const travelerName =
                              typeof traveler.BookingTravelerName === "string"
                                ? parseIfString(traveler.BookingTravelerName)
                                : traveler.BookingTravelerName || {}
                            const travelerAddress =
                              typeof traveler.Address === "string"
                                ? parseIfString(traveler.Address)
                                : traveler.Address || {}
                            const travelerSSR = Array.isArray(traveler.SSR) ? traveler.SSR : parseIfString(traveler.SSR)
                            return (
                              <tr key={traveler.id} className="hover:bg-indigo-50 transition-colors duration-200">
                                <td className="px-4 py-3 text-sm text-slate-800 font-medium">
                                  {travelerName.Prefix || ""} {travelerName.First || ""} {travelerName.Last || ""}
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">{traveler.TravelerType}</td>
                                <td className="px-4 py-3 text-sm text-slate-700">
                                  {traveler.Email?.EmailID ||
                                    (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : "N/A")}
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">
                                  {traveler.PhoneNumber?.Number ||
                                    (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : "N/A")}
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">
                                  {travelerAddress["common_v52_0:AddressName"] ? (
                                    <>
                                      {travelerAddress["common_v52_0:AddressName"]},{" "}
                                      {travelerAddress["common_v52_0:Street"]}, {travelerAddress["common_v52_0:City"]},{" "}
                                      {travelerAddress["common_v52_0:State"]},{" "}
                                      {travelerAddress["common_v52_0:PostalCode"]},{" "}
                                      {travelerAddress["common_v52_0:Country"]}
                                    </>
                                  ) : (
                                    "N/A"
                                  )}
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">
                                  {Array.isArray(travelerSSR) && travelerSSR.length > 0 ? (
                                    <ul className="space-y-1">
                                      {travelerSSR.map((ssr, i) => (
                                        <li key={i} className="text-xs bg-indigo-50 p-2 rounded">
                                          {ssr.FreeText} (Status: {ssr.Status}, Carrier: {ssr.Carrier})
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    "N/A"
                                  )}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </details>
                )}

                {Array.isArray(selectedBooking?.AirSegments) && selectedBooking.AirSegments.length > 0 && (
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
                          {selectedBooking.AirSegments.map((segment, index) => {
                            const flightDetails =
                              typeof segment.FlightDetails === "string"
                                ? parseIfString(segment.FlightDetails)
                                : segment.FlightDetails || {}
                            return (
                              <tr key={segment.id} className="hover:bg-indigo-50 transition-colors duration-200">
                                <td className="px-4 py-3 text-sm font-semibold text-slate-800">
                                  {segment.Carrier} {segment.FlightNumber}
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">
                                  {segment.Origin} → {segment.Destination}
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">
                                  {new Date(segment.DepartureTime).toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">
                                  {new Date(segment.ArrivalTime).toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">
                                  <div className="space-y-1">
                                    <div>Cabin: {segment.CabinClass}</div>
                                    <div>Equipment: {segment.Equipment}</div>
                                    <div>Status: {segment.Status}</div>
                                    <div>Terminal: {flightDetails.OriginTerminal || "N/A"}</div>
                                  </div>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </details>
                )}

                {Array.isArray(selectedBooking?.AirPricingInfos) && selectedBooking.AirPricingInfos.length > 0 && (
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
                          {selectedBooking.AirPricingInfos.map((pricing, index) => {
                            const fareInfo = Array.isArray(pricing.FareInfo)
                              ? pricing.FareInfo
                              : parseIfString(pricing.FareInfo)
                            return (
                              <tr key={pricing.id} className="hover:bg-indigo-50 transition-colors duration-200">
                                <td className="px-4 py-3 text-sm font-semibold text-green-600">{pricing.TotalPrice}</td>
                                <td className="px-4 py-3 text-sm text-slate-700">{pricing.BasePrice}</td>
                                <td className="px-4 py-3 text-sm text-slate-700">{pricing.Taxes}</td>
                                <td className="px-4 py-3 text-sm text-slate-700">{pricing.Refundable || "N/A"}</td>
                                <td className="px-4 py-3 text-sm text-slate-700">
                                  {new Date(pricing.LatestTicketingTime).toLocaleString() || "N/A"}
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">{fareInfo.FareBasis || "N/A"}</td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                    {selectedBooking.AirPricingInfos[0]?.TaxInfo && (
                      <div className="mt-6 p-4 bg-indigo-50 rounded-xl">
                        <span className="text-sm font-semibold text-indigo-700 flex items-center gap-2 mb-3">
                          <DollarSign className="w-4 h-4" />
                          Tax Breakdown
                        </span>
                        <ul className="space-y-2">
                          {Array.isArray(selectedBooking.AirPricingInfos[0].TaxInfo) &&
                            selectedBooking.AirPricingInfos[0].TaxInfo.map((tax, index) => (
                              <li key={index} className="text-sm text-slate-700 bg-white p-2 rounded">
                                {tax.Category}: {tax.Amount}
                              </li>
                            ))}
                        </ul>
                      </div>
                    )}
                  </details>
                )}

                {Array.isArray(selectedBooking?.GeneralRemark) && selectedBooking.GeneralRemark.length > 0 && (
                  <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                    <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                      <MessageSquare className="w-5 h-5" />
                      General Remarks
                      <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                    </summary>
                    <ul className="mt-6 space-y-3">
                      {selectedBooking.GeneralRemark.map((remark, index) => (
                        <li key={index} className="bg-indigo-50 p-4 rounded-xl text-sm text-slate-700">
                          {remark["common_v52_0:RemarkData"] || remark.RemarkData || "N/A"} (Category:{" "}
                          {remark.Category || "N/A"}, Created: {new Date(remark.CreateDate).toLocaleString() || "N/A"})
                        </li>
                      ))}
                    </ul>
                  </details>
                )}

                {selectedBooking?.FormOfPayment && (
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
                          {parseIfString(selectedBooking.FormOfPayment).Type || "N/A"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Card Type</span>
                        <p className="text-sm text-slate-700">
                          {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.Type || "N/A"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Card Number</span>
                        <p className="text-sm text-slate-700">
                          {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.Number || "N/A"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Expiry Date</span>
                        <p className="text-sm text-slate-700">
                          {parseIfString(selectedBooking.FormOfPayment)["common_v52_0:CreditCard"]?.ExpDate || "N/A"}
                        </p>
                      </div>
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

//       const response = await axios.get(`http://192.168.1.6:3000/api/importbookings/staff/${staffId}`, {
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

