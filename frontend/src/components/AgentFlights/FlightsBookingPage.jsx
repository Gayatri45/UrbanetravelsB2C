"use client"

import { useState, useEffect } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import axios from "axios"
import {
  BookOpen,
  AlertCircle,
  X,
  Info,
  User,
  MapPin,
  DollarSign,
  Plane,
  CreditCard,
  MessageSquare,
  Download,
  Mail,
  Users,
  Hash,
  Eye,
  EyeOff,
  Ticket,
  PlaneTakeoff,
  Clock,
  Building,
  Phone,
  FileText,
  Shield,
} from "lucide-react"
import { toast } from "react-hot-toast"

const FlightsBookingPage = () => {
  const [requestLogs, setRequestLogs] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedFlightBooking, setSelectedFlightBooking] = useState(null)
  const [expandedLog, setExpandedLog] = useState(null)
  const [selectedLogs, setSelectedLogs] = useState([])
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [email, setEmail] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}")
    if (!agentInfo?.agentId) {
      navigate("/login", { replace: true })
      return
    }
    fetchRequestLogs(agentInfo.agentId)
  }, [navigate])

  const fetchRequestLogs = async (agentId) => {
    setLoading(true)
    setError(null)
    try {
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}")
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code

      if (!agentUniqueKey || !agentId) {
        throw new Error("Authentication details missing")
      }

      const response = await axios.get(`http://192.168.1.55:3000/api/bookings/agent/${agentId}`, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      })
      setRequestLogs(response.data.searchRequests || [])
      console.log(response.data.searchRequests)
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load request logs.")
      toast.error(err.response?.data?.error || "Failed to load request logs.")
      if (err.response?.status === 401) {
        localStorage.removeItem("agentInfo")
        localStorage.removeItem("isAuthenticated")
        navigate("/login", { replace: true })
      }
    } finally {
      setLoading(false)
    }
  }

  const toggleLog = (logId) => {
    setExpandedLog(expandedLog === logId ? null : logId)
  }

  const openDetailsModal = (flightBooking) => {
    setSelectedFlightBooking(flightBooking)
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

  const handleSelectLog = (logId) => {
    setSelectedLogs((prev) => (prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]))
  }

  const handleDownloadCsv = () => {
    if (selectedLogs.length === 0) {
      toast.error("Please select at least one request log to download.")
      return
    }

    const selectedData = requestLogs.filter((log) => selectedLogs.includes(log.searchRequestId))
    const csvData = selectedData.map((log) => ({
      "Request ID": log.searchRequestId,
      "Agent ID": log.agentId,
      Organization: log.orgName,
      "Trip Type": log.tripType,
      "Booking Class": log.bookingClass,
      Adults: log.adults,
      Children: log.children,
      Infants: log.infants,
      Origin: log.sectorDetailsList?.[0]?.origin || "N/A",
      Destination: log.sectorDetailsList?.[0]?.destination || "N/A",
      "Departure Date": log.sectorDetailsList?.[0]?.departureDate || "N/A",
      "Return Date": log.sectorDetailsList?.[0]?.returnDate || "N/A",
    }))

    const csvContent = [Object.keys(csvData[0]).join(","), ...csvData.map((row) => Object.values(row).join(","))].join(
      "\n",
    )

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `flight_bookings_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setDownloadModalOpen(false)
    setSelectedLogs([])
    toast.success("CSV file downloaded successfully!")
  }

  const handleSendEmail = async () => {
    if (!email) {
      toast.error("Please enter an email address.")
      return
    }
    if (selectedLogs.length === 0) {
      toast.error("Please select at least one request log to send.")
      return
    }

    try {
      const selectedData = requestLogs.filter((log) => selectedLogs.includes(log.searchRequestId))

      toast.success("Email sent successfully!")
      setEmailModalOpen(false)
      setSelectedLogs([])
      setEmail("")
    } catch (err) {
      toast.error("Failed to send email. Please try again.")
    }
  }

  const extractGSTNumber = (freeText) => {
    if (!freeText) return null
    // Extract GST number pattern like "06AAGFU7535C1Z8" from GSTN FreeText
    const gstMatch = freeText.match(/\/IND\/([A-Z0-9]{15})\//)
    return gstMatch ? gstMatch[1] : null
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A"
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
  }

  const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}")
  if (!agentInfo?.agentId) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 font-sans">
      <div className="flex items-center justify-between bg-white border-b border-gray-300 px-6 py-4">
        <div className="flex items-center gap-3">
          <BookOpen className="h-6 w-6 text-blue-700" />
          <h4 className="text-xl font-semibold text-gray-900">Flight Bookings & Request Logs</h4>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setDownloadModalOpen(true)}
            className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-sm text-sm font-medium hover:bg-blue-800 transition-colors"
          >
            <Download className="w-4 h-4" /> Download CSV
          </button>
          <button
            onClick={() => setEmailModalOpen(true)}
            className="flex items-center gap-2 bg-gray-700 text-white px-4 py-2 rounded-sm text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            <Mail className="w-4 h-4" /> Send Email
          </button>
        </div>
      </div>

      <main className="p-6 max-w-full mx-auto">
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-sm flex items-center gap-2 mb-6">
            <AlertCircle className="w-4 h-4 text-red-700" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <div className="bg-white rounded-sm border border-gray-300 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-100 border-b border-gray-300">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">
                    <input
                      type="checkbox"
                      className="rounded border-gray-400 text-blue-700 focus:ring-blue-600"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedLogs(requestLogs.map((log) => log.searchRequestId))
                        } else {
                          setSelectedLogs([])
                        }
                      }}
                      checked={selectedLogs.length === requestLogs.length && requestLogs.length > 0}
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
                ) : requestLogs.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="px-6 py-12 text-center text-gray-600">
                      <div className="flex flex-col items-center gap-2">
                        <Plane className="w-8 h-8 text-gray-400" />
                        <span>No flight booking logs found</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  requestLogs.map((log) => {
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
                          <td className="px-4 py-3 text-sm">
                            <button
                              onClick={() => toggleLog(log.searchRequestId)}
                              className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded-sm text-xs"
                            >
                              {expandedLog === log.searchRequestId ? (
                                <EyeOff className="w-3 h-3" />
                              ) : (
                                <Eye className="w-3 h-3" />
                              )}
                              {expandedLog === log.searchRequestId ? "Hide" : "Show"}
                            </button>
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
          </div>
        </div>
      </main>

      {downloadModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-sm max-w-md w-full p-6 border border-gray-300">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Select Request Logs for CSV</h2>
              <button
                onClick={() => setDownloadModalOpen(false)}
                className="text-gray-600 hover:text-gray-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {requestLogs.map((log) => (
                <div
                  key={log.searchRequestId}
                  className="flex items-center gap-2 py-1 px-2 rounded hover:bg-gray-50 transition-colors"
                >
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={selectedLogs.includes(log.searchRequestId)}
                    onChange={() => handleSelectLog(log.searchRequestId)}
                  />
                  <span className="text-sm text-gray-900">
                    Request Log #{log.searchRequestId} ({log.tripType})
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setDownloadModalOpen(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDownloadCsv}
                className="flex items-center gap-1 bg-blue-700 text-white px-4 py-2 rounded-sm hover:bg-blue-800 transition-colors font-medium text-sm"
              >
                <Download className="w-4 h-4" /> Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded max-w-md w-full p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Send CSV via Email</h2>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="text-gray-600 hover:text-gray-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-900 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                placeholder="Enter email address"
              />
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {requestLogs.map((log) => (
                <div
                  key={log.searchRequestId}
                  className="flex items-center gap-2 py-1 px-2 rounded hover:bg-gray-50 transition-colors"
                >
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={selectedLogs.includes(log.searchRequestId)}
                    onChange={() => handleSelectLog(log.searchRequestId)}
                  />
                  <span className="text-sm text-gray-900">
                    Request Log #{log.searchRequestId} ({log.tripType})
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setEmailModalOpen(false)}
                className="px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEmail}
                className="flex items-center gap-1 bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 transition-colors font-medium text-sm"
              >
                <Mail className="w-4 h-4" /> Send
              </button>
            </div>
          </div>
        </div>
      )}

      {detailsModalOpen && selectedFlightBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-sm max-w-7xl w-full p-6 max-h-[95vh] overflow-y-auto border border-gray-300">
            <div className="flex justify-between items-center mb-6 bg-blue-700 rounded-sm p-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Info className="w-6 h-6" />
                Flight Booking Details - {selectedFlightBooking?.LocatorCode}
              </h2>
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="text-black hover:text-gray-500 transition-colors bg-white bg-opacity-20 hover:bg-opacity-30 rounded-sm p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-sm p-4 border border-gray-300">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-blue-700" />
                  Booking Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-gray-300">
                    <span className="text-sm font-medium text-gray-600">Locator Code:</span>
                    <span className="text-sm font-bold text-gray-900 bg-blue-200 px-2 py-1 rounded-sm">
                      {selectedFlightBooking.LocatorCode}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-300">
                    <span className="text-sm font-medium text-gray-600">GDS Locator:</span>
                    <span className="text-sm font-bold text-gray-900 bg-green-200 px-2 py-1 rounded-sm">
                      {selectedFlightBooking.ProviderReservationInfo?.LocatorCode || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-300">
                    <span className="text-sm font-medium text-gray-600">Status:</span>
                    <span
                      className={`text-sm font-bold px-2 py-1 rounded-sm ${
                        selectedFlightBooking.Status === "1"
                          ? "bg-green-200 text-green-900"
                          : "bg-yellow-200 text-yellow-900"
                      }`}
                    >
                      {selectedFlightBooking.Status === "1" ? "Confirmed" : "Pending"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-300">
                    <span className="text-sm font-medium text-gray-600">Provider:</span>
                    <span className="text-sm font-bold text-gray-900">
                      {selectedFlightBooking.ProviderReservationInfo?.ProviderCode || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-300">
                    <span className="text-sm font-medium text-gray-600">Created:</span>
                    <span className="text-sm text-gray-700">
                      {selectedFlightBooking.ProviderReservationInfo?.CreateDate
                        ? formatDateTime(selectedFlightBooking.ProviderReservationInfo.CreateDate).date
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-300">
                    <span className="text-sm font-medium text-gray-600">Transaction ID:</span>
                    <span className="text-xs font-mono text-gray-700 bg-gray-200 px-2 py-1 rounded-sm">
                      {selectedFlightBooking.TransactionId || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium text-gray-600">Response Time:</span>
                    <span className="text-sm text-gray-700">
                      {selectedFlightBooking.ResponseTime ? `${selectedFlightBooking.ResponseTime}ms` : "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-sm p-4 border border-gray-300">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-700" />
                  Payment & Pricing Information
                </h3>
                <div className="space-y-3">
                  {selectedFlightBooking.AirPricingInfo ? (
                    <>
                      <div className="flex justify-between items-center py-2 border-b border-gray-300">
                        <span className="text-sm font-medium text-gray-600">Total Price:</span>
                        <span className="text-sm font-bold text-green-800 bg-green-200 px-2 py-1 rounded-sm">
                          {selectedFlightBooking.AirPricingInfo.TotalPrice}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-300">
                        <span className="text-sm font-medium text-gray-600">Base Price:</span>
                        <span className="text-sm text-gray-700">{selectedFlightBooking.AirPricingInfo.BasePrice}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-300">
                        <span className="text-sm font-medium text-gray-600">Taxes:</span>
                        <span className="text-sm text-gray-700">{selectedFlightBooking.AirPricingInfo.Taxes}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-300">
                        <span className="text-sm font-medium text-gray-600">Refundable:</span>
                        <span className="text-sm text-gray-700">
                          {selectedFlightBooking.AirPricingInfo.Refundable === "true" ? "Yes" : "No"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-300">
                        <span className="text-sm font-medium text-gray-600">Exchangeable:</span>
                        <span className="text-sm text-gray-700">
                          {selectedFlightBooking.AirPricingInfo.Exchangeable === "true" ? "Yes" : "No"}
                        </span>
                      </div>
                      {selectedFlightBooking.AirPricingInfo.CancelPenalty && (
                        <div className="flex justify-between items-center py-2 border-b border-gray-300">
                          <span className="text-sm font-medium text-gray-600">Cancel Penalty:</span>
                          <span className="text-sm text-gray-700">
                            {selectedFlightBooking.AirPricingInfo.CancelPenalty["air:Amount"] || "N/A"}
                          </span>
                        </div>
                      )}
                      {selectedFlightBooking.AirPricingInfo.LatestTicketingTime && (
                        <div className="flex justify-between items-center py-2 border-b border-gray-300">
                          <span className="text-sm font-medium text-gray-600">Latest Ticketing:</span>
                          <span className="text-sm text-gray-700">
                            {formatDateTime(selectedFlightBooking.AirPricingInfo.LatestTicketingTime).date}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-sm text-gray-500 italic">No pricing information available</div>
                  )}

                  <div className="pt-3 border-t border-gray-400">
                    <div className="flex justify-between items-center py-2 border-b border-gray-300">
                      <span className="text-sm font-medium text-gray-600">Payment Type:</span>
                      <span className="text-sm font-bold text-gray-900 bg-blue-200 px-2 py-1 rounded-sm">
                        {selectedFlightBooking.FormOfPayment?.Type || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-sm font-medium text-gray-600">Reusable:</span>
                      <span className="text-sm text-gray-700">
                        {selectedFlightBooking.FormOfPayment?.Reusable || "N/A"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {selectedFlightBooking.AgencyInfo && (
              <div className="mt-6 bg-white rounded-sm border border-gray-300 overflow-hidden">
                <div className="bg-gray-100 px-4 py-3 border-b border-gray-300">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <Building className="w-4 h-4 text-blue-700" />
                    Agency Information
                  </h3>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-600">Agency Code:</span>
                        <span className="text-sm text-gray-900">
                          {selectedFlightBooking.AgencyInfo["common_v52_0:AgentAction"]?.[0]?.AgencyCode || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-600">Branch Code:</span>
                        <span className="text-sm text-gray-900">
                          {selectedFlightBooking.AgencyInfo["common_v52_0:AgentAction"]?.[0]?.BranchCode || "N/A"}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-600">Agent Code:</span>
                        <span className="text-sm text-gray-900">
                          {selectedFlightBooking.AgencyInfo["common_v52_0:AgentAction"]?.[0]?.AgentCode || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-600">Last Action:</span>
                        <span className="text-sm text-gray-900">
                          {selectedFlightBooking.AgencyInfo["common_v52_0:AgentAction"]?.[0]?.ActionType || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                  {selectedFlightBooking.AgencyContactInfo && (
                    <div className="mt-4 pt-4 border-t border-gray-300">
                      <h4 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-1">
                        <Phone className="w-3 h-3" /> Agency Contact
                      </h4>
                      <div className="text-sm text-gray-700">
                        +{selectedFlightBooking.AgencyContactInfo["common_v52_0:PhoneNumber"]?.CountryCode}-
                        {selectedFlightBooking.AgencyContactInfo["common_v52_0:PhoneNumber"]?.AreaCode}-
                        {selectedFlightBooking.AgencyContactInfo["common_v52_0:PhoneNumber"]?.Number}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedFlightBooking.AirSegmentList && selectedFlightBooking.AirSegmentList.length > 0 && (
              <div className="mt-6 bg-white rounded-sm border border-gray-300 overflow-hidden">
                <div className="bg-gray-100 px-4 py-3 border-b border-gray-300">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <Plane className="w-4 h-4 text-blue-700" />
                    Flight Segments ({selectedFlightBooking.AirSegmentList.length})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">Flight</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">Route</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">Departure</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">Arrival</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">Class</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">Duration</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedFlightBooking.AirSegmentList.map((segment, index) => (
                        <tr key={segment.segmentId} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center">
                                <span className="text-xs font-bold text-blue-900">{segment.Carrier}</span>
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">
                                  {segment.Carrier} {segment.FlightNumber}
                                </div>
                                <div className="text-xs text-gray-500">{segment.Equipment}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900">{segment.Origin}</span>
                              <span className="text-gray-400">→</span>
                              <span className="font-medium text-gray-900">{segment.Destination}</span>
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Terminal: {segment.OriginTerminal || "N/A"} → {segment.DestinationTerminal || "N/A"}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="text-gray-900 font-medium">
                              {formatDateTime(segment.DepartureTime).date}
                            </div>
                            <div className="text-gray-600 text-xs">{formatDateTime(segment.DepartureTime).time}</div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="text-gray-900 font-medium">{formatDateTime(segment.ArrivalTime).date}</div>
                            <div className="text-gray-600 text-xs">{formatDateTime(segment.ArrivalTime).time}</div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span className="bg-blue-200 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium">
                              {segment.CabinClass}
                            </span>
                            <div className="text-xs text-gray-500 mt-1">{segment.ClassOfService}</div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-gray-500" />
                              <span className="text-gray-700">{segment.FlightTime || segment.TravelTime}m</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`px-2 py-1 rounded-sm text-xs font-medium ${
                                segment.Status === "HK"
                                  ? "bg-green-200 text-green-900"
                                  : "bg-yellow-200 text-yellow-900"
                              }`}
                            >
                              {segment.Status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedFlightBooking.FlightTravelersList && selectedFlightBooking.FlightTravelersList.length > 0 && (
              <div className="mt-6 bg-white rounded-sm border border-gray-300 overflow-hidden">
                <div className="bg-gray-100 px-4 py-3 border-b border-gray-300">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <Users className="w-4 h-4 text-green-700" />
                    Travelers ({selectedFlightBooking.FlightTravelersList.length})
                  </h3>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedFlightBooking.FlightTravelersList.map((traveler, index) => {
                      const phoneNumbers = parseIfString(traveler.PhoneNumber)
                      const emails = parseIfString(traveler.EmailID)

                      return (
                        <div
                          key={traveler.fightTravelersId}
                          className="bg-gray-50 rounded-sm p-4 border border-gray-300"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 bg-green-200 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-green-700" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">
                                {traveler.Prefix} {traveler.FirstName} {traveler.LastName}
                              </h4>
                              <span className="text-xs bg-blue-200 text-blue-900 px-2 py-1 rounded-sm">
                                {traveler.TravelerType}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2 text-sm">
                            {Array.isArray(phoneNumbers) && phoneNumbers.length > 0 && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-3 h-3 text-gray-500" />
                                <span className="text-gray-600 font-medium">Phone:</span>
                                <span className="text-gray-900">{phoneNumbers[0].Number}</span>
                              </div>
                            )}

                            {Array.isArray(emails) && emails.length > 0 && (
                              <div className="flex items-center gap-2">
                                <Mail className="w-3 h-3 text-gray-500" />
                                <span className="text-gray-600 font-medium">Email:</span>
                                <span className="text-gray-900 text-xs">{emails[0].EmailID}</span>
                              </div>
                            )}

                            {traveler.FreeSeatAssignments && traveler.FreeSeatAssignments.length > 0 && (
                              <div className="pt-2 border-t border-gray-300">
                                <div className="text-gray-600 font-medium mb-1 flex items-center gap-1">
                                  <Plane className="w-3 h-3" /> Seat Assignments:
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {traveler.FreeSeatAssignments.map((seat, idx) => (
                                    <span
                                      key={idx}
                                      className="bg-blue-200 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium"
                                    >
                                      {seat.Seat}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {traveler.TravelerSSRList && traveler.TravelerSSRList.length > 0 && (
                              <div className="pt-2 border-t border-gray-300">
                                <div className="text-gray-600 font-medium mb-1 flex items-center gap-1">
                                  <FileText className="w-3 h-3" /> Documents:
                                </div>
                                {traveler.TravelerSSRList.map((ssr, idx) => (
                                  <div key={idx} className="text-xs text-gray-700 bg-gray-200 p-2 rounded-sm font-mono">
                                    {ssr.Type}: {ssr.FreeText}
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="pt-2 border-t border-gray-300">
                              <div className="text-gray-600 font-medium mb-1">Address:</div>
                              <div className="text-xs text-gray-700">
                                {traveler.AddressName}
                                <br />
                                {traveler.Street}
                                <br />
                                {traveler.City}, {traveler.State} {traveler.PostalCode}
                                <br />
                                {traveler.Country}
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {selectedFlightBooking.SSRsList && selectedFlightBooking.SSRsList.length > 0 && (
              <div className="mt-6 bg-white rounded-sm border border-gray-300 overflow-hidden">
                <div className="bg-gray-100 px-4 py-3 border-b border-gray-300">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-gray-600" />
                    Special Service Requests ({selectedFlightBooking.SSRsList.length})
                  </h3>
                </div>
                <div className="p-4">
                  {selectedFlightBooking.SSRsList.some((ssr) => ssr.Type === "GSTN") && (
                    <div className="mb-6 p-4 bg-blue-50 rounded-sm border border-blue-200">
                      <h4 className="text-sm font-semibold text-blue-900 mb-3 flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        GST Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedFlightBooking.SSRsList.filter((ssr) => ssr.Type === "GSTN").map((gstSSR, idx) => {
                          const gstNumber = extractGSTNumber(gstSSR.FreeText)
                          return (
                            <div key={idx} className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-sm font-medium text-blue-800">GST Number:</span>
                                <span className="text-sm font-bold text-blue-900 bg-blue-200 px-2 py-1 rounded-sm">
                                  {gstNumber || "N/A"}
                                </span>
                              </div>
                              <div className="text-xs text-blue-700 font-mono bg-blue-100 p-2 rounded-sm">
                                {gstSSR.FreeText}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4">
                    {selectedFlightBooking.SSRsList.map((ssr, index) => (
                      <div key={ssr.ssrsId} className="bg-gray-50 rounded-sm p-4 border border-gray-300">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-1 rounded-sm text-sm font-medium ${
                                ssr.Type === "GSTN"
                                  ? "bg-blue-200 text-blue-900"
                                  : ssr.Type === "GSTA"
                                    ? "bg-green-200 text-green-900"
                                    : ssr.Type === "GSTP"
                                      ? "bg-purple-200 text-purple-900"
                                      : ssr.Type === "GSTE"
                                        ? "bg-orange-200 text-orange-900"
                                        : "bg-gray-200 text-gray-900"
                              }`}
                            >
                              {ssr.Type}
                            </span>
                            {ssr.Type === "GSTN" && (
                              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-sm">
                                GST Number: {extractGSTNumber(ssr.FreeText) || "N/A"}
                              </span>
                            )}
                          </div>
                          <span
                            className={`px-2 py-1 rounded-sm text-xs font-medium ${
                              ssr.Status === "HK" ? "bg-green-200 text-green-900" : "bg-yellow-200 text-yellow-900"
                            }`}
                          >
                            {ssr.Status}
                          </span>
                        </div>
                        <div className="text-sm text-gray-700 mb-2">
                          <strong>Carrier:</strong> {ssr.Carrier}
                        </div>
                        <div className="text-sm text-gray-600 font-mono text-xs bg-white p-3 rounded-sm border border-gray-200">
                          {ssr.FreeText}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {selectedFlightBooking.GeneralRemark && selectedFlightBooking.GeneralRemark.length > 0 && (
              <div className="mt-6 bg-white rounded-sm border border-gray-300 overflow-hidden">
                <div className="bg-gray-100 px-4 py-3 border-b border-gray-300">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-600" />
                    General Remarks ({selectedFlightBooking.GeneralRemark.length})
                  </h3>
                </div>
                <div className="p-4">
                  <div className="space-y-3">
                    {selectedFlightBooking.GeneralRemark.map((remark, index) => (
                      <div key={index} className="bg-yellow-50 rounded-sm p-3 border border-yellow-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="bg-yellow-200 text-yellow-900 px-2 py-1 rounded-sm text-xs font-medium">
                            {remark.Category} - {remark.Direction}
                          </span>
                          <span className="text-xs text-gray-500">{formatDateTime(remark.CreateDate).date}</span>
                        </div>
                        <div className="text-sm text-yellow-800 font-medium bg-yellow-100 p-2 rounded-sm">
                          {remark["common_v52_0:RemarkData"]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="bg-gray-700 text-white px-6 py-2 rounded-sm hover:bg-gray-800 transition-colors font-medium"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FlightsBookingPage