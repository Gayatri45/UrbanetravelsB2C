"use client"

import { useState, useEffect } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import axios from "axios"
import { BookOpen, AlertCircle, X, Info, User, MapPin, DollarSign, Plane, CreditCard, MessageSquare, ChevronDown, Download, EyeOff, Mail, PlaneTakeoff, Ticket, Hash, Eye, Sparkles, Clock, Users, Globe, FileText } from 'lucide-react'
import { toast } from "react-hot-toast"
import { API_URL } from "../api/api"

const CooperateFlightsBookingPage = () => {
  const [searchRequests, setSearchRequests] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [expandedLog, setExpandedLog] = useState(null)
  const [selectedLogs, setSelectedLogs] = useState([])
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [email, setEmail] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")

    if (!staff?.staffId || !staff?.staffUniqueKey) {
      navigate("/corporate/login", { replace: true })
      return
    }
    fetchSearchRequests(staff.staffId)
  }, [navigate])

  const fetchSearchRequests = async (staffId) => {
    setLoading(true)
    setError(null)
    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
      const staffUniqueKey = staff?.staffUniqueKey

      if (!staffUniqueKey || !staffId) {
        throw new Error("Authentication details missing")
      }

      const response = await axios.get(`http://192.168.1.31:3000/api/bookings/staff/${staffId}`, {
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
        navigate("/corporate", { replace: true })
      }
    } finally {
      setLoading(false)
    }
  }

  const toggleLog = (logId) => {
    setExpandedLog(expandedLog === logId ? null : logId)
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

  const handleSelectLog = (logId) => {
    setSelectedLogs((prev) => (prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]))
  }

  const handleDownloadCsv = async () => {
    if (selectedLogs.length === 0) {
      toast.error("Please select at least one search request.")
      return
    }
    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
      const response = await axios.post(
        `${API_URL}/bookings/staff/${staff.staffId}/download-csv`,
        { searchRequestIds: selectedLogs },
        {
          headers: { "Content-Type": "application/json" },
          responseType: "blob",
          withCredentials: true,
        },
      )
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", `bookings_cooperate_${staff.staffId}_${Date.now()}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success("CSV downloaded successfully!")
      setDownloadModalOpen(false)
      setSelectedLogs([])
    } catch (err) {
      toast.error("Failed to download CSV.")
      console.error("Download CSV error:", err)
    }
  }

  const handleSendEmail = async () => {
    if (selectedLogs.length === 0) {
      toast.error("Please select at least one search request.")
      return
    }
    if (!email) {
      toast.error("Please enter a valid email address.")
      return
    }
    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
      await axios.post(
        `${API_URL}/bookings/staff/${staff.staffId}/send-csv-email`,
        { searchRequestIds: selectedLogs, email },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        },
      )
      toast.success(`CSV sent successfully to ${email}!`)
      setEmailModalOpen(false)
      setSelectedLogs([])
      setEmail("")
    } catch (err) {
      toast.error("Failed to send CSV email.")
      console.error("Send CSV email error:", err)
    }
  }

  if (!localStorage.getItem("staffInfo")) {
    return <Navigate to="/corporate/login" replace />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-indigo-100 p-4">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-lg flex items-center justify-center">
              <Plane className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
                Flight Bookings Management
              </h1>
              <p className="text-slate-600 flex items-center gap-1 text-sm">
                <Sparkles className="w-3 h-3 text-indigo-500" />
                Corporate flight booking dashboard
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setDownloadModalOpen(true)}
              className="flex items-center gap-2 bg-white text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-50 transition-all duration-200 border border-indigo-200"
            >
              <Download className="w-4 h-4" />
              <span className="font-medium">Download CSV</span>
            </button>
            <button
              onClick={() => setEmailModalOpen(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200"
            >
              <Mail className="w-4 h-4" />
              <span className="font-medium">Send Email</span>
            </button>
          </div>
        </div>
      </header>

      <main className="p-4 max-w-full mx-auto">
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-800 px-3 py-2 rounded-sm flex items-center gap-2 mb-4">
            <AlertCircle className="w-3 h-3 text-red-700" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <div className="bg-white rounded-sm border border-gray-300">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-100 border-b border-gray-300">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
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
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-blue-700" /> Origin
                    </div>
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-green-700" /> Destination
                    </div>
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-blue-700" /> Passengers
                    </div>
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                    <div className="flex items-center gap-1">
                      <PlaneTakeoff className="w-3 h-3 text-green-700" /> Trip Type
                    </div>
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                    <div className="flex items-center gap-1">
                      <Ticket className="w-3 h-3 text-blue-700" /> Travel Type
                    </div>
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                    <div className="flex items-center gap-1">
                      <Plane className="w-3 h-3 text-green-700" />
                      <span>Class</span>
                    </div>
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                    <div className="flex items-center gap-1">
                      <Hash className="w-3 h-3 text-blue-700" /> Airline PNR
                    </div>
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                    <div className="flex items-center gap-1">
                      <Hash className="w-3 h-3 text-green-700" /> GDS PNR
                    </div>
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                    <div className="flex items-center gap-1">
                      <Eye className="w-3 h-3 text-blue-700" /> Actions
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="10" className="px-6 py-8 text-center text-gray-600">
                      <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-700"></div>
                        <span>Loading flight data...</span>
                      </div>
                    </td>
                  </tr>
                ) : searchRequests.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="px-6 py-8 text-center text-gray-600">
                      <div className="flex flex-col items-center gap-2">
                        <Plane className="w-6 h-6 text-gray-400" />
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
                          <td className="px-3 py-2">
                            <input
                              type="checkbox"
                              className="rounded border-gray-400 text-blue-700 focus:ring-blue-600"
                              checked={selectedLogs.includes(log.searchRequestId)}
                              onChange={() => handleSelectLog(log.searchRequestId)}
                            />
                          </td>
                          <td className="px-3 py-2 text-sm text-gray-900">
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                              {originList.join(", ") || "N/A"}
                            </div>
                          </td>
                          <td className="px-3 py-2 text-sm text-gray-900">
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                              {destinationList.join(", ") || "N/A"}
                            </div>
                          </td>
                          <td className="px-3 py-2 text-sm text-gray-700">
                            <div className="flex items-center gap-1">
                              <Users className="w-3 h-3 text-blue-700" />
                              <span className="font-medium">{log.adults + log.children + log.infants}</span>
                              <span className="text-xs text-gray-500">
                                ({log.adults}A {log.children}C {log.infants}I)
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-sm text-gray-700">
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
                          <td className="px-3 py-2 text-sm text-gray-700">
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
                          <td className="px-3 py-2 text-sm text-gray-700">
                            <span className="inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium bg-gray-200 text-gray-900">
                              {log.bookingClass}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-sm font-mono text-gray-900">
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
                          <td className="px-3 py-2 text-sm font-mono text-gray-900">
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
                          <td className="px-3 py-2 text-sm">
                            <button
                              onClick={() => toggleLog(log.searchRequestId)}
                              className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded-sm text-xs"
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
                              <td colSpan="10" className="p-3">
                                <div className="bg-white rounded-sm border border-gray-300 p-3">
                                  <h3 className="text-base font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                    <Plane className="w-4 h-4 text-blue-700" />
                                    Flight Booking Details
                                  </h3>
                                  <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-300">
                                      <thead className="bg-gray-100">
                                        <tr>
                                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                                            <div className="flex items-center gap-1">
                                              <Hash className="w-3 h-3 text-blue-700" /> Locator Code
                                            </div>
                                          </th>
                                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                                            <div className="flex items-center gap-1">
                                              <Users className="w-3 h-3 text-green-700" /> Travelers
                                            </div>
                                          </th>
                                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                                            <div className="flex items-center gap-1">
                                              <Plane className="w-3 h-3 text-blue-700" /> Segments
                                            </div>
                                          </th>
                                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                                            <div className="flex items-center gap-1">
                                              <Info className="w-3 h-3 text-green-700" /> Status
                                            </div>
                                          </th>
                                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
                                            <div className="flex items-center gap-1">
                                              <DollarSign className="w-3 h-3 text-green-700" /> Pricing
                                            </div>
                                          </th>
                                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-800 uppercase">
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
                                            <td className="px-3 py-2 text-sm font-mono text-gray-900">
                                              <div className="flex items-center gap-1">
                                                <Hash className="w-3 h-3 text-blue-700" />
                                                <span className="bg-blue-200 text-blue-900 px-2 py-1 rounded-sm text-xs font-medium">
                                                  {booking.LocatorCode}
                                                </span>
                                              </div>
                                            </td>
                                            <td className="px-3 py-2 text-sm text-gray-700">
                                              <div className="flex items-center gap-1">
                                                <Users className="w-3 h-3 text-green-700" />
                                                <span className="font-medium">
                                                  {booking.FlightTravelersList?.length || 0}
                                                </span>
                                              </div>
                                            </td>
                                            <td className="px-3 py-2 text-sm text-gray-700">
                                              <div className="flex items-center gap-1">
                                                <Plane className="w-3 h-3 text-blue-700" />
                                                <span className="font-medium">
                                                  {booking.AirSegmentList?.length || 0} segments
                                                </span>
                                              </div>
                                            </td>
                                            <td className="px-3 py-2 text-sm">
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
                                            <td className="px-3 py-2 text-sm text-gray-700">
                                              {Array.isArray(booking.AirPricingInfo) && booking.AirPricingInfo.length > 0 ? (
                                                <div className="flex flex-col gap-1">
                                                  <span className="font-medium text-green-700">
                                                    {booking.AirPricingInfo.reduce((sum, p) => sum + parseFloat(p.TotalPrice.replace('INR', '')), 0)} INR (Total)
                                                  </span>
                                                  {booking.AirPricingInfo.map((p, i) => (
                                                    <span key={i} className="text-xs text-gray-500">
                                                      {p.PassengerTypeList[0].Code}: Base {p.BasePrice}, Sell {p.SellPrice || "N/A"}, Tax {p.Taxes}
                                                    </span>
                                                  ))}
                                                </div>
                                              ) : (
                                                <span className="text-gray-400 text-xs">No pricing info</span>
                                              )}
                                            </td>
                                            <td className="px-3 py-2 text-sm">
                                              <button
                                                onClick={() => openDetailsModal(booking)}
                                                className="flex items-center gap-1 text-blue-700 hover:text-blue-600 font-medium transition-colors bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded-sm text-xs"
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

      {/* Download CSV Modal */}
      {downloadModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 border border-indigo-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-indigo-700">Select Requests for CSV</h2>
              <button
                onClick={() => setDownloadModalOpen(false)}
                className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2 mb-4">
              {searchRequests.map((log) => (
                <div
                  key={log.searchRequestId}
                  className="flex items-center gap-2 p-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedLogs.includes(log.searchRequestId)}
                    onChange={() => handleSelectLog(log.searchRequestId)}
                    className="w-4 h-4 text-indigo-600 border-indigo-300 rounded focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-slate-700">
                   {log.gdsLocatorCodes.join(", ")} ({log.tripType})
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDownloadModalOpen(false)}
                className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDownloadCsv}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all font-medium"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send Email Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 border border-indigo-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-indigo-700">Send CSV via Email</h2>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all bg-white"
                placeholder="Enter email address"
              />
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2 mb-4">
              {searchRequests.map((log) => (
                <div
                  key={log.searchRequestId}
                  className="flex items-center gap-2 p-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedLogs.includes(log.searchRequestId)}
                    onChange={() => handleSelectLog(log.searchRequestId)}
                    className="w-4 h-4 text-indigo-600 border-indigo-300 rounded focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-slate-700">
                   {log.gdsLocatorCodes.join(", ")} ({log.tripType})
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setEmailModalOpen(false)}
                className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEmail}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all font-medium"
              >
                <Mail className="w-4 h-4" />
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Details Modal */}
      {detailsModalOpen && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-5xl w-full p-4 max-h-[90vh] overflow-y-auto border border-indigo-100">
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-4 p-4 bg-indigo-600 text-white rounded-t-lg">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Info className="w-5 h-5" />
                Booking Details #{selectedBooking.LocatorCode}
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
                  {selectedBooking.LocatorCode && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">PNR</span>
                      <p className="text-sm text-slate-800">{selectedBooking.LocatorCode}</p>
                    </div>
                  )}
                  {selectedBooking.Status && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Status</span>
                      <p className="text-sm text-slate-800">
                        {selectedBooking.Status === "1" ? "Confirmed" : "Pending"}
                      </p>
                    </div>
                  )}
                  {selectedBooking.TraceId && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Trace ID</span>
                      <p className="text-sm text-slate-800">{selectedBooking.TraceId}</p>
                    </div>
                  )}
                  {selectedBooking.TransactionId && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Transaction ID</span>
                      <p className="text-sm text-slate-800">{selectedBooking.TransactionId}</p>
                    </div>
                  )}
                  {selectedBooking.ResponseTime && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Response Time</span>
                      <p className="text-sm text-slate-800 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-indigo-500" />
                        {selectedBooking.ResponseTime} ms
                      </p>
                    </div>
                  )}
                  {selectedBooking.Version && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Version</span>
                      <p className="text-sm text-slate-800">{selectedBooking.Version}</p>
                    </div>
                  )}
                  {selectedBooking.createdAt && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Created At</span>
                      <p className="text-sm text-slate-800">{new Date(selectedBooking.createdAt).toLocaleString()}</p>
                    </div>
                  )}
                  {selectedBooking.updatedAt && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Updated At</span>
                      <p className="text-sm text-slate-800">{new Date(selectedBooking.updatedAt).toLocaleString()}</p>
                    </div>
                  )}
                  {selectedBooking.orgName && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Corporate Name</span>
                      <p className="text-sm text-slate-800">{selectedBooking.orgName}</p>
                    </div>
                  )}
                  {selectedBooking.UploadImageDocumentUrl && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Document URL</span>
                      <p className="text-sm text-slate-800 truncate">
                        <a href={selectedBooking.UploadImageDocumentUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
                          View Document
                        </a>
                      </p>
                    </div>
                  )}
                  {selectedBooking.ActionStatus && (
                    <div>
                      <span className="text-xs font-semibold text-slate-600 uppercase">Action Status</span>
                      <p className="text-sm text-slate-800">{parseIfString(selectedBooking.ActionStatus).Type}</p>
                    </div>
                  )}
                </div>
                {Array.isArray(selectedBooking.ResponseMessage) && selectedBooking.ResponseMessage.length > 0 && (
                  <div className="mt-3 p-3 bg-indigo-50 rounded-lg">
                    <span className="text-sm font-semibold text-indigo-700 flex items-center gap-1 mb-2">
                      <MessageSquare className="w-3 h-3" /> Response Messages
                    </span>
                    <ul className="space-y-1">
                      {selectedBooking.ResponseMessage.map((msg, index) => (
                        <li key={index} className="text-sm text-slate-700 bg-white p-2 rounded">
                          {msg._} (Code: {msg.Code}, Type: {msg.Type}, Provider: {msg.ProviderCode})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </details>

              {/* Provider Reservation Info */}
              {selectedBooking.ProviderReservationInfo && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Info className="w-4 h-4" /> Provider Reservation Info
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {parseIfString(selectedBooking.ProviderReservationInfo).ProviderCode && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Provider Code</span>
                        <p className="text-sm text-slate-800">{parseIfString(selectedBooking.ProviderReservationInfo).ProviderCode}</p>
                      </div>
                    )}
                    {parseIfString(selectedBooking.ProviderReservationInfo).LocatorCode && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Locator Code</span>
                        <p className="text-sm text-slate-800">{parseIfString(selectedBooking.ProviderReservationInfo).LocatorCode}</p>
                      </div>
                    )}
                    {parseIfString(selectedBooking.ProviderReservationInfo).CreateDate && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Create Date</span>
                        <p className="text-sm text-slate-800">{new Date(parseIfString(selectedBooking.ProviderReservationInfo).CreateDate).toLocaleString()}</p>
                      </div>
                    )}
                    {parseIfString(selectedBooking.ProviderReservationInfo).ModifiedDate && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Modified Date</span>
                        <p className="text-sm text-slate-800">{new Date(parseIfString(selectedBooking.ProviderReservationInfo).ModifiedDate).toLocaleString()}</p>
                      </div>
                    )}
                    {parseIfString(selectedBooking.ProviderReservationInfo).OwningPCC && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Owning PCC</span>
                        <p className="text-sm text-slate-800">{parseIfString(selectedBooking.ProviderReservationInfo).OwningPCC}</p>
                      </div>
                    )}
                    {parseIfString(selectedBooking.ProviderReservationInfo).HostCreateDate && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Host Create Date</span>
                        <p className="text-sm text-slate-800">{parseIfString(selectedBooking.ProviderReservationInfo).HostCreateDate}</p>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Agency Info */}
              {selectedBooking.AgencyInfo?.["common_v52_0:AgentAction"] && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <User className="w-4 h-4" /> Agency Information
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Array.isArray(parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"]) ? (
                      parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].map((action, index) => (
                        <div key={index}>
                          <span className="text-xs font-semibold text-slate-600 uppercase">Action {index + 1}</span>
                          <p className="text-sm text-slate-800">
                            {action.ActionType} by {action.AgentCode} at {new Date(action.EventTime).toLocaleString()}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Action</span>
                        <p className="text-sm text-slate-800">
                          {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].ActionType} by{" "}
                          {parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].AgentCode} at{" "}
                          {new Date(parseIfString(selectedBooking.AgencyInfo)["common_v52_0:AgentAction"].EventTime).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Agency Contact Info */}
              {selectedBooking.AgencyContactInfo && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <User className="w-4 h-4" /> Agency Contact Info
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"]?.Type && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Type</span>
                        <p className="text-sm text-slate-800">{selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"].Type}</p>
                      </div>
                    )}
                    {selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"]?.Number && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Number</span>
                        <p className="text-sm text-slate-800">{selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"].Number}</p>
                      </div>
                    )}
                    {selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"]?.AreaCode && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Area Code</span>
                        <p className="text-sm text-slate-800">{selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"].AreaCode}</p>
                      </div>
                    )}
                    {selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"]?.CountryCode && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Country Code</span>
                        <p className="text-sm text-slate-800">{selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"].CountryCode}</p>
                      </div>
                    )}
                    {selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"]?.Location && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Location</span>
                        <p className="text-sm text-slate-800">{selectedBooking.AgencyContactInfo["common_v52_0:PhoneNumber"].Location}</p>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Traveler Information */}
              {Array.isArray(selectedBooking.FlightTravelersList) && selectedBooking.FlightTravelersList.length > 0 && (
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
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">SSR</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.FlightTravelersList.map((traveler) => (
                          <tr key={traveler.fightTravelersId} className="hover:bg-indigo-50 transition-colors">
                            <td className="px-3 py-2 text-sm text-slate-800 font-medium">
                              {traveler.Prefix} {traveler.FirstName} {traveler.LastName}
                            </td>
                            <td className="px-3 py-2 text-sm text-slate-700">{traveler.TravelerType}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">
                              {Array.isArray(traveler.EmailID) ? traveler.EmailID[0]?.EmailID : traveler.EmailID || "N/A"}
                            </td>
                            <td className="px-3 py-2 text-sm text-slate-700">
                              {Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : traveler.PhoneNumber || "N/A"}
                            </td>
                            <td className="px-3 py-2 text-sm text-slate-700">
                              {traveler.AddressName ? `${traveler.AddressName}, ${traveler.Street}, ${traveler.City}, ${traveler.State}, ${traveler.PostalCode}, ${traveler.Country}` : "N/A"}
                            </td>
                            <td className="px-3 py-2 text-sm text-slate-700">
                              {Array.isArray(traveler.TravelerSSRList) && traveler.TravelerSSRList.length > 0 ? (
                                <ul className="space-y-1">
                                  {traveler.TravelerSSRList.map((ssr, i) => (
                                    <li key={i} className="text-xs bg-indigo-50 p-1 rounded">
                                      {ssr.Type}: {ssr.FreeText} (Status: {ssr.Status})
                                    </li>
                                  ))}
                                </ul>
                              ) : "N/A"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}

              {/* Flight Segments */}
              {Array.isArray(selectedBooking.AirSegmentList) && selectedBooking.AirSegmentList.length > 0 && (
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
                        {selectedBooking.AirSegmentList.map((segment) => (
                          <tr key={segment.segmentId} className="hover:bg-indigo-50 transition-colors">
                            <td className="px-3 py-2 text-sm font-semibold text-slate-800">
                              {segment.Carrier} {segment.FlightNumber}
                            </td>
                            <td className="px-3 py-2 text-sm text-slate-700">{segment.Origin} → {segment.Destination}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{new Date(segment.DepartureTime).toLocaleString()}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{new Date(segment.ArrivalTime).toLocaleString()}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">
                              <div className="space-y-1 text-xs">
                                <div>Cabin: {segment.CabinClass}</div>
                                <div>Equipment: {segment.Equipment}</div>
                                <div>Status: {segment.Status}</div>
                                <div>Origin Terminal: {segment.OriginTerminal || "N/A"}</div>
                                <div>Destination Terminal: {segment.DestinationTerminal || "N/A"}</div>
                                <div>Travel Time: {segment.TravelTime || segment.FlightTime} min</div>
                                <div>Distance: {segment.Distance || "N/A"} miles</div>
                                <div>E-Ticket: {segment.ETicketability || "N/A"}</div>
                                <div>Sell Message: {Array.isArray(segment.SellMessage) ? segment.SellMessage.join(", ") : segment.SellMessage || "N/A"}</div>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}

              {/* Pricing Information */}
              {Array.isArray(selectedBooking.AirPricingInfo) && selectedBooking.AirPricingInfo.length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <DollarSign className="w-4 h-4" /> Pricing Information
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Passenger Type</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Total Price</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Base Price</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Sell Price</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Taxes</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Fare Calc</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Refundable</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Latest Ticketing</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Details</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.AirPricingInfo.map((pricing) => (
                          <tr key={pricing.airPricingInfoId} className="hover:bg-indigo-50 transition-colors">
                            <td className="px-3 py-2 text-sm text-slate-700">{pricing.PassengerTypeList[0]?.Code || "N/A"}</td>
                            <td className="px-3 py-2 text-sm font-semibold text-green-600">{pricing.TotalPrice}</td>
                            <td className="px-3 py-2 text-sm text-slate-700 ">{pricing.BasePrice}</td>
                            <td className="px-3 py-2 text-sm font-semibold text-red-600">INR{pricing.SellPrice || "N/A"}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{pricing.Taxes}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{pricing.FareCalc || "N/A"}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{pricing.Refundable ? "Yes" : "No"}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{new Date(pricing.LatestTicketingTime).toLocaleString() || "N/A"}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">
                              <div className="space-y-1 text-xs">
                                <div>Pricing Method: {pricing.PricingMethod || "N/A"}</div>
                                <div>E-Ticket: {pricing.ETicketability || "N/A"}</div>
                                <div>Plating Carrier: {pricing.PlatingCarrier || "N/A"}</div>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}

              {/* Optional Services */}
              {selectedBooking.OptionalServices && Array.isArray(selectedBooking.OptionalServices.OptionalServiceList) && selectedBooking.OptionalServices.OptionalServiceList.length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <FileText className="w-4 h-4" /> Optional Services
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Type</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Description</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Total Price</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Sell Price</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Status</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Traveler Type</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Details</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.OptionalServices.OptionalServiceList.map((service) => (
                          <tr key={service.optionalServiceId} className="hover:bg-indigo-50 transition-colors">
                            <td className="px-3 py-2 text-sm text-slate-700">{service.Type}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{service.ServiceInfo["common_v52_0:Description"] || "N/A"}</td>
                            <td className="px-3 py-2 text-sm text-green-600">{service.TotalPrice}</td>
                            <td className="px-3 py-2 text-sm font-semibold text-red-600">INR{service.SellPrice || "N/A"}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{service.ServiceStatus}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{service.TravelerType || "N/A"}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">
                              <div className="space-y-1 text-xs">
                                <div>Supplier: {service.SupplierCode || "N/A"}</div>
                                <div>Sub Code: {service.ServiceSubCode || "N/A"}</div>
                                <div>SSR Code: {service.SSRCode || "N/A"}</div>
                                <div>Quantity: {service.Quantity || "N/A"}</div>
                                <div>Base: {service.BasePrice || "N/A"}, Taxes: {service.Taxes || "N/A"}</div>
                                <div>Create Date: {new Date(service.CreateDate).toLocaleString() || "N/A"}</div>
                                {service.EMD && <div>Fulfillment: {service.EMD.FulfillmentTypeDescription || "N/A"}</div>}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {selectedBooking.OptionalServices.OptionalServiceTotal && (
                    <div className="mt-3 p-3 bg-indigo-50 rounded-lg">
                      <span className="text-sm font-semibold text-indigo-700 flex items-center gap-1 mb-2">
                        <DollarSign className="w-3 h-3" /> Total Optional Services
                      </span>
                      <div className="text-sm text-slate-700">
                        Total: {selectedBooking.OptionalServices.OptionalServiceTotal.TotalPrice}, 
                        Base: {selectedBooking.OptionalServices.OptionalServiceTotal.BasePrice}, 
                        Sell: INR{selectedBooking.OptionalServices.OptionalServiceList.reduce(
                          (sum, s) => sum + (parseFloat(s.SellPrice) || 0), 
                          0
                        )}, 
                        Taxes: {selectedBooking.OptionalServices.OptionalServiceTotal.Taxes}
                      </div>
                    </div>
                  )}
                </details>
              )}

              {/* Special Service Requests */}
              {Array.isArray(selectedBooking.SSRsList) && selectedBooking.SSRsList.length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <MessageSquare className="w-4 h-4" /> Special Service Requests
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full divide-y divide-indigo-100">
                      <thead className="bg-indigo-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Type</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Free Text</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Status</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-indigo-800 uppercase">Carrier</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-indigo-50">
                        {selectedBooking.SSRsList.map((ssr) => (
                          <tr key={ssr.ssrsId} className="hover:bg-indigo-50 transition-colors">
                            <td className="px-3 py-2 text-sm text-slate-700">{ssr.Type}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{ssr.FreeText}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{ssr.Status}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{ssr.Carrier}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}

              {/* General Remarks */}
              {Array.isArray(selectedBooking.GeneralRemark) && selectedBooking.GeneralRemark.length > 0 && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <MessageSquare className="w-4 h-4" /> General Remarks
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <ul className="mt-3 space-y-2">
                    {selectedBooking.GeneralRemark.map((remark, index) => (
                      <li key={index} className="text-sm text-slate-700 bg-indigo-50 p-2 rounded">
                        {remark["common_v52_0:RemarkData"] || remark.RemarkData || "N/A"} 
                        (Category: {remark.Category || "N/A"}, Created: {new Date(remark.CreateDate).toLocaleString() || "N/A"})
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              {/* Form of Payment */}
              {selectedBooking.FormOfPayment && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <CreditCard className="w-4 h-4" /> Form of Payment
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedBooking.FormOfPayment.Type && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Type</span>
                        <p className="text-sm text-slate-800">{selectedBooking.FormOfPayment.Type}</p>
                      </div>
                    )}
                    {selectedBooking.FormOfPayment.Reusable && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Reusable</span>
                        <p className="text-sm text-slate-800">{selectedBooking.FormOfPayment.Reusable}</p>
                      </div>
                    )}
                    {selectedBooking.FormOfPayment.ProfileKey && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Profile Key</span>
                        <p className="text-sm text-slate-800">{selectedBooking.FormOfPayment.ProfileKey}</p>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Ticketing Modifiers */}
              {selectedBooking.TicketingModifiers && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <FileText className="w-4 h-4" /> Ticketing Modifiers
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedBooking.TicketingModifiers.PlatingCarrier && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Plating Carrier</span>
                        <p className="text-sm text-slate-800">{selectedBooking.TicketingModifiers.PlatingCarrier}</p>
                      </div>
                    )}
                    {selectedBooking.TicketingModifiers["air:DocumentSelect"]?.IssueElectronicTicket && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Issue E-Ticket</span>
                        <p className="text-sm text-slate-800">{selectedBooking.TicketingModifiers["air:DocumentSelect"].IssueElectronicTicket}</p>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Supplier Locator */}
              {selectedBooking.SupplierLocator && (
                <details className="bg-white rounded-lg border border-indigo-100 p-4">
                  <summary className="text-base font-semibold text-indigo-700 flex items-center gap-2 cursor-pointer">
                    <Info className="w-4 h-4" /> Supplier Locator
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedBooking.SupplierLocator.SupplierCode && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Supplier Code</span>
                        <p className="text-sm text-slate-800">{selectedBooking.SupplierLocator.SupplierCode}</p>
                      </div>
                    )}
                    {selectedBooking.SupplierLocator.SupplierLocatorCode && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Locator Code</span>
                        <p className="text-sm text-slate-800">{selectedBooking.SupplierLocator.SupplierLocatorCode}</p>
                      </div>
                    )}
                    {selectedBooking.SupplierLocator.CreateDateTime && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 uppercase">Create Date</span>
                        <p className="text-sm text-slate-800">{new Date(selectedBooking.SupplierLocator.CreateDateTime).toLocaleString()}</p>
                      </div>
                    )}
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
export default CooperateFlightsBookingPage



const CooperateFlightsBookingPages = () => {
  const [searchRequests, setSearchRequests] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [expandedLog, setExpandedLog] = useState(null)
  const [selectedLogs, setSelectedLogs] = useState([])
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [email, setEmail] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")

    if (!staff?.staffId || !staff?.staffUniqueKey) {
      navigate("/corporate/login", { replace: true })
      return
    }
    fetchSearchRequests(staff.staffId)
  }, [navigate])

  const fetchSearchRequests = async (staffId) => {
    setLoading(true)
    setError(null)
    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
      const staffUniqueKey = staff?.staffUniqueKey

      if (!staffUniqueKey || !staffId) {
        throw new Error("Authentication details missing")
      }

      const response = await axios.get(`http://192.168.1.31:3000/api/bookings/staff/${staffId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
        },
        withCredentials: true,
      })
      console.log(response.data.searchRequests)
      console.log(response.data.searchRequests)
      setSearchRequests(response.data.searchRequests || [])
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load search requests.")
      toast.error(err.response?.data?.error || "Failed to load search requests.")
      if (err.response?.status === 401) {
        localStorage.removeItem("cooperateInfo")
        localStorage.removeItem("userRole")
        navigate("/corporate", { replace: true })
      }
    } finally {
      setLoading(false)
    }
  }

  const toggleLog = (logId) => {
    setExpandedLog(expandedLog === logId ? null : logId)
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

  const handleSelectLog = (logId) => {
    setSelectedLogs((prev) => (prev.includes(logId) ? prev.filter((searchRequestId) => searchRequestId !== logId) : [...prev, logId]))
  }

  const handleDownloadCsv = async () => {
    if (selectedLogs.length === 0) {
      toast.error("Please select at least one search request.")
      return
    }
    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
      const response = await axios.post(
        `${API_URL}/api/bookings/cooperate/${staff.staffId}/download-csv`,
        { searchRequestIds: selectedLogs },
        {
          headers: { "Content-Type": "application/json" },
          responseType: "blob",
          withCredentials: true,
        },
      )
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", `bookings_cooperate_${staff.staffId}_${Date.now()}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success("CSV downloaded successfully!")
      setDownloadModalOpen(false)
      setSelectedLogs([])
    } catch (err) {
      toast.error("Failed to download CSV.")
      console.error("Download CSV error:", err)
    }
  }

  const handleSendEmail = async () => {
    if (selectedLogs.length === 0) {
      toast.error("Please select at least one search request.")
      return
    }
    if (!email) {
      toast.error("Please enter a valid email address.")
      return
    }
    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
      console.log("staff ", staff)
      console.log("selectedLogs ", selectedLogs)
      await axios.post(
        `${API_URL}/bookings/staff/${staff.staffId}/send-csv-email`,
        { searchRequestIds: selectedLogs, email },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        },
      )
      toast.success(`CSV sent successfully to ${email}!`)
      setEmailModalOpen(false)
      setSelectedLogs([])
      setEmail("")
    } catch (err) {
      toast.error("Failed to send CSV email.")
      console.error("Send CSV email error:", err)
    }
  }

  if (!localStorage.getItem("staffInfo")) {
    return <Navigate to="/corporate/login" replace />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl shadow-xl border-b border-indigo-100 p-6 mb-8">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg">
              <Plane className="h-6 w-6 text-white transform hover:scale-110 transition-transform" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
                Flight Bookings Management
              </h1>
              <p className="text-slate-600 flex items-center gap-2 mt-1">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                Corporate flight booking dashboard
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setDownloadModalOpen(true)}
              className="flex items-center gap-3 bg-white text-indigo-700 px-6 py-3 rounded-2xl hover:bg-indigo-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 border border-indigo-200"
            >
              <Download className="w-5 h-5" />
              <span className="font-semibold">Download CSV</span>
            </button>
            <button
              onClick={() => setEmailModalOpen(true)}
              className="flex items-center gap-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Mail className="w-5 h-5" />
              <span className="font-semibold">Send Email</span>
            </button>
          </div>
        </div>
      </header>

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

      {/* Download CSV Modal */}
      {downloadModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-md w-full p-8 shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
                Select Requests for CSV
              </h2>
              <button
                onClick={() => setDownloadModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors duration-200"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-3 mb-6">
              {searchRequests.map((log) => (
                <div
                  key={log.searchRequestId}
                  className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 transition-colors duration-200"
                >
                  <input
                    type="checkbox"
                    checked={selectedLogs.includes(log.searchRequestId)}
                    onChange={() => handleSelectLog(log.searchRequestId)}
                    className="w-4 h-4 text-indigo-600 bg-white border-indigo-300 rounded focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    Request #{log.searchRequestId} ({log.tripType})
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setDownloadModalOpen(false)}
                className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 rounded-2xl hover:bg-slate-200 transition-all duration-300 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDownloadCsv}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send Email Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-md w-full p-8 shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
                Send CSV via Email
              </h2>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors duration-200"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-3">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-indigo-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-300 bg-white/80"
                placeholder="Enter email address"
              />
            </div>
            <div className="max-h-64 overflow-y-auto space-y-3 mb-6">
              {searchRequests.map((log) => (
                <div
                  key={log.searchRequestId}
                  className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 transition-colors duration-200"
                >
                  <input
                    type="checkbox"
                    checked={selectedLogs.includes(log.searchRequestId)}
                    onChange={() => handleSelectLog(log.searchRequestId)}
                    className="w-4 h-4 text-indigo-600 bg-white border-indigo-300 rounded focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    Request #{log.searchRequestId} ({log.tripType})
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setEmailModalOpen(false)}
                className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 rounded-2xl hover:bg-slate-200 transition-all duration-300 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEmail}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
              >
                <Mail className="w-4 h-4" />
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Details Modal */}
      {detailsModalOpen && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-6xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
            {/* Modal Header */}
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
              {/* Booking Information */}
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

              {/* Provider Reservation Info */}
              {selectedBooking?.ProviderReservationInfo && (
                <details className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
                  <summary className="text-lg font-bold text-indigo-700 flex items-center gap-2 cursor-pointer hover:text-indigo-800 transition-colors">
                    <Info className="w-5 h-5" />
                    Provider Reservation Info
                    <ChevronDown className="w-5 h-5 ml-auto transition-transform duration-300" />
                  </summary>
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Provider Code</span>
                      <p className="text-sm text-slate-700">
                        {parseIfString(selectedBooking.ProviderReservationInfo).ProviderCode || "N/A"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Locator Code</span>
                      <p className="text-sm text-slate-700">
                        {parseIfString(selectedBooking.ProviderReservationInfo).LocatorCode || "N/A"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Create Date</span>
                      <p className="text-sm text-slate-700">
                        {new Date(parseIfString(selectedBooking.ProviderReservationInfo).CreateDate).toLocaleString() ||
                          "N/A"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Owning PCC</span>
                      <p className="text-sm text-slate-700">
                        {parseIfString(selectedBooking.ProviderReservationInfo).OwningPCC || "N/A"}
                      </p>
                    </div>
                  </div>
                </details>
              )}

              {/* Agency Info */}
              {selectedBooking?.AgencyInfo?.["common_v52_0:AgentAction"] && (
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
                </details>
              )}

              {/* Traveler Information */}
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

              {/* Flight Segments */}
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

              {/* Pricing Information */}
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

              {/* General Remarks */}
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

              {/* Form of Payment */}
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

      // <main className="p-6 max-w-7xl mx-auto">
      //   {/* Error Message */}
      //   {error && (
      //     <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl flex items-center gap-3 mb-8 shadow-md">
      //       <AlertCircle className="w-5 h-5 text-red-600" />
      //       <span className="font-medium">{error}</span>
      //     </div>
      //   )}

      //   {/* Main Table Container */}
      //   <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-indigo-100 overflow-hidden">
      //     <div className="overflow-x-auto">
      //       <table className="min-w-full divide-y divide-indigo-100">
      //         {/* Table Header */}
      //         <thead className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white">
      //           <tr>
      //             <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider">
      //               <input
      //                 type="checkbox"
      //                 onChange={(e) => {
      //                   if (e.target.checked) {
      //                     setSelectedLogs(searchRequests.map((log) => log.id))
      //                   } else {
      //                     setSelectedLogs([])
      //                   }
      //                 }}
      //                 checked={selectedLogs.length === searchRequests.length && searchRequests.length > 0}
      //                 className="w-4 h-4 text-indigo-600 bg-white border-indigo-300 rounded focus:ring-indigo-500"
      //               />
      //             </th>
      //             <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider">
      //               <div className="flex items-center gap-2">
      //                 <Info className="w-4 h-4 transform hover:scale-110 transition-transform" />
      //                 Request ID
      //               </div>
      //             </th>
      //             <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider">
      //               <div className="flex items-center gap-2">
      //                 <MapPin className="w-4 h-4 transform hover:scale-110 transition-transform" />
      //                 Trip Type
      //               </div>
      //             </th>
      //             <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider">
      //               <div className="flex items-center gap-2">
      //                 <Globe className="w-4 h-4 transform hover:scale-110 transition-transform" />
      //                 Route
      //               </div>
      //             </th>
      //             <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider">
      //               <div className="flex items-center gap-2">
      //                 <Users className="w-4 h-4 transform hover:scale-110 transition-transform" />
      //                 Passengers
      //               </div>
      //             </th>
      //             <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider">
      //               <div className="flex items-center gap-2">
      //                 <Plane className="w-4 h-4 transform hover:scale-110 transition-transform" />
      //                 Travel Type
      //               </div>
      //             </th>
      //             <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider">
      //               <div className="flex items-center gap-2">
      //                 <FileText className="w-4 h-4 transform hover:scale-110 transition-transform" />
      //                 Actions
      //               </div>
      //             </th>
      //           </tr>
      //         </thead>

      //         {/* Table Body */}
      //         <tbody className="bg-white divide-y divide-indigo-50">
      //           {loading ? (
      //             <tr>
      //               <td colSpan="7" className="px-6 py-12 text-center">
      //                 <div className="flex flex-col items-center gap-4">
      //                   <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      //                   <span className="text-slate-500 font-medium">Loading flight bookings...</span>
      //                 </div>
      //               </td>
      //             </tr>
      //           ) : searchRequests.length === 0 ? (
      //             <tr>
      //               <td colSpan="7" className="px-6 py-12 text-center">
      //                 <div className="flex flex-col items-center gap-4">
      //                   <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
      //                     <Plane className="w-8 h-8 text-indigo-400" />
      //                   </div>
      //                   <div>
      //                     <p className="text-slate-500 font-medium text-lg">No search requests found</p>
      //                     <p className="text-slate-400 text-sm mt-1">Flight booking data will appear here</p>
      //                   </div>
      //                 </div>
      //               </td>
      //             </tr>
      //           ) : (
      //             searchRequests.map((log) => (
      //               <>
      //                 <tr
      //                   key={log.id}
      //                   className="bg-white hover:bg-indigo-50 transition-all duration-300 cursor-pointer group"
      //                   onClick={() => toggleLog(log.id)}
      //                 >
      //                   <td className="px-6 py-4">
      //                     <input
      //                       type="checkbox"
      //                       checked={selectedLogs.includes(log.id)}
      //                       onChange={() => handleSelectLog(log.id)}
      //                       onClick={(e) => e.stopPropagation()}
      //                       className="w-4 h-4 text-indigo-600 bg-white border-indigo-300 rounded focus:ring-indigo-500"
      //                     />
      //                   </td>
      //                   <td className="px-6 py-4 text-sm font-semibold text-slate-800">#{log.id}</td>
      //                   <td className="px-6 py-4">
      //                     <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
      //                       {log.tripType}
      //                     </span>
      //                   </td>
      //                   <td className="px-6 py-4 text-sm text-slate-700">
      //                     {log.tripType === "multi-city" ? (
      //                       Array.isArray(log.multiCity) && log.multiCity.length > 0 ? (
      //                         <div className="space-y-1">
      //                           {log.multiCity.map((segment, index) => (
      //                             <div key={index} className="flex items-center gap-2 text-xs">
      //                               <MapPin className="w-3 h-3 text-indigo-500" />
      //                               {segment.origin} → {segment.destination}
      //                             </div>
      //                           ))}
      //                         </div>
      //                       ) : (
      //                         <span className="text-slate-400">N/A</span>
      //                       )
      //                     ) : (
      //                       <div className="flex items-center gap-2">
      //                         <MapPin className="w-4 h-4 text-indigo-500" />
      //                         {log.origin || "N/A"} → {log.destination || "N/A"}
      //                       </div>
      //                     )}
      //                   </td>
      //                   <td className="px-6 py-4 text-sm text-slate-700">
      //                     <div className="flex items-center gap-4">
      //                       <span className="flex items-center gap-1">
      //                         <User className="w-3 h-3 text-indigo-500" />
      //                         {log.adults || 0}
      //                       </span>
      //                       <span className="flex items-center gap-1 text-xs text-slate-500">
      //                         👶 {log.children || 0}
      //                       </span>
      //                       <span className="flex items-center gap-1 text-xs text-slate-500">
      //                         🍼 {log.infants || 0}
      //                       </span>
      //                     </div>
      //                   </td>
      //                   <td className="px-6 py-4">
      //                     <span
      //                       className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
      //                         log.isInternationalTrip
      //                           ? "bg-purple-100 text-purple-800"
      //                           : "bg-green-100 text-green-800"
      //                       }`}
      //                     >
      //                       {log.isInternationalTrip ? "International" : "Domestic"}
      //                     </span>
      //                   </td>
      //                   <td className="px-6 py-4 text-sm">
      //                     <button
      //                       onClick={(e) => {
      //                         e.stopPropagation()
      //                         toggleLog(log.id)
      //                       }}
      //                       className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium transform hover:scale-105 transition-all duration-200"
      //                     >
      //                       <ChevronDown
      //                         className={`w-4 h-4 transform ${
      //                           expandedLog === log.id ? "rotate-180" : ""
      //                         } transition-transform duration-300`}
      //                       />
      //                       {expandedLog === log.id ? "Hide" : "Show"} Bookings
      //                     </button>
      //                   </td>
      //                 </tr>

      //                 {/* Expanded Booking Details */}
      //                 {expandedLog === log.id &&
      //                   Array.isArray(log.FlightBookings) &&
      //                   log.FlightBookings.length > 0 && (
      //                     <tr className="bg-indigo-50">
      //                       <td colSpan="7" className="px-6 py-6">
      //                         <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-indigo-200 shadow-lg">
      //                           <h3 className="text-lg font-bold text-indigo-700 mb-6 flex items-center gap-2">
      //                             <BookOpen className="w-5 h-5" />
      //                             Booking Details
      //                           </h3>
      //                           <div className="overflow-x-auto">
      //                             <table className="min-w-full divide-y divide-indigo-100">
      //                               <thead className="bg-indigo-100">
      //                                 <tr>
      //                                   <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
      //                                     PNR
      //                                   </th>
      //                                   <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
      //                                     Travelers
      //                                   </th>
      //                                   <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
      //                                     Route
      //                                   </th>
      //                                   <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
      //                                     Price
      //                                   </th>
      //                                   <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
      //                                     Status
      //                                   </th>
      //                                   <th className="px-4 py-3 text-left text-xs font-semibold text-indigo-800 uppercase tracking-wider">
      //                                     Actions
      //                                   </th>
      //                                 </tr>
      //                               </thead>
      //                               <tbody className="bg-white divide-y divide-indigo-50">
      //                                 {log.FlightBookings.map((booking) => (
      //                                   <tr
      //                                     key={booking.id}
      //                                     className="hover:bg-indigo-50 transition-colors duration-200"
      //                                   >
      //                                     <td className="px-4 py-4 text-sm font-semibold text-slate-800">
      //                                       {booking.LocatorCode}
      //                                     </td>
      //                                     <td className="px-4 py-4 text-sm text-slate-700">
      //                                       <span className="flex items-center gap-1">
      //                                         <Users className="w-4 h-4 text-indigo-500" />
      //                                         {booking.FlightTravellers?.length || 0}
      //                                       </span>
      //                                     </td>
      //                                     <td className="px-4 py-4 text-sm text-slate-700">
      //                                       <div className="flex items-center gap-2">
      //                                         <Plane className="w-4 h-4 text-indigo-500" />
      //                                         {booking.AirSegments?.[0]?.Origin} →{" "}
      //                                         {booking.AirSegments?.[0]?.Destination}
      //                                       </div>
      //                                     </td>
      //                                     <td className="px-4 py-4 text-sm font-semibold text-green-600">
      //                                       {booking.AirPricingInfos?.[0]?.TotalPrice || "N/A"}
      //                                     </td>
      //                                     <td className="px-4 py-4">
      //                                       <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
      //                                         {booking.Status}
      //                                       </span>
      //                                     </td>
      //                                     <td className="px-4 py-4 text-sm">
      //                                       <button
      //                                         onClick={() => openDetailsModal(booking)}
      //                                         className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium transform hover:scale-105 transition-all duration-200"
      //                                       >
      //                                         <Info className="w-4 h-4" />
      //                                         View Details
      //                                       </button>
      //                                     </td>
      //                                   </tr>
      //                                 ))}
      //                               </tbody>
      //                             </table>
      //                           </div>
      //                         </div>
      //                       </td>
      //                     </tr>
      //                   )}
      //               </>
      //             ))
      //           )}
      //         </tbody>
      //       </table>
      //     </div>
      //   </div>
      // </main>