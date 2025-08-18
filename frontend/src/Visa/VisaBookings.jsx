import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import { BookOpen, AlertCircle, X, Eye } from "lucide-react";
import { toast } from "react-hot-toast";
import VisaBookingTable from "./VisaBookingTable";

const VisaBookings = () => {
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [updateForm, setUpdateForm] = useState({
    visaDate: "",
    status: "",
    travellers: [],
  });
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

  const openUpdateModal = (application) => {
    setSelectedApplication(application);
    setUpdateForm({
      visaDate: application.booking.visaDate.split("T")[0],
      status: application.booking.status,
      travellers: application.travellers.map((traveller) => ({
        id: traveller.id,
        first_name: traveller.first_name,
        surname: traveller.surname,
        dob: traveller.dob ? traveller.dob.split("T")[0] : "",
        phone_no: traveller.phone_no || "",
        email_id: traveller.email_id || "",
        nationality: traveller.nationality || "",
        gender: traveller.gender || "",
        passport_number: traveller.passport_number || "",
        passport_issue_date: traveller.passport_issue_date ? traveller.passport_issue_date.split("T")[0] : "",
        passport_expiry_date: traveller.passport_expiry_date ? traveller.passport_expiry_date.split("T")[0] : "",
        passport_place_of_issue: traveller.passport_place_of_issue || "",
        passport_issuing_authority: traveller.passport_issuing_authority || "",
        passport_type: traveller.passport_type || "",
      })),
    });
    setModalOpen(true);
  };

  const openDetailsModal = (application) => {
    setSelectedApplication(application);
    setDetailsModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing");
      }

      await axios.put(
        `http://localhost:3000/api/visa/applications/${selectedApplication.booking.applicationId}`,
        {
          visaDate: updateForm.visaDate,
          status: updateForm.status,
          travellers: updateForm.travellers,
        },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "x-agent-unique-key": agentUniqueKey,
          },
        }
      );
      setModalOpen(false);
      fetchApplications();
      toast.success("Visa application updated successfully!");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update visa application.");
      toast.error(err.response?.data?.error || "Failed to update visa application.");
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("isAuthenticated");
        navigate("/login", { replace: true });
      }
    }
  };

  const handleCancel = async (applicationId) => {
    if (!window.confirm(`Are you sure you want to cancel visa application ${applicationId}?`)) return;
    setError(null);
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing");
      }

      await axios.delete(`http://localhost:3000/api/visa/applications/${applicationId}`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      });
      fetchApplications();
      toast.success("Visa application cancelled successfully!");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to cancel visa application.");
      toast.error(err.response?.data?.error || "Failed to cancel visa application.");
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("isAuthenticated");
        navigate("/login", { replace: true });
      }
    }
  };

  const handleInputChange = (e, travellerIndex = null, field = null) => {
    if (travellerIndex !== null && field) {
      const updatedTravellers = [...updateForm.travellers];
      updatedTravellers[travellerIndex] = {
        ...updatedTravellers[travellerIndex],
        [field]: e.target.value,
      };
      setUpdateForm({ ...updateForm, travellers: updatedTravellers });
    } else {
      setUpdateForm({ ...updateForm, [e.target.name]: e.target.value });
    }
  };

  if (!localStorage.getItem("authToken") || !localStorage.getItem("agentInfo")) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="flex items-center gap-3 bg-white px-6 py-4 border-b border-blue-500 shadow-sm">
        <BookOpen className="h-6 w-6 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-900">My Visa Applications</h1>
      </header>
      <main className="p-6 max-w-7xl mx-auto">
        {error && (
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-6 py-4 rounded-lg flex items-center gap-3 mb-6">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            <span>{error}</span>
          </div>
        )}
        <VisaBookingTable
          applications={applications}
          onUpdate={openUpdateModal}
          onCancel={handleCancel}
          onViewDetails={openDetailsModal}
          loading={loading}
          error={error}
        />
      </main>

      {/* Update Modal */}
      {modalOpen && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-blue-500">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Update Application #{selectedApplication.booking.applicationId}</h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-500 hover:text-gray-700 transition-colors duration-150">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Booking Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Travel Date</label>
                    <input
                      type="date"
                      name="visaDate"
                      value={updateForm.visaDate}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                    <select
                      name="status"
                      value={updateForm.status}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </div>
              {updateForm.travellers.map((traveller, index) => (
                <div key={traveller.id} className="border-t pt-4">
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">Traveller {index + 1}</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">First Name</label>
                      <input
                        type="text"
                        value={traveller.first_name}
                        onChange={(e) => handleInputChange(e, index, "first_name")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Surname</label>
                      <input
                        type="text"
                        value={traveller.surname}
                        onChange={(e) => handleInputChange(e, index, "surname")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={traveller.dob}
                        onChange={(e) => handleInputChange(e, index, "dob")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Gender</label>
                      <select
                        value={traveller.gender}
                        onChange={(e) => handleInputChange(e, index, "gender")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                        required
                      >
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Nationality</label>
                      <input
                        type="text"
                        value={traveller.nationality}
                        onChange={(e) => handleInputChange(e, index, "nationality")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        value={traveller.phone_no}
                        onChange={(e) => handleInputChange(e, index, "phone_no")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                      <input
                        type="email"
                        value={traveller.email_id}
                        onChange={(e) => handleInputChange(e, index, "email_id")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Passport Number</label>
                      <input
                        type="text"
                        value={traveller.passport_number}
                        onChange={(e) => handleInputChange(e, index, "passport_number")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Passport Issue Date</label>
                      <input
                        type="date"
                        value={traveller.passport_issue_date}
                        onChange={(e) => handleInputChange(e, index, "passport_issue_date")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Passport Expiry Date</label>
                      <input
                        type="date"
                        value={traveller.passport_expiry_date}
                        onChange={(e) => handleInputChange(e, index, "passport_expiry_date")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Passport Place of Issue</label>
                      <input
                        type="text"
                        value={traveller.passport_place_of_issue}
                        onChange={(e) => handleInputChange(e, index, "passport_place_of_issue")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Passport Issuing Authority</label>
                      <input
                        type="text"
                        value={traveller.passport_issuing_authority}
                        onChange={(e) => handleInputChange(e, index, "passport_issuing_authority")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Passport Type</label>
                      <input
                        type="text"
                        value={traveller.passport_type}
                        onChange={(e) => handleInputChange(e, index, "passport_type")}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      />
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-150"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {detailsModalOpen && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-blue-500">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Application Details #{selectedApplication.booking.applicationId}</h2>
              <button onClick={() => setDetailsModalOpen(false)} className="text-gray-500 hover:text-gray-700 transition-colors duration-150">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-6">
              <div className="bg-white rounded-lg p-6 border border-blue-500">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Booking Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-900">
                  <div>
                    <span className="text-sm text-gray-500">Application ID</span>
                    <p>{selectedApplication.booking.applicationId}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Country</span>
                    <p>{selectedApplication.booking.visaCountry}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Visa Type</span>
                    <p>{selectedApplication.booking.visaType}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Visa Validity</span>
                    <p>{selectedApplication.booking.visaValidity}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Number of Travellers</span>
                    <p>{selectedApplication.booking.noOfTravellers}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Travel Date</span>
                    <p>{new Date(selectedApplication.booking.visaDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Visa Cost</span>
                    <p>₹{selectedApplication.booking.visaCost?.toFixed(2) || "0.00"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Embassy Fee</span>
                    <p>₹{selectedApplication.booking.embassyFee?.toFixed(2) || "0.00"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">VFS Fee</span>
                    <p>₹{selectedApplication.booking.vfsFee?.toFixed(2) || "0.00"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Application Fee</span>
                    <p>₹{selectedApplication.booking.applicationFee?.toFixed(2) || "0.00"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Super Priority Fee</span>
                    <p>₹{selectedApplication.booking.superPriorityFee?.toFixed(2) || "0.00"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">GST (%)</span>
                    <p>{selectedApplication.booking.gstPercent?.toFixed(2) || "0.00"}%</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Total Amount</span>
                    <p>₹{selectedApplication.booking.total?.toFixed(2) || "0.00"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Status</span>
                    <p>{selectedApplication.booking.status}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Created At</span>
                    <p>{new Date(selectedApplication.booking.createdAt).toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Booking Amount (Bookings Table)</span>
                    <p>₹{selectedApplication.bookingData?.amount?.toFixed(2) || "0.00"}</p>
                  </div>
                </div>
              </div>
              {selectedApplication.travellers.map((traveller, index) => (
                <div key={traveller.id} className="bg-white rounded-lg p-6 border border-blue-500">
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">Traveller {index + 1} Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-900">
                    <div>
                      <span className="text-sm text-gray-500">Name</span>
                      <p>{traveller.first_name} {traveller.surname}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Passport Number</span>
                      <p>{traveller.passport_number || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Date of Birth</span>
                      <p>{traveller.dob ? new Date(traveller.dob).toLocaleDateString() : "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Gender</span>
                      <p>{traveller.gender || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Nationality</span>
                      <p>{traveller.nationality || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Phone Number</span>
                      <p>{traveller.phone_no || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Email</span>
                      <p>{traveller.email_id || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Passport Issue Date</span>
                      <p>{traveller.passport_issue_date ? new Date(traveller.passport_issue_date).toLocaleDateString() : "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Passport Expiry Date</span>
                      <p>{traveller.passport_expiry_date ? new Date(traveller.passport_expiry_date).toLocaleDateString() : "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Passport Place of Issue</span>
                      <p>{traveller.passport_place_of_issue || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Passport Issuing Authority</span>
                      <p>{traveller.passport_issuing_authority || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Passport Type</span>
                      <p>{traveller.passport_type || "N/A"}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <h4 className="text-md font-semibold text-blue-600 mb-2">Documents</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { key: "passport_photo_front", label: "Passport Front" },
                        { key: "passport_photo_back", label: "Passport Back" },
                        { key: "aadhar_card_front", label: "Aadhar Front" },
                        { key: "aadhar_card_back", label: "Aadhar Back" },
                        { key: "photo", label: "Photo" },
                      ].map(({ key, label }) => (
                        <div key={key}>
                          <span className="text-sm text-gray-500">{label}</span>
                          {traveller.documents[key] ? (
                            <div className="flex items-center gap-2">
                              {key.includes("photo") ? (
                                <img
                                  src={traveller.documents[key]}
                                  alt={label}
                                  className="w-24 h-24 object-cover rounded-lg border"
                                />
                              ) : (
                                <a
                                  href={traveller.documents[key]}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline flex items-center gap-1"
                                >
                                  <Eye className="w-4 h-4" />
                                  View PDF
                                </a>
                              )}
                            </div>
                          ) : (
                            <p>N/A</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VisaBookings;