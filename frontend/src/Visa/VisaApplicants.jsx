import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Users, AlertCircle, ChevronDown, ChevronUp, CheckCircle, Eye, Trash2, Plus, Copy, X } from "lucide-react";
import { toast } from "react-hot-toast";
import ApplicantForm from "./VisaForm";

const VisaApplicants = () => {
  const [applicants, setApplicants] = useState([]);
  const [travellers, setTravellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortField, setSortField] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");
  const [travellerSortField, setTravellerSortField] = useState("createdAt");
  const [travellerSortDirection, setTravellerSortDirection] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [travellerCurrentPage, setTravellerCurrentPage] = useState(1);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const itemsPerPage = 10;
  const navigate = useNavigate();

  useEffect(() => {
    console.log("useEffect: Checking auth and fetching data");
    const authToken = localStorage.getItem("authToken");
    const agentInfo = localStorage.getItem("agentInfo");

    if (!authToken || !agentInfo) {
      console.error("useEffect: Missing authToken or agentInfo");
      navigate("/login", { replace: true });
      return;
    }

    fetchApplicants();
    fetchTravellers();
  }, [navigate]);

  const fetchApplicants = async () => {
    console.log("fetchApplicants: Starting");
    setLoading(true);
    setError(null);
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing");
      }

      console.log("fetchApplicants: Sending GET /api/visa/applicants", { agentUniqueKey });
      const response = await axios.get("http://localhost:3000/api/visa/applicants", {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      });
      console.log("fetchApplicants: Response received", response.data);
      setApplicants(response.data.applicants || []);
    } catch (err) {
      console.error("fetchApplicants: Error", err);
      setError(err.response?.data?.error || "Failed to load visa applicants.");
      toast.error(err.response?.data?.error || "Failed to load visa applicants.");
      if (err.response?.status === 401) {
        console.log("fetchApplicants: Unauthorized, clearing auth and redirecting");
        localStorage.removeItem("authToken");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("isAuthenticated");
        navigate("/login", { replace: true });
      }
    } finally {
      setLoading(false);
      console.log("fetchApplicants: Completed");
    }
  };

  const fetchTravellers = async () => {
    console.log("fetchTravellers: Starting");
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      console.log("fetchTravellers: Sending GET /api/visa/travellers", { agentUniqueKey });
      const response = await axios.get("http://localhost:3000/api/visa/travellers", {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      });
      console.log("fetchTravellers: Response received", response.data);
      setTravellers(response.data.travellers || []);
    } catch (err) {
      console.error("fetchTravellers: Error", err);
      toast.error("Failed to load travellers for copying.");
    }
  };

  const handleCopyTraveller = async (travellerId) => {
    console.log("handleCopyTraveller: Triggered", { travellerId });
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      console.log("handleCopyTraveller: Sending POST /api/visa/applicants/copy/", { travellerId, agentUniqueKey });
      const response = await axios.post(
        `http://localhost:3000/api/visa/applicants/copy/${travellerId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "x-agent-unique-key": agentUniqueKey,
          },
        }
      );
      console.log("handleCopyTraveller: Response received", response.data);
      toast.success("Traveller data copied successfully!");
      fetchApplicants();
    } catch (err) {
      console.error("handleCopyTraveller: Error", err);
      toast.error(err.response?.data?.error || "Failed to copy traveller.");
    }
  };

  const handleDeleteApplicant = async (applicantId) => {
    console.log("handleDeleteApplicant: Triggered", { applicantId });
    if (!window.confirm("Are you sure you want to delete this applicant?")) return;

    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      console.log("handleDeleteApplicant: Sending DELETE /api/visa/applicants/", { applicantId, agentUniqueKey });
      await axios.delete(`http://localhost:3000/api/visa/applicants/${applicantId}`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      });
      console.log("handleDeleteApplicant: Applicant deleted", applicantId);
      toast.success("Applicant deleted successfully!");
      fetchApplicants();
    } catch (err) {
      console.error("handleDeleteApplicant: Error", err);
      toast.error(err.response?.data?.error || "Failed to delete applicant.");
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "text-green-600 bg-green-50 border-green-200";
      default:
        return "text-blue-600 bg-blue-50 border-blue-200";
    }
  };

  const handleSort = (field) => {
    console.log("handleSort: Sorting applicants by", { field, currentSortField: sortField, currentSortDirection: sortDirection });
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleTravellerSort = (field) => {
    console.log("handleTravellerSort: Sorting travellers by", { field, currentSortField: travellerSortField, currentSortDirection: travellerSortDirection });
    if (travellerSortField === field) {
      setTravellerSortDirection(travellerSortDirection === "asc" ? "desc" : "asc");
    } else {
      setTravellerSortField(field);
      setTravellerSortDirection("asc");
    }
  };

  const sortedApplicants = [...applicants].sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    if (sortField === "first_name") {
      aValue = a.first_name || "";
      bValue = b.first_name || "";
    }

    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const sortedTravellers = [...travellers].sort((a, b) => {
    let aValue = a[travellerSortField];
    let bValue = b[travellerSortField];

    if (travellerSortField === "first_name") {
      aValue = a.first_name || "";
      bValue = b.first_name || "";
    }

    if (travellerSortDirection === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const totalPages = Math.ceil(sortedApplicants.length / itemsPerPage);
  const travellerTotalPages = Math.ceil(sortedTravellers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const travellerStartIndex = (travellerCurrentPage - 1) * itemsPerPage;
  const paginatedApplicants = sortedApplicants.slice(startIndex, startIndex + itemsPerPage);
  const paginatedTravellers = sortedTravellers.slice(travellerStartIndex, travellerStartIndex + itemsPerPage);

  const SortIcon = ({ field, isTraveller }) => {
    const currentField = isTraveller ? travellerSortField : sortField;
    const currentDirection = isTraveller ? travellerSortDirection : sortDirection;
    if (currentField !== field) return <ChevronDown className="w-4 h-4 text-gray-400" />;
    return currentDirection === "asc" ? (
      <ChevronUp className="w-4 h-4 text-blue-500" />
    ) : (
      <ChevronDown className="w-4 h-4 text-blue-500" />
    );
  };

  return (
    <div className="container mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-boxdark rounded-lg shadow-lg p-6 mb-8"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center">
            <Users className="w-6 h-6 mr-2 text-blue-500" />
            Visa Applicants
          </h2>
          <button
            onClick={() => {
              console.log("Add New Applicant button clicked");
              setShowAddModal(true);
            }}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add New Applicant
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-10">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="text-center text-red-500 dark:text-red-400 py-10">{error}</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto text-left text-sm text-gray-800 dark:text-gray-200">
                <thead className="bg-gray-100 dark:bg-gray-700">
                  <tr>
                    <th
                      className="px-4 py-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600"
                      onClick={() => handleSort("first_name")}
                    >
                      <div className="flex items-center">
                        Name
                        <SortIcon field="first_name" />
                      </div>
                    </th>
                    <th className="px-4 py-3">Passport Number</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Mobile Number</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedApplicants.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-gray-500 dark:text-gray-400">
                        No applicants found.
                      </td>
                    </tr>
                  ) : (
                    paginatedApplicants.map((applicant) => (
                      <tr
                        key={applicant.id}
                        className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        <td className="px-4 py-3">{applicant.first_name || "N/A"} {applicant.surname || ""}</td>
                        <td className="px-4 py-3">{applicant.passport_number || "N/A"}</td>
                        <td className="px-4 py-3">{applicant.email || "N/A"}</td>
                        <td className="px-4 py-3">{applicant.mobile_number || "N/A"}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              applicant.status
                            )}`}
                          >
                            {getStatusIcon(applicant.status)}
                            <span className="ml-1">{applicant.status || "Pending"}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 flex space-x-2">
                          <button
                            onClick={() => {
                              console.log("View Applicant button clicked", { applicantId: applicant.id });
                              setSelectedApplicant(applicant);
                            }}
                            className="text-blue-500 hover:text-blue-600"
                            title="View Details"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteApplicant(applicant.id)}
                            className="text-red-500 hover:text-red-600"
                            title="Delete Applicant"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex justify-between items-center mt-4">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-gray-600 dark:text-gray-300">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </motion.div>

      {selectedApplicant && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setSelectedApplicant(null)}
        >
          <div
            className="bg-white dark:bg-boxdark rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">Applicant Details</h3>
              <button
                onClick={() => setSelectedApplicant(null)}
                className="text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-2 text-gray-800 dark:text-gray-200">
              <p><strong>Name:</strong> {selectedApplicant.first_name || "N/A"} {selectedApplicant.surname || ""}</p>
              <p><strong>Passport Number:</strong> {selectedApplicant.passport_number || "N/A"}</p>
              <p><strong>Email:</strong> {selectedApplicant.email || "N/A"}</p>
              <p><strong>Mobile Number:</strong> {selectedApplicant.mobile_number || "N/A"}</p>
              <p><strong>Date of Birth:</strong> {selectedApplicant.dob || "N/A"}</p>
              <p><strong>Sex:</strong> {selectedApplicant.sex || "N/A"}</p>
              <p><strong>Aadhar Number:</strong> {selectedApplicant.aadhar_no || "N/A"}</p>
              <p><strong>Marital Status:</strong> {selectedApplicant.marital_status || "N/A"}</p>
              <p><strong>Place of Birth:</strong> {selectedApplicant.place_of_birth || "N/A"}</p>
              <p><strong>Country of Birth:</strong> {selectedApplicant.country_of_birth || "N/A"}</p>
              <p><strong>Status:</strong> {selectedApplicant.status || "Pending"}</p>
              <p><strong>Father's Name:</strong> {selectedApplicant.father_given_name || "N/A"} {selectedApplicant.father_surname || ""}</p>
              <p><strong>Father's DOB:</strong> {selectedApplicant.father_dob || "N/A"}</p>
              <p><strong>Father's Country of Birth:</strong> {selectedApplicant.father_country_of_birth || "N/A"}</p>
              <p><strong>Mother's Name:</strong> {selectedApplicant.mother_given_name || "N/A"} {selectedApplicant.mother_surname || ""}</p>
              <p><strong>Mother's DOB:</strong> {selectedApplicant.mother_dob || "N/A"}</p>
              <p><strong>Mother's Country of Birth:</strong> {selectedApplicant.mother_country_of_birth || "N/A"}</p>
              <p><strong>Spouse's Name:</strong> {selectedApplicant.spouse_given_name || "N/A"} {selectedApplicant.spouse_surname || ""}</p>
              <p><strong>Spouse's DOB:</strong> {selectedApplicant.spouse_dob || "N/A"}</p>
              <p><strong>Spouse's Nationality:</strong> {selectedApplicant.spouse_nationality || "N/A"}</p>
              <p><strong>Spouse Lives With You:</strong> {selectedApplicant.spouse_lives_with_you ? "Yes" : "No"}</p>
              <p><strong>Spouse Travelling With You:</strong> {selectedApplicant.spouse_travelling_with_you ? "Yes" : "No"}</p>
              <p><strong>Number of Children:</strong> {selectedApplicant.number_of_children || 0}</p>
              <p><strong>Children:</strong> {selectedApplicant.children || "N/A"}</p>
              <p><strong>Current Address:</strong> {selectedApplicant.current_address || "N/A"}</p>
              <p><strong>Years at Address:</strong> {selectedApplicant.years_at_address || "N/A"}</p>
              <p><strong>Ownership Status:</strong> {selectedApplicant.ownership_status || "N/A"}</p>
              <p><strong>Occupation:</strong> {selectedApplicant.occupation || "N/A"}</p>
              <p><strong>Employment Type:</strong> {selectedApplicant.employment_type || "N/A"}</p>
              <p><strong>Company Details:</strong> {selectedApplicant.company_details || "N/A"}</p>
              <p><strong>Work Address:</strong> {selectedApplicant.work_address || "N/A"}</p>
              <p><strong>Employer Phone:</strong> {selectedApplicant.employer_phone || "N/A"}</p>
              <p><strong>Employer Email:</strong> {selectedApplicant.employer_email || "N/A"}</p>
              <p><strong>Additional Jobs:</strong> {selectedApplicant.additional_jobs || "N/A"}</p>
              <p><strong>Past Organizations:</strong> {selectedApplicant.past_organizations || "N/A"}</p>
              <p><strong>Annual Income:</strong> {selectedApplicant.annual_income || "N/A"}</p>
              <p><strong>Monthly Spending:</strong> {selectedApplicant.monthly_spending || "N/A"}</p>
              <p><strong>Has Travel History:</strong> {selectedApplicant.has_travel_history ? "Yes" : "No"}</p>
              <p><strong>Travel History Entries:</strong> {selectedApplicant.travel_history_entries || "N/A"}</p>
              <p><strong>Travelled to Other Countries:</strong> {selectedApplicant.travelled_to_other_countries || "N/A"}</p>
              <p><strong>Visas in Last 10 Years:</strong> {selectedApplicant.visas_last_10_years || "N/A"}</p>
              <p><strong>Has Visa Refusal:</strong> {selectedApplicant.has_visa_refusal ? "Yes" : "No"}</p>
              <p><strong>Visa Refusal Reason:</strong> {selectedApplicant.visa_refusal_reason || "N/A"}</p>
              <p><strong>Refused Entry:</strong> {selectedApplicant.refused_entry ? "Yes" : "No"}</p>
              <p><strong>Deported:</strong> {selectedApplicant.deported ? "Yes" : "No"}</p>
            </div>
          </div>
        </motion.div>
      )}

      {showAddModal && (
        <ApplicantForm setShowAddModal={setShowAddModal} fetchApplicants={fetchApplicants} />
      )}

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white dark:bg-boxdark rounded-lg shadow-lg p-6"
      >
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center mb-6">
          <Users className="w-6 h-6 mr-2 text-blue-500" />
          Travellers (Copy to Applicants)
        </h2>

        <div className="overflow-x-auto">
          <table className="min-w-full table-auto text-left text-sm text-gray-800 dark:text-gray-200">
            <thead className="bg-gray-100 dark:bg-gray-700">
              <tr>
                <th
                  className="px-4 py-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600"
                  onClick={() => handleTravellerSort("first_name")}
                >
                  <div className="flex items-center">
                    Name
                    <SortIcon field="first_name" isTraveller={true} />
                  </div>
                </th>
                <th className="px-4 py-3">Passport Number</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Mobile Number</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedTravellers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-gray-500 dark:text-gray-400">
                    No travellers found.
                  </td>
                </tr>
              ) : (
                paginatedTravellers.map((traveller) => (
                  <tr
                    key={traveller.id}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <td className="px-4 py-3">{traveller.first_name || "N/A"} {traveller.surname || ""}</td>
                    <td className="px-4 py-3">{traveller.passport_number || "N/A"}</td>
                    <td className="px-4 py-3">{traveller.email || "N/A"}</td>
                    <td className="px-4 py-3">{traveller.mobile_number || "N/A"}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleCopyTraveller(traveller.id)}
                        className="text-blue-500 hover:text-blue-600"
                        title="Copy to Applicants"
                      >
                        <Copy className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {travellerTotalPages > 1 && (
          <div className="flex justify-between items-center mt-4">
            <button
              onClick={() => setTravellerCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={travellerCurrentPage === 1}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-gray-600 dark:text-gray-300">
              Page {travellerCurrentPage} of {travellerTotalPages}
            </span>
            <button
              onClick={() => setTravellerCurrentPage((prev) => Math.min(prev + 1, travellerTotalPages))}
              disabled={travellerCurrentPage === travellerTotalPages}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default VisaApplicants;