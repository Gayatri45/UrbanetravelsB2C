import React, { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import { BookOpen, AlertCircle, X, Info, User, MapPin, DollarSign, Plane, CreditCard, MessageSquare, ChevronDown, Download, Mail } from "lucide-react";
import { toast } from "react-hot-toast";

const FlightsBookingPage = () => {
  const [requestLogs, setRequestLogs] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedPNR, setSelectedPNR] = useState(null);
  const [expandedLog, setExpandedLog] = useState(null);
  const [selectedLogs, setSelectedLogs] = useState([]);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");

    if (!agentInfo?.id) {
      navigate("/login", { replace: true });
      return;
    }

    fetchRequestLogs(agentInfo.id);
  }, [navigate]);

  const fetchRequestLogs = async (agentId) => {
    setLoading(true);
    setError(null);
    try {
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!agentUniqueKey || !agentId) {
        throw new Error("Authentication details missing");
      }

      const response = await axios.get(`http://localhost:3000/api/agent/${agentId}/bookings`, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      });
      console.log(response.data.requestLogs)
      setRequestLogs(response.data.requestLogs || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load request logs.");
      toast.error(err.response?.data?.error || "Failed to load request logs.");
      if (err.response?.status === 401) {
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("isAuthenticated");
        navigate("/login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleLog = (logId) => {
    setExpandedLog(expandedLog === logId ? null : logId);
  };

  const openDetailsModal = (pnr) => {
    setSelectedPNR(pnr);
    setDetailsModalOpen(true);
  };

  const parseIfString = (value) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch (e) {
        console.error(`Failed to parse JSON: ${e.message}`);
        return value || [];
      }
    }
    return value || [];
  };

  const handleSelectLog = (logId) => {
    setSelectedLogs((prev) =>
      prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]
    );
  };

  const handleDownloadCsv = async () => {
    if (selectedLogs.length === 0) {
      toast.error("Please select at least one request log.");
      return;
    }
    try {
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
      const response = await axios.post(
        `http://localhost:3000/api/agent/${agentInfo.id}/bookings/csv/download`,
        { requestLogIds: selectedLogs },
        {
          headers: { "Content-Type": "application/json" },
          responseType: 'blob',
          withCredentials: true,
        }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `bookings_${agentInfo.id}_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("CSV downloaded successfully!");
      setDownloadModalOpen(false);
      setSelectedLogs([]);
    } catch (err) {
      toast.error("Failed to download CSV.");
      console.error("Download CSV error:", err);
    }
  };

  const handleSendEmail = async () => {
    if (selectedLogs.length === 0) {
      toast.error("Please select at least one request log.");
      return;
    }
    if (!email) {
      toast.error("Please enter a valid email address.");
      return;
    }
    try {
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "{}");
      await axios.post(
        `http://localhost:3000/api/agent/${agentInfo.id}/bookings/csv/email`,
        { requestLogIds: selectedLogs, email },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      toast.success(`CSV sent successfully to ${email}!`);
      setEmailModalOpen(false);
      setSelectedLogs([]);
      setEmail("");
    } catch (err) {
      toast.error("Failed to send CSV email.");
      console.error("Send CSV email error:", err);
    }
  };

  if (!localStorage.getItem("agentInfo")) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 font-inter">
      <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-orange-300 to-orange-200 text-white px-6 py-4 shadow-lg">
        <div className="flex items-center gap-3">
          <BookOpen className="h-6 w-6 transform hover:scale-110 transition-transform" />
          <h1 className="text-2xl font-bold">Request Logs & Bookings</h1>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setDownloadModalOpen(true)}
            className="flex items-center gap-2 bg-white text-orange-300 px-4 py-2 rounded-xl hover:bg-orange-50 transition-colors"
          >
            <Download className="w-5 h-5" /> Download CSV
          </button>
          <button
            onClick={() => setEmailModalOpen(true)}
            className="flex items-center gap-2 bg-white text-orange-300 px-4 py-2 rounded-xl hover:bg-orange-50 transition-colors"
          >
            <Mail className="w-5 h-5" /> Send Mail
          </button>
        </div>
      </header>
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        {error && (
          <div className="bg-orange-50 border border-orange-300 text-orange-700 px-4 py-3 rounded-xl flex items-center gap-3 mb-6 shadow-sm">
            <AlertCircle className="w-5 h-5 text-orange-600" />
            <span>{error}</span>
          </div>
        )}
        <div className="bg-white rounded-3xl shadow-xl border border-orange-300 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-orange-100">
              <thead className="bg-gradient-to-r from-orange-300 to-orange-200 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedLogs(requestLogs.map((log) => log.id));
                        } else {
                          setSelectedLogs([]);
                        }
                      }}
                      checked={selectedLogs.length === requestLogs.length && requestLogs.length > 0}
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> Request Log ID
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 transform hover:scale-110 transition-transform" /> Trip Type
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 transform hover:scale-110 transition-transform" /> Route
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 transform hover:scale-110 transition-transform" /> Passengers
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> Travel Type
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <Info className="w-4 h-4 transform hover:scale-110 transition-transform" /> Actions
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-orange-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-6 text-center text-gray-500">Loading...</td>
                  </tr>
                ) : requestLogs.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-6 text-center text-gray-500">No request logs found</td>
                  </tr>
                ) : (
                  requestLogs.map((log) => (
                    <>
                      <tr
                        key={log.id}
                        className="bg-white shadow-sm hover:shadow-md transition-shadow duration-300 cursor-pointer"
                        onClick={() => toggleLog(log.id)}
                      >
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedLogs.includes(log.id)}
                            onChange={() => handleSelectLog(log.id)}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">{log.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{log.tripType}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {log.tripType === 'multi-city' ? (
                            Array.isArray(log.multiCity) && log.multiCity.length > 0 ? (
                              <ul className="list-disc pl-5">
                                {log.multiCity.map((segment, index) => (
                                  <li key={index}>{segment.origin} to {segment.destination}</li>
                                ))}
                              </ul>
                            ) : (
                              "N/A"
                            )
                          ) : (
                            `${log.origin || "N/A"} to ${log.destination || "N/A"}`
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          Adults: {log.adults || 0}, Children: {log.children || 0}, Infants: {log.infants || 0}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {log.isInternationalTrip ? "International" : "Domestic"}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLog(log.id);
                            }}
                            className="flex items-center gap-2 text-orange-300 hover:text-orange-400 font-medium transform hover:scale-105 transition-transform"
                          >
                            <ChevronDown className={`w-4 h-4 transform ${expandedLog === log.id ? "rotate-180" : ""} transition-transform`} />
                            {expandedLog === log.id ? "Hide" : "Show"} PNR
                          </button>
                        </td>
                      </tr>
                      {expandedLog === log.id && Array.isArray(log.PNRs) && log.PNRs.length > 0 && (
                        <tr className="bg-orange-50">
                          <td colSpan="7" className="px-6 py-4">
                            <div className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
                              <h3 className="text-lg font-semibold text-orange-300 mb-4">PNR Details</h3>
                              <table className="min-w-full divide-y divide-orange-100">
                                <thead className="bg-orange-100">
                                  <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">PNR</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Travelers</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Route</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Price</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                                  </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-orange-100">
                                  {log.PNRs.map((pnr) => (
                                    <tr key={pnr.id} className="hover:bg-orange-50 transition-colors duration-200">
                                      <td className="px-6 py-4 text-sm text-gray-900">{pnr.LocatorCode}</td>
                                      <td className="px-6 py-4 text-sm text-gray-900">{pnr.BookingTravelers?.length || 0}</td>
                                      <td className="px-6 py-4 text-sm text-gray-900">
                                        {pnr.AirSegments?.[0]?.Origin} to {pnr.AirSegments?.[0]?.Destination}
                                      </td>
                                      <td className="px-6 py-4 text-sm text-gray-900">{pnr.AirPricingInfos?.[0]?.TotalPrice || "N/A"}</td>
                                      <td className="px-6 py-4 text-sm text-gray-900">{pnr.Status}</td>
                                      <td className="px-6 py-4 text-sm">
                                        <button
                                          onClick={() => openDetailsModal(pnr)}
                                          className="flex items-center gap-2 text-orange-300 hover:text-orange-400 font-medium transform hover:scale-105 transition-transform"
                                        >
                                          <Info className="w-4 h-4" /> View Details
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Download CSV Modal */}
      {downloadModalOpen && (
        <div className="fixed inset-0 bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-orange-300">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-orange-300">Select Request Logs for CSV</h2>
              <button
                onClick={() => setDownloadModalOpen(false)}
                className="text-gray-600 hover:text-gray-800"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {requestLogs.map((log) => (
                <div key={log.id} className="flex items-center gap-2 py-2">
                  <input
                    type="checkbox"
                    checked={selectedLogs.includes(log.id)}
                    onChange={() => handleSelectLog(log.id)}
                  />
                  <span>Request Log #{log.id} ({log.tripType})</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-4 mt-4">
              <button
                onClick={() => setDownloadModalOpen(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleDownloadCsv}
                className="flex items-center gap-2 bg-orange-300 text-white px-4 py-2 rounded-xl hover:bg-orange-400"
              >
                <Download className="w-5 h-5" /> Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send Email Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-orange-300">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-orange-300">Send CSV via Email</h2>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="text-gray-600 hover:text-gray-800"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-600 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-orange-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300"
                placeholder="Enter email address"
              />
            </div>
            <div className="max-h-64 overflow-y-auto">
              {requestLogs.map((log) => (
                <div key={log.id} className="flex items-center gap-2 py-2">
                  <input
                    type="checkbox"
                    checked={selectedLogs.includes(log.id)}
                    onChange={() => handleSelectLog(log.id)}
                  />
                  <span>Request Log #{log.id} ({log.tripType})</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-4 mt-4">
              <button
                onClick={() => setEmailModalOpen(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEmail}
                className="flex items-center gap-2 bg-orange-300 text-white px-4 py-2 rounded-xl hover:bg-orange-400"
              >
                <Mail className="w-5 h-5" /> Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PNR Details Modal */}
      {detailsModalOpen && selectedPNR && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-3xl max-w-6xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-orange-300">
            <div className="flex justify-between items-center mb-6 bg-gradient-to-r from-orange-300 to-orange-200 rounded-xl p-4">
              <h2 className="text-2xl font-semibold text-white flex items-center gap-2">
                <Info className="w-6 h-6" /> Booking Details #{selectedPNR?.LocatorCode}
              </h2>
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="text-white hover:text-gray-200 transform hover:scale-110 transition-transform"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-6">
              {/* Booking Information */}
              <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm" open>
                <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
                  <Info className="w-5 h-5 transform hover:scale-110 transition-transform" /> Booking Information
                  <ChevronDown className="w-5 h-5 ml-auto" />
                </summary>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-gray-900">
                  <div>
                    <span className="text-sm font-medium text-gray-600">PNR</span>
                    <p>{selectedPNR?.LocatorCode}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Status</span>
                    <p>{selectedPNR?.Status}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Trace ID</span>
                    <p>{selectedPNR?.TraceId || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Transaction ID</span>
                    <p>{selectedPNR?.TransactionId || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Response Time</span>
                    <p>{selectedPNR?.ResponseTime || "N/A"} ms</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Version</span>
                    <p>{selectedPNR?.Version || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Created At</span>
                    <p>{new Date(selectedPNR?.createdAt).toLocaleString() || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Updated At</span>
                    <p>{new Date(selectedPNR?.updatedAt).toLocaleString() || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Agent Name</span>
                    <p>{selectedPNR?.agentName || "N/A"}</p>
                  </div>
                  {selectedPNR?.ActionStatus && (
                    <div>
                      <span className="text-sm font-medium text-gray-600">Action Status</span>
                      <p>{parseIfString(selectedPNR.ActionStatus).Type || "N/A"}</p>
                    </div>
                  )}
                </div>
                {Array.isArray(selectedPNR?.ResponseMessage) && selectedPNR.ResponseMessage.length > 0 && (
                  <div className="mt-4">
                    <span className="text-sm font-medium text-gray-600 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 transform hover:scale-110 transition-transform" /> Response Messages
                    </span>
                    <ul className="list-disc pl-5 mt-2">
                      {selectedPNR.ResponseMessage.map((msg, index) => (
                        <li key={index} className="text-gray-900">
                          {msg._} (Code: {msg.Code}, Type: {msg.Type}, Provider: {msg.ProviderCode})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </details>

              {/* Provider Reservation Info */}
              {selectedPNR?.ProviderReservationInfo && (
                <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
                  <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
                    <Info className="w-5 h-5 transform hover:scale-110 transition-transform" /> Provider Reservation Info
                    <ChevronDown className="w-5 h-5 ml-auto" />
                  </summary>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-900">
                    <div>
                      <span className="text-sm font-medium text-gray-600">Provider Code</span>
                      <p>{parseIfString(selectedPNR.ProviderReservationInfo).ProviderCode || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Locator Code</span>
                      <p>{parseIfString(selectedPNR.ProviderReservationInfo).LocatorCode || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Create Date</span>
                      <p>{new Date(parseIfString(selectedPNR.ProviderReservationInfo).CreateDate).toLocaleString() || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Owning PCC</span>
                      <p>{parseIfString(selectedPNR.ProviderReservationInfo).OwningPCC || "N/A"}</p>
                    </div>
                  </div>
                </details>
              )}

              {/* Agency Info */}
              {selectedPNR?.AgencyInfo?.['common_v52_0:AgentAction'] && (
                <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
                  <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
                    <User className="w-5 h-5 transform hover:scale-110 transition-transform" /> Agency Information
                    <ChevronDown className="w-5 h-5 ml-auto" />
                  </summary>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-900">
                    {Array.isArray(parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction']) ? (
                      parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].map((action, index) => (
                        <div key={index}>
                          <span className="text-sm font-medium text-gray-600">Action {index + 1}</span>
                          <p>
                            {action.ActionType} by {action.AgentCode} at {new Date(action.EventTime).toLocaleString()}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div>
                        <span className="text-sm font-medium text-gray-600">Action</span>
                        <p>
                          {parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].ActionType} by {parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].AgentCode} at {new Date(parseIfString(selectedPNR.AgencyInfo)['common_v52_0:AgentAction'].EventTime).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Traveler Information */}
              {Array.isArray(selectedPNR?.BookingTravelers) && selectedPNR.BookingTravelers.length > 0 && (
                <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm" open>
                  <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
                    <User className="w-5 h-5 transform hover:scale-110 transition-transform" /> Traveler Information
                    <ChevronDown className="w-5 h-5 ml-auto" />
                  </summary>
                  <div className="mt-4 overflow-x-auto">
                    <table className="min-w-full divide-y divide-orange-100">
                      <thead className="bg-orange-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Name</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Type</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Email</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Phone</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Address</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">SSR</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-orange-100">
                        {selectedPNR.BookingTravelers.map((traveler, index) => {
                          const travelerName = typeof traveler.BookingTravelerName === 'string'
                            ? parseIfString(traveler.BookingTravelerName)
                            : traveler.BookingTravelerName || {};
                          const travelerAddress = typeof traveler.Address === 'string'
                            ? parseIfString(traveler.Address)
                            : traveler.Address || {};
                          const travelerSSR = Array.isArray(traveler.SSR) ? traveler.SSR : parseIfString(traveler.SSR);
                          return (
                            <tr key={traveler.id} className="hover:bg-orange-50 transition-colors duration-200">
                              <td className="px-6 py-3 text-sm text-gray-900">
                                {travelerName.Prefix || ''} {travelerName.First || ''} {travelerName.Last || ''}
                              </td>
                              <td className="px-6 py-3 text-sm text-gray-900">{traveler.TravelerType}</td>
                              <td className="px-6 py-3 text-sm text-gray-900">
                                {traveler.Email?.EmailID || (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : "N/A")}
                              </td>
                              <td className="px-6 py-3 text-sm text-gray-900">
                                {traveler.PhoneNumber?.Number || (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : "N/A")}
                              </td>
                              <td className="px-6 py-3 text-sm text-gray-900">
                                {travelerAddress['common_v52_0:AddressName'] ? (
                                  <>
                                    {travelerAddress['common_v52_0:AddressName']}, {travelerAddress['common_v52_0:Street']}, {travelerAddress['common_v52_0:City']}, {travelerAddress['common_v52_0:State']}, {travelerAddress['common_v52_0:PostalCode']}, {travelerAddress['common_v52_0:Country']}
                                  </>
                                ) : (
                                  "N/A"
                                )}
                              </td>
                              <td className="px-6 py-3 text-sm text-gray-900">
                                {Array.isArray(travelerSSR) && travelerSSR.length > 0 ? (
                                  <ul className="list-disc pl-5">
                                    {travelerSSR.map((ssr, i) => (
                                      <li key={i}>{ssr.FreeText} (Status: {ssr.Status}, Carrier: {ssr.Carrier})</li>
                                    ))}
                                  </ul>
                                ) : (
                                  "N/A"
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
              {Array.isArray(selectedPNR?.AirSegments) && selectedPNR.AirSegments.length > 0 && (
                <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
                  <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
                    <Plane className="w-5 h-5 transform hover:scale-110 transition-transform" /> Flight Segments
                    <ChevronDown className="w-5 h-5 ml-auto" />
                  </summary>
                  <div className="mt-4 overflow-x-auto">
                    <table className="min-w-full divide-y divide-orange-100">
                      <thead className="bg-orange-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Flight</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Route</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Departure</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Arrival</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Details</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-orange-100">
                        {selectedPNR.AirSegments.map((segment, index) => {
                          const flightDetails = typeof segment.FlightDetails === 'string'
                            ? parseIfString(segment.FlightDetails)
                            : segment.FlightDetails || {};
                          return (
                            <tr key={segment.id} className="hover:bg-orange-50 transition-colors duration-200">
                              <td className="px-6 py-3 text-sm text-gray-900">{segment.Carrier} {segment.FlightNumber}</td>
                              <td className="px-6 py-3 text-sm text-gray-900">{segment.Origin} to {segment.Destination}</td>
                              <td className="px-6 py-3 text-sm text-gray-900">{new Date(segment.DepartureTime).toLocaleString()}</td>
                              <td className="px-6 py-3 text-sm text-gray-900">{new Date(segment.ArrivalTime).toLocaleString()}</td>
                              <td className="px-6 py-3 text-sm text-gray-900">
                                Cabin: {segment.CabinClass}, Equipment: {segment.Equipment}, Status: {segment.Status}, Terminal: {flightDetails.OriginTerminal || "N/A"}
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
              {Array.isArray(selectedPNR?.AirPricingInfos) && selectedPNR.AirPricingInfos.length > 0 && (
                <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
                  <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
                    <DollarSign className="w-5 h-5 transform hover:scale-110 transition-transform" /> Pricing Information
                    <ChevronDown className="w-5 h-5 ml-auto" />
                  </summary>
                  <div className="mt-4 overflow-x-auto">
                    <table className="min-w-full divide-y divide-orange-100">
                      <thead className="bg-orange-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Price</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Base Price</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Taxes</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Refundable</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Latest Ticketing</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Fare Basis</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-orange-100">
                        {selectedPNR.AirPricingInfos.map((pricing, index) => {
                          const fareInfo = Array.isArray(pricing.FareInfo) ? pricing.FareInfo : parseIfString(pricing.FareInfo);
                          return (
                            <tr key={pricing.id} className="hover:bg-orange-50 transition-colors duration-200">
                              <td className="px-6 py-3 text-sm text-gray-900">{pricing.TotalPrice}</td>
                              <td className="px-6 py-3 text-sm text-gray-900">{pricing.BasePrice}</td>
                              <td className="px-6 py-3 text-sm text-gray-900">{pricing.Taxes}</td>
                              <td className="px-6 py-3 text-sm text-gray-900">{pricing.Refundable || "N/A"}</td>
                              <td className="px-6 py-3 text-sm text-gray-900">{new Date(pricing.LatestTicketingTime).toLocaleString() || "N/A"}</td>
                              <td className="px-6 py-3 text-sm text-gray-900">
                                {fareInfo.FareBasis || "N/A"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {selectedPNR.AirPricingInfos[0]?.TaxInfo && (
                    <div className="mt-4">
                      <span className="text-sm font-medium text-gray-600 flex items-center gap-2">
                        <DollarSign className="w-4 h-4 transform hover:scale-110 transition-transform" /> Tax Breakdown
                      </span>
                      <ul className="list-disc pl-5 mt-2">
                        {Array.isArray(selectedPNR.AirPricingInfos[0].TaxInfo) &&
                          selectedPNR.AirPricingInfos[0].TaxInfo.map((tax, index) => (
                            <li key={index} className="text-gray-900">
                              {tax.Category}: {tax.Amount}
                            </li>
                          ))}
                      </ul>
                    </div>
                  )}
                </details>
              )}

              {/* General Remarks */}
              {Array.isArray(selectedPNR?.GeneralRemark) && selectedPNR.GeneralRemark.length > 0 && (
                <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
                  <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
                    <MessageSquare className="w-5 h-5 transform hover:scale-110 transition-transform" /> General Remarks
                    <ChevronDown className="w-5 h-5 ml-auto" />
                  </summary>
                  <ul className="mt-4 list-disc pl-5">
                    {selectedPNR.GeneralRemark.map((remark, index) => (
                      <li key={index} className="text-gray-900">
                        {remark['common_v52_0:RemarkData'] || remark.RemarkData || "N/A"} (Category: {remark.Category || "N/A"}, Created: {new Date(remark.CreateDate).toLocaleString() || "N/A"})
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              {/* Form of Payment */}
              {selectedPNR?.FormOfPayment && (
                <details className="bg-white rounded-xl p-6 border border-orange-300 shadow-sm">
                  <summary className="text-lg font-semibold text-orange-300 flex items-center gap-2 cursor-pointer">
                    <CreditCard className="w-5 h-5 transform hover:scale-110 transition-transform" /> Form of Payment
                    <ChevronDown className="w-5 h-5 ml-auto" />
                  </summary>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-900">
                    <div>
                      <span className="text-sm font-medium text-gray-600">Type</span>
                      <p>{parseIfString(selectedPNR.FormOfPayment).Type || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Card Type</span>
                      <p>{parseIfString(selectedPNR.FormOfPayment)['common_v52_0:CreditCard']?.Type || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Card Number</span>
                      <p>{parseIfString(selectedPNR.FormOfPayment)['common_v52_0:CreditCard']?.Number || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Expiry Date</span>
                      <p>{parseIfString(selectedPNR.FormOfPayment)['common_v52_0:CreditCard']?.ExpDate || "N/A"}</p>
                    </div>
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlightsBookingPage;