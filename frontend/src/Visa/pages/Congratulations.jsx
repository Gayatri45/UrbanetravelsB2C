import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../../api/api";

const Congratulations = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { applicationId, pdfPath } = location.state || {};

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/");
    }, 50000);
    return () => clearTimeout(timer);
  }, [navigate]);

  const downloadReceipt = async () => {
    try {
      if (!applicationId) {
        throw new Error("Application ID not provided");
      }

      let response;
      if (pdfPath) {
        // Try fetching from static Uploads directory
        response = await axios.get(`${API_URL}/${pdfPath}`, {
          responseType: 'blob',
          withCredentials: true,
        });
      } else {
        // Fallback to generating receipt via API
        response = await axios.get(`${API_URL}/api/visa/receipt/${applicationId}`, {
          responseType: 'blob',
          withCredentials: true,
        });
      }

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `visa-receipt-${applicationId}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading receipt:", error);
      alert("Failed to download receipt. Please try again or contact support.");
    }
  };

  return (
    <div className="min-h-screen bg-emerald-100 flex items-center justify-center py-12 px-6">
      <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold text-green-600 mb-4">Congratulations!</h1>
        <p className="text-gray-700 mb-4">
          Your payment was successful, and your visa application is being processed.
        </p>
        <p className="text-gray-700 mb-6">
          Download your payment receipt below. You will be redirected in 50 seconds.
        </p>
        <button
          onClick={downloadReceipt}
          disabled={!applicationId}
          className={`bg-blue-900 hover:bg-blue-800 text-white px-6 py-2 rounded shadow ${
            !applicationId ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          Download Receipt
        </button>
      </div>
    </div>
  );
};

export default Congratulations;