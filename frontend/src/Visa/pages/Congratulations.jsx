import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// Utility to sanitize and parse numeric values
const sanitizeNumber = (value) => {
  if (!value) return 0;
  const clean = String(value).replace(/[^\d.]/g, ""); // Remove anything that's not digit or dot
  const parsed = parseFloat(clean);
  return isNaN(parsed) ? 0 : parsed;
};

// Format INR currency
const formatCurrency = (value) => {
  const number = sanitizeNumber(value);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(number);
};

// PDF Generator Function
const generateReceiptPDF = (data, isSample = false) => {
  const doc = new jsPDF();
  const {
    formData = {},
    visaDetails = {},
    applicationId = isSample ? "2025007" : null,
    visaFee = isSample ? 95000 : 0,
    urbanTravelFee = isSample ? 1299 : 0,
    totalFee = isSample ? 96299 : 0,
  } = data || {};
  const traveller = formData?.travellers?.[0] || {};

  const sanitizedVisaFee = sanitizeNumber(visaFee);
  const sanitizedUrbanTravelFee = sanitizeNumber(urbanTravelFee);
  const sanitizedTotalFee = sanitizeNumber(totalFee);

  try {
    doc.addImage("/logo.png", "PNG", 10, 10, 40, 15);
  } catch {
    console.warn("Logo not found, skipping...");
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(30, 58, 138);
  doc.text("Urbane Travel Visa Receipt", 105, 30, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(0);

  // Seller Info
  doc.text("Seller:", 10, 40);
  doc.text("URBANE TRAVEL LLP", 10, 45);
  doc.text("Address: Basement, N-2, DLF Phase-II,", 10, 50);
  doc.text("Gurugram, Haryana, 122002", 10, 55);
  doc.text("Email: accounts@urbanetravels.com", 10, 60);
  doc.text("GST No: 06AAGFU7531C2B", 10, 65);

  // Buyer Info
  doc.text("Buyer:", 110, 40);
  doc.text(`${traveller.first_name || "N/A"} ${traveller.surname || "N/A"}`, 110, 45);
  doc.text(`${traveller.email || "N/A"}`, 110, 50);
  doc.text(`${traveller.mobile_number || "N/A"}`, 110, 55);
  doc.text("GST: N/A", 110, 60);
  doc.text(`Receipt No: UT-VISA-${applicationId || "2025007"}`, 110, 65);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 110, 70);

  doc.setLineWidth(0.5);
  doc.setDrawColor(30, 58, 138);
  doc.line(10, 75, 200, 75);

  doc.setFontSize(12);
  doc.setTextColor(30, 58, 138);
  doc.text("Traveller Details", 10, 85);

  autoTable(doc, {
    startY: 90,
    head: [
      ["No", "Name", "Applicant ID", "Visa Type", "Country", "Travel Date", "Visa Fee", "Service Fee", "Total"],
    ],
    body: [
      [
        "1",
        `${traveller.first_name || "N/A"} ${traveller.surname || "N/A"}`,
        applicationId || "N/A",
        formData?.selectedVisaType || "N/A",
        visaDetails?.country || "N/A",
        formData?.date || "N/A",
        formatCurrency(sanitizedVisaFee),
        formatCurrency(sanitizedUrbanTravelFee),
        formatCurrency(sanitizedTotalFee),
      ],
    ],
    theme: "striped",
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: [255, 255, 255],
      fontSize: 10,
    },
    bodyStyles: { textColor: [50, 50, 50], fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 30 },
      2: { cellWidth: 25 },
      3: { cellWidth: 20 },
      4: { cellWidth: 20 },
      5: { cellWidth: 20 },
      6: { cellWidth: 20 },
      7: { cellWidth: 20 },
      8: { cellWidth: 20 },
    },
    margin: { left: 10, right: 10 },
  });

  doc.setFontSize(10);
  doc.setTextColor(0);
  doc.text(`Net Total: ${formatCurrency(sanitizedTotalFee)}`, 150, doc.lastAutoTable.finalY + 10);
  doc.text("Payment Method: Razorpay", 10, doc.lastAutoTable.finalY + 20);

  doc.setFontSize(8);
  doc.setTextColor(100);
  doc.text("Place of Supply: Maharashtra", 10, doc.lastAutoTable.finalY + 30);
  doc.text(
    "INR Ninety-six thousand two hundred ninety-nine only",
    10,
    doc.lastAutoTable.finalY + 35
  );
  doc.text("Note: All cheques should be drawn in favour of URBANE TRAVEL LLP.", 10, doc.lastAutoTable.finalY + 45);
  doc.text("Bank A/c No. 50200005701692, IFSC: HDFC0004817, SWIFT: HDFCINBB", 10, doc.lastAutoTable.finalY + 50);
  doc.text("Outstanding: Interest @ 24% p.a. on overdue accounts.", 10, doc.lastAutoTable.finalY + 55);

  doc.save(`visa-receipt-${applicationId || "visa-application"}.pdf`);
};

// Congratulations Component
const Congratulations = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { formData, visaDetails, applicationId, visaFee, urbanTravelFee, totalFee } = location.state || {};

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/");
    }, 50000);
    return () => clearTimeout(timer);
  }, [navigate]);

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
          onClick={() =>
            generateReceiptPDF({ formData, visaDetails, applicationId, visaFee, urbanTravelFee, totalFee })
          }
          className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-2 rounded shadow"
        >
          Download Receipt
        </button>
      </div>
    </div>
  );
};

// Optional Sample Receipt Component
const SampleReceipt = () => {
  const sampleData = {
    formData: {
      travellers: [
        {
          first_name: "John",
          surname: "Doe",
          email: "john.doe@example.com",
          mobile_number: "+91-9876543210",
        },
      ],
      selectedVisaType: "Tourist Visa",
      date: "2025-06-15",
    },
    visaDetails: {
      country: "Canada",
    },
    applicationId: "2025007",
    visaFee: 95000,
    urbanTravelFee: 1299,
    totalFee: 96299,
  };

  useEffect(() => {
    generateReceiptPDF(sampleData, true);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-6">
      <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold text-blue-900 mb-4">Sample Receipt</h1>
        <p className="text-gray-700 mb-4">A sample receipt has been generated and downloaded.</p>
        <button
          onClick={() => generateReceiptPDF(sampleData, true)}
          className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-2 rounded shadow"
        >
          Download Again
        </button>
      </div>
    </div>
  );
};

export { Congratulations, SampleReceipt };
