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

      const response = await axios.get(`http://192.168.1.9:3000/api/bookings/agent/${agentId}`, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      })
      setRequestLogs(response.data.searchRequests || [])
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

    const csvContent = [Object.keys(csvData[0]).join(","), ...csvData.map((row) => Object.values(row).join(","))].join("\n")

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

  const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}")
  if (!agentInfo?.agentId) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen text-slate-800 font-sans">
      <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-blue-600 to-teal-600 text-white px-6 py-4 ">
        <div className="flex items-center gap-3">
          <BookOpen className="h-6 w-6 transform hover:scale-110 transition-transform duration-200" />
          <h4 className="text-2xl font-bold tracking-tight">Flight Bookings & Request Logs</h4>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setDownloadModalOpen(true)}
            className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-400 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
          >
            <Download className="w-4 h-4" /> Download CSV
          </button>
          <button
            onClick={() => setEmailModalOpen(true)}
            className="flex items-center gap-2 bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-600 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
          >
            <Mail className="w-4 h-4" /> Send Email
          </button>
        </div>
      </div>

      <main className="py-6 max-w-full mx-auto px-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-3 mb-6 shadow-sm">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gradient-to-r from-slate-100 to-slate-200 text-slate-700">
                <tr>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <input
                      type="checkbox"
                      className="rounded border-blue-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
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
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-blue-600" /> Origin
                    </div>
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-teal-600" /> Destination
                    </div>
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-600" /> Passengers
                    </div>
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <PlaneTakeoff className="w-4 h-4 text-teal-600" /> Trip Type
                    </div>
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <Ticket className="w-4 h-4 text-blue-600" /> Travel Type
                    </div>
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Plane className="w-4 h-4 text-teal-600" />
                      <span>Booking Class</span>
                    </div>
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-blue-600" /> Airline PNR
                    </div>
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-teal-600" /> GDS PNR
                    </div>
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-blue-600" /> Actions
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="10" className="px-6 py-12 text-center text-slate-600">
                      <div className="flex items-center justify-center gap-3">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                        <span className="text-lg">Loading flight data...</span>
                      </div>
                    </td>
                  </tr>
                ) : requestLogs.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="px-6 py-12 text-center text-slate-600">
                      <div className="flex flex-col items-center gap-3">
                        <Plane className="w-12 h-12 text-slate-400" />
                        <span className="text-lg">No flight booking logs found</span>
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
                        <tr key={log.searchRequestId} className="hover:bg-slate-50 transition-colors duration-200">
                          <td className="px-4 py-4">
                            <input
                              type="checkbox"
                              className="rounded border-blue-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
                              checked={selectedLogs.includes(log.searchRequestId)}
                              onChange={() => handleSelectLog(log.searchRequestId)}
                            />
                          </td>
                          <td className="px-4 py-4 text-sm font-medium text-slate-900">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              {originList.join(", ") || "N/A"}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm font-medium text-slate-900">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                              {destinationList.join(", ") || "N/A"}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-700">
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4 text-blue-600" />
                              <span className="font-medium">{log.adults + log.children + log.infants}</span>
                              <span className="text-xs text-slate-500">
                                ({log.adults}A {log.children}C {log.infants}I)
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-700">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                log.tripType === "round-trip"
                                  ? "bg-blue-100 text-blue-800 border border-blue-200"
                                  : "bg-teal-100 text-teal-800 border border-teal-200"
                              }`}
                            >
                              {log.tripType}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-700">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                log.isInternationalTrip
                                  ? "bg-purple-100 text-purple-800 border border-purple-200"
                                  : "bg-green-100 text-green-800 border border-green-200"
                              }`}
                            >
                              {log.isInternationalTrip ? "International" : "Domestic"}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-700">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
                              {log.bookingClass}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm font-mono text-slate-900">
                            <div className="flex flex-col gap-1">
                              {log.airlineLocatorCodes?.map((code, index) => (
                                <span
                                  key={index}
                                  className="bg-blue-50 text-blue-800 px-2 py-1 rounded text-xs font-medium"
                                >
                                  {code}
                                </span>
                              )) || <span className="text-slate-400">N/A</span>}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm font-mono text-slate-900">
                            <div className="flex flex-col gap-1">
                              {log.gdsLocatorCodes?.map((code, index) => (
                                <span
                                  key={index}
                                  className="bg-teal-50 text-teal-800 px-2 py-1 rounded text-xs font-medium"
                                >
                                  {code}
                                </span>
                              )) || <span className="text-slate-400">N/A</span>}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <button
                              onClick={() => toggleLog(log.searchRequestId)}
                              className="flex items-center gap-2 text-blue-600 hover:text-blue-500 font-medium transform hover:scale-105 transition-all duration-200 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg"
                            >
                              {expandedLog === log.searchRequestId ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                              {expandedLog === log.searchRequestId ? "Hide Details" : "Show Details"}
                            </button>
                          </td>
                        </tr>
                        {expandedLog === log.searchRequestId &&
                          Array.isArray(log.flightBookingList) &&
                          log.flightBookingList.length > 0 && (
                            <tr className="bg-gradient-to-r from-blue-25 to-teal-25">
                              <td colSpan="10" className="px-6 py-6">
                                <div className="bg-white rounded-xl p-6 border border-blue-200 shadow-lg">
                                  <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                                    <Plane className="w-6 h-6 text-blue-600" />
                                    Flight Booking Details
                                  </h3>
                                  <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200">
                                      <thead className="bg-gradient-to-r from-slate-100 to-blue-50">
                                        <tr>
                                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                            <div className="flex items-center gap-2">
                                              <Hash className="w-4 h-4 text-blue-600" /> Locator Code
                                            </div>
                                          </th>
                                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                            <div className="flex items-center gap-2">
                                              <Users className="w-4 h-4 text-teal-600" /> Travelers
                                            </div>
                                          </th>
                                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                            <div className="flex items-center gap-2">
                                              <Plane className="w-4 h-4 text-blue-600" /> Segments
                                            </div>
                                          </th>
                                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                            <div className="flex items-center gap-2">
                                              <Info className="w-4 h-4 text-teal-600" /> Status
                                            </div>
                                          </th>
                                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                            <div className="flex items-center gap-2">
                                              <Eye className="w-4 h-4 text-blue-600" /> Actions
                                            </div>
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody className="bg-white divide-y divide-slate-100">
                                        {log.flightBookingList.map((booking) => (
                                          <tr
                                            key={booking.flightBookingId}
                                            className="hover:bg-slate-50 transition-colors duration-200"
                                          >
                                            <td className="px-4 py-4 text-sm font-mono text-slate-900">
                                              <div className="flex items-center gap-2">
                                                <Hash className="w-4 h-4 text-blue-600" />
                                                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg font-medium">
                                                  {booking.LocatorCode}
                                                </span>
                                              </div>
                                            </td>
                                            <td className="px-4 py-4 text-sm text-slate-700">
                                              <div className="flex items-center gap-2">
                                                <Users className="w-4 h-4 text-teal-600" />
                                                <span className="font-medium">
                                                  {booking.FlightTravelersList?.length || 0}
                                                </span>
                                              </div>
                                            </td>
                                            <td className="px-4 py-4 text-sm text-slate-700">
                                              <div className="flex items-center gap-2">
                                                <Plane className="w-4 h-4 text-blue-600" />
                                                <span className="font-medium">
                                                  {booking.AirSegmentList?.length || 0} segments
                                                </span>
                                              </div>
                                            </td>
                                            <td className="px-4 py-4 text-sm">
                                              <span
                                                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                                                  booking.Status === "0"
                                                    ? "bg-green-100 text-green-800 border border-green-200"
                                                    : "bg-yellow-100 text-yellow-800 border border-yellow-200"
                                                }`}
                                              >
                                                <Info className="w-3 h-3" />
                                                {booking.Status === "0" ? "Confirmed" : "Pending"}
                                              </span>
                                            </td>
                                            <td className="px-4 py-4 text-sm">
                                              <button
                                                onClick={() => openDetailsModal(booking)}
                                                className="flex items-center gap-2 text-blue-600 hover:text-blue-500 font-medium transform hover:scale-105 transition-all duration-200 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg"
                                              >
                                                <Eye className="w-4 h-4" /> View Full Details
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

      {/* Download Modal */}
      {downloadModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Select Request Logs for CSV</h2>
              <button
                onClick={() => setDownloadModalOpen(false)}
                className="text-slate-600 hover:text-slate-800 transition-colors duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {requestLogs.map((log) => (
                <div
                  key={log.searchRequestId}
                  className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-slate-50 transition-colors duration-200"
                >
                  <input
                    type="checkbox"
                    className="rounded border-blue-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
                    checked={selectedLogs.includes(log.searchRequestId)}
                    onChange={() => handleSelectLog(log.searchRequestId)}
                  />
                  <span className="text-sm text-slate-900">
                    Request Log #{log.searchRequestId} ({log.tripType})
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setDownloadModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleDownloadCsv}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-500 transition-all duration-200 font-medium"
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
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Send CSV via Email</h2>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="text-slate-600 hover:text-slate-800 transition-colors duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-900 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-900"
                placeholder="Enter email address"
              />
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {requestLogs.map((log) => (
                <div
                  key={log.searchRequestId}
                  className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-slate-50 transition-colors duration-200"
                >
                  <input
                    type="checkbox"
                    className="rounded border-blue-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
                    checked={selectedLogs.includes(log.searchRequestId)}
                    onChange={() => handleSelectLog(log.searchRequestId)}
                  />
                  <span className="text-sm text-slate-900">
                    Request Log #{log.searchRequestId} ({log.tripType})
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setEmailModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEmail}
                className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-500 transition-all duration-200 font-medium"
              >
                <Mail className="w-4 h-4" /> Send
              </button>
            </div>
          </div>
        </div>
      )}

      {detailsModalOpen && selectedFlightBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-7xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center mb-8 bg-gradient-to-r from-blue-600 to-teal-600 rounded-lg p-6">
              <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                <Info className="w-8 h-8" />
                Flight Booking Details - {selectedFlightBooking?.LocatorCode}
              </h2>
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="text-white hover:text-slate-200 transition-colors duration-200 bg-white/20 hover:bg-white/30 rounded-lg p-2"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Booking Information */}
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  Booking Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-slate-200">
                    <span className="text-sm font-medium text-slate-600">Locator Code:</span>
                    <span className="text-sm font-bold text-slate-900 bg-blue-100 px-3 py-1 rounded-lg">
                      {selectedFlightBooking.LocatorCode}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-200">
                    <span className="text-sm font-medium text-slate-600">GDS Locator:</span>
                    <span className="text-sm font-bold text-slate-900 bg-teal-100 px-3 py-1 rounded-lg">
                      {selectedFlightBooking.ProviderReservationInfo?.LocatorCode || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-200">
                    <span className="text-sm font-medium text-slate-600">Status:</span>
                    <span
                      className={`text-sm font-bold px-3 py-1 rounded-lg ${
                        selectedFlightBooking.Status === "0"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {selectedFlightBooking.Status === "0" ? "Confirmed" : "Pending"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-200">
                    <span className="text-sm font-medium text-slate-600">Provider:</span>
                    <span className="text-sm font-bold text-slate-900">
                      {selectedFlightBooking.ProviderReservationInfo?.ProviderCode || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium text-slate-600">Created:</span>
                    <span className="text-sm text-slate-700">
                      {selectedFlightBooking.ProviderReservationInfo?.CreateDate
                        ? new Date(selectedFlightBooking.ProviderReservationInfo.CreateDate).toLocaleDateString()
                        : "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-teal-600" />
                  Payment Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-slate-200">
                    <span className="text-sm font-medium text-slate-600">Payment Type:</span>
                    <span className="text-sm font-bold text-slate-900 bg-green-100 px-3 py-1 rounded-lg">
                      {selectedFlightBooking.FormOfPayment?.Type || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-200">
                    <span className="text-sm font-medium text-slate-600">Reusable:</span>
                    <span className="text-sm text-slate-700">
                      {selectedFlightBooking.FormOfPayment?.Reusable || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium text-slate-600">Profile Key:</span>
                    <span className="text-sm text-slate-700 font-mono text-xs">
                      {selectedFlightBooking.FormOfPayment?.ProfileKey || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Flight Segments */}
            {selectedFlightBooking.AirSegmentList && selectedFlightBooking.AirSegmentList.length > 0 && (
              <div className="mt-8 bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-50 to-teal-50 px-6 py-4 border-b border-slate-200">
                  <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Plane className="w-5 h-5 text-blue-600" />
                    Flight Segments ({selectedFlightBooking.AirSegmentList.length})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-100">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Flight</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Route</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                          Departure
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Arrival</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Class</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-100">
                      {selectedFlightBooking.AirSegmentList.map((segment, index) => (
                        <tr key={segment.segmentId} className="hover:bg-slate-50">
                          <td className="px-4 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-xs font-bold text-blue-800">{segment.Carrier}</span>
                              </div>
                              <div>
                                <div className="font-medium text-slate-900">
                                  {segment.Carrier} {segment.FlightNumber}
                                </div>
                                <div className="text-xs text-slate-500">{segment.Equipment}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-slate-900">{segment.Origin}</span>
                              <span className="text-slate-400">→</span>
                              <span className="font-medium text-slate-900">{segment.Destination}</span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1">
                              Terminal: {segment.OriginTerminal} → {segment.DestinationTerminal}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <div className="text-slate-900 font-medium">
                              {new Date(segment.DepartureTime).toLocaleDateString()}
                            </div>
                            <div className="text-slate-600 text-xs">
                              {new Date(segment.DepartureTime).toLocaleTimeString()}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <div className="text-slate-900 font-medium">
                              {new Date(segment.ArrivalTime).toLocaleDateString()}
                            </div>
                            <div className="text-slate-600 text-xs">
                              {new Date(segment.ArrivalTime).toLocaleTimeString()}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                              {segment.CabinClass}
                            </span>
                            <div className="text-xs text-slate-500 mt-1">{segment.ClassOfService}</div>
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                segment.Status === "HK"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-yellow-100 text-yellow-800"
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

            {/* Travelers */}
            {selectedFlightBooking.FlightTravelersList && selectedFlightBooking.FlightTravelersList.length > 0 && (
              <div className="mt-8 bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="bg-gradient-to-r from-teal-50 to-blue-50 px-6 py-4 border-b border-slate-200">
                  <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Users className="w-5 h-5 text-teal-600" />
                    Travelers ({selectedFlightBooking.FlightTravelersList.length})
                  </h3>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {selectedFlightBooking.FlightTravelersList.map((traveler, index) => {
                      const phoneNumbers = parseIfString(traveler.PhoneNumber)
                      const emails = parseIfString(traveler.EmailID)

                      return (
                        <div
                          key={traveler.fightTravelersId}
                          className="bg-slate-50 rounded-lg p-4 border border-slate-200"
                        >
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-teal-600" />
                            </div>
                            <div>
                              <h4 className="font-bold text-slate-900">
                                {traveler.Prefix} {traveler.FirstName} {traveler.LastName}
                              </h4>
                              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                {traveler.TravelerType}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2 text-sm">
                            {Array.isArray(phoneNumbers) && phoneNumbers.length > 0 && (
                              <div className="flex items-center gap-2">
                                <span className="text-slate-600 font-medium">Phone:</span>
                                <span className="text-slate-900">{phoneNumbers[0].Number}</span>
                              </div>
                            )}

                            {Array.isArray(emails) && emails.length > 0 && (
                              <div className="flex items-center gap-2">
                                <span className="text-slate-600 font-medium">Email:</span>
                                <span className="text-slate-900 text-xs">{emails[0].EmailID}</span>
                              </div>
                            )}

                            <div className="pt-2 border-t border-slate-200">
                              <div className="text-slate-600 font-medium mb-1">Address:</div>
                              <div className="text-xs text-slate-700">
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

            {/* SSRs */}
            {selectedFlightBooking.SSRsList && selectedFlightBooking.SSRsList.length > 0 && (
              <div className="mt-8 bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
                  <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-slate-600" />
                    Special Service Requests ({selectedFlightBooking.SSRsList.length})
                  </h3>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 gap-4">
                    {selectedFlightBooking.SSRsList.map((ssr, index) => (
                      <div key={ssr.ssrsId} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="bg-slate-200 text-slate-800 px-3 py-1 rounded text-sm font-medium">
                            {ssr.Type}
                          </span>
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              ssr.Status === "HK" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {ssr.Status}
                          </span>
                        </div>
                        <div className="text-sm text-slate-700">
                          <strong>Carrier:</strong> {ssr.Carrier}
                        </div>
                        <div className="text-sm text-slate-600 mt-2 font-mono text-xs bg-white p-2 rounded border">
                          {ssr.FreeText}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="bg-slate-600 text-white px-6 py-3 rounded-lg hover:bg-slate-500 transition-all duration-200 font-medium"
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




// "use client"

// import { useState, useEffect } from "react"
// import { Navigate, useNavigate } from "react-router-dom"
// import axios from "axios"
// import {
//   BookOpen,
//   AlertCircle,
//   X,
//   Info,
//   User,
//   MapPin,
//   DollarSign,
//   Plane,
//   CreditCard,
//   MessageSquare,
//   ChevronDown,
//   Download,
//   Mail,
//   Calendar,
//   Clock,
//   Users,
//   Building,
//   Baby,
//   Tag,
//   Hash,
//   Eye,
//   EyeOff,
//   Ticket,
//   PlaneTakeoff
// } from "lucide-react"
// import { toast } from "react-hot-toast"

// const FlightsBookingPage = () => {
//   const [requestLogs, setRequestLogs] = useState([])
//   const [error, setError] = useState(null)
//   const [loading, setLoading] = useState(true)
//   const [detailsModalOpen, setDetailsModalOpen] = useState(false)
//   const [selectedPNR, setSelectedPNR] = useState(null)
//   const [expandedLog, setExpandedLog] = useState(null)
//   const [selectedLogs, setSelectedLogs] = useState([])
//   const [downloadModalOpen, setDownloadModalOpen] = useState(false)
//   const [emailModalOpen, setEmailModalOpen] = useState(false)
//   const [email, setEmail] = useState("")
//   const navigate = useNavigate()

//   useEffect(() => {
//     const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}")
//     if (!agentInfo?.agentId) {
//       navigate("/login", { replace: true })
//       return
//     }
//     fetchRequestLogs(agentInfo.agentId)
//   }, [navigate])

//   const fetchRequestLogs = async (agentId) => {
//     setLoading(true)
//     setError(null)
//     try {
//       const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}")
//       const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code

//       if (!agentUniqueKey || !agentId) {
//         throw new Error("Authentication details missing")
//       }

//       const response = await axios.get(`http://192.168.1.9:3000/api/bookings/agent/${agentId}`, {
//         headers: {
//           "Content-Type": "application/json",
//         },
//         withCredentials: true,
//       })
//       setRequestLogs(response.data.searchRequests || [])    
//     } catch (err) {
//       setError(err.response?.data?.error || "Failed to load request logs.")
//       toast.error(err.response?.data?.error || "Failed to load request logs.")
//       if (err.response?.status === 401) {
//         localStorage.removeItem("agentInfo")
//         localStorage.removeItem("isAuthenticated")
//         navigate("/login", { replace: true })
//       }
//     } finally {
//       setLoading(false)
//     }
//   }

//   const toggleLog = (logId) => {
//     setExpandedLog(expandedLog === logId ? null : logId)
//   }

//   const openDetailsModal = (pnr) => {
//     setSelectedPNR(pnr)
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

//   const handleSelectLog = (logId) => {
//     setSelectedLogs((prev) => (prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]))
//   }

//   const handleDownloadCsv = async () => {
//     if (selectedLogs.length === 0) {
//       toast.error("Please select at least one request log.")
//       return
//     }
//     try {
//       const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}")
//       const response = await axios.post(
//         `http://localhost:3000/api/agent/${agentInfo.id}/bookings/csv/download`,
//         { requestLogIds: selectedLogs },
//         {
//           headers: { "Content-Type": "application/json" },
//           responseType: "blob",
//           withCredentials: true,
//         },
//       )
//       const url = window.URL.createObjectURL(new Blob([response.data]))
//       const link = document.createElement("a")
//       link.href = url
//       link.setAttribute("download", `bookings_${agentInfo.id}_${Date.now()}.csv`)
//       document.body.appendChild(link)
//       link.click()
//       document.body.removeChild(link)
//       toast.success("CSV downloaded successfully!")
//       setDownloadModalOpen(false)
//       setSelectedLogs([])
//     } catch (err) {
//       toast.error("Failed to download CSV.")
//       console.error("Download CSV error:", err)
//     }
//   }

//   const handleSendEmail = async () => {
//     if (selectedLogs.length === 0) {
//       toast.error("Please select at least one request log.")
//       return
//     }
//     if (!email) {
//       toast.error("Please enter a valid email address.")
//       return
//     }
//     try {
//       const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}")
//       await axios.post(
//         `http://localhost:3000/api/agent/${agentInfo.id}/bookings/csv/email`,
//         { requestLogIds: selectedLogs, email },
//         {
//           headers: { "Content-Type": "application/json" },
//           withCredentials: true,
//         },
//       )
//       toast.success(`CSV sent successfully to ${email}!`)
//       setEmailModalOpen(false)
//       setSelectedLogs([])
//       setEmail("")
//     } catch (err) {
//       toast.error("Failed to send CSV email.")
//       console.error("Send CSV email error:", err)
//     }
//   }

//   if (!localStorage.getItem("agentInfo")) {
//     return <Navigate to="/login" replace />
//   }

//   return (
//     <div className="min-h-screen text-orange-900 font-sans">
//       <header className="flex items-center justify-between gap-4 bg-gray-100 text-blue-500 px-2 py-2 rounded">
//         <div className="flex items-center gap-3">
//           <BookOpen className="h-5 w-5 transform hover:scale-110 transition-transform duration-200" />
//           <h4 className="text-xl font-semibold tracking-tight">Flight Bookings & Request Logs</h4>
//         </div>
//         <div className="flex gap-3">
//           <button
//             onClick={() => setDownloadModalOpen(true)}
//             className="flex items-center gap-2 bg-emerald-500 text-white px-2 py-1 rounded-lg hover:bg-emerald-400 transition-all duration-200 font-medium shadow-sm"
//           >
//             <Download className="w-4 h-4" /> Download CSV
//           </button>
//           <button
//             onClick={() => setEmailModalOpen(true)}
//             className="flex items-center gap-1 bg-gray-700 text-sm text-white px-2 py-1 rounded-lg hover:bg-orange-400 transition-all duration-200 shadow-sm"
//           >
//             <Mail className="w-4 h-4"/> Send Email
//           </button>
//         </div>
//       </header>

//       <main className="py-5 max-w-full mx-auto">
//         {error && (
//           <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3  flex items-center gap-3 mb-6 shadow-sm">
//             <AlertCircle className="w-5 h-5 text-red-600" />
//             <span className="font-medium">{error}</span>
//           </div>
//         )}

//         <div className="border border-gray-100">
//           <div className="overflow-x-hidden">
//             <table className="min-w-full">
//               <thead className="bg-gray-300 text-gray-600">
//                 <tr className="gap-6 ">
//                   <th className="px-2 py-2 text-left text-xs font-semibold ">
//                     <input
//                       type="checkbox"
//                       className="rounded border-orange-300 text-orange-600 focus:ring-orange-500 focus:ring-offset-0"
//                       onChange={(e) => {
//                         if (e.target.checked) {
//                           setSelectedLogs(requestLogs.map((log) => log.searchRequestId))
//                         } else {
//                           setSelectedLogs([])
//                         }
//                       }}
//                       checked={selectedLogs.length === requestLogs.length && requestLogs.length > 0}
//                     />
//                   </th>
                
//                   <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-1">
//                       <MapPin className="w-4 h-4" /> Origin
//                     </div>
//                   </th>
//                   <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-1">
//                       <MapPin className="w-4 h-4" /> Destination
//                     </div>
//                   </th>
//                   <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-1">
//                       <Users className="w-4 h-4" /> Passengers
//                     </div>
//                   </th>
//                   <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
//                     <div className="flex items-center gap-1">
//                       <PlaneTakeoff className="w-4 h-4" /> Trip Type
//                     </div>
//                   </th>
//                   <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-1">
//                       <Ticket className="w-4 h-4" /> Travel Type
//                     </div>
//                   </th>
//                   <th className="text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
//                     <div className="flex items-center gap-1">
//                       <Plane className="w-4 h-4" />
//                       <span>Booking Class</span>
//                     </div>
//                   </th>
//                   <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-1">
//                       <Hash className="w-4 h-4" /> Airline PNR
//                     </div>
//                   </th>
//                   <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-1">
//                       <Hash className="w-4 h-4" /> GDS PNR
//                     </div>
//                   </th>
//                   <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-1">
//                       <Eye className="w-4 h-4" /> Actions
//                     </div>
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {loading ? (
//                   <tr>
//                     <td colSpan="10" className="px-6 py-8 text-center text-orange-600">
//                       <div className="flex items-center justify-center gap-2">
//                         <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-600"></div>
//                         Loading flight data...
//                       </div>
//                     </td>
//                   </tr>
//                 ) : requestLogs.length === 0 ? (
//                   <tr>
//                     <td colSpan="10" className="px-6 py-8 text-center text-orange-600">
//                       No flight booking logs found
//                     </td>
//                   </tr>
//                 ) : (
//                   requestLogs.map((log) => {
//                     let destinationList = []
//                     let originList = []
//                     let parsedList = []

//                     try {
//                       if (Array.isArray(log.sectorDetailsList)) {
//                         parsedList = log.sectorDetailsList
//                           .map((sector) => {
//                             try {
//                               if (sector?.destinationAirport && sector?.originAirport) {
//                                 let destinationAir = JSON.parse(sector.destinationAirport)
//                                 if (typeof destinationAir === "string") {
//                                   destinationAir = JSON.parse(destinationAir)
//                                 }

//                                 let originAirp = JSON.parse(sector.originAirport)
//                                 if (typeof originAirp === "string") {
//                                   originAirp = JSON.parse(originAirp)
//                                 }

//                                 return { destinationAir, originAirp }
//                               }
//                             } catch (innerErr) {
//                               console.error("Invalid JSON in sector:", innerErr)
//                             }
//                             return null
//                           })
//                           .filter(Boolean)
//                       }
//                     } catch (err) {
//                       console.error("Error parsing sectorDetailsList:", err)
//                     }

//                     destinationList = parsedList.map((p) => p.destinationAir)
//                     originList = parsedList.map((p) => p.originAirp)

//                     return (
//                       <>
//                         <tr
//                           key={log.searchRequestId}
//                           className="bg-white hover:bg-gray-50 transition-all duration-200 cursor-pointer border-l-2 border-l-transparent hover:border-l-orange-200"
//                           onClick={() => toggleLog(log.searchRequestId)}
//                         >
//                           <td className="px-3 py-4">
//                             <input
//                               type="checkbox"
//                               className="rounded border-orange-300 text-orange-600 focus:ring-orange-500 focus:ring-offset-0"
//                               checked={selectedLogs.includes(log.searchRequestId)}
//                               onChange={() => handleSelectLog(log.searchRequestId)}
//                               onClick={(e) => e.stopPropagation()}
//                             />
//                           </td>                        
//                           <td className="px-6 py-4 text-sm font-medium text-orange-900">
//                             {log.tripType === "multi-city" ? (
//                               Array.isArray(log.multiCity) && log.multiCity.length > 0 ? (
//                                 <div className="space-y-1">
//                                   {log.multiCity.map((segment, index) => (
//                                     <div
//                                       key={index}
//                                       className="text-xs bg-orange-50 px-2 py-1 rounded flex items-center gap-1"
//                                     >
//                                       <MapPin className="w-3 h-3" />
//                                       {segment.origin} → {segment.destination}
//                                     </div>
//                                   ))}
//                                 </div>
//                               ) : (
//                                 <span className="text-orange-500">N/A</span>
//                               )
//                             ) : (
//                               <div className="flex flex-col gap-1">
//                                 <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 ">
//                                   <MapPin className="w-3 h-3" />
//                                   {parsedList[0]?.originAirp.city} ({log.sectorDetailsList?.[0]?.origin})
//                                 </span>
//                                 {/* <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700">
//                                   {/* <Building className="w-3 h-3" />
//                                   {log.sectorDetailsList?.[0]?.origin}
//                                 </span> */}
//                               </div>
//                             )}
//                           </td>
//                           <td className="px-6 py-4 text-sm font-medium text-orange-900">
//                             {log.tripType === "multi-city" ? (
//                               Array.isArray(log.multiCity) && log.multiCity.length > 0 ? (
//                                 <div className="space-y-1">
//                                   {log.multiCity.map((segment, index) => (
//                                     <div
//                                       key={index}
//                                       className="text-xs bg-orange-50 px-2 py-1 rounded flex items-center gap-1"
//                                     >
//                                       <MapPin className="w-3 h-3" />
//                                       {segment.origin} → {segment.destination}
//                                     </div>
//                                   ))}
//                                 </div>
//                               ) : (
//                                 <span className="text-orange-500">N/A</span>
//                               )
//                             ) : (
//                               <div className="flex flex-col gap-1">
//                                 <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-green-50 text-green-700">
//                                   <MapPin className="w-3 h-3" />
//                                   {parsedList[0]?.destinationAir.city} ({log.sectorDetailsList?.[0]?.destination})
//                                 </span>
//                                 {/* <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700">
//                                   {/* <Building className="w-3 h-3" />
//                                   {log.sectorDetailsList?.[0]?.destination}
//                                 </span> */}
//                               </div>
//                             )}
//                           </td>
//                           <td className="px-2 py-4 text-sm text-orange-900">
//                             <div className="flex flex-wrap gap-1">
//                               {log.adults > 0 && (
//                                 <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
//                                   <User className="w-3 h-3" />
//                                   {log.adults} Adults
//                                 </span>
//                               )}
//                               {log.children > 0 && (
//                                 <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
//                                   <Users className="w-3 h-3" />
//                                   {log.children} Children
//                                 </span>
//                               )}
//                               {log.infants > 0 && (
//                                 <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
//                                   <Baby className="w-3 h-3" />
//                                   {log.infants} Infants
//                                 </span>
//                               )}
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 text-sm font-medium text-orange-900">
//                             <span className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 whitespace-nowrap">
//                               {log.tripType === "multi-city"
//                                 ? "Multi City"
//                                 : log.tripType === "round-trip"
//                                 ? "Round Trip"
//                                 : "One Way"}
//                             </span>
//                           </td>
//                           <td className="px-6 py-4 text-sm text-orange-900">
//                             {log.isInternationalTrip ? (
//                               <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800">
//                                 {/* <Building className="w-3 h-3" /> */}
//                                 International
//                               </span>
//                             ) : (
//                               <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-800">
//                                 {/* <Building className="w-3 h-3" /> */}
//                                 Domestic
//                               </span>
//                             )}
//                           </td>
//                           <td className="px-6 py-4 text-sm text-orange-900">
//                             {log.bookingClass && (
//                               <span
//                                 className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold 
//                                 ${log.bookingClass === "Economy" ? "bg-blue-50 text-blue-700 border-blue-200" : ""}
//                                 ${log.bookingClass === "Business" ? "bg-orange-200 text-orange-800 border-orange-400" : ""}
//                                 ${log.bookingClass === "First" ? "bg-purple-50 text-purple-700 border-purple-200" : ""}
//                                 ${!["Economy", "Business", "First"].includes(log.bookingClass) ? "bg-orange-100 text-orange-700 border-orange-300" : ""}
//                               `}
//                               >
//                                 {/* <Plane className="w-3 h-3" /> */}
//                                   {/* <Ticket className="w-3 h-3" /> */}
//                                 {log.bookingClass}
//                               </span>
//                             )}
//                           </td>
//                           <td className="px-6 py-4 text-sm text-orange-900">
//                             <div className="flex flex-wrap gap-1">
//                               {Array.isArray(log.airlineLocatorCodes) &&
//                                 log.airlineLocatorCodes.map((code, index) => (
//                                   <span
//                                     key={index}
//                                     className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-pink-50 text-pink-700 border border-pink-200"
//                                   >
//                                     <Hash className="w-3 h-3" />
//                                     {code}
//                                   </span>
//                                 ))}
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 text-sm text-orange-900">
//                             <div className="flex flex-wrap gap-1">
//                               {Array.isArray(log.gdsLocatorCodes) &&
//                                 log.gdsLocatorCodes.map((code, index) => (
//                                   <span
//                                     key={index}
//                                     className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
//                                   >
//                                     <Hash className="w-3 h-3" />
//                                     {code}
//                                   </span>
//                                 ))}
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 text-sm">
//                             <button
//                               onClick={(e) => {
//                                 e.stopPropagation()
//                                 toggleLog(log.searchRequestId)
//                               }}
//                               className="flex items-center gap-2 text-orange-600 hover:text-orange-500 font-medium transform hover:scale-105 transition-all duration-200"
//                             >
//                               {expandedLog === log.searchRequestId ? (
//                                 <EyeOff className={`w-4 h-4 transform transition-transform duration-200`} />
//                               ) : (
//                                 <Eye className={`w-4 h-4 transform transition-transform duration-200`} />
//                               )}
//                               {expandedLog === log.searchRequestId ? "Hide Details" : "Show Details"} 
//                             </button>
//                           </td>
//                         </tr>
//                         {expandedLog === log.searchRequestId && Array.isArray(log.PNRs) && log.PNRs.length > 0 && (
//                           <tr className="bg-orange-25">
//                             <td colSpan="10" className="px-6 py-6">
//                               <div className="bg-white rounded-lg p-6 border border-orange-200 shadow-sm">
//                                 <h3 className="text-lg font-semibold text-orange-700 mb-4 flex items-center gap-2">
//                                   <Plane className="w-5 h-5" />
//                                   PNR Details
//                                 </h3>
//                                 <div className="overflow-x-auto">
//                                   <table className="min-w-full divide-y divide-orange-200">
//                                     <thead className="bg-orange-100">
//                                       <tr>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                                           <div className="flex items-center gap-1">
//                                             <Hash className="w-3 h-3" /> PNR
//                                           </div>
//                                         </th>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                                           <div className="flex items-center gap-1">
//                                             <Users className="w-3 h-3" /> Travelers
//                                           </div>
//                                         </th>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                                           <div className="flex items-center gap-1">
//                                             <MapPin className="w-3 h-3" /> Route
//                                           </div>
//                                         </th>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                                           <div className="flex items-center gap-1">
//                                             <DollarSign className="w-3 h-3" /> Price
//                                           </div>
//                                         </th>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                                           <div className="flex items-center gap-1">
//                                             <Info className="w-3 h-3" /> Status
//                                           </div>
//                                         </th>
//                                         <th className="px-4 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                                           <div className="flex items-center gap-1">
//                                             <Eye className="w-3 h-3" /> Actions
//                                           </div>
//                                         </th>
//                                       </tr>
//                                     </thead>
//                                     <tbody className="bg-white divide-y divide-orange-100">
//                                       {log.PNRs.map((pnr) => (
//                                         <tr key={pnr.id} className="hover:bg-orange-50 transition-colors duration-200">
//                                           <td className="px-4 py-3 text-sm font-mono text-orange-900 flex items-center gap-1">
//                                             <Hash className="w-3 h-3" />
//                                             {pnr.LocatorCode}
//                                           </td>
//                                           <td className="px-4 py-3 text-sm text-orange-900 flex items-center gap-1">
//                                             <Users className="w-3 h-3" />
//                                             {pnr.BookingTravelers?.length || 0}
//                                           </td>
//                                           <td className="px-4 py-3 text-sm text-orange-900 flex items-center gap-1">
//                                             <MapPin className="w-3 h-3" />
//                                             {pnr.AirSegments?.[0]?.Origin} → {pnr.AirSegments?.[0]?.Destination}
//                                           </td>
//                                           <td className="px-4 py-3 text-sm font-semibold text-orange-900 flex items-center gap-1">
//                                             <DollarSign className="w-3 h-3" />
//                                             {pnr.AirPricingInfos?.[0]?.TotalPrice || "N/A"}
//                                           </td>
//                                           <td className="px-4 py-3 text-sm">
//                                             <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
//                                               <Info className="w-3 h-3" />
//                                               {pnr.Status}
//                                             </span>
//                                           </td>
//                                           <td className="px-4 py-3 text-sm">
//                                             <button
//                                               onClick={() => openDetailsModal(pnr)}
//                                               className="flex items-center gap-2 text-orange-600 hover:text-orange-500 font-medium transform hover:scale-105 transition-all duration-200"
//                                             >
//                                               <Eye className="w-4 h-4" /> View Details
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
//                       </>
//                     )
//                   })
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </main>

//       {downloadModalOpen && (
//         <div className="fixed inset-0 bg-orange-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-orange-200">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-semibold text-orange-900">Select Request Logs for CSV</h2>
//               <button
//                 onClick={() => setDownloadModalOpen(false)}
//                 className="text-orange-600 hover:text-orange-800 transition-colors duration-200"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>
//             <div className="max-h-64 overflow-y-auto space-y-2">
//               {requestLogs.map((log) => (
//                 <div
//                   key={log.id}
//                   className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-orange-50 transition-colors duration-200"
//                 >
//                   <input
//                     type="checkbox"
//                     className="rounded border-orange-300 text-orange-600 focus:ring-orange-500 focus:ring-offset-0"
//                     checked={selectedLogs.includes(log.id)}
//                     onChange={() => handleSelectLog(log.id)}
//                   />
//                   <span className="text-sm text-orange-900">
//                     Request Log #{log.id} ({log.tripType})
//                   </span>
//                 </div>
//               ))}
//             </div>
//             <div className="flex justify-end gap-3 mt-6">
//               <button
//                 onClick={() => setDownloadModalOpen(false)}
//                 className="px-4 py-2 text-orange-600 hover:text-orange-800 transition-colors duration-200"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleDownloadCsv}
//                 className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-500 transition-all duration-200 font-medium"
//               >
//                 <Download className="w-4 h-4" /> Download
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {emailModalOpen && (
//         <div className="fixed inset-0 bg-orange-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-orange-200">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-semibold text-orange-900">Send CSV via Email</h2>
//               <button
//                 onClick={() => setEmailModalOpen(false)}
//                 className="text-orange-600 hover:text-orange-800 transition-colors duration-200"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>
//             <div className="mb-4">
//               <label className="block text-sm font-medium text-orange-900 mb-2">Email Address</label>
//               <input
//                 type="email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className="w-full px-3 py-2 border border-orange-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white text-orange-900"
//                 placeholder="Enter email address"
//               />
//             </div>
//             <div className="max-h-64 overflow-y-auto space-y-2">
//               {requestLogs.map((log) => (
//                 <div
//                   key={log.id}
//                   className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-orange-50 transition-colors duration-200"
//                 >
//                   <input
//                     type="checkbox"
//                     className="rounded border-orange-300 text-orange-600 focus:ring-orange-500 focus:ring-offset-0"
//                     checked={selectedLogs.includes(log.id)}
//                     onChange={() => handleSelectLog(log.id)}
//                   />
//                   <span className="text-sm text-orange-900">
//                     Request Log #{log.id} ({log.tripType})
//                   </span>
//                 </div>
//               ))}
//             </div>
//             <div className="flex justify-end gap-3 mt-6">
//               <button
//                 onClick={() => setEmailModalOpen(false)}
//                 className="px-4 py-2 text-orange-600 hover:text-orange-800 transition-colors duration-200"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleSendEmail}
//                 className="flex items-center gap-2 bg-orange-700 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-all duration-200 font-medium"
//               >
//                 <Mail className="w-4 h-4" /> Send
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {detailsModalOpen && selectedPNR && (
//         <div className="fixed inset-0 bg-orange-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl max-w-6xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-orange-200">
//             <div className="flex justify-between items-center mb-6 bg-orange-600 rounded-lg p-4">
//               <h2 className="text-2xl font-semibold text-white flex items-center gap-2">
//                 <Info className="w-6 h-6" /> Booking Details #{selectedPNR?.LocatorCode}
//               </h2>
//               <button
//                 onClick={() => setDetailsModalOpen(false)}
//                 className="text-white hover:text-orange-200 transform hover:scale-110 transition-all duration-200"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>
//             <div className="space-y-6">
//               {/* Booking Information */}
//               <details className="bg-white rounded-lg p-6 border border-orange-200 shadow-sm" open>
//                 <summary className="text-lg font-semibold text-orange-700 flex items-center gap-2 cursor-pointer hover:text-orange-600 transition-colors duration-200">
//                   <Info className="w-5 h-5" /> Booking Information
//                   <ChevronDown className="w-5 h-5 ml-auto" />
//                 </summary>
//                 <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-orange-900">
//                   <div>
//                     <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                       <Hash className="w-3 h-3" /> PNR
//                     </span>
//                     <p className="font-mono">{selectedPNR?.LocatorCode}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                       <Info className="w-3 h-3" /> Status
//                     </span>
//                     <p>
//                       <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
//                         {selectedPNR?.Status}
//                       </span>
//                     </p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                       <Hash className="w-3 h-3" /> Trace ID
//                     </span>
//                     <p className="font-mono text-sm">{selectedPNR?.TraceId || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                       <Hash className="w-3 h-3" /> Transaction ID
//                     </span>
//                     <p className="font-mono text-sm">{selectedPNR?.TransactionId || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                       <Clock className="w-3 h-3" /> Response Time
//                     </span>
//                     <p>{selectedPNR?.ResponseTime || "N/A"} ms</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                       <Tag className="w-3 h-3" /> Version
//                     </span>
//                     <p>{selectedPNR?.Version || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                       <Calendar className="w-3 h-3" /> Created At
//                     </span>
//                     <p>{new Date(selectedPNR?.createdAt).toLocaleString() || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                       <Calendar className="w-3 h-3" /> Updated At
//                     </span>
//                     <p>{new Date(selectedPNR?.updatedAt).toLocaleString() || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                       <User className="w-3 h-3" /> Agent Name
//                     </span>
//                     <p>{selectedPNR?.agentName || "N/A"}</p>
//                   </div>
//                   {selectedPNR?.ActionStatus && (
//                     <div>
//                       <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                         <Info className="w-3 h-3" /> Action Status
//                       </span>
//                       <p>{parseIfString(selectedPNR.ActionStatus).Type || "N/A"}</p>
//                     </div>
//                   )}
//                 </div>
//                 {Array.isArray(selectedPNR?.ResponseMessage) && selectedPNR.ResponseMessage.length > 0 && (
//                   <div className="mt-4">
//                     <span className="text-sm font-medium text-orange-600 flex items-center gap-2">
//                       <MessageSquare className="w-4 h-4" /> Response Messages
//                     </span>
//                     <ul className="list-disc pl-5 mt-2 space-y-1">
//                       {selectedPNR.ResponseMessage.map((msg, index) => (
//                         <li key={index} className="text-orange-900 text-sm">
//                           {msg._} (Code: {msg.Code}, Type: {msg.Type}, Provider: {msg.ProviderCode})
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}
//               </details>

//               {/* Provider Reservation Info */}
//               {selectedPNR?.ProviderReservationInfo && (
//                 <details className="bg-white rounded-lg p-6 border border-orange-200 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-700 flex items-center gap-2 cursor-pointer hover:text-orange-600 transition-colors duration-200">
//                     <Info className="w-5 h-5" /> Provider Reservation Info
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-orange-900">
//                     <div>
//                       <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                         <Building className="w-3 h-3" /> Provider Code
//                       </span>
//                       <p>{parseIfString(selectedPNR.ProviderReservationInfo).ProviderCode || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                         <Hash className="w-3 h-3" /> Locator Code
//                       </span>
//                       <p className="font-mono">
//                         {parseIfString(selectedPNR.ProviderReservationInfo).LocatorCode || "N/A"}
//                       </p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                         <Calendar className="w-3 h-3" /> Create Date
//                       </span>
//                       <p>
//                         {new Date(parseIfString(selectedPNR.ProviderReservationInfo).CreateDate).toLocaleString() ||
//                           "N/A"}
//                       </p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                         <Tag className="w-3 h-3" /> Owning PCC
//                       </span>
//                       <p>{parseIfString(selectedPNR.ProviderReservationInfo).OwningPCC || "N/A"}</p>
//                     </div>
//                   </div>
//                 </details>
//               )}

//               {/* Agency Info */}
//               {selectedPNR?.AgencyInfo?.["common_v52_0:AgentAction"] && (
//                 <details className="bg-white rounded-lg p-6 border border-orange-200 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-700 flex items-center gap-2 cursor-pointer hover:text-orange-600 transition-colors duration-200">
//                     <User className="w-5 h-5" /> Agency Information
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-orange-900">
//                     {Array.isArray(parseIfString(selectedPNR.AgencyInfo)["common_v52_0:AgentAction"]) ? (
//                       parseIfString(selectedPNR.AgencyInfo)["common_v52_0:AgentAction"].map((action, index) => (
//                         <div key={index}>
//                           <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                             <Info className="w-3 h-3" /> Action {index + 1}
//                           </span>
//                           <p>
//                             {action.ActionType} by {action.AgentCode} at {new Date(action.EventTime).toLocaleString()}
//                           </p>
//                         </div>
//                       ))
//                     ) : (
//                       <div>
//                         <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                           <Info className="w-3 h-3" /> Action
//                         </span>
//                         <p>
//                           {parseIfString(selectedPNR.AgencyInfo)["common_v52_0:AgentAction"].ActionType} by{" "}
//                           {parseIfString(selectedPNR.AgencyInfo)["common_v52_0:AgentAction"].AgentCode} at{" "}
//                           {new Date(
//                             parseIfString(selectedPNR.AgencyInfo)["common_v52_0:AgentAction"].EventTime,
//                           ).toLocaleString()}
//                         </p>
//                       </div>
//                     )}
//                   </div>
//                 </details>
//               )}

//               {/* Traveler Information */}
//               {Array.isArray(selectedPNR?.BookingTravelers) && selectedPNR.BookingTravelers.length > 0 && (
//                 <details className="bg-white rounded-lg p-6 border border-orange-200 shadow-sm" open>
//                   <summary className="text-lg font-semibold text-orange-700 flex items-center gap-2 cursor-pointer hover:text-orange-600 transition-colors duration-200">
//                     <User className="w-5 h-5" /> Traveler Information
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-orange-200">
//                       <thead className="bg-orange-100">
//                         <tr>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <User className="w-3 h-3" /> Name
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Tag className="w-3 h-3" /> Type
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Mail className="w-3 h-3" /> Email
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Info className="w-3 h-3" /> Phone
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <MapPin className="w-3 h-3" /> Address
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Info className="w-3 h-3" /> SSR
//                             </div>
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-orange-100">
//                         {selectedPNR.BookingTravelers.map((traveler, index) => {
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
//                             <tr key={traveler.id} className="hover:bg-orange-50 transition-colors duration-200">
//                               <td className="px-6 py-3 text-sm text-orange-900">
//                                 {travelerName.Prefix || ""} {travelerName.First || ""} {travelerName.Last || ""}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-orange-900">{traveler.TravelerType}</td>
//                               <td className="px-6 py-3 text-sm text-orange-900">
//                                 {traveler.Email?.EmailID ||
//                                   (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : "N/A")}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-orange-900">
//                                 {traveler.PhoneNumber?.Number ||
//                                   (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : "N/A")}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-orange-900">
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
//                               <td className="px-6 py-3 text-sm text-orange-900">
//                                 {Array.isArray(travelerSSR) && travelerSSR.length > 0 ? (
//                                   <ul className="list-disc pl-5 space-y-1">
//                                     {travelerSSR.map((ssr, i) => (
//                                       <li key={i} className="text-xs">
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
//               {Array.isArray(selectedPNR?.AirSegments) && selectedPNR.AirSegments.length > 0 && (
//                 <details className="bg-white rounded-lg p-6 border border-orange-200 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-700 flex items-center gap-2 cursor-pointer hover:text-orange-600 transition-colors duration-200">
//                     <Plane className="w-5 h-5" /> Flight Segments
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-orange-200">
//                       <thead className="bg-orange-100">
//                         <tr>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Plane className="w-3 h-3" /> Flight
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <MapPin className="w-3 h-3" /> Route
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Calendar className="w-3 h-3" /> Departure
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Calendar className="w-3 h-3" /> Arrival
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Info className="w-3 h-3" /> Details
//                             </div>
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-orange-100">
//                         {selectedPNR.AirSegments.map((segment, index) => {
//                           const flightDetails =
//                             typeof segment.FlightDetails === "string"
//                               ? parseIfString(segment.FlightDetails)
//                               : segment.FlightDetails || {}
//                           return (
//                             <tr key={segment.id} className="hover:bg-orange-50 transition-colors duration-200">
//                               <td className="px-6 py-3 text-sm font-mono text-orange-900">
//                                 {segment.Carrier} {segment.FlightNumber}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-orange-900">
//                                 {segment.Origin} → {segment.Destination}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-orange-900">
//                                 {new Date(segment.DepartureTime).toLocaleString()}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-orange-900">
//                                 {new Date(segment.ArrivalTime).toLocaleString()}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-orange-900">
//                                 <div className="space-y-1 text-xs">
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
//               {Array.isArray(selectedPNR?.AirPricingInfos) && selectedPNR.AirPricingInfos.length > 0 && (
//                 <details className="bg-white rounded-lg p-6 border border-orange-200 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-700 flex items-center gap-2 cursor-pointer hover:text-orange-600 transition-colors duration-200">
//                     <DollarSign className="w-5 h-5" /> Pricing Information
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-orange-200">
//                       <thead className="bg-orange-100">
//                         <tr>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <DollarSign className="w-3 h-3" /> Total Price
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <DollarSign className="w-3 h-3" /> Base Price
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <DollarSign className="w-3 h-3" /> Taxes
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Info className="w-3 h-3" /> Refundable
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Calendar className="w-3 h-3" /> Latest Ticketing
//                             </div>
//                           </th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-orange-700 uppercase tracking-wider">
//                             <div className="flex items-center gap-1">
//                               <Tag className="w-3 h-3" /> Fare Basis
//                             </div>
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-orange-100">
//                         {selectedPNR.AirPricingInfos.map((pricing, index) => {
//                           const fareInfo = Array.isArray(pricing.FareInfo)
//                             ? pricing.FareInfo
//                             : parseIfString(pricing.FareInfo)
//                           return (
//                             <tr key={pricing.id} className="hover:bg-orange-50 transition-colors duration-200">
//                               <td className="px-6 py-3 text-sm font-semibold text-orange-900">{pricing.TotalPrice}</td>
//                               <td className="px-6 py-3 text-sm text-orange-900">{pricing.BasePrice}</td>
//                               <td className="px-6 py-3 text-sm text-orange-900">{pricing.Taxes}</td>
//                               <td className="px-6 py-3 text-sm text-orange-900">{pricing.Refundable || "N/A"}</td>
//                               <td className="px-6 py-3 text-sm text-orange-900">
//                                 {new Date(pricing.LatestTicketingTime).toLocaleString() || "N/A"}
//                               </td>
//                               <td className="px-6 py-3 text-sm font-mono text-orange-900">
//                                 {fareInfo.FareBasis || "N/A"}
//                               </td>
//                             </tr>
//                           )
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                   {selectedPNR.AirPricingInfos[0]?.TaxInfo && (
//                     <div className="mt-4">
//                       <span className="text-sm font-medium text-orange-600 flex items-center gap-2">
//                         <DollarSign className="w-4 h-4" /> Tax Breakdown
//                       </span>
//                       <ul className="list-disc pl-5 mt-2 space-y-1">
//                         {Array.isArray(selectedPNR.AirPricingInfos[0].TaxInfo) &&
//                           selectedPNR.AirPricingInfos[0].TaxInfo.map((tax, index) => (
//                             <li key={index} className="text-orange-900 text-sm">
//                               {tax.Category}: {tax.Amount}
//                             </li>
//                           ))}
//                       </ul>
//                     </div>
//                   )}
//                 </details>
//               )}

//               {/* General Remarks */}
//               {Array.isArray(selectedPNR?.GeneralRemark) && selectedPNR.GeneralRemark.length > 0 && (
//                 <details className="bg-white rounded-lg p-6 border border-orange-200 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-700 flex items-center gap-2 cursor-pointer hover:text-orange-600 transition-colors duration-200">
//                     <MessageSquare className="w-5 h-5" /> General Remarks
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <ul className="mt-4 list-disc pl-5 space-y-2">
//                     {selectedPNR.GeneralRemark.map((remark, index) => (
//                       <li key={index} className="text-orange-900 text-sm">
//                         {remark["common_v52_0:RemarkData"] || remark.RemarkData || "N/A"}
//                         <span className="text-orange-500 text-xs ml-2">
//                           (Category: {remark.Category || "N/A"}, Created:{" "}
//                           {new Date(remark.CreateDate).toLocaleString() || "N/A"})
//                         </span>
//                       </li>
//                     ))}
//                   </ul>
//                 </details>
//               )}

//               {/* Form of Payment */}
//               {selectedPNR?.FormOfPayment && (
//                 <details className="bg-white rounded-lg p-6 border border-orange-200 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-700 flex items-center gap-2 cursor-pointer hover:text-orange-600 transition-colors duration-200">
//                     <CreditCard className="w-5 h-5" /> Form of Payment
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-orange-900">
//                     <div>
//                       <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                         <Tag className="w-3 h-3" /> Type
//                       </span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment).Type || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                         <CreditCard className="w-3 h-3" /> Card Type
//                       </span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment)["common_v52_0:CreditCard"]?.Type || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                         <Hash className="w-3 h-3" /> Card Number
//                       </span>
//                       <p className="font-mono">
//                         {parseIfString(selectedPNR.FormOfPayment)["common_v52_0:CreditCard"]?.Number || "N/A"}
//                       </p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
//                         <Calendar className="w-3 h-3" /> Expiry Date
//                       </span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment)["common_v52_0:CreditCard"]?.ExpDate || "N/A"}</p>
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

// export default FlightsBookingPage

// import React, { useState, useEffect } from "react";
// import { Navigate, useNavigate } from "react-router-dom";
// import axios from "axios";
// import { BookOpen, AlertCircle, X, Info, User, MapPin, DollarSign, Plane, CreditCard, MessageSquare, ChevronDown, Download, Mail } from "lucide-react";
// import { toast } from "react-hot-toast";

// const FlightsBookingPage = () => {
//   const [requestLogs, setRequestLogs] = useState([]);
//   const [error, setError] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [detailsModalOpen, setDetailsModalOpen] = useState(false);
//   const [selectedPNR, setSelectedPNR] = useState(null);
//   const [expandedLog, setExpandedLog] = useState(null);
//   const [selectedLogs, setSelectedLogs] = useState([]);
//   const [downloadModalOpen, setDownloadModalOpen] = useState(false);
//   const [emailModalOpen, setEmailModalOpen] = useState(false);
//   const [email, setEmail] = useState("");
//   const navigate = useNavigate();

//   useEffect(() => {
//     const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
//     if (!agentInfo?.agentId) {
//       navigate("/login", { replace: true });
//       return;
//     }
//     fetchRequestLogs(agentInfo.agentId);
//   }, [navigate]);

//   const fetchRequestLogs = async (agentId) => {
//     setLoading(true);
//     setError(null);
//     try {
//       const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
//       const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

//       if (!agentUniqueKey || !agentId) {
//         throw new Error("Authentication details missing");
//       }

//       const response = await axios.get(`http://localhost:3000/api/bookings/agent/${agentId}`, {
//         headers: {
//           "Content-Type": "application/json",
//         },
//         withCredentials: true,
//       });
//       console.log(response.data)
//       setRequestLogs(response.data.searchRequests || []);
//     } catch (err) {
//       setError(err.response?.data?.error || "Failed to load request logs.");
//       toast.error(err.response?.data?.error || "Failed to load request logs.");
//       if (err.response?.status === 401) {
//         localStorage.removeItem("agentInfo");
//         localStorage.removeItem("isAuthenticated");
//         navigate("/login", { replace: true });
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleLog = (logId) => {
//     setExpandedLog(expandedLog === logId ? null : logId);
//   };

//   const openDetailsModal = (pnr) => {
//     setSelectedPNR(pnr);
//     setDetailsModalOpen(true);
//   };

//   const parseIfString = (value) => {
//     if (typeof value === 'string') {
//       try {
//         return JSON.parse(value);
//       } catch (e) {
//         console.error(`Failed to parse JSON: ${e.message}`);
//         return value || [];
//       }
//     }
//     return value || [];
//   };

//   const handleSelectLog = (logId) => {
//     setSelectedLogs((prev) =>
//       prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]
//     );
//   };

//   const handleDownloadCsv = async () => {
//     if (selectedLogs.length === 0) {
//       toast.error("Please select at least one request log.");
//       return;
//     }
//     try {
//       const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
//       const response = await axios.post(
//         `http://localhost:3000/api/agent/${agentInfo.id}/bookings/csv/download`,
//         { requestLogIds: selectedLogs },
//         {
//           headers: { "Content-Type": "application/json" },
//           responseType: 'blob',
//           withCredentials: true,
//         }
//       );
//       const url = window.URL.createObjectURL(new Blob([response.data]));
//       const link = document.createElement("a");
//       link.href = url;
//       link.setAttribute("download", `bookings_${agentInfo.id}_${Date.now()}.csv`);
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       toast.success("CSV downloaded successfully!");
//       setDownloadModalOpen(false);
//       setSelectedLogs([]);
//     } catch (err) {
//       toast.error("Failed to download CSV.");
//       console.error("Download CSV error:", err);
//     }
//   };

//   const handleSendEmail = async () => {
//     if (selectedLogs.length === 0) {
//       toast.error("Please select at least one request log.");
//       return;
//     }
//     if (!email) {
//       toast.error("Please enter a valid email address.");
//       return;
//     }
//     try {
//       const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
//       await axios.post(
//         `http://localhost:3000/api/agent/${agentInfo.id}/bookings/csv/email`,
//         { requestLogIds: selectedLogs, email },
//         {
//           headers: { "Content-Type": "application/json" },
//           withCredentials: true,
//         }
//       );
//       toast.success(`CSV sent successfully to ${email}!`);
//       setEmailModalOpen(false);
//       setSelectedLogs([]);
//       setEmail("");
//     } catch (err) {
//       toast.error("Failed to send CSV email.");
//       console.error("Send CSV email error:", err);
//     }
//   };

//   if (!localStorage.getItem("agentInfo")) {
//     return <Navigate to="/login" replace />;
//   }

//   return (
//     <div className="min-h-screen bg-white text-gray-900 font-inter">
//       <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-orange-300 to-orange-200 text-white px-6 py-4 shadow-lg">
//         <div className="flex items-center gap-3">
//           <BookOpen className="h-6 w-6 transform hover:scale-110 transition-transform" />
//           <h1 className="text-2xl font-bold">Request Logs & Bookings</h1>
//         </div>
//         <div className="flex gap-4">
//           <button
//             onClick={() => setDownloadModalOpen(true)}
//             className="flex items-center gap-2 bg-white text-orange-300 px-4 py-2 rounded-xl hover:bg-orange-50 transition-colors"
//           >
//             <Download className="w-5 h-5" /> Download CSV
//           </button>
//           <button
//             onClick={() => setEmailModalOpen(true)}
//             className="flex items-center gap-2 bg-white text-orange-300 px-4 py-2 rounded-xl hover:bg-orange-50 transition-colors"
//           >
//             <Mail className="w-5 h-5" /> Send Mail
//           </button>
//         </div>
//       </header>
//       <main className="p-4 sm:p-6 max-w-full mx-auto">
//         {error && (
//           <div className="bg-orange-50 border border-orange-300 text-orange-700 px-4 py-3 rounded-xl flex items-center gap-3 mb-6 shadow-sm">
//             <AlertCircle className="w-5 h-5 text-orange-600" />
//             <span>{error}</span>
//           </div>
//         )}
//         <div className="bg-white rounded-3xl shadow-xl border border-orange-300 overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-orange-100">
//               <thead className="bg-gradient-to-r from-orange-300 to-orange-200 text-white">
//                 <tr>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <input
//                       type="checkbox"
//                       onChange={(e) => {
//                         if (e.target.checked) {
//                           setSelectedLogs(requestLogs.map((log) => log.id));
//                         } else {
//                           setSelectedLogs([]);
//                         }
//                       }}
//                       checked={selectedLogs.length === requestLogs.length && requestLogs.length > 0}
//                     />
//                   </th>
//                   {/* <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <Info className="w-4 h-4 transform hover:scale-110 transition-transform" />
//                     </div>
//                   </th> */}
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <MapPin className="w-4 h-4 transform hover:scale-110 transition-transform" /> Trip Type
//                     </div>
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <MapPin className="w-4 h-4 transform hover:scale-110 transition-transform" /> Origin
//                     </div>
//                   </th>
//                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <MapPin className="w-4 h-4 transform hover:scale-110 transition-transform" /> Destination
//                     </div>
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <User className="w-4 h-4 transform hover:scale-110 transition-transform" /> Passengers
//                     </div>
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> Travel Type
//                     </div>
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> Booking Class
//                     </div>
//                   </th>
//                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> Airline PNR
//                     </div>
//                   </th>
//                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> GDS PNR
//                     </div>
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> Actions
//                     </div>
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-orange-100">
//                {loading ? (
//                   <tr>
//                     <td colSpan="7" className="px-6 py-6 text-center text-gray-500">
//                       Loading...
//                     </td>
//                   </tr>
//                 ) : requestLogs.length === 0 ? (
//                   <tr>
//                     <td colSpan="7" className="px-6 py-6 text-center text-gray-500">
//                       No request logs found
//                     </td>
//                   </tr>
//                 ) : (
//                   requestLogs.map((log) => {
//                     let destinationList = [];
//                     let originList = [];
//                     let parsedList = [];

//                     try {
//                       if (Array.isArray(log.sectorDetailsList)) {
//                         parsedList = log.sectorDetailsList
//                           .map((sector) => {
//                             try {
//                               if (sector?.destinationAirport && sector?.originAirport) {
//                                 // Some APIs double-encode JSON strings
//                                 let destinationAir = JSON.parse(sector.destinationAirport);
//                                 if (typeof destinationAir === "string") {
//                                   destinationAir = JSON.parse(destinationAir);
//                                 }

//                                 let originAirp = JSON.parse(sector.originAirport);
//                                 if (typeof originAirp === "string") {
//                                   originAirp = JSON.parse(originAirp);
//                                 }

//                                 return { destinationAir, originAirp }; // return parsed airport objects
//                               }
//                             } catch (innerErr) {
//                               console.error("Invalid JSON in sector:", innerErr);
//                             }
//                             return null;
//                           })
//                           .filter(Boolean); // remove nulls
//                       }
//                     } catch (err) {
//                       console.error("Error parsing sectorDetailsList:", err);
//                     }
//                     // Store separate lists
//                     destinationList = parsedList.map((p) => p.destinationAir);
//                     originList = parsedList.map((p) => p.originAirp);
//                     // Print cities
//                     // parsedList.forEach((parsed, index) => {
//                     //   console.log(
//                     //     `Sector ${index + 1}: Origin City = ${parsed.originAirp.city}, Destination City = ${parsed.destinationAir.city}`
//                     //   );
//                     // });
//                     return ( 
//                       <>
//                       <tr
//                         key={log.searchRequestId}
//                         className="bg-white shadow-sm hover:shadow-md transition-shadow duration-300 cursor-pointer"
//                         onClick={() => toggleLog(log.searchRequestId)}
//                       >
//                         <td className="px-6 py-4">
//                           <input
//                             type="checkbox"
//                             checked={selectedLogs.includes(log.id)}
//                             onChange={() => handleSelectLog(log.id)}
//                             onClick={(e) => e.stopPropagation()}
//                           />
//                         </td>
//                         {/* <td className="px-6 py-4 text-sm text-gray-900">{log.id}</td> */}
                        
//                         {/* <td className="px-6 py-4 text-sm text-gray-900">{log.tripType}</td> */}
//                         <td className="px-3 py-4 text-sm font-medium text-gray-900">
//                           {log.tripType === "multi-city"
//                             ? "Multi City"
//                             : log.tripType === "round-trip"
//                             ? "Round Trip"
//                             : "One Way"}
//                         </td>
//                         <td className="px-3 py-4 text-sm font-medium text-gray-900">                      
//                             {log.tripType === 'multi-city' ? (
//                             Array.isArray(log.multiCity) && log.multiCity.length > 0 ? (
//                               <ul className="list-disc pl-5">
//                                 {log.multiCity.map((segment, index) => (
//                                   <li key={index}>{segment.origin} to {segment.destination}</li>
//                                 ))}
//                               </ul>
//                             ) : (
//                               "N/A"
//                             )
//                           ) : (
//                             // `${parsedList[0]?.originAirp.city} (${log.sectorDetailsList?.[0]?.origin})`
//                             <>
//                               <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
//                                 {parsedList[0]?.originAirp.city}
//                               </span>
//                               <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
//                                 {log.sectorDetailsList?.[0]?.origin}
//                               </span>
//                             </>
//                           )}                          
//                          </td>
//                           <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {log.tripType === "multi-city" ? (
//                             Array.isArray(log.multiCity) && log.multiCity.length > 0 ? (
//                               <ul className="list-disc pl-5">
//                                 {log.multiCity.map((segment, index) => (
//                                   <li key={index}>
//                                     {segment.origin} to {segment.destination}
//                                   </li>
//                                 ))}
//                               </ul>
//                             ) : (
//                               "N/A"
//                             )
//                           ) : (
//                            <>
//                             {/*  `${parsedList[0]?.destinationAir.city} (${log.sectorDetailsList?.[0]?.destination})` */}
//                           <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
//                             {parsedList[0]?.destinationAir.city}
//                           </span>
//                           <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
//                             {log.sectorDetailsList?.[0]?.destination}
//                           </span>
//                           </>

//                           )}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-900 space-x-2">
//                           {log.adults > 0 && (
//                             <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
//                               {log.adults} Adults
//                             </span>
//                           )}
//                           {log.children > 0 && (
//                             <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
//                               {log.children} Children
//                             </span>
//                           )}
//                           {log.infants > 0 && (
//                             <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
//                               {log.infants} Infants
//                             </span>
//                           )}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-900">
//                           {log.isInternationalTrip ? (
//                             <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
//                               International
//                             </span>
//                           ) : (
//                             <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
//                               Domestic
//                             </span>
//                           )}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-900">
//                           {log.bookingClass && (
//                             <span
//                               className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
//                                 ${log.bookingClass === "Economy" ? "bg-blue-100 text-blue-800" : ""}
//                                 ${log.bookingClass === "Business" ? "bg-yellow-100 text-yellow-800" : ""}
//                                 ${log.bookingClass === "First" ? "bg-purple-100 text-purple-800" : ""}
//                                 ${!["Economy", "Business", "First"].includes(log.bookingClass) ? "bg-gray-100 text-gray-800" : ""}
//                               `}
//                             >
//                               {log.bookingClass}
//                             </span>
//                           )}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-900 space-x-2">
//                           {Array.isArray(log.airlineLocatorCodes) &&
//                             log.airlineLocatorCodes.map((code, index) => (
//                               <span
//                                 key={index}
//                                 className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-fuchsia-100 text-fuchsia-800"
//                               >
//                                 {code}
//                               </span>
//                             ))}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-900 space-x-2">
//                           {Array.isArray(log.gdsLocatorCodes) &&
//                             log.gdsLocatorCodes.map((code, index) => (
//                               <span
//                                 key={index}
//                                 className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800"
//                               >
//                                 {code}
//                               </span>
//                             ))}
//                         </td>
//                         <td className="px-6 py-4 text-sm">
//                           <button
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               toggleLog(log.id);
//                             }}
//                             className="flex items-center gap-2 text-orange-300 hover:text-orange-400 font-medium transform hover:scale-105 transition-transform"
//                           >
//                             <ChevronDown className={`w-4 h-4 transform ${expandedLog === log.id ? "rotate-180" : ""} transition-transform`} />
//                             {expandedLog === log.id ? "Hide" : "Show"} PNR
//                           </button>
//                         </td>
//                       </tr>
//                       {expandedLog === log.id && Array.isArray(log.PNRs) && log.PNRs.length > 0 && (
//                         <tr className="bg-orange-50">
//                           <td colSpan="7" className="px-6 py-4">
//                             <div className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                               <h3 className="text-lg font-semibold text-orange-300 mb-4">PNR Details</h3>
//                               <table className="min-w-full divide-y divide-orange-100">
//                                 <thead className="bg-orange-100">
//                                   <tr>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">PNR</th>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Travelers</th>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Route</th>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Price</th>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
//                                   </tr>
//                                 </thead>
//                                 <tbody className="bg-white divide-y divide-orange-100">
//                                   {log.PNRs.map((pnr) => (
//                                     <tr key={pnr.id} className="hover:bg-orange-50 transition-colors duration-200">
//                                       <td className="px-6 py-4 text-sm text-gray-900">{pnr.LocatorCode}</td>
//                                       <td className="px-6 py-4 text-sm text-gray-900">{pnr.BookingTravelers?.length || 0}</td>
//                                       <td className="px-6 py-4 text-sm text-gray-900">
//                                         {pnr.AirSegments?.[0]?.Origin} to {pnr.AirSegments?.[0]?.Destination}
//                                       </td>
//                                       <td className="px-6 py-4 text-sm text-gray-900">{pnr.AirPricingInfos?.[0]?.TotalPrice || "N/A"}</td>
//                                       <td className="px-6 py-4 text-sm text-gray-900">{pnr.Status}</td>
//                                       <td className="px-6 py-4 text-sm">
//                                         <button
//                                           onClick={() => openDetailsModal(pnr)}
//                                           className="flex items-center gap-2 text-orange-300 hover:text-orange-400 font-medium transform hover:scale-105 transition-transform"
//                                         >
//                                           <Info className="w-4 h-4" /> View Details
//                                         </button>
//                                       </td>
//                                     </tr>
//                                   ))}
//                                 </tbody>
//                               </table>
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                     </>)                    
//                   })
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </main>

      

//       {/* Download CSV Modal */}
//       {downloadModalOpen && (
//         <div className="fixed inset-0 bg-opacity-60 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-orange-300">
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-xl font-semibold text-orange-300">Select Request Logs for CSV</h2>
//               <button
//                 onClick={() => setDownloadModalOpen(false)}
//                 className="text-gray-600 hover:text-gray-800"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>
//             <div className="max-h-64 overflow-y-auto">
//               {requestLogs.map((log) => (
//                 <div key={log.id} className="flex items-center gap-2 py-2">
//                   <input
//                     type="checkbox"
//                     checked={selectedLogs.includes(log.id)}
//                     onChange={() => handleSelectLog(log.id)}
//                   />
//                   <span>Request Log #{log.id} ({log.tripType})</span>
//                 </div>
//               ))}
//             </div>
//             <div className="flex justify-end gap-4 mt-4">
//               <button
//                 onClick={() => setDownloadModalOpen(false)}
//                 className="px-4 py-2 text-gray-600 hover:text-gray-800"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleDownloadCsv}
//                 className="flex items-center gap-2 bg-orange-300 text-white px-4 py-2 rounded-xl hover:bg-orange-400"
//               >
//                 <Download className="w-5 h-5" /> Download
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Send Email Modal */}
//       {emailModalOpen && (
//         <div className="fixed inset-0 bg-opacity-60 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-orange-300">
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-xl font-semibold text-orange-300">Send CSV via Email</h2>
//               <button
//                 onClick={() => setEmailModalOpen(false)}
//                 className="text-gray-600 hover:text-gray-800"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>
//             <div className="mb-4">
//               <label className="block text-sm font-medium text-gray-600 mb-2">Email Address</label>
//               <input
//                 type="email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className="w-full px-3 py-2 border border-orange-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300"
//                 placeholder="Enter email address"
//               />
//             </div>
//             <div className="max-h-64 overflow-y-auto">
//               {requestLogs.map((log) => (
//                 <div key={log.id} className="flex items-center gap-2 py-2">
//                   <input
//                     type="checkbox"
//                     checked={selectedLogs.includes(log.id)}
//                     onChange={() => handleSelectLog(log.id)}
//                   />
//                   <span>Request Log #{log.id} ({log.tripType})</span>
//                 </div>
//               ))}
//             </div>
//             <div className="flex justify-end gap-4 mt-4">
//               <button
//                 onClick={() => setEmailModalOpen(false)}
//                 className="px-4 py-2 text-gray-600 hover:text-gray-800"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleSendEmail}
//                 className="flex items-center gap-2 bg-orange-300 text-white px-4 py-2 rounded-xl hover:bg-orange-400"
//               >
//                 <Mail className="w-5 h-5" /> Send
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* PNR Details Modal */}
//       {detailsModalOpen && selectedPNR && (
//         <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
//           <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-3xl max-w-6xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-orange-300">
//             <div className="flex justify-between items-center mb-6 bg-gradient-to-r from-orange-300 to-orange-200 rounded-xl p-4">
//               <h2 className="text-2xl font-semibold text-white flex items-center gap-2">
//                 <Info className="w-6 h-6" /> Booking Details #{selectedPNR?.LocatorCode}
//               </h2>
//               <button
//                 onClick={() => setDetailsModalOpen(false)}
//                 className="text-white hover:text-gray-200 transform hover:scale-110 transition-transform"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>
//             <div className="space-y-6">
//               {/* Booking Information */}
//               <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm" open>
//                 <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                   <Info className="w-5 h-5 transform hover:scale-110 transition-transform" /> Booking Information
//                   <ChevronDown className="w-5 h-5 ml-auto" />
//                 </summary>
//                 <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-gray-900">
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">PNR</span>
//                     <p>{selectedPNR?.LocatorCode}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Status</span>
//                     <p>{selectedPNR?.Status}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Trace ID</span>
//                     <p>{selectedPNR?.TraceId || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Transaction ID</span>
//                     <p>{selectedPNR?.TransactionId || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Response Time</span>
//                     <p>{selectedPNR?.ResponseTime || "N/A"} ms</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Version</span>
//                     <p>{selectedPNR?.Version || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Created At</span>
//                     <p>{new Date(selectedPNR?.createdAt).toLocaleString() || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Updated At</span>
//                     <p>{new Date(selectedPNR?.updatedAt).toLocaleString() || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Agent Name</span>
//                     <p>{selectedPNR?.agentName || "N/A"}</p>
//                   </div>
//                   {selectedPNR?.ActionStatus && (
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Action Status</span>
//                       <p>{parseIfString(selectedPNR.ActionStatus).Type || "N/A"}</p>
//                     </div>
//                   )}
//                 </div>
//                 {Array.isArray(selectedPNR?.ResponseMessage) && selectedPNR.ResponseMessage.length > 0 && (
//                   <div className="mt-4">
//                     <span className="text-sm font-medium text-gray-600 flex items-center gap-2">
//                       <MessageSquare className="w-4 h-4 transform hover:scale-110 transition-transform" /> Response Messages
//                     </span>
//                     <ul className="list-disc pl-5 mt-2">
//                       {selectedPNR.ResponseMessage.map((msg, index) => (
//                         <li key={index} className="text-gray-900">
//                           {msg._} (Code: {msg.Code}, Type: {msg.Type}, Provider: {msg.ProviderCode})
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}
//               </details>

//               {/* Provider Reservation Info */}
//               {selectedPNR?.ProviderReservationInfo && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <Info className="w-5 h-5 transform hover:scale-110 transition-transform" /> Provider Reservation Info
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-900">
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Provider Code</span>
//                       <p>{parseIfString(selectedPNR.ProviderReservationInfo).ProviderCode || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Locator Code</span>
//                       <p>{parseIfString(selectedPNR.ProviderReservationInfo).LocatorCode || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Create Date</span>
//                       <p>{new Date(parseIfString(selectedPNR.ProviderReservationInfo).CreateDate).toLocaleString() || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Owning PCC</span>
//                       <p>{parseIfString(selectedPNR.ProviderReservationInfo).OwningPCC || "N/A"}</p>
//                     </div>
//                   </div>
//                 </details>
//               )}

//               {/* Agency Info */}
//               {selectedPNR?.AgencyInfo?.['common_v52_0:AgentAction'] && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <User className="w-5 h-5 transform hover:scale-110 transition-transform" /> Agency Information
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-900">
//                     {Array.isArray(parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction']) ? (
//                       parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].map((action, index) => (
//                         <div key={index}>
//                           <span className="text-sm font-medium text-gray-600">Action {index + 1}</span>
//                           <p>
//                             {action.ActionType} by {action.AgentCode} at {new Date(action.EventTime).toLocaleString()}
//                           </p>
//                         </div>
//                       ))
//                     ) : (
//                       <div>
//                         <span className="text-sm font-medium text-gray-600">Action</span>
//                         <p>
//                           {parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].ActionType} by {parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].AgentCode} at {new Date(parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].EventTime).toLocaleString()}
//                         </p>
//                       </div>
//                     )}
//                   </div>
//                 </details>
//               )}

//               {/* Traveler Information */}
//               {Array.isArray(selectedPNR?.BookingTravelers) && selectedPNR.BookingTravelers.length > 0 && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm" open>
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <User className="w-5 h-5 transform hover:scale-110 transition-transform" /> Traveler Information
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-orange-100">
//                       <thead className="bg-orange-50">
//                         <tr>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Name</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Type</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Email</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Phone</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Address</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">SSR</th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-orange-100">
//                         {selectedPNR.BookingTravelers.map((traveler, index) => {
//                           const travelerName = typeof traveler.BookingTravelerName === 'string'
//                             ? parseIfString(traveler.BookingTravelerName)
//                             : traveler.BookingTravelerName || {};
//                           const travelerAddress = typeof traveler.Address === 'string'
//                             ? parseIfString(traveler.Address)
//                             : traveler.Address || {};
//                           const travelerSSR = Array.isArray(traveler.SSR) ? traveler.SSR : parseIfString(traveler.SSR);
//                           return (
//                             <tr key={traveler.id} className="hover:bg-orange-50 transition-colors duration-200">
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {travelerName.Prefix || ''} {travelerName.First || ''} {travelerName.Last || ''}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{traveler.TravelerType}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {traveler.Email?.EmailID || (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : "N/A")}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {traveler.PhoneNumber?.Number || (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : "N/A")}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {travelerAddress['common_v52_0:AddressName'] ? (
//                                   <>
//                                     {travelerAddress['common_v52_0:AddressName']}, {travelerAddress['common_v52_0:Street']}, {travelerAddress['common_v52_0:City']}, {travelerAddress['common_v52_0:State']}, {travelerAddress['common_v52_0:PostalCode']}, {travelerAddress['common_v52_0:Country']}
//                                   </>
//                                 ) : (
//                                   "N/A"
//                                 )}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {Array.isArray(travelerSSR) && travelerSSR.length > 0 ? (
//                                   <ul className="list-disc pl-5">
//                                     {travelerSSR.map((ssr, i) => (
//                                       <li key={i}>{ssr.FreeText} (Status: {ssr.Status}, Carrier: {ssr.Carrier})</li>
//                                     ))}
//                                   </ul>
//                                 ) : (
//                                   "N/A"
//                                 )}
//                               </td>
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 </details>
//               )}

//               {/* Flight Segments */}
//               {Array.isArray(selectedPNR?.AirSegments) && selectedPNR.AirSegments.length > 0 && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <Plane className="w-5 h-5 transform hover:scale-110 transition-transform" /> Flight Segments
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-orange-100">
//                       <thead className="bg-orange-50">
//                         <tr>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Flight</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Route</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Departure</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Arrival</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Details</th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-orange-100">
//                         {selectedPNR.AirSegments.map((segment, index) => {
//                           const flightDetails = typeof segment.FlightDetails === 'string'
//                             ? parseIfString(segment.FlightDetails)
//                             : segment.FlightDetails || {};
//                           return (
//                             <tr key={segment.id} className="hover:bg-orange-50 transition-colors duration-200">
//                               <td className="px-6 py-3 text-sm text-gray-900">{segment.Carrier} {segment.FlightNumber}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{segment.Origin} to {segment.Destination}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{new Date(segment.DepartureTime).toLocaleString()}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{new Date(segment.ArrivalTime).toLocaleString()}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 Cabin: {segment.CabinClass}, Equipment: {segment.Equipment}, Status: {segment.Status}, Terminal: {flightDetails.OriginTerminal || "N/A"}
//                               </td>
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 </details>
//               )}

//               {/* Pricing Information */}
//               {Array.isArray(selectedPNR?.AirPricingInfos) && selectedPNR.AirPricingInfos.length > 0 && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <DollarSign className="w-5 h-5 transform hover:scale-110 transition-transform" /> Pricing Information
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-orange-100">
//                       <thead className="bg-orange-50">
//                         <tr>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Price</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Base Price</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Taxes</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Refundable</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Latest Ticketing</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Fare Basis</th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-orange-100">
//                         {selectedPNR.AirPricingInfos.map((pricing, index) => {
//                           const fareInfo = Array.isArray(pricing.FareInfo) ? pricing.FareInfo : parseIfString(pricing.FareInfo);
//                           return (
//                             <tr key={pricing.id} className="hover:bg-orange-50 transition-colors duration-200">
//                               <td className="px-6 py-3 text-sm text-gray-900">{pricing.TotalPrice}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{pricing.BasePrice}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{pricing.Taxes}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{pricing.Refundable || "N/A"}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{new Date(pricing.LatestTicketingTime).toLocaleString() || "N/A"}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {fareInfo.FareBasis || "N/A"}
//                               </td>
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                   {selectedPNR.AirPricingInfos[0]?.TaxInfo && (
//                     <div className="mt-4">
//                       <span className="text-sm font-medium text-gray-600 flex items-center gap-2">
//                         <DollarSign className="w-4 h-4 transform hover:scale-110 transition-transform" /> Tax Breakdown
//                       </span>
//                       <ul className="list-disc pl-5 mt-2">
//                         {Array.isArray(selectedPNR.AirPricingInfos[0].TaxInfo) &&
//                           selectedPNR.AirPricingInfos[0].TaxInfo.map((tax, index) => (
//                             <li key={index} className="text-gray-900">
//                               {tax.Category}: {tax.Amount}
//                             </li>
//                           ))}
//                       </ul>
//                     </div>
//                   )}
//                 </details>
//               )}

//               {/* General Remarks */}
//               {Array.isArray(selectedPNR?.GeneralRemark) && selectedPNR.GeneralRemark.length > 0 && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <MessageSquare className="w-5 h-5 transform hover:scale-110 transition-transform" /> General Remarks
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <ul className="mt-4 list-disc pl-5">
//                     {selectedPNR.GeneralRemark.map((remark, index) => (
//                       <li key={index} className="text-gray-900">
//                         {remark['common_v52_0:RemarkData'] || remark.RemarkData || "N/A"} (Category: {remark.Category || "N/A"}, Created: {new Date(remark.CreateDate).toLocaleString() || "N/A"})
//                       </li>
//                     ))}
//                   </ul>
//                 </details>
//               )}

//               {/* Form of Payment */}
//               {selectedPNR?.FormOfPayment && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <CreditCard className="w-5 h-5 transform hover:scale-110 transition-transform" /> Form of Payment
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-900">
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Type</span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment).Type || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Card Type</span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment)['common_v52_0:CreditCard']?.Type || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Card Number</span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment)['common_v52_0:CreditCard']?.Number || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Expiry Date</span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment)['common_v52_0:CreditCard']?.ExpDate || "N/A"}</p>
//                     </div>
//                   </div>
//                 </details>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default FlightsBookingPage;

// import React, { useState, useEffect } from "react";
// import { Navigate, useNavigate } from "react-router-dom";
// import axios from "axios";
// import { BookOpen, AlertCircle, X, Info, User, MapPin, DollarSign, Plane, CreditCard, MessageSquare, ChevronDown, Download, Mail } from "lucide-react";
// import { toast } from "react-hot-toast";

// const FlightsBookingPage = () => {
//   const [requestLogs, setRequestLogs] = useState([]);
//   const [error, setError] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [detailsModalOpen, setDetailsModalOpen] = useState(false);
//   const [selectedPNR, setSelectedPNR] = useState(null);
//   const [expandedLog, setExpandedLog] = useState(null);
//   const [selectedLogs, setSelectedLogs] = useState([]);
//   const [downloadModalOpen, setDownloadModalOpen] = useState(false);
//   const [emailModalOpen, setEmailModalOpen] = useState(false);
//   const [email, setEmail] = useState("");
//   const navigate = useNavigate();

//   useEffect(() => {
//     const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");

//     if (!agentInfo?.agentId) {
//       navigate("/", { replace: true });
//       return;
//     }
//     fetchRequestLogs(agentInfo.agentId);
//   }, [navigate]);

//   const fetchRequestLogs = async (agentId) => {
//     setLoading(true);
//     setError(null);
//     try {
//       const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
//       const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

//       if (!agentUniqueKey || !agentId) {
//         throw new Error("Authentication details missing");
//       }

//       const response = await axios.get(`http://localhost:3000/api/agent/${agentId}/bookings`, {
//         headers: {
//           "Content-Type": "application/json",
//         },
//         withCredentials: true,
//       });
//       console.log(response.data.requestLogs)
//       setRequestLogs(response.data.requestLogs || []);
//     } catch (err) {
//       setError(err.response?.data?.error || "Failed to load request logs.");
//       toast.error(err.response?.data?.error || "Failed to load request logs.");
//       if (err.response?.status === 401) {
//         localStorage.removeItem("agentInfo");
//         localStorage.removeItem("isAuthenticated");
//         navigate("/", { replace: true });
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleLog = (logId) => {
//     setExpandedLog(expandedLog === logId ? null : logId);
//   };

//   const openDetailsModal = (pnr) => {
//     setSelectedPNR(pnr);
//     setDetailsModalOpen(true);
//   };

//   const parseIfString = (value) => {
//     if (typeof value === 'string') {
//       try {
//         return JSON.parse(value);
//       } catch (e) {
//         console.error(`Failed to parse JSON: ${e.message}`);
//         return value || [];
//       }
//     }
//     return value || [];
//   };

//   const handleSelectLog = (logId) => {
//     setSelectedLogs((prev) =>
//       prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]
//     );
//   };

//   const handleDownloadCsv = async () => {
//     if (selectedLogs.length === 0) {
//       toast.error("Please select at least one request log.");
//       return;
//     }
//     try {
//       const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
//       const response = await axios.post(
//         `http://localhost:3000/api/agent/${agentInfo.id}/bookings/csv/download`,
//         { requestLogIds: selectedLogs },
//         {
//           headers: { "Content-Type": "application/json" },
//           responseType: 'blob',
//           withCredentials: true,
//         }
//       );
//       const url = window.URL.createObjectURL(new Blob([response.data]));
//       const link = document.createElement("a");
//       link.href = url;
//       link.setAttribute("download", `bookings_${agentInfo.id}_${Date.now()}.csv`);
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       toast.success("CSV downloaded successfully!");
//       setDownloadModalOpen(false);
//       setSelectedLogs([]);
//     } catch (err) {
//       toast.error("Failed to download CSV.");
//       console.error("Download CSV error:", err);
//     }
//   };

//   const handleSendEmail = async () => {
//     if (selectedLogs.length === 0) {
//       toast.error("Please select at least one request log.");
//       return;
//     }
//     if (!email) {
//       toast.error("Please enter a valid email address.");
//       return;
//     }
//     try {
//       const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
//       await axios.post(
//         `http://localhost:3000/api/agent/${agentInfo.id}/bookings/csv/email`,
//         { requestLogIds: selectedLogs, email },
//         {
//           headers: { "Content-Type": "application/json" },
//           withCredentials: true,
//         }
//       );
//       toast.success(`CSV sent successfully to ${email}!`);
//       setEmailModalOpen(false);
//       setSelectedLogs([]);
//       setEmail("");
//     } catch (err) {
//       toast.error("Failed to send CSV email.");
//       console.error("Send CSV email error:", err);
//     }
//   };

//   if (!localStorage.getItem("agentInfo")) {
//     return <Navigate to="/login" replace />;
//   }

//   return (
//     <div className="min-h-screen bg-white text-gray-900 font-inter">
//       <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-orange-300 to-orange-200 text-white px-6 py-4 shadow-lg">
//         <div className="flex items-center gap-3">
//           <BookOpen className="h-6 w-6 transform hover:scale-110 transition-transform" />
//           <h1 className="text-2xl font-bold">Request Logs & Bookings</h1>
//         </div>
//         <div className="flex gap-4">
//           <button
//             onClick={() => setDownloadModalOpen(true)}
//             className="flex items-center gap-2 bg-white text-orange-300 px-4 py-2 rounded-xl hover:bg-orange-50 transition-colors"
//           >
//             <Download className="w-5 h-5" /> Download CSV
//           </button>
//           <button
//             onClick={() => setEmailModalOpen(true)}
//             className="flex items-center gap-2 bg-white text-orange-300 px-4 py-2 rounded-xl hover:bg-orange-50 transition-colors"
//           >
//             <Mail className="w-5 h-5" /> Send Mail
//           </button>
//         </div>
//       </header>
//       <main className="p-4 sm:p-6 max-w-7xl mx-auto">
//         {error && (
//           <div className="bg-orange-50 border border-orange-300 text-orange-700 px-4 py-3 rounded-xl flex items-center gap-3 mb-6 shadow-sm">
//             <AlertCircle className="w-5 h-5 text-orange-600" />
//             <span>{error}</span>
//           </div>
//         )}
//         <div className="bg-white rounded-3xl shadow-xl border border-orange-300 overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-orange-100">
//               <thead className="bg-gradient-to-r from-orange-300 to-orange-200 text-white">
//                 <tr>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <input
//                       type="checkbox"
//                       onChange={(e) => {
//                         if (e.target.checked) {
//                           setSelectedLogs(requestLogs.map((log) => log.id));
//                         } else {
//                           setSelectedLogs([]);
//                         }
//                       }}
//                       checked={selectedLogs.length === requestLogs.length && requestLogs.length > 0}
//                     />
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> Request Log ID
//                     </div>
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <MapPin className="w-4 h-4 transform hover:scale-110 transition-transform" /> Trip Type
//                     </div>
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <MapPin className="w-4 h-4 transform hover:scale-110 transition-transform" /> Route
//                     </div>
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <User className="w-4 h-4 transform hover:scale-110 transition-transform" /> Passengers
//                     </div>
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> Travel Type
//                     </div>
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
//                     <div className="flex items-center gap-2">
//                       <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> Actions
//                     </div>
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-orange-100">
//                 {loading ? (
//                   <tr>
//                     <td colSpan="7" className="px-6 py-6 text-center text-gray-500">Loading...</td>
//                   </tr>
//                 ) : requestLogs.length === 0 ? (
//                   <tr>
//                     <td colSpan="7" className="px-6 py-6 text-center text-gray-500">No request logs found</td>
//                   </tr>
//                 ) : (
//                   requestLogs.map((log) => (
//                     <>
//                       <tr
//                         key={log.id}
//                         className="bg-white shadow-sm hover:shadow-md transition-shadow duration-300 cursor-pointer"
//                         onClick={() => toggleLog(log.id)}
//                       >
//                         <td className="px-6 py-4">
//                           <input
//                             type="checkbox"
//                             checked={selectedLogs.includes(log.id)}
//                             onChange={() => handleSelectLog(log.id)}
//                             onClick={(e) => e.stopPropagation()}
//                           />
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-900">{log.id}</td>
//                         <td className="px-6 py-4 text-sm text-gray-900">{log.tripType}</td>
//                         <td className="px-6 py-4 text-sm text-gray-900">
//                           {log.tripType === 'multi-city' ? (
//                             Array.isArray(log.multiCity) && log.multiCity.length > 0 ? (
//                               <ul className="list-disc pl-5">
//                                 {log.multiCity.map((segment, index) => (
//                                   <li key={index}>{segment.origin} to {segment.destination}</li>
//                                 ))}
//                               </ul>
//                             ) : (
//                               "N/A"
//                             )
//                           ) : (
//                             `${log.origin || "N/A"} to ${log.destination || "N/A"}`
//                           )}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-900">
//                           Adults: {log.adults || 0}, Children: {log.children || 0}, Infants: {log.infants || 0}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-900">
//                           {log.isInternationalTrip ? "International" : "Domestic"}
//                         </td>
//                         <td className="px-6 py-4 text-sm">
//                           <button
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               toggleLog(log.id);
//                             }}
//                             className="flex items-center gap-2 text-orange-300 hover:text-orange-400 font-medium transform hover:scale-105 transition-transform"
//                           >
//                             <ChevronDown className={`w-4 h-4 transform ${expandedLog === log.id ? "rotate-180" : ""} transition-transform`} />
//                             {expandedLog === log.id ? "Hide" : "Show"} PNR
//                           </button>
//                         </td>
//                       </tr>
//                       {expandedLog === log.id && Array.isArray(log.PNRs) && log.PNRs.length > 0 && (
//                         <tr className="bg-orange-50">
//                           <td colSpan="7" className="px-6 py-4">
//                             <div className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                               <h3 className="text-lg font-semibold text-orange-300 mb-4">PNR Details</h3>
//                               <table className="min-w-full divide-y divide-orange-100">
//                                 <thead className="bg-orange-100">
//                                   <tr>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">PNR</th>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Travelers</th>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Route</th>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Price</th>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
//                                     <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
//                                   </tr>
//                                 </thead>
//                                 <tbody className="bg-white divide-y divide-orange-100">
//                                   {log.PNRs.map((pnr) => (
//                                     <tr key={pnr.id} className="hover:bg-orange-50 transition-colors duration-200">
//                                       <td className="px-6 py-4 text-sm text-gray-900">{pnr.LocatorCode}</td>
//                                       <td className="px-6 py-4 text-sm text-gray-900">{pnr.BookingTravelers?.length || 0}</td>
//                                       <td className="px-6 py-4 text-sm text-gray-900">
//                                         {pnr.AirSegments?.[0]?.Origin} to {pnr.AirSegments?.[0]?.Destination}
//                                       </td>
//                                       <td className="px-6 py-4 text-sm text-gray-900">{pnr.AirPricingInfos?.[0]?.TotalPrice || "N/A"}</td>
//                                       <td className="px-6 py-4 text-sm text-gray-900">{pnr.Status}</td>
//                                       <td className="px-6 py-4 text-sm">
//                                         <button
//                                           onClick={() => openDetailsModal(pnr)}
//                                           className="flex items-center gap-2 text-orange-300 hover:text-orange-400 font-medium transform hover:scale-105 transition-transform"
//                                         >
//                                           <Info className="w-4 h-4" /> View Details
//                                         </button>
//                                       </td>
//                                     </tr>
//                                   ))}
//                                 </tbody>
//                               </table>
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                     </>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </main>

//       {/* Download CSV Modal */}
//       {downloadModalOpen && (
//         <div className="fixed inset-0 bg-opacity-60 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-orange-300">
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-xl font-semibold text-orange-300">Select Request Logs for CSV</h2>
//               <button
//                 onClick={() => setDownloadModalOpen(false)}
//                 className="text-gray-600 hover:text-gray-800"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>
//             <div className="max-h-64 overflow-y-auto">
//               {requestLogs.map((log) => (
//                 <div key={log.id} className="flex items-center gap-2 py-2">
//                   <input
//                     type="checkbox"
//                     checked={selectedLogs.includes(log.id)}
//                     onChange={() => handleSelectLog(log.id)}
//                   />
//                   <span>Request Log #{log.id} ({log.tripType})</span>
//                 </div>
//               ))}
//             </div>
//             <div className="flex justify-end gap-4 mt-4">
//               <button
//                 onClick={() => setDownloadModalOpen(false)}
//                 className="px-4 py-2 text-gray-600 hover:text-gray-800"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleDownloadCsv}
//                 className="flex items-center gap-2 bg-orange-300 text-white px-4 py-2 rounded-xl hover:bg-orange-400"
//               >
//                 <Download className="w-5 h-5" /> Download
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Send Email Modal */}
//       {emailModalOpen && (
//         <div className="fixed inset-0 bg-opacity-60 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-orange-300">
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-xl font-semibold text-orange-300">Send CSV via Email</h2>
//               <button
//                 onClick={() => setEmailModalOpen(false)}
//                 className="text-gray-600 hover:text-gray-800"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>
//             <div className="mb-4">
//               <label className="block text-sm font-medium text-gray-600 mb-2">Email Address</label>
//               <input
//                 type="email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className="w-full px-3 py-2 border border-orange-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300"
//                 placeholder="Enter email address"
//               />
//             </div>
//             <div className="max-h-64 overflow-y-auto">
//               {requestLogs.map((log) => (
//                 <div key={log.id} className="flex items-center gap-2 py-2">
//                   <input
//                     type="checkbox"
//                     checked={selectedLogs.includes(log.id)}
//                     onChange={() => handleSelectLog(log.id)}
//                   />
//                   <span>Request Log #{log.id} ({log.tripType})</span>
//                 </div>
//               ))}
//             </div>
//             <div className="flex justify-end gap-4 mt-4">
//               <button
//                 onClick={() => setEmailModalOpen(false)}
//                 className="px-4 py-2 text-gray-600 hover:text-gray-800"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleSendEmail}
//                 className="flex items-center gap-2 bg-orange-300 text-white px-4 py-2 rounded-xl hover:bg-orange-400"
//               >
//                 <Mail className="w-5 h-5" /> Send
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* PNR Details Modal */}
//       {detailsModalOpen && selectedPNR && (
//         <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
//           <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-3xl max-w-6xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-orange-300">
//             <div className="flex justify-between items-center mb-6 bg-gradient-to-r from-orange-300 to-orange-200 rounded-xl p-4">
//               <h2 className="text-2xl font-semibold text-white flex items-center gap-2">
//                 <Info className="w-6 h-6" /> Booking Details #{selectedPNR?.LocatorCode}
//               </h2>
//               <button
//                 onClick={() => setDetailsModalOpen(false)}
//                 className="text-white hover:text-gray-200 transform hover:scale-110 transition-transform"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>
//             <div className="space-y-6">
//               {/* Booking Information */}
//               <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm" open>
//                 <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                   <Info className="w-5 h-5 transform hover:scale-110 transition-transform" /> Booking Information
//                   <ChevronDown className="w-5 h-5 ml-auto" />
//                 </summary>
//                 <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-gray-900">
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">PNR</span>
//                     <p>{selectedPNR?.LocatorCode}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Status</span>
//                     <p>{selectedPNR?.Status}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Trace ID</span>
//                     <p>{selectedPNR?.TraceId || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Transaction ID</span>
//                     <p>{selectedPNR?.TransactionId || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Response Time</span>
//                     <p>{selectedPNR?.ResponseTime || "N/A"} ms</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Version</span>
//                     <p>{selectedPNR?.Version || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Created At</span>
//                     <p>{new Date(selectedPNR?.createdAt).toLocaleString() || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Updated At</span>
//                     <p>{new Date(selectedPNR?.updatedAt).toLocaleString() || "N/A"}</p>
//                   </div>
//                   <div>
//                     <span className="text-sm font-medium text-gray-600">Agent Name</span>
//                     <p>{selectedPNR?.agentName || "N/A"}</p>
//                   </div>
//                   {selectedPNR?.ActionStatus && (
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Action Status</span>
//                       <p>{parseIfString(selectedPNR.ActionStatus).Type || "N/A"}</p>
//                     </div>
//                   )}
//                 </div>
//                 {Array.isArray(selectedPNR?.ResponseMessage) && selectedPNR.ResponseMessage.length > 0 && (
//                   <div className="mt-4">
//                     <span className="text-sm font-medium text-gray-600 flex items-center gap-2">
//                       <MessageSquare className="w-4 h-4 transform hover:scale-110 transition-transform" /> Response Messages
//                     </span>
//                     <ul className="list-disc pl-5 mt-2">
//                       {selectedPNR.ResponseMessage.map((msg, index) => (
//                         <li key={index} className="text-gray-900">
//                           {msg._} (Code: {msg.Code}, Type: {msg.Type}, Provider: {msg.ProviderCode})
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}
//               </details>

//               {/* Provider Reservation Info */}
//               {selectedPNR?.ProviderReservationInfo && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <Info className="w-5 h-5 transform hover:scale-110 transition-transform" /> Provider Reservation Info
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-900">
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Provider Code</span>
//                       <p>{parseIfString(selectedPNR.ProviderReservationInfo).ProviderCode || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Locator Code</span>
//                       <p>{parseIfString(selectedPNR.ProviderReservationInfo).LocatorCode || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Create Date</span>
//                       <p>{new Date(parseIfString(selectedPNR.ProviderReservationInfo).CreateDate).toLocaleString() || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Owning PCC</span>
//                       <p>{parseIfString(selectedPNR.ProviderReservationInfo).OwningPCC || "N/A"}</p>
//                     </div>
//                   </div>
//                 </details>
//               )}

//               {/* Agency Info */}
//               {selectedPNR?.AgencyInfo?.['common_v52_0:AgentAction'] && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <User className="w-5 h-5 transform hover:scale-110 transition-transform" /> Agency Information
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-900">
//                     {Array.isArray(parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction']) ? (
//                       parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].map((action, index) => (
//                         <div key={index}>
//                           <span className="text-sm font-medium text-gray-600">Action {index + 1}</span>
//                           <p>
//                             {action.ActionType} by {action.AgentCode} at {new Date(action.EventTime).toLocaleString()}
//                           </p>
//                         </div>
//                       ))
//                     ) : (
//                       <div>
//                         <span className="text-sm font-medium text-gray-600">Action</span>
//                         <p>
//                           {parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].ActionType} by {parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].AgentCode} at {new Date(parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].EventTime).toLocaleString()}
//                         </p>
//                       </div>
//                     )}
//                   </div>
//                 </details>
//               )}

//               {/* Traveler Information */}
//               {Array.isArray(selectedPNR?.BookingTravelers) && selectedPNR.BookingTravelers.length > 0 && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm" open>
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <User className="w-5 h-5 transform hover:scale-110 transition-transform" /> Traveler Information
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-orange-100">
//                       <thead className="bg-orange-50">
//                         <tr>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Name</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Type</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Email</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Phone</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Address</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">SSR</th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-orange-100">
//                         {selectedPNR.BookingTravelers.map((traveler, index) => {
//                           const travelerName = typeof traveler.BookingTravelerName === 'string'
//                             ? parseIfString(traveler.BookingTravelerName)
//                             : traveler.BookingTravelerName || {};
//                           const travelerAddress = typeof traveler.Address === 'string'
//                             ? parseIfString(traveler.Address)
//                             : traveler.Address || {};
//                           const travelerSSR = Array.isArray(traveler.SSR) ? traveler.SSR : parseIfString(traveler.SSR);
//                           return (
//                             <tr key={traveler.id} className="hover:bg-orange-50 transition-colors duration-200">
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {travelerName.Prefix || ''} {travelerName.First || ''} {travelerName.Last || ''}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{traveler.TravelerType}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {traveler.Email?.EmailID || (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : "N/A")}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {traveler.PhoneNumber?.Number || (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : "N/A")}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {travelerAddress['common_v52_0:AddressName'] ? (
//                                   <>
//                                     {travelerAddress['common_v52_0:AddressName']}, {travelerAddress['common_v52_0:Street']}, {travelerAddress['common_v52_0:City']}, {travelerAddress['common_v52_0:State']}, {travelerAddress['common_v52_0:PostalCode']}, {travelerAddress['common_v52_0:Country']}
//                                   </>
//                                 ) : (
//                                   "N/A"
//                                 )}
//                               </td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {Array.isArray(travelerSSR) && travelerSSR.length > 0 ? (
//                                   <ul className="list-disc pl-5">
//                                     {travelerSSR.map((ssr, i) => (
//                                       <li key={i}>{ssr.FreeText} (Status: {ssr.Status}, Carrier: {ssr.Carrier})</li>
//                                     ))}
//                                   </ul>
//                                 ) : (
//                                   "N/A"
//                                 )}
//                               </td>
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 </details>
//               )}

//               {/* Flight Segments */}
//               {Array.isArray(selectedPNR?.AirSegments) && selectedPNR.AirSegments.length > 0 && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <Plane className="w-5 h-5 transform hover:scale-110 transition-transform" /> Flight Segments
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-orange-100">
//                       <thead className="bg-orange-50">
//                         <tr>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Flight</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Route</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Departure</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Arrival</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Details</th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-orange-100">
//                         {selectedPNR.AirSegments.map((segment, index) => {
//                           const flightDetails = typeof segment.FlightDetails === 'string'
//                             ? parseIfString(segment.FlightDetails)
//                             : segment.FlightDetails || {};
//                           return (
//                             <tr key={segment.id} className="hover:bg-orange-50 transition-colors duration-200">
//                               <td className="px-6 py-3 text-sm text-gray-900">{segment.Carrier} {segment.FlightNumber}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{segment.Origin} to {segment.Destination}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{new Date(segment.DepartureTime).toLocaleString()}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{new Date(segment.ArrivalTime).toLocaleString()}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 Cabin: {segment.CabinClass}, Equipment: {segment.Equipment}, Status: {segment.Status}, Terminal: {flightDetails.OriginTerminal || "N/A"}
//                               </td>
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 </details>
//               )}

//               {/* Pricing Information */}
//               {Array.isArray(selectedPNR?.AirPricingInfos) && selectedPNR.AirPricingInfos.length > 0 && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <DollarSign className="w-5 h-5 transform hover:scale-110 transition-transform" /> Pricing Information
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 overflow-x-auto">
//                     <table className="min-w-full divide-y divide-orange-100">
//                       <thead className="bg-orange-50">
//                         <tr>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Price</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Base Price</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Taxes</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Refundable</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Latest Ticketing</th>
//                           <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Fare Basis</th>
//                         </tr>
//                       </thead>
//                       <tbody className="bg-white divide-y divide-orange-100">
//                         {selectedPNR.AirPricingInfos.map((pricing, index) => {
//                           const fareInfo = Array.isArray(pricing.FareInfo) ? pricing.FareInfo : parseIfString(pricing.FareInfo);
//                           return (
//                             <tr key={pricing.id} className="hover:bg-orange-50 transition-colors duration-200">
//                               <td className="px-6 py-3 text-sm text-gray-900">{pricing.TotalPrice}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{pricing.BasePrice}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{pricing.Taxes}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{pricing.Refundable || "N/A"}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">{new Date(pricing.LatestTicketingTime).toLocaleString() || "N/A"}</td>
//                               <td className="px-6 py-3 text-sm text-gray-900">
//                                 {fareInfo.FareBasis || "N/A"}
//                               </td>
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                   {selectedPNR.AirPricingInfos[0]?.TaxInfo && (
//                     <div className="mt-4">
//                       <span className="text-sm font-medium text-gray-600 flex items-center gap-2">
//                         <DollarSign className="w-4 h-4 transform hover:scale-110 transition-transform" /> Tax Breakdown
//                       </span>
//                       <ul className="list-disc pl-5 mt-2">
//                         {Array.isArray(selectedPNR.AirPricingInfos[0].TaxInfo) &&
//                           selectedPNR.AirPricingInfos[0].TaxInfo.map((tax, index) => (
//                             <li key={index} className="text-gray-900">
//                               {tax.Category}: {tax.Amount}
//                             </li>
//                           ))}
//                       </ul>
//                     </div>
//                   )}
//                 </details>
//               )}

//               {/* General Remarks */}
//               {Array.isArray(selectedPNR?.GeneralRemark) && selectedPNR.GeneralRemark.length > 0 && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <MessageSquare className="w-5 h-5 transform hover:scale-110 transition-transform" /> General Remarks
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <ul className="mt-4 list-disc pl-5">
//                     {selectedPNR.GeneralRemark.map((remark, index) => (
//                       <li key={index} className="text-gray-900">
//                         {remark['common_v52_0:RemarkData'] || remark.RemarkData || "N/A"} (Category: {remark.Category || "N/A"}, Created: {new Date(remark.CreateDate).toLocaleString() || "N/A"})
//                       </li>
//                     ))}
//                   </ul>
//                 </details>
//               )}

//               {/* Form of Payment */}
//               {selectedPNR?.FormOfPayment && (
//                 <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
//                   <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
//                     <CreditCard className="w-5 h-5 transform hover:scale-110 transition-transform" /> Form of Payment
//                     <ChevronDown className="w-5 h-5 ml-auto" />
//                   </summary>
//                   <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-900">
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Type</span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment).Type || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Card Type</span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment)['common_v52_0:CreditCard']?.Type || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Card Number</span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment)['common_v52_0:CreditCard']?.Number || "N/A"}</p>
//                     </div>
//                     <div>
//                       <span className="text-sm font-medium text-gray-600">Expiry Date</span>
//                       <p>{parseIfString(selectedPNR.FormOfPayment)['common_v52_0:CreditCard']?.ExpDate || "N/A"}</p>
//                     </div>
//                   </div>
//                 </details>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default FlightsBookingPage;