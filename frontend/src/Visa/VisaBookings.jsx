import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BookOpen, AlertCircle, X, Eye, Edit, Check, XCircle, Download, Sun, Moon } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { API_URL } from "../api/api";

const VisaBookings = () => {
  const [inquiries, setInquiries] = useState([]);
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [inquiryDetailsModalOpen, setInquiryDetailsModalOpen] = useState(false);
  const [requestLogModalOpen, setRequestLogModalOpen] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [selectedRequestLog, setSelectedRequestLog] = useState(null);
  const [updateForm, setUpdateForm] = useState({ travellers: [] });
  const [documentLoading, setDocumentLoading] = useState({});
  const [actionLoading, setActionLoading] = useState(false);
  const [theme, setTheme] = useState("light");
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    console.log("fetchData: Starting data fetch with decryptDocuments=true");
    setLoading(true);
    setError(null);
    try {
      const [inquiriesResponse, applicationsResponse] = await Promise.all([
        axios.get(`${API_URL}/api/visa/inquiries?decryptDocuments=true`, { withCredentials: true }),
        axios.get(`${API_URL}/api/visa/applications?decryptDocuments=true`, { withCredentials: true }),
      ]);
      console.log("fetchData: Inquiries response:", inquiriesResponse.data);
      console.log("fetchData: Applications response:", applicationsResponse.data);
      setInquiries(inquiriesResponse.data.inquiries || []);
      setApplications(applicationsResponse.data.applications || []);
      if (inquiriesResponse.data.inquiries?.length === 0) {
        console.warn("fetchData: No inquiries returned");
      }
      if (applicationsResponse.data.applications?.length === 0) {
        console.warn("fetchData: No applications returned");
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Failed to load data.";
      console.error("fetchData: Error:", err.message, err.response?.data);
      setError(errorMessage);
      toast.error(errorMessage);
      if (err.response?.status === 401) {
        console.log("fetchData: Unauthorized, redirecting to login");
        navigate("/login");
      }
    } finally {
      console.log("fetchData: Setting loading to false");
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    console.log("useEffect: Initial fetch and setting up polling");
    fetchData();
    const interval = setInterval(() => {
      console.log("useEffect: Polling fetchData");
      fetchData();
    }, 30000);
    return () => {
      console.log("useEffect: Cleaning up interval");
      clearInterval(interval);
    };
  }, [fetchData]);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const handleAcceptReject = async (inquiryId, action) => {
    console.log(`handleAcceptReject: Processing ${action} for inquiryId ${inquiryId}`);
    if (!inquiryId) {
      console.error("handleAcceptReject: Invalid or undefined inquiryId:", inquiryId);
      toast.error("Invalid inquiry ID. Please try again.");
      return;
    }
    if (!window.confirm(`Are you sure you want to ${action} inquiry ${inquiryId}?`)) return;
    setActionLoading(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/visa/request-log/${inquiryId}`,
        { action },
        { withCredentials: true }
      );
      console.log("handleAcceptReject: Success:", response.data);
      toast.success(response.data.message);
      setRequestLogModalOpen(false);
      setSelectedRequestLog(null);
      setSelectedInquiry(null);
      await fetchData();
    } catch (err) {
      const errorMessage = err.response?.data?.error || `Failed to ${action} request log.`;
      console.error("handleAcceptReject: Error:", err.message, err.response?.data);
      setError(errorMessage);
      toast.error(errorMessage);
      if (err.response?.status === 401) {
        console.log("handleAcceptReject: Unauthorized, redirecting to login");
        navigate("/login");
      }
    } finally {
      console.log("handleAcceptReject: Setting actionLoading to false");
      setActionLoading(false);
    }
  };

  const openUpdateModal = (inquiry) => {
    console.log("openUpdateModal: Opening for inquiry:", inquiry.inquiry.inquiryId || inquiry.inquiry.id);
    setSelectedInquiry(inquiry);
    setUpdateForm({
      travellers: inquiry.travellers.map((traveller) => ({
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
        place_of_birth: traveller.place_of_birth || "",
        country_of_birth: traveller.country_of_birth || "",
        visaStatus: traveller.visaStatus || "Pending",
        documents: {
          passport_photo_front: null,
          passport_photo_back: null,
          photo: null,
          remove: {
            passport_photo_front: false,
            passport_photo_back: false,
            photo: false,
          },
          existing: {
            passport_photo_front: traveller.documents.passport_photo_front,
            passport_photo_back: traveller.documents.passport_photo_back,
            photo: traveller.documents.photo,
          },
        },
      })),
    });
    setModalOpen(true);
  };

  const openInquiryDetailsModal = (inquiry) => {
    console.log("openInquiryDetailsModal: Opening for inquiry:", inquiry.inquiry.inquiryId || inquiry.inquiry.id);
    setSelectedInquiry({ inquiry: inquiry.inquiry, travellers: inquiry.travellers });
    setDocumentLoading({});
    setInquiryDetailsModalOpen(true);
  };

  const openRequestLogModal = (inquiry) => {
    console.log("openRequestLogModal: Opening for inquiry:", inquiry.inquiry.inquiryId || inquiry.inquiry.id);
    if (!inquiry.inquiry.requestLog) {
      console.warn("openRequestLogModal: No request log available");
      toast.error("No request log available for this inquiry.");
      return;
    }
    const inquiryId = inquiry.inquiry.inquiryId || inquiry.inquiry.id;
    if (!inquiryId || typeof inquiryId !== "string" || inquiryId.trim() === "") {
      console.error("openRequestLogModal: Invalid or missing inquiry ID:", inquiryId);
      toast.error("Invalid inquiry data. Please try again.");
      return;
    }
    setSelectedInquiry({ inquiry: inquiry.inquiry, travellers: inquiry.travellers });
    setSelectedRequestLog(inquiry.inquiry.requestLog);
    setRequestLogModalOpen(true);
  };

  const handleUpdate = async () => {
    const inquiryId = selectedInquiry?.inquiry.inquiryId || selectedInquiry?.inquiry.id;
    console.log("handleUpdate: Updating inquiry:", inquiryId);
    if (!selectedInquiry || !inquiryId) {
      console.error("handleUpdate: No selected inquiry or invalid inquiry ID");
      toast.error("No inquiry selected for update.");
      return;
    }
    setActionLoading(true);
    const formData = new FormData();
    const travellersData = updateForm.travellers.map((t) => ({
      id: t.id,
      first_name: t.first_name || undefined,
      last_name: t.last_name || undefined,
      dob: t.dob || undefined,
      phone_no: t.phone_no || undefined,
      email_id: t.email_id || undefined,
      nationality: t.nationality || undefined,
      gender: t.gender || undefined,
      passport_number: t.passport_number || undefined,
      passport_issue_date: t.passport_issue_date || undefined,
      passport_expiry_date: t.passport_expiry_date || undefined,
      passport_place_of_issue: t.passport_place_of_issue || undefined,
      passport_issuing_authority: t.passport_issuing_authority || undefined,
      passport_type: t.passport_type || undefined,
      place_of_birth: t.place_of_birth || undefined,
      country_of_birth: t.country_of_birth || undefined,
      visaStatus: t.visaStatus || undefined,
      removeDocuments: t.documents.remove,
    }));
    formData.append("travellers", JSON.stringify(travellersData));
    formData.append("removeDocuments", JSON.stringify(travellersData.map((t) => t.removeDocuments)));

    updateForm.travellers.forEach((traveller, index) => {
      Object.keys(traveller.documents).forEach((field) => {
        if (traveller.documents[field] && field !== "remove" && field !== "existing") {
          console.log(`handleUpdate: Adding file ${field} for traveller ${index + 1}`);
          formData.append(`documents[${index}][${field}]`, traveller.documents[field]);
        }
      });
    });

    try {
      const response = await axios.put(
        `${API_URL}/api/visa/inquiries/${inquiryId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" }, withCredentials: true }
      );
      console.log("handleUpdate: Success:", response.data);
      setModalOpen(false);
      setSelectedInquiry(null);
      await fetchData();
      toast.success("Visa inquiry updated successfully!");
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Failed to update visa inquiry.";
      console.error("handleUpdate: Error:", err.message, err.response?.data);
      setError(errorMessage);
      toast.error(errorMessage);
      if (err.response?.status === 401) {
        console.log("handleUpdate: Unauthorized, redirecting to login");
        navigate("/login");
      }
    } finally {
      console.log("handleUpdate: Setting actionLoading to false");
      setActionLoading(false);
    }
  };

  const handleDownloadInvoice = async (application) => {
    console.log(`handleDownloadInvoice: Generating invoice for applicationId ${application.booking.applicationId}`);
    setActionLoading(true);
    try {
      // Step 1: Generate invoice and get download URL
      const response = await axios.post(
        `${API_URL}/api/visa/generate-invoice`,
        {
          applicationId: application.booking.applicationId,
          travellers: application.travellers,
        },
        {
          withCredentials: true,
          timeout: 30000,
        }
      );

      console.log('handleDownloadInvoice: Response:', response.data);

      const { downloadUrl } = response.data;
      if (!downloadUrl) {
        console.error('handleDownloadInvoice: No download URL provided');
        throw new Error('No download URL provided');
      }

      // Step 2: Redirect to the download URL to trigger native browser download
      const fullUrl = `${API_URL}${downloadUrl}`;
      console.log(`handleDownloadInvoice: Redirecting to ${fullUrl}`);
      window.location.href = fullUrl;

      toast.success('Invoice download started!');
    } catch (err) {
      let errorMessage = 'Failed to download invoice.';
      if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      console.error(`handleDownloadInvoice: Error: ${errorMessage}`, err);
      toast.error(errorMessage);

      if (err.response?.status === 401) {
        console.log('handleDownloadInvoice: Unauthorized, redirecting to login');
        navigate('/login');
      }
    } finally {
      console.log('handleDownloadInvoice: Setting actionLoading to false');
      setActionLoading(false);
    }
  };

  const handleInputChange = (e, travellerIndex = null, field = null) => {
    console.log(`handleInputChange: Updating ${field || e.target.name} for traveller ${travellerIndex + 1 || "status"}`);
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

  const handleFileChange = (e, travellerIndex, field) => {
    const file = e.target.files[0];
    if (file) {
      console.log(`handleFileChange: File selected for traveller ${travellerIndex + 1}, field: ${field}, file: ${file.name}`);
      const updatedTravellers = [...updateForm.travellers];
      updatedTravellers[travellerIndex].documents[field] = file;
      updatedTravellers[travellerIndex].documents.remove[field] = false;
      setUpdateForm({ ...updateForm, travellers: updatedTravellers });
    }
  };

  const handleRemoveDocument = (travellerIndex, field) => {
    console.log(`handleRemoveDocument: Removing document ${field} for traveller ${travellerIndex + 1}`);
    const updatedTravellers = [...updateForm.travellers];
    updatedTravellers[travellerIndex].documents[field] = null;
    updatedTravellers[travellerIndex].documents.remove[field] = true;
    setUpdateForm({ ...updateForm, travellers: updatedTravellers });
  };

  const formatCurrency = (value) => {
    if (value == null) return "N/A";
    return `₹${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN");
  };

  const renderDocumentPreview = (url, field, travellerId) => {
    if (!url) return <span className="text-gray-500">Not Uploaded</span>;
    if (documentLoading[`${travellerId}-${field}`]) return <span className="text-gray-500">Loading...</span>;

    if (url.startsWith("data:image")) {
      return (
        <img
          src={url}
          alt={field.replace(/_/g, " ")}
          className="w-24 h-24 object-cover rounded-md"
          onError={() => {
            console.error(`Failed to load image for ${field}, traveller ${travellerId}`);
            toast.error(`Failed to load ${field.replace(/_/g, " ")}`);
            setDocumentLoading({ ...documentLoading, [`${travellerId}-${field}`]: false });
          }}
          onLoad={() => setDocumentLoading({ ...documentLoading, [`${travellerId}-${field}`]: false })}
        />
      );
    } else if (url.startsWith("data:application/pdf")) {
      return (
        <embed
          src={url}
          type="application/pdf"
          width="100%"
          height="200px"
          className="rounded-md"
          onError={() => {
            console.error(`Failed to load PDF for ${field}, traveller ${travellerId}`);
            toast.error(`Failed to load ${field.replace(/_/g, " ")}`);
            setDocumentLoading({ ...documentLoading, [`${travellerId}-${field}`]: false });
          }}
          onLoad={() => setDocumentLoading({ ...documentLoading, [`${travellerId}-${field}`]: false })}
        />
      );
    } else {
      return (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-orange-600 hover:underline"
          onClick={() => setDocumentLoading({ ...documentLoading, [`${travellerId}-${field}`]: true })}
        >
          View
        </a>
      );
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === "light" ? "bg-gradient-to-br from-orange-50 to-white" : "bg-gradient-to-br from-gray-900 to-gray-800"} text-${theme === "light" ? "gray-900" : "gray-100"} font-sans`}>
      <ToastContainer position="top-right" autoClose={3000} theme={theme} />
      <header className={`flex items-center justify-between bg-${theme === "light" ? "white" : "gray-800"} px-8 py-6 border-b-4 border-orange-500 shadow-lg`}>
        <div className="flex items-center gap-4">
          <BookOpen className="h-8 w-8 text-orange-600" />
          <h1 className="text-3xl font-bold">Visa Inquiries & Bookings</h1>
        </div>
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full bg-orange-100 text-orange-600 hover:bg-orange-200 transition-colors"
          title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
        >
          {theme === "light" ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
        </button>
      </header>
      <main className="p-4 sm:p-8 max-w-7xl mx-auto">
        {error && (
          <div className={`bg-${theme === "light" ? "orange-100" : "red-900"} border-l-4 border-orange-500 text-${theme === "light" ? "orange-700" : "red-200"} p-4 rounded-lg flex items-center gap-3 mb-8 animate-fade-in`}>
            <AlertCircle className="w-6 h-6 text-orange-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Inquiries Table */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold mb-6">Visa Inquiries</h2>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-orange-500 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading inquiries...</p>
            </div>
          ) : inquiries.length === 0 ? (
            <div className={`text-center py-12 bg-${theme === "light" ? "white" : "gray-800"} rounded-lg shadow-sm`}>
              <p className="text-gray-600">No visa inquiries found.</p>
            </div>
          ) : (
            <div className={`overflow-x-auto bg-${theme === "light" ? "white" : "gray-800"} rounded-lg shadow-sm`}>
              <table className="w-full border-collapse">
                <thead>
                  <tr className={`bg-${theme === "light" ? "orange-100" : "gray-700"} text-left text-sm text-${theme === "light" ? "gray-700" : "gray-200"}`}>
                    <th className="p-4 font-semibold">Inquiry ID</th>
                    <th className="p-4 font-semibold">Country</th>
                    <th className="p-4 font-semibold">Visa Type</th>
                    <th className="p-4 font-semibold">Travellers</th>
                    <th className="p-4 font-semibold">Processing Type</th>
                    <th className="p-4 font-semibold">Total Amount</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold">Request Log Status</th>
                    <th className="p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map(({ inquiry, travellers }) => (
                    <tr key={inquiry.inquiryId || inquiry.id} className={`border-b border-${theme === "light" ? "gray-200" : "gray-700"} hover:bg-${theme === "light" ? "orange-50" : "gray-700"} transition-colors`}>
                      <td className="p-4">{inquiry.inquiryId || inquiry.id || "N/A"}</td>
                      <td className="p-4">{inquiry.visaCountry?.name || inquiry.countryName || "N/A"}</td>
                      <td className="p-4">{inquiry.visaType?.typeOfVisa || inquiry.typeOfVisa || "N/A"}</td>
                      <td className="p-4">{inquiry.noOfTravellers || "N/A"}</td>
                      <td className="p-4">{inquiry.processingType || "N/A"}</td>
                      <td className="p-4">{formatCurrency(inquiry.total)}</td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            inquiry.status === "Pending"
                              ? `bg-${theme === "light" ? "yellow-100" : "yellow-900"} text-${theme === "light" ? "yellow-800" : "yellow-200"}`
                              : inquiry.status === "Confirmed"
                              ? `bg-${theme === "light" ? "green-100" : "green-900"} text-${theme === "light" ? "green-800" : "green-200"}`
                              : inquiry.status === "Declined"
                              ? `bg-${theme === "light" ? "red-100" : "red-900"} text-${theme === "light" ? "red-800" : "red-200"}`
                              : `bg-${theme === "light" ? "gray-100" : "gray-700"} text-${theme === "light" ? "gray-800" : "gray-200"}`
                          }`}
                        >
                          {inquiry.status || "N/A"}
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            inquiry.requestLog?.status === "Pending"
                              ? `bg-${theme === "light" ? "yellow-100" : "yellow-900"} text-${theme === "light" ? "yellow-800" : "yellow-200"}`
                              : inquiry.requestLog?.status === "Accepted"
                              ? `bg-${theme === "light" ? "green-100" : "green-900"} text-${theme === "light" ? "green-800" : "green-200"}`
                              : inquiry.requestLog?.status === "Declined"
                              ? `bg-${theme === "light" ? "red-100" : "red-900"} text-${theme === "light" ? "red-800" : "red-200"}`
                              : `bg-${theme === "light" ? "gray-100" : "gray-700"} text-${theme === "light" ? "gray-800" : "gray-200"}`
                          }`}
                        >
                          {inquiry.requestLog ? inquiry.requestLog.status : "Not Generated"}
                        </span>
                      </td>
                      <td className="p-4 flex gap-3">
                        <button
                          onClick={() => openInquiryDetailsModal({ inquiry, travellers })}
                          className={`text-${theme === "light" ? "blue-600" : "blue-400"} hover:text-${theme === "light" ? "blue-800" : "blue-300"} transition-colors`}
                          title="View Inquiry"
                          disabled={actionLoading}
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        {inquiry.status === "Pending" && (
                          <button
                            onClick={() => openUpdateModal({ inquiry, travellers })}
                            className={`text-${theme === "light" ? "yellow-600" : "yellow-400"} hover:text-${theme === "light" ? "yellow-800" : "yellow-300"} transition-colors`}
                            title="Edit Inquiry"
                            disabled={actionLoading}
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                        )}
                        {inquiry.requestLog && inquiry.requestLog.status === "Pending" && (
                          <button
                            onClick={() => openRequestLogModal({ inquiry, travellers })}
                            className={`text-${theme === "light" ? "orange-600" : "orange-400"} hover:text-${theme === "light" ? "orange-800" : "orange-300"} transition-colors`}
                            title="View Request Log Details"
                            disabled={actionLoading}
                          >
                            <BookOpen className="w-5 h-5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Bookings Table */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Visa Bookings</h2>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-orange-500 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading bookings...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className={`text-center py-12 bg-${theme === "light" ? "white" : "gray-800"} rounded-lg shadow-sm`}>
              <p className="text-gray-600">No visa bookings found. Please check if inquiries have been accepted.</p>
            </div>
          ) : (
            <div className={`overflow-x-auto bg-${theme === "light" ? "white" : "gray-800"} rounded-lg shadow-sm`}>
              <table className="w-full border-collapse">
                <thead>
                  <tr className={`bg-${theme === "light" ? "orange-100" : "gray-700"} text-left text-sm text-${theme === "light" ? "gray-700" : "gray-200"}`}>
                    <th className="p-4 font-semibold">Application ID</th>
                    <th className="p-4 font-semibold">Inquiry ID</th>
                    <th className="p-4 font-semibold">Country</th>
                    <th className="p-4 font-semibold">Visa Type</th>
                    <th className="p-4 font-semibold">Travellers</th>
                    <th className="p-4 font-semibold">Processing Type</th>
                    <th className="p-4 font-semibold">Total Amount</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map(({ booking, travellers }) => (
                    <tr key={booking.id} className={`border-b border-${theme === "light" ? "gray-200" : "gray-700"} hover:bg-${theme === "light" ? "orange-50" : "gray-700"} transition-colors`}>
                      <td className="p-4">{booking.applicationId || "N/A"}</td>
                      <td className="p-4">{booking.inquiryId || "N/A"}</td>
                      <td className="p-4">{booking.visaCountry?.name || booking.countryName || "N/A"}</td>
                      <td className="p-4">{booking.visaType?.typeOfVisa || booking.typeOfVisa || "N/A"}</td>
                      <td className="p-4">{booking.noOfTravellers || "N/A"}</td>
                      <td className="p-4">{booking.processingType || "N/A"}</td>
                      <td className="p-4">{formatCurrency(booking.total)}</td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            booking.status === "Pending"
                              ? `bg-${theme === "light" ? "yellow-100" : "yellow-900"} text-${theme === "light" ? "yellow-800" : "yellow-200"}`
                              : booking.status === "Processing"
                              ? `bg-${theme === "light" ? "blue-100" : "blue-900"} text-${theme === "light" ? "blue-800" : "blue-200"}`
                              : booking.status === "Approved"
                              ? `bg-${theme === "light" ? "green-100" : "green-900"} text-${theme === "light" ? "green-800" : "green-200"}`
                              : booking.status === "Rejected"
                              ? `bg-${theme === "light" ? "red-100" : "red-900"} text-${theme === "light" ? "red-800" : "red-200"}`
                              : `bg-${theme === "light" ? "gray-100" : "gray-700"} text-${theme === "light" ? "gray-800" : "gray-200"}`
                          }`}
                        >
                          {booking.status || "N/A"}
                        </span>
                      </td>
                      <td className="p-4 flex gap-3">
                        <button
                          onClick={() => {
                            setSelectedInquiry({ inquiry: booking, travellers });
                            setDetailsModalOpen(true);
                          }}
                          className={`text-${theme === "light" ? "blue-600" : "blue-400"} hover:text-${theme === "light" ? "blue-800" : "blue-300"} transition-colors`}
                          title="View Details"
                          disabled={actionLoading}
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDownloadInvoice({ booking, travellers })}
                          className={`text-${theme === "light" ? "blue-600" : "blue-400"} hover:text-${theme === "light" ? "blue-800" : "blue-300"} transition-colors`}
                          title="Download Invoice"
                          disabled={actionLoading}
                        >
                          <Download className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Request Log Details Modal */}
        {requestLogModalOpen && selectedRequestLog && selectedInquiry && (selectedInquiry.inquiry.inquiryId || selectedInquiry.inquiry.id) && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in">
            <div className={`bg-${theme === "light" ? "white" : "gray-800"} rounded-xl p-8 w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-2xl`}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-semibold">Request Log Details - Inquiry ID: {selectedInquiry.inquiry.inquiryId || selectedInquiry.inquiry.id}</h3>
                <button
                  onClick={() => {
                    console.log("Closing request log modal");
                    setRequestLogModalOpen(false);
                    setSelectedRequestLog(null);
                    setSelectedInquiry(null);
                  }}
                  className={`text-${theme === "light" ? "gray-500" : "gray-400"} hover:text-${theme === "light" ? "gray-700" : "gray-300"} transition-colors`}
                  disabled={actionLoading}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-6">
                <h4 className="text-lg font-medium">Fee Breakdown</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <p><strong>Application Fees:</strong> {formatCurrency(selectedRequestLog.applicationFees)}</p>
                  <p><strong>ODMV Fee:</strong> {formatCurrency(selectedRequestLog.odmvFee)}</p>
                  <p><strong>Premium Lounge Fee:</strong> {formatCurrency(selectedRequestLog.premiumLoungeFee)}</p>
                  <p><strong>Embassy Fee:</strong> {formatCurrency(selectedRequestLog.embassyFee)}</p>
                  <p><strong>VFS Fee:</strong> {formatCurrency(selectedRequestLog.vfsFee)}</p>
                  <p><strong>Courier Fee:</strong> {formatCurrency(selectedRequestLog.courierFee)}</p>
                  <p><strong>GST Percent:</strong> {selectedRequestLog.gstPercent != null ? `${selectedRequestLog.gstPercent}%` : "N/A"}</p>
                  <p><strong>Total Amount:</strong> {formatCurrency(selectedRequestLog.total)}</p>
                </div>
                {selectedRequestLog.status === "Pending" && (
                  <div className="flex justify-end gap-3 mt-6">
                    <button
                      onClick={() => handleAcceptReject(selectedInquiry.inquiry.inquiryId || selectedInquiry.inquiry.id, "accept")}
                      className={`px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-2 transition-colors ${actionLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                      disabled={actionLoading}
                    >
                      {actionLoading ? "Processing..." : (
                        <>
                          <Check className="w-5 h-5" /> Accept
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleAcceptReject(selectedInquiry.inquiry.inquiryId || selectedInquiry.inquiry.id, "reject")}
                      className={`px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center gap-2 transition-colors ${actionLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                      disabled={actionLoading}
                    >
                      {actionLoading ? "Processing..." : (
                        <>
                          <XCircle className="w-5 h-5" /> Reject
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Update Modal */}
        {modalOpen && selectedInquiry && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in">
            <div className={`bg-${theme === "light" ? "white" : "gray-800"} rounded-xl p-8 w-full max-w-4xl max-h-[80vh] overflow-y-auto shadow-2xl`}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-semibold">Update Visa Inquiry - ID: {selectedInquiry.inquiry.inquiryId || selectedInquiry.inquiry.id}</h3>
                <button
                  onClick={() => {
                    console.log("Closing update modal");
                    setModalOpen(false);
                    setSelectedInquiry(null);
                  }}
                  className={`text-${theme === "light" ? "gray-500" : "gray-400"} hover:text-${theme === "light" ? "gray-700" : "gray-300"} transition-colors`}
                  disabled={actionLoading}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-6">
                {updateForm.travellers.map((traveller, index) => (
                  <div key={index} className={`border-t pt-6 border-${theme === "light" ? "gray-200" : "gray-700"}`}>
                    <h4 className="text-lg font-medium mb-4">Traveller {index + 1}</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[
                        { label: "First Name", name: "first_name", type: "text", required: true },
                        { label: "Last Name", name: "last_name", type: "text" },
                        { label: "Date of Birth", name: "dob", type: "date", required: true },
                        { label: "Gender", name: "gender", type: "select", options: ["", "MALE", "FEMALE", "OTHER"], required: true },
                        { label: "Nationality", name: "nationality", type: "text", required: true },
                        { label: "Visa Status", name: "visaStatus", type: "select", options: ["Pending", "Processing", "Approved", "Rejected"] },
                        { label: "Passport Number", name: "passport_number", type: "text" },
                        { label: "Passport Issue Date", name: "passport_issue_date", type: "date" },
                        { label: "Passport Expiry Date", name: "passport_expiry_date", type: "date" },
                        { label: "Passport Place of Issue", name: "passport_place_of_issue", type: "text" },
                        { label: "Passport Issuing Authority", name: "passport_issuing_authority", type: "text" },
                        { label: "Passport Type", name: "passport_type", type: "text" },
                        { label: "Place of Birth", name: "place_of_birth", type: "text" },
                        { label: "Country of Birth", name: "country_of_birth", type: "text" },
                      ].map((field) => (
                        <div key={field.name}>
                          <label className="block text-sm font-medium">{field.label}</label>
                          {field.type === "select" ? (
                            <select
                              value={traveller[field.name] || ""}
                              onChange={(e) => handleInputChange(e, index, field.name)}
                              className={`mt-1 block w-full border-${theme === "light" ? "gray-300" : "gray-600"} rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500 py-2 px-3 bg-${theme === "light" ? "white" : "gray-700"} text-${theme === "light" ? "gray-900" : "gray-100"}`}
                              disabled={actionLoading}
                              required={field.required}
                            >
                              {field.options.map((option) => (
                                <option key={option} value={option}>
                                  {option || "Select"}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type={field.type}
                              value={traveller[field.name] || ""}
                              onChange={(e) => handleInputChange(e, index, field.name)}
                              className={`mt-1 block w-full border-${theme === "light" ? "gray-300" : "gray-600"} rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500 py-2 px-3 bg-${theme === "light" ? "white" : "gray-700"} text-${theme === "light" ? "gray-900" : "gray-100"}`}
                              disabled={actionLoading}
                              required={field.required}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="mt-6">
                      <h5 className="text-sm font-medium">Documents</h5>
                      {["passport_photo_front", "passport_photo_back", "photo"].map((field) => (
                        <div key={field} className="mt-3">
                          <label className="block text-sm font-medium">
                            {field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                          </label>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,application/pdf"
                            onChange={(e) => handleFileChange(e, index, field)}
                            className={`mt-1 block w-full text-sm text-${theme === "light" ? "gray-500" : "gray-400"} file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200`}
                            disabled={actionLoading}
                          />
                          {traveller.documents[field] && (
                            <div className="mt-2 flex items-center gap-3">
                              <span className="text-sm">{traveller.documents[field].name}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveDocument(index, field)}
                                className={`text-${theme === "light" ? "red-600" : "red-400"} hover:text-${theme === "light" ? "red-800" : "red-300"} text-sm`}
                                disabled={actionLoading}
                              >
                                Remove
                              </button>
                            </div>
                          )}
                          {traveller.documents.existing[field] && !traveller.documents[field] && !traveller.documents.remove[field] && (
                            <div className="mt-2">
                              <span className="text-sm">Existing:</span>
                              {renderDocumentPreview(traveller.documents.existing[field], field, traveller.id)}
                              {traveller.documents.existing[field].startsWith("data:") && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDocument(index, field)}
                                  className={`ml-3 text-${theme === "light" ? "red-600" : "red-400"} hover:text-${theme === "light" ? "red-800" : "red-300"} text-sm`}
                                  disabled={actionLoading}
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          )}
                          {traveller.documents.remove[field] && (
                            <span className="text-sm text-red-600">Marked for removal</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      setSelectedInquiry(null);
                    }}
                    className={`px-4 py-2 bg-${theme === "light" ? "gray-200" : "gray-600"} text-${theme === "light" ? "gray-700" : "gray-200"} rounded-md hover:bg-${theme === "light" ? "gray-300" : "gray-500"} transition-colors ${actionLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={actionLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleUpdate}
                    className={`px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors ${actionLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={actionLoading}
                  >
                    {actionLoading ? "Updating..." : "Update"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inquiry Details Modal */}
        {inquiryDetailsModalOpen && selectedInquiry && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in">
            <div className={`bg-${theme === "light" ? "white" : "gray-800"} rounded-xl p-8 w-full max-w-4xl max-h-[80vh] overflow-y-auto shadow-2xl`}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-semibold">
                  Inquiry Details - ID: {selectedInquiry.inquiry.inquiryId || selectedInquiry.inquiry.id || "N/A"}
                </h3>
                <button
                  onClick={() => {
                    console.log("Closing inquiry details modal");
                    setInquiryDetailsModalOpen(false);
                    setSelectedInquiry(null);
                  }}
                  className={`text-${theme === "light" ? "gray-500" : "gray-400"} hover:text-${theme === "light" ? "gray-700" : "gray-300"} transition-colors`}
                  disabled={actionLoading}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-medium">Inquiry Information</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <p><strong>Country:</strong> {selectedInquiry.inquiry.visaCountry?.name || selectedInquiry.inquiry.countryName || "N/A"}</p>
                    <p><strong>Visa Type:</strong> {selectedInquiry.inquiry.visaType?.typeOfVisa || selectedInquiry.inquiry.typeOfVisa || "N/A"}</p>
                    <p><strong>Travellers:</strong> {selectedInquiry.inquiry.noOfTravellers || "N/A"}</p>
                    <p><strong>Processing Type:</strong> {selectedInquiry.inquiry.processingType || "N/A"}</p>
                    <p><strong>Total Amount:</strong> {formatCurrency(selectedInquiry.inquiry.total)}</p>
                    <p><strong>Status:</strong> {selectedInquiry.inquiry.status || "N/A"}</p>
                    <p><strong>ODMV:</strong> {selectedInquiry.inquiry.odmv ? "Yes" : "No"}</p>
                    <p><strong>Premium Lounge:</strong> {selectedInquiry.inquiry.premiumLounge ? "Yes" : "No"}</p>
                  </div>
                </div>
                {selectedInquiry.travellers.map((traveller, index) => (
                  <div key={traveller.id} className={`border-t pt-6 border-${theme === "light" ? "gray-200" : "gray-700"}`}>
                    <h4 className="text-lg font-medium mb-4">Traveller {index + 1}</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      <p><strong>Name:</strong> {traveller.first_name} {traveller.last_name || ""}</p>
                      <p><strong>Date of Birth:</strong> {traveller.dob ? formatDate(traveller.dob) : "N/A"}</p>
                      <p><strong>Gender:</strong> {traveller.gender || "N/A"}</p>
                      <p><strong>Nationality:</strong> {traveller.nationality || "N/A"}</p>
                      <p><strong>Visa Status:</strong> {traveller.visaStatus || "N/A"}</p>
                      <p><strong>Passport Number:</strong> {traveller.passport_number || "N/A"}</p>
                      <p><strong>Passport Issue Date:</strong> {traveller.passport_issue_date ? formatDate(traveller.passport_issue_date) : "N/A"}</p>
                      <p><strong>Passport Expiry Date:</strong> {traveller.passport_expiry_date ? formatDate(traveller.passport_expiry_date) : "N/A"}</p>
                      <p><strong>Passport Place of Issue:</strong> {traveller.passport_place_of_issue || "N/A"}</p>
                      <p><strong>Passport Issuing Authority:</strong> {traveller.passport_issuing_authority || "N/A"}</p>
                      <p><strong>Passport Type:</strong> {traveller.passport_type || "N/A"}</p>
                      <p><strong>Place of Birth:</strong> {traveller.place_of_birth || "N/A"}</p>
                      <p><strong>Country of Birth:</strong> {traveller.country_of_birth || "N/A"}</p>
                    </div>
                    <h5 className="text-sm font-medium mt-4">Documents</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                      {["passport_photo_front", "passport_photo_back", "photo"].map((field) => (
                        <div key={field}>
                          <p className="text-sm">
                            <strong>{field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}:</strong>
                            {renderDocumentPreview(traveller.documents[field], field, traveller.id)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Application Details Modal */}
        {detailsModalOpen && selectedInquiry && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in">
            <div className={`bg-${theme === "light" ? "white" : "gray-800"} rounded-xl p-8 w-full max-w-4xl max-h-[80vh] overflow-y-auto shadow-2xl`}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-semibold">
                  Application Details - ID: {selectedInquiry.inquiry.applicationId || "N/A"}
                </h3>
                <button
                  onClick={() => {
                    console.log("Closing application details modal");
                    setDetailsModalOpen(false);
                    setSelectedInquiry(null);
                  }}
                  className={`text-${theme === "light" ? "gray-500" : "gray-400"} hover:text-${theme === "light" ? "gray-700" : "gray-300"} transition-colors`}
                  disabled={actionLoading}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-medium">Booking Information</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <p><strong>Inquiry ID:</strong> {selectedInquiry.inquiry.inquiryId || "N/A"}</p>
                    <p><strong>Country:</strong> {selectedInquiry.inquiry.visaCountry?.name || selectedInquiry.inquiry.countryName || "N/A"}</p>
                    <p><strong>Visa Type:</strong> {selectedInquiry.inquiry.visaType?.typeOfVisa || selectedInquiry.inquiry.typeOfVisa || "N/A"}</p>
                    <p><strong>Travellers:</strong> {selectedInquiry.inquiry.noOfTravellers || "N/A"}</p>
                    <p><strong>Processing Type:</strong> {selectedInquiry.inquiry.processingType || "N/A"}</p>
                    <p><strong>Total Amount:</strong> {formatCurrency(selectedInquiry.inquiry.total)}</p>
                    <p><strong>Status:</strong> {selectedInquiry.inquiry.status || "N/A"}</p>
                    <p><strong>ODMV Fee:</strong> {formatCurrency(selectedInquiry.inquiry.odmvFee)}</p>
                    <p><strong>Premium Lounge Fee:</strong> {formatCurrency(selectedInquiry.inquiry.premiumLoungeFee)}</p>
                    <p><strong>Embassy Fee:</strong> {formatCurrency(selectedInquiry.inquiry.embassyFee)}</p>
                    <p><strong>VFS Fee:</strong> {formatCurrency(selectedInquiry.inquiry.vfsFee)}</p>
                    <p><strong>Courier Fee:</strong> {formatCurrency(selectedInquiry.inquiry.courierFee)}</p>
                    <p><strong>GST Percent:</strong> {selectedInquiry.inquiry.gstPercent != null ? `${selectedInquiry.inquiry.gstPercent}%` : "N/A"}</p>
                  </div>
                </div>
                {selectedInquiry.travellers.map((traveller, index) => (
                  <div key={traveller.id} className={`border-t pt-6 border-${theme === "light" ? "gray-200" : "gray-700"}`}>
                    <h4 className="text-lg font-medium mb-4">Traveller {index + 1}</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      <p><strong>Name:</strong> {traveller.first_name} {traveller.last_name || ""}</p>
                      <p><strong>Date of Birth:</strong> {traveller.dob ? formatDate(traveller.dob) : "N/A"}</p>
                      <p><strong>Gender:</strong> {traveller.gender || "N/A"}</p>
                      <p><strong>Nationality:</strong> {traveller.nationality || "N/A"}</p>
                      <p><strong>Visa Status:</strong> {traveller.visaStatus || "N/A"}</p>
                      <p><strong>Passport Number:</strong> {traveller.passport_number || "N/A"}</p>
                      <p><strong>Passport Issue Date:</strong> {traveller.passport_issue_date ? formatDate(traveller.passport_issue_date) : "N/A"}</p>
                      <p><strong>Passport Expiry Date:</strong> {traveller.passport_expiry_date ? formatDate(traveller.passport_expiry_date) : "N/A"}</p>
                      <p><strong>Passport Place of Issue:</strong> {traveller.passport_place_of_issue || "N/A"}</p>
                      <p><strong>Passport Issuing Authority:</strong> {traveller.passport_issuing_authority || "N/A"}</p>
                      <p><strong>Passport Type:</strong> {traveller.passport_type || "N/A"}</p>
                      <p><strong>Place of Birth:</strong> {traveller.place_of_birth || "N/A"}</p>
                      <p><strong>Country of Birth:</strong> {traveller.country_of_birth || "N/A"}</p>
                    </div>
                    <h5 className="text-sm font-medium mt-4">Documents</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                      {["passport_photo_front", "passport_photo_back", "photo"].map((field) => (
                        <div key={field}>
                          <p className="text-sm">
                            <strong>{field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}:</strong>
                            {renderDocumentPreview(traveller.documents[field], field, traveller.id)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default VisaBookings;