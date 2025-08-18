import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Users, AlertCircle, ChevronDown, ChevronUp, MapPin, CheckCircle, X, Eye } from "lucide-react";
import { toast } from "react-hot-toast";

const VisaCustomer = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortField, setSortField] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const itemsPerPage = 10;
  const navigate = useNavigate();

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    const agentInfo = localStorage.getItem("agentInfo");

    if (!authToken || !agentInfo) {
      navigate("/login", { replace: true });
      return;
    }

    fetchApplications();
  }, [navigate]);

  const fetchApplications = async () => {
    setLoading(true);
    setError(null);
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing");
      }

      const response = await axios.get("http://localhost:3000/api/visa/applications", {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      });
      console.log(response.data)
      setApplications(response.data.applications || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load visa applications.");
      toast.error(err.response?.data?.error || "Failed to load visa applications.");
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("isAuthenticated");
        navigate("/login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "cancelled":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case "pending":
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "text-green-600 bg-green-50 border-green-200";
      case "cancelled":
        return "text-red-600 bg-red-50 border-red-200";
      case "pending":
        return "text-blue-600 bg-blue-50 border-blue-200";
      default:
        return "text-blue-600 bg-blue-50 border-blue-200";
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedApplications = [...applications].sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    if (sortField === "traveller.first_name") {
      aValue = a.traveller?.first_name || "";
      bValue = b.traveller?.first_name || "";
    } else if (sortField === "fees.totalFee") {
      aValue = Number.parseFloat(a.fees?.totalFee) || 0;
      bValue = Number.parseFloat(b.fees?.totalFee) || 0;
    } else if (sortField === "country") {
      aValue = a.visaDetails?.country || a.country || "";
      bValue = b.visaDetails?.country || b.country || "";
    }

    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const totalPages = Math.ceil(sortedApplications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedApplications = sortedApplications.slice(startIndex, startIndex + itemsPerPage);

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown className="w-4 h-4 text-gray-400" />;
    return sortDirection === "asc" ? (
      <ChevronUp className="w-4 h-4 text-blue-500" />
    ) : (
      <ChevronDown className="w-4 h-4 text-blue-500" />
    );
  };

  const openModal = (application) => {
    setSelectedApplication(application);
  };

  const closeModal = () => {
    setSelectedApplication(null);
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "N/A";
    return new Date(isoDate).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatBoolean = (value) => {
    return value === true ? "Yes" : value === false ? "No" : "N/A";
  };

  const formatJSON = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString || "[]");
      return Array.isArray(parsed) && parsed.length > 0
        ? parsed.map((item, index) => (
            <div key={index} className="ml-4">
              {Object.entries(item).map(([key, value]) => (
                <p key={key} className="text-sm text-gray-600 dark:text-gray-300">
                  {key}: {value || "N/A"}
                </p>
              ))}
            </div>
          ))
        : "None";
    } catch {
      return "Invalid JSON";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100 dark:bg-boxdark-2">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-orange-50 dark:bg-orange-900/50 border border-orange-200 dark:border-orange-700 text-orange-700 dark:text-orange-300 px-6 py-4 rounded-lg flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-orange-500" />
        <span>{error}</span>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="text-center py-20 bg-gray-100 dark:bg-boxdark-2">
        <div className="bg-orange-50 dark:bg-orange-900/50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
          <Users className="w-12 h-12 text-orange-500" />
        </div>
        <h3 className="text-2xl font-semibold text-gray-800 dark:text-white mb-2">No visa applications found</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">Start applying for visas with Urbane Travels!</p>
        <a
          href="/visa"
          className="inline-flex items-center bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-md transition-colors"
        >
          Apply for Visa
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-gray-100 dark:bg-boxdark-2 text-gray-900 dark:text-bodydark">
      {/* Table */}
      <div className="bg-white dark:bg-boxdark rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100 dark:bg-boxdark-2 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("applicationId")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Application ID</span>
                    <SortIcon field="applicationId" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("traveller.first_name")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Traveller</span>
                    <SortIcon field="traveller.first_name" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("country")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Country</span>
                    <SortIcon field="country" />
                  </div>
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Travel Date
                </th>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("status")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Status</span>
                    <SortIcon field="status" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("fees.totalFee")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Amount</span>
                    <SortIcon field="fees.totalFee" />
                  </div>
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-boxdark divide-y divide-gray-200 dark:divide-gray-700">
              {paginatedApplications.map((application, index) => (
                <motion.tr
                  key={application.applicationId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="hover:bg-gray-50 dark:hover:bg-boxdark-2 transition-colors cursor-pointer"
                  onClick={() => openModal(application)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-800 dark:text-white">#{application.applicationId}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">{formatDate(application.createdAt)}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div>
                        <div className="text-sm font-medium text-gray-800 dark:text-white">
                          {application.traveller ? `${application.traveller.first_name} ${application.traveller.surname || ""}` : "N/A"}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">{application.traveller?.passport_number || "N/A"}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">{application.traveller?.email || "N/A"}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">{application.traveller?.mobile_number || "N/A"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-800 dark:text-white">{application.visaDetails?.country || application.country || "N/A"}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300 flex items-center space-x-1">
                      <MapPin className="w-3 h-4 text-blue-500" />
                      <span>{application.typesOfVisa}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-800 dark:text-white">{formatDate(application.select_date)}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">{application.validity}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                        application.status
                      )}`}
                    >
                      {getStatusIcon(application.status)}
                      {application.status || "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-800 dark:text-white">₹{application.fees?.totalFee || "0"}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">INR</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(application);
                      }}
                      className="text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white dark:bg-boxdark px-6 py-3 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, applications.length)} of {applications.length} results
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  currentPage === page ? "bg-orange-500 text-white" : "bg-gray-100 dark:bg-boxdark text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-boxdark-2"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Application Details Modal */}
      {selectedApplication && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50" onClick={closeModal}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-boxdark rounded-2xl shadow-2xl max-w-5xl w-full max-h-[calc(100vh-80px)] overflow-y-auto scrollbar-hidden mt-20 mb-20"
            onClick={(e) => e.stopPropagation()}
          >
            <style>
              {`
                .scrollbar-hidden {
                  -ms-overflow-style: none;
                  scrollbar-width: none;
                }
                .scrollbar-hidden::-webkit-scrollbar {
                  display: none;
                }
              `}
            </style>
            <div className="flex justify-between items-center p-6 bg-blue-500 text-white rounded-t-2xl">
              <h2 className="text-2xl font-bold">Application Details #{selectedApplication.applicationId}</h2>
              <button onClick={closeModal} className="hover:text-gray-200">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Personal Details</h3>
                {selectedApplication.traveller ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Traveller ID</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.id || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Visa Application ID</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.visaApplicationId || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Name</span>
                      <p className="text-gray-800 dark:text-white">
                        {selectedApplication.traveller.first_name} {selectedApplication.traveller.surname || "N/A"}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Sex</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.sex || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Date of Birth</span>
                      <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.traveller.dob)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Marital Status</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.marital_status || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Aadhar Number</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.aadhar_no || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Passport Number</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.passport_number || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Passport Issue Date</span>
                      <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.traveller.passport_issue_date)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Passport Expiry Date</span>
                      <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.traveller.passport_expiry_date)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Place of Birth</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.place_of_birth || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Country of Birth</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.country_of_birth || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Email</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.email || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Mobile Number</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.mobile_number || "N/A"}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-orange-600 dark:text-orange-400">No traveller details available</p>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Family Details</h3>
                {selectedApplication.traveller ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Father's Name</span>
                      <p className="text-gray-800 dark:text-white">
                        {selectedApplication.traveller.father_given_name} {selectedApplication.traveller.father_surname || "N/A"}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Father's DOB</span>
                      <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.traveller.father_dob)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Father's Country of Birth</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.father_country_of_birth || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Mother's Name</span>
                      <p className="text-gray-800 dark:text-white">
                        {selectedApplication.traveller.mother_given_name} {selectedApplication.traveller.mother_surname || "N/A"}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Mother's DOB</span>
                      <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.traveller.mother_dob)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Mother's Country of Birth</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.mother_country_of_birth || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Spouse's Name</span>
                      <p className="text-gray-800 dark:text-white">
                        {selectedApplication.traveller.spouse_given_name} {selectedApplication.traveller.spouse_surname || "N/A"}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Spouse's DOB</span>
                      <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.traveller.spouse_dob)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Spouse's Nationality</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.spouse_nationality || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Spouse Lives With You</span>
                      <p className="text-gray-800 dark:text-white">{formatBoolean(selectedApplication.traveller.spouse_lives_with_you)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Spouse Travelling With You</span>
                      <p className="text-gray-800 dark:text-white">{formatBoolean(selectedApplication.traveller.spouse_travelling_with_you)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Number of Children</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.number_of_children || "N/A"}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Children</span>
                      <div className="text-gray-800 dark:text-white">{formatJSON(selectedApplication.traveller.children)}</div>
                    </div>
                  </div>
                ) : (
                  <p className="text-orange-600 dark:text-orange-400">No family details available</p>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Address and Employment</h3>
                {selectedApplication.traveller ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Current Address</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.current_address || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Years at Address</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.years_at_address || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Ownership Status</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.ownership_status || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Occupation</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.occupation || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Employment Type</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.employment_type || "N/A"}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Company Details</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.company_details || "N/A"}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Work Address</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.work_address || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Employer Phone</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.employer_phone || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Employer Email</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.employer_email || "N/A"}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Additional Jobs</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.additional_jobs || "N/A"}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Past Organizations</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.past_organizations || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Annual Income</span>
                      <p className="text-gray-800 dark:text-white">₹{selectedApplication.traveller.annual_income || "0"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Monthly Spending</span>
                      <p className="text-gray-800 dark:text-white">₹{selectedApplication.traveller.monthly_spending || "0"}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-orange-600 dark:text-orange-400">No address or employment details available</p>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Travel History</h3>
                {selectedApplication.traveller ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Has Travel History</span>
                      <p className="text-gray-800 dark:text-white">{formatBoolean(selectedApplication.traveller.has_travel_history)}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Travel History Entries</span>
                      <div className="text-gray-800 dark:text-white">{formatJSON(selectedApplication.traveller.travel_history_entries)}</div>
                    </div>
                    <div className="col-span-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Travelled to Other Countries</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.travelled_to_other_countries || "N/A"}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Visas in Last 10 Years</span>
                      <div className="text-gray-800 dark:text-white">{formatJSON(selectedApplication.traveller.visas_last_10_years)}</div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Has Visa Refusal</span>
                      <p className="text-gray-800 dark:text-white">{formatBoolean(selectedApplication.traveller.has_visa_refusal)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Visa Refusal Reason</span>
                      <p className="text-gray-800 dark:text-white">{selectedApplication.traveller.visa_refusal_reason || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Refused Entry</span>
                      <p className="text-gray-800 dark:text-white">{formatBoolean(selectedApplication.traveller.refused_entry)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">Deported</span>
                      <p className="text-gray-800 dark:text-white">{formatBoolean(selectedApplication.traveller.deported)}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-orange-600 dark:text-orange-400">No travel history available</p>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Visa Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Country</span>
                    <p className="text-gray-800 dark:text-white">{selectedApplication.visaDetails?.country || selectedApplication.country || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Visa Type</span>
                    <p className="text-gray-800 dark:text-white">{selectedApplication.typesOfVisa || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Validity</span>
                    <p className="text-gray-800 dark:text-white">{selectedApplication.validity || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Travel Date</span>
                    <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.select_date)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Visa Fee</span>
                    <p className="text-gray-800 dark:text-white">₹{selectedApplication.fees?.visaFee || "0"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Urban Travel Fee</span>
                    <p className="text-gray-800 dark:text-white">₹{selectedApplication.fees?.urbanTravelFee || "0"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Total Fee</span>
                    <p className="text-gray-800 dark:text-white">₹{selectedApplication.fees?.totalFee || "0"}</p>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Documents</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: "upload_picture", label: "Photo" },
                    { key: "upload_passport", label: "Passport" },
                    { key: "passport_doc", label: "Passport Document" },
                    { key: "photographs", label: "Additional Photographs" },
                    { key: "covering_letter", label: "Covering Letter" },
                    { key: "hotel_reservation", label: "Hotel Reservation" },
                    { key: "airline_reservation", label: "Airline Reservation" },
                    { key: "travel_insurance", label: "Travel Insurance" },
                    { key: "itr_3years", label: "ITR (3 Years)" },
                    { key: "bank_statement", label: "Bank Statement" },
                    { key: "other_investments", label: "Other Investments" },
                    { key: "invitation_letter", label: "Invitation Letter" },
                    { key: "gst_certificate", label: "GST Certificate" },
                    { key: "company_bank_statement", label: "Company Bank Statement" },
                    { key: "company_itr", label: "Company ITR" },
                    { key: "offer_letter", label: "Offer Letter" },
                    { key: "noc_letter", label: "NOC Letter" },
                    { key: "salary_slips", label: "Salary Slips" },
                    { key: "sponsorship_letter", label: "Sponsorship Letter" },
                    { key: "company_gst", label: "Company GST" },
                    { key: "business_bank_statement", label: "Business Bank Statement" },
                    { key: "business_itr", label: "Business ITR" },
                    { key: "contract_letter", label: "Contract Letter" },
                  ].map(({ key, label }) => (
                    <div key={key}>
                      <span className="text-sm text-gray-600 dark:text-gray-300">{label}</span>
                      <p className="text-gray-800 dark:text-white">
                        {selectedApplication.documents[key] ? (
                          <a href={selectedApplication.documents[key]} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                            View Document
                          </a>
                        ) : (
                          "N/A"
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Other Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Status</span>
                    <p className="text-gray-800 dark:text-white">{selectedApplication.status || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Payment Status</span>
                    <p className="text-gray-800 dark:text-white">{selectedApplication.paymentStatus || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Creation Date</span>
                    <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.createdAt)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Updated Date</span>
                    <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.updatedAt)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Traveller Created At</span>
                    <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.traveller?.createdAt)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Traveller Updated At</span>
                    <p className="text-gray-800 dark:text-white">{formatDate(selectedApplication.traveller?.updatedAt)}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default VisaCustomer;