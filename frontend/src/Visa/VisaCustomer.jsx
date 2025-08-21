import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Users, AlertCircle, X, Eye, Edit, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { API_URL } from "../api/api";

const VisaCustomer = () => {
  const [travellers, setTravellers] = useState([]);
  const [filteredTravellers, setFilteredTravellers] = useState([]);
  const [applicationIdFilter, setApplicationIdFilter] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedTraveller, setSelectedTraveller] = useState(null);
  const [updateForm, setUpdateForm] = useState({
    visaDate: "",
    status: "",
    traveller: {
      id: "",
      first_name: "",
      last_name: "",
      dob: "",
      phone_no: "",
      email_id: "",
      nationality: "",
      gender: "",
      passport_number: "",
      passport_issue_date: "",
      passport_expiry_date: "",
      passport_place_of_issue: "",
      passport_issuing_authority: "",
      passport_type: "",
      documents: {
        passport_photo_front: null,
        passport_photo_back: null,
        aadhar_card_front: null,
        aadhar_card_back: null,
        photo: null,
        remove: {
          passport_photo_front: false,
          passport_photo_back: false,
          aadhar_card_front: false,
          aadhar_card_back: false,
          photo: false,
        },
      },
    },
  });
  const [documentLoading, setDocumentLoading] = useState({});
  const navigate = useNavigate();

  const fetchTravellers = async () => {
    console.log("fetchTravellers: Starting");
    setLoading(true);
    setError(null);
    try {
      console.log("fetchTravellers: Sending GET /api/visa/agent-travellers with credentials");
      const response = await axios.get(`${API_URL}/api/visa/agent-travellers`, {
        withCredentials: true,
      });
      console.log("fetchTravellers: Response received", { travellers: response.data.travellers?.length || 0 });
      setTravellers(response.data.travellers || []);
      setFilteredTravellers(response.data.travellers || []);
    } catch (err) {
      console.error("fetchTravellers: Error", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      const errorMessage = err.response?.data?.error || "Failed to load travellers.";
      setError(errorMessage);
      toast.error(errorMessage);
      if (err.response?.status === 401) {
        console.log("fetchTravellers: Unauthorized, redirecting to login");
        navigate("/login");
      }
    } finally {
      setLoading(false);
      console.log("fetchTravellers: Completed");
    }
  };

  // Filter travellers by applicationId
  const handleFilterChange = (e) => {
    const selectedApplicationId = e.target.value;
    console.log(`handleFilterChange: Filtering by applicationId: ${selectedApplicationId}`);
    setApplicationIdFilter(selectedApplicationId);
    if (selectedApplicationId) {
      const filtered = travellers.filter(traveller => traveller.applicationId === selectedApplicationId);
      console.log(`handleFilterChange: Found ${filtered.length} travellers for applicationId ${selectedApplicationId}`);
      setFilteredTravellers(filtered);
    } else {
      console.log("handleFilterChange: Clearing filter, showing all travellers");
      setFilteredTravellers(travellers);
    }
  };

  // Get unique applicationIds for dropdown
  const uniqueApplicationIds = [...new Set(travellers.map(traveller => traveller.applicationId))];

  const openUpdateModal = (traveller) => {
    console.log("openUpdateModal: Opening for traveller", { travellerId: traveller.id, applicationId: traveller.applicationId });
    setSelectedTraveller(traveller);
    setUpdateForm({
      visaDate: traveller.application?.visaDate?.split("T")[0] || "",
      status: traveller.application?.status || "",
      traveller: {
        id: traveller.id,
        first_name: traveller.first_name || "",
        last_name: traveller.last_name || "",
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
        documents: {
          passport_photo_front: null,
          passport_photo_back: null,
          aadhar_card_front: null,
          aadhar_card_back: null,
          photo: null,
          remove: {
            passport_photo_front: false,
            passport_photo_back: false,
            aadhar_card_front: false,
            aadhar_card_back: false,
            photo: false,
          },
        },
      },
    });
    setModalOpen(true);
  };

  const openDetailsModal = (traveller) => {
    console.log("openDetailsModal: Traveller documents", {
      id: traveller.id,
      documents: Object.keys(traveller.documents).map(key => ({
        key,
        value: traveller.documents[key]?.substring(0, 50) + (traveller.documents[key]?.length > 50 ? '...' : '')
      }))
    });
    setSelectedTraveller(traveller);
    setDocumentLoading({});
    setDetailsModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    console.log("handleUpdate: Updating traveller", { travellerId: selectedTraveller.id, applicationId: selectedTraveller.applicationId });
    setError(null);

    const formData = new FormData();
    formData.append("visaDate", updateForm.visaDate);
    formData.append("status", updateForm.status);
    formData.append("traveller", JSON.stringify({
      id: updateForm.traveller.id,
      first_name: updateForm.traveller.first_name,
      last_name: updateForm.traveller.last_name,
      dob: updateForm.traveller.dob,
      phone_no: updateForm.traveller.phone_no,
      email_id: updateForm.traveller.email_id,
      nationality: updateForm.traveller.nationality,
      gender: updateForm.traveller.gender,
      passport_number: updateForm.traveller.passport_number,
      passport_issue_date: updateForm.traveller.passport_issue_date,
      passport_expiry_date: updateForm.traveller.passport_expiry_date,
      passport_place_of_issue: updateForm.traveller.passport_place_of_issue,
      passport_issuing_authority: updateForm.traveller.passport_issuing_authority,
      passport_type: updateForm.traveller.passport_type,
      removeDocuments: updateForm.traveller.documents.remove,
    }));

    Object.keys(updateForm.traveller.documents).forEach((field) => {
      if (updateForm.traveller.documents[field] && field !== "remove") {
        console.log(`Appending file for traveller, field: ${field}`, updateForm.traveller.documents[field].name);
        formData.append(`documents[${field}]`, updateForm.traveller.documents[field]);
      }
    });

    for (let [key, value] of formData.entries()) {
      console.log(`FormData: ${key} = ${value instanceof File ? `${value.name} (${value.size} bytes)` : value}`);
    }

    try {
      await axios.put(
        `${API_URL}/api/visa/applications/${selectedTraveller.applicationId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" }, withCredentials: true }
      );
      console.log("handleUpdate: Traveller updated successfully");
      setModalOpen(false);
      fetchTravellers();
      toast.success("Traveller updated successfully!");
    } catch (err) {
      console.error("handleUpdate: Error", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      const errorMessage = err.response?.data?.error || "Failed to update traveller.";
      setError(errorMessage);
      toast.error(errorMessage);
      if (err.response?.status === 401) {
        console.log("handleUpdate: Unauthorized, redirecting to login");
        navigate("/login");
      }
    }
  };

  const handleCancel = async (applicationId) => {
    console.log("handleCancel: Cancelling application", { applicationId });
    if (!window.confirm(`Are you sure you want to cancel visa application ${applicationId}?`)) return;
    setError(null);
    try {
      await axios.delete(`${API_URL}/api/visa/applications/${applicationId}`, {
        withCredentials: true,
      });
      console.log("handleCancel: Application cancelled successfully");
      fetchTravellers();
      toast.success("Visa application cancelled successfully!");
    } catch (err) {
      console.error("handleCancel: Error", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      const errorMessage = err.response?.data?.error || "Failed to cancel visa application.";
      setError(errorMessage);
      toast.error(errorMessage);
      if (err.response?.status === 401) {
        console.log("handleCancel: Unauthorized, redirecting to login");
        navigate("/login");
      }
    }
  };

  const handleInputChange = (e, field = null) => {
    if (field) {
      setUpdateForm({
        ...updateForm,
        traveller: {
          ...updateForm.traveller,
          [field]: e.target.value,
        },
      });
    } else {
      setUpdateForm({ ...updateForm, [e.target.name]: e.target.value });
    }
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      console.log(`Selected file for traveller, field: ${field}`, file.name, file.size);
      setUpdateForm({
        ...updateForm,
        traveller: {
          ...updateForm.traveller,
          documents: {
            ...updateForm.traveller.documents,
            [field]: file,
          },
        },
      });
    }
  };

  const handleRemoveDocument = (field) => {
    console.log(`Removing document for traveller, field: ${field}`);
    setUpdateForm({
      ...updateForm,
      traveller: {
        ...updateForm.traveller,
        documents: {
          ...updateForm.traveller.documents,
          [field]: null,
          remove: {
            ...updateForm.traveller.documents.remove,
            [field]: true,
          },
        },
      },
    });
  };

  useEffect(() => {
    fetchTravellers();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="flex items-center gap-3 bg-white px-6 py-4 border-b border-blue-500 shadow-sm">
        <Users className="h-6 w-6 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-900">My Travellers</h1>
      </header>
      <main className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-500 mb-2">Filter by Application ID</label>
          <div className="flex gap-3">
            <select
              value={applicationIdFilter}
              onChange={handleFilterChange}
              className="w-64 border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
            >
              <option value="">All Applications</option>
              {uniqueApplicationIds.map((appId) => (
                <option key={appId} value={appId}>{appId}</option>
              ))}
            </select>
            {applicationIdFilter && (
              <button
                onClick={() => handleFilterChange({ target: { value: "" } })}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors duration-150"
              >
                Clear Filter
              </button>
            )}
          </div>
        </div>
        {error && (
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-6 py-4 rounded-lg flex items-center gap-3 mb-6">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            <span>{error}</span>
          </div>
        )}
        {loading ? (
          <div className="text-center py-10">
            <p className="text-gray-500">Loading travellers...</p>
          </div>
        ) : filteredTravellers.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-500">No travellers found{applicationIdFilter ? ` for application ${applicationIdFilter}` : ""}.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse bg-white rounded-lg shadow-sm">
              <thead>
                <tr className="bg-blue-50 text-left text-sm text-gray-500">
                  <th className="p-4 font-medium">Traveller ID</th>
                  <th className="p-4 font-medium">Application ID</th>
                  <th className="p-4 font-medium">Name</th>
                  <th className="p-4 font-medium">Country</th>
                  <th className="p-4 font-medium">Visa Type</th>
                  <th className="p-4 font-medium">Travel Date</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTravellers.map((traveller) => (
                  <tr key={traveller.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="p-4">{traveller.id}</td>
                    <td className="p-4">{traveller.applicationId}</td>
                    <td className="p-4">{traveller.first_name} {traveller.last_name}</td>
                    <td className="p-4">{traveller.application?.visaCountry || "N/A"}</td>
                    <td className="p-4">{traveller.application?.visaType || "N/A"}</td>
                    <td className="p-4">{traveller.application?.visaDate ? new Date(traveller.application.visaDate).toLocaleDateString() : "N/A"}</td>
                    <td className="p-4">{traveller.application?.status || "N/A"}</td>
                    <td className="p-4 flex gap-2">
                      <button
                        onClick={() => openDetailsModal(traveller)}
                        className="text-blue-600 hover:text-blue-800"
                        title="View Details"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => openUpdateModal(traveller)}
                        className="text-green-600 hover:text-green-800"
                        title="Update Traveller"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleCancel(traveller.applicationId)}
                        className="text-red-600 hover:text-red-800"
                        title="Cancel Application"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {modalOpen && selectedTraveller && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-blue-500">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Update Traveller #{selectedTraveller.id}</h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-500 hover:text-gray-700 transition-colors duration-150">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Application Details</h3>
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
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Traveller Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">First Name</label>
                    <input
                      type="text"
                      value={updateForm.traveller.first_name}
                      onChange={(e) => handleInputChange(e, "first_name")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Last Name</label>
                    <input
                      type="text"
                      value={updateForm.traveller.last_name}
                      onChange={(e) => handleInputChange(e, "last_name")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={updateForm.traveller.dob}
                      onChange={(e) => handleInputChange(e, "dob")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Gender</label>
                    <select
                      value={updateForm.traveller.gender}
                      onChange={(e) => handleInputChange(e, "gender")}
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
                      value={updateForm.traveller.nationality}
                      onChange={(e) => handleInputChange(e, "nationality")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={updateForm.traveller.phone_no}
                      onChange={(e) => handleInputChange(e, "phone_no")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                    <input
                      type="email"
                      value={updateForm.traveller.email_id}
                      onChange={(e) => handleInputChange(e, "email_id")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Passport Number</label>
                    <input
                      type="text"
                      value={updateForm.traveller.passport_number}
                      onChange={(e) => handleInputChange(e, "passport_number")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Passport Issue Date</label>
                    <input
                      type="date"
                      value={updateForm.traveller.passport_issue_date}
                      onChange={(e) => handleInputChange(e, "passport_issue_date")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Passport Expiry Date</label>
                    <input
                      type="date"
                      value={updateForm.traveller.passport_expiry_date}
                      onChange={(e) => handleInputChange(e, "passport_expiry_date")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Passport Place of Issue</label>
                    <input
                      type="text"
                      value={updateForm.traveller.passport_place_of_issue}
                      onChange={(e) => handleInputChange(e, "passport_place_of_issue")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Passport Issuing Authority</label>
                    <input
                      type="text"
                      value={updateForm.traveller.passport_issuing_authority}
                      onChange={(e) => handleInputChange(e, "passport_issuing_authority")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Passport Type</label>
                    <input
                      type="text"
                      value={updateForm.traveller.passport_type}
                      onChange={(e) => handleInputChange(e, "passport_type")}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    />
                  </div>
                  {[
                    { key: "passport_photo_front", label: "Passport Front" },
                    { key: "passport_photo_back", label: "Passport Back" },
                    { key: "aadhar_card_front", label: "Aadhar Front" },
                    { key: "aadhar_card_back", label: "Aadhar Back" },
                    { key: "photo", label: "Photo" },
                  ].map(({ key, label }) => (
                    <div key={key}>
                      <label className="block text-sm font-medium text-gray-500 mb-1">{label}</label>
                      <input
                        type="file"
                        accept={key.includes("photo") || key.includes("aadhar") ? "image/png,image/jpeg" : "application/pdf"}
                        onChange={(e) => handleFileChange(e, key)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                      />
                      {updateForm.traveller.documents[key] ? (
                        <span className="text-sm text-gray-500">{updateForm.traveller.documents[key].name}</span>
                      ) : selectedTraveller.documents[key] ? (
                        <span className="text-sm text-gray-500">Existing {label} (unchanged)</span>
                      ) : (
                        <span className="text-sm text-gray-500">No file selected</span>
                      )}
                      {(updateForm.traveller.documents[key] || selectedTraveller.documents[key]) && (
                        <button
                          type="button"
                          onClick={() => handleRemoveDocument(key)}
                          className="ml-2 text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4 inline" /> Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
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

      {detailsModalOpen && selectedTraveller && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-5xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-blue-500">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Traveller Details #{selectedTraveller.id}</h2>
              <button onClick={() => setDetailsModalOpen(false)} className="text-gray-500 hover:text-gray-700 transition-colors duration-150">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-6">
              <div className="bg-white rounded-lg p-6 border border-blue-500">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Traveller Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-900">
                  <div>
                    <span className="text-sm text-gray-500">Traveller ID</span>
                    <p>{selectedTraveller.id}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Application ID</span>
                    <p>{selectedTraveller.applicationId}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Name</span>
                    <p>{selectedTraveller.first_name} {selectedTraveller.last_name}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Passport Number</span>
                    <p>{selectedTraveller.passport_number || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Date of Birth</span>
                    <p>{selectedTraveller.dob ? new Date(selectedTraveller.dob).toLocaleDateString() : "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Gender</span>
                    <p>{selectedTraveller.gender || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Nationality</span>
                    <p>{selectedTraveller.nationality || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Phone</span>
                    <p>{selectedTraveller.phone_no || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Email</span>
                    <p>{selectedTraveller.email_id || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Passport Issue Date</span>
                    <p>{selectedTraveller.passport_issue_date ? new Date(selectedTraveller.passport_issue_date).toLocaleDateString() : "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Passport Expiry Date</span>
                    <p>{selectedTraveller.passport_expiry_date ? new Date(selectedTraveller.passport_expiry_date).toLocaleDateString() : "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Passport Place of Issue</span>
                    <p>{selectedTraveller.passport_place_of_issue || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Passport Issuing Authority</span>
                    <p>{selectedTraveller.passport_issuing_authority || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Passport Type</span>
                    <p>{selectedTraveller.passport_type || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Created At</span>
                    <p>{selectedTraveller.createdAt ? new Date(selectedTraveller.createdAt).toLocaleString() : "N/A"}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-6 border border-blue-500">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Application Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-900">
                  <div>
                    <span className="text-sm text-gray-500">Country</span>
                    <p>{selectedTraveller.application?.visaCountry || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Visa Type</span>
                    <p>{selectedTraveller.application?.visaType || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Visa Validity</span>
                    <p>{selectedTraveller.application?.visaValidity || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Travel Date</span>
                    <p>{selectedTraveller.application?.visaDate ? new Date(selectedTraveller.application.visaDate).toLocaleDateString() : "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Status</span>
                    <p>{selectedTraveller.application?.status || "N/A"}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-6 border border-blue-500">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Documents</h3>
                <div className="flex flex-col gap-2">
                  {[
                    { key: "passport_photo_front", label: "Passport Front" },
                    { key: "passport_photo_back", label: "Passport Back" },
                    { key: "aadhar_card_front", label: "Aadhar Front" },
                    { key: "aadhar_card_back", label: "Aadhar Back" },
                    { key: "photo", label: "Photo" },
                  ].map(({ key, label }) => (
                    <div key={key}>
                      {documentLoading[`${selectedTraveller.id}-${key}`] ? (
                        <span className="text-gray-500">Loading...</span>
                      ) : selectedTraveller.documents[key] ? (
                        key.includes("photo") || key.includes("aadhar") ? (
                          <div>
                            <img
                              src={selectedTraveller.documents[key]}
                              alt={label}
                              className="w-24 h-24 object-cover rounded inline-block mr-2 border border-gray-200"
                              onError={(e) => {
                                console.error(`Failed to load image: ${label} for traveller ${selectedTraveller.id}, src: ${selectedTraveller.documents[key]?.substring(0, 50)}...`);
                                setDocumentLoading((prev) => ({
                                  ...prev,
                                  [`${selectedTraveller.id}-${key}`]: false,
                                }));
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'none';
                                e.target.parentElement.appendChild(document.createTextNode(`${label}: Failed to load`));
                              }}
                              onLoad={() => {
                                console.log(`Successfully loaded image: ${label} for traveller ${selectedTraveller.id}`);
                                setDocumentLoading((prev) => ({
                                  ...prev,
                                  [`${selectedTraveller.id}-${key}`]: false,
                                }));
                              }}
                            />
                            <a
                              href={selectedTraveller.documents[key]}
                              download={`${label}_${selectedTraveller.first_name}_${selectedTraveller.last_name}.jpg`}
                              className="text-blue-600 hover:underline text-sm"
                            >
                              Download
                            </a>
                          </div>
                        ) : (
                          <div>
                            <iframe
                              src={selectedTraveller.documents[key]}
                              title={label}
                              className="w-24 h-24 border border-gray-200 rounded inline-block mr-2"
                              onLoad={() => {
                                console.log(`Successfully loaded PDF: ${label} for traveller ${selectedTraveller.id}`);
                                setDocumentLoading((prev) => ({
                                  ...prev,
                                  [`${selectedTraveller.id}-${key}`]: false,
                                }));
                              }}
                              onError={(e) => {
                                console.error(`Failed to load PDF: ${label} for traveller ${selectedTraveller.id}, src: ${selectedTraveller.documents[key]?.substring(0, 50)}...`);
                                setDocumentLoading((prev) => ({
                                  ...prev,
                                  [`${selectedTraveller.id}-${key}`]: false,
                                }));
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'none';
                                e.target.parentElement.appendChild(document.createTextNode(`${label}: Failed to load`));
                              }}
                            />
                            <a
                              href={selectedTraveller.documents[key]}
                              download={`${label}_${selectedTraveller.first_name}_${selectedTraveller.last_name}.pdf`}
                              className="text-blue-600 hover:underline text-sm"
                            >
                              Download
                            </a>
                          </div>
                        )
                      ) : (
                        <span className="text-gray-500">{label}: Not Available</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VisaCustomer;