const fs = require("fs").promises;
const path = require("path");
const PDFDocument = require("pdfkit");
const { google } = require("googleapis");
const nodemailer = require("nodemailer");
const { generateEmailTemplate } = require("../config/emailTemplate");
require("dotenv").config();

// Google Service Account Setup (only for Sheets)
const GOOGLE_CREDS = process.env.GOOGLE_SERVICE_ACCOUNT2;

if (!GOOGLE_CREDS) {
  console.error('❌ GOOGLE_SERVICE_ACCOUNT2 env variable not set or empty');
  process.exit(1);
}

let auth;
try {
  auth = new google.auth.GoogleAuth({
    credentials: JSON.parse(GOOGLE_CREDS),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  console.log("Google auth initialized for Sheets");
} catch (error) {
  console.error('❌ Error parsing GOOGLE_SERVICE_ACCOUNT2 credentials:', error);
  process.exit(1);
}

// Initialize Google Sheets API
const sheets = google.sheets({ version: 'v4', auth });

// NodeMailer Setup
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

// Document names mapping
const documentNames = {
  passport_photo_front: "Passport Photo (Front)",
  passport_photo_back: "Passport Photo (Back)",
  aadhar_card_front: "Aadhaar Card (Front)",
  aadhar_card_back: "Aadhaar Card (Back)",
  photo: "Applicant Photo",
};

// Custom function to draw tables with pdfkit
function drawTable(doc, table, options) {
  const {
    x = 50,
    width = 500,
    columnWidth = table.headers.map(() => width / table.headers.length),
    padding = 8,
    rowHeight = 25,
    prepareHeader = () => doc.font("Helvetica-Bold").fontSize(10).fillColor("#FFFFFF"),
    prepareRow = () => doc.font("Helvetica").fontSize(10).fillColor("#4B5563"),
    headerBackgroundColor = "#1E3A8A",
    rowBackgroundColor = "#F9FAFB",
  } = options;

  const bottomMargin = 50; // Margin from bottom of page
  let currentY = doc.y;

  // Helper to check if we need a new page
  const checkPageBreak = (height) => {
    if (currentY + height > doc.page.height - bottomMargin) {
      doc.addPage();
      currentY = doc.page.margins.top;
      return true;
    }
    return false;
  };

  // Draw headers
  checkPageBreak(rowHeight);
  prepareHeader();
  doc.rect(x, currentY, width, rowHeight).fill(headerBackgroundColor);
  table.headers.forEach((header, i) => {
    const cellX = x + (i === 0 ? 0 : columnWidth.slice(0, i).reduce((a, b) => a + b, 0));
    doc.fillColor("#FFFFFF").text(
      header,
      cellX + padding,
      currentY + (rowHeight - 10) / 2,
      {
        width: columnWidth[i] - 2 * padding,
        align: "left",
        continued: false,
      }
    );
  });
  currentY += rowHeight;

  // Draw rows
  table.rows.forEach((row, rowIndex) => {
    checkPageBreak(rowHeight);
    prepareRow(row, rowIndex);
    doc.rect(x, currentY, width, rowHeight).fill(rowIndex % 2 === 0 ? rowBackgroundColor : "#FFFFFF").strokeColor("#D1D5DB").stroke();
    row.forEach((cell, i) => {
      const cellX = x + (i === 0 ? 0 : columnWidth.slice(0, i).reduce((a, b) => a + b, 0));
      doc.fillColor("#4B5563");
      doc.text(
        cell,
        cellX + padding,
        currentY + (rowHeight - 10) / 2,
        {
          width: columnWidth[i] - 2 * padding,
          align: "left",
          continued: false,
        }
      );
    });
    currentY += rowHeight;
  });

  doc.y = currentY;
}

const processApplication = async ({
  applicationId,
  visaApplicationId,
  parsedTravellers,
  files,
  documents,
  parsedEmbassyFee,
  parsedVfsFee,
  parsedApplicationFee,
  parsedGstPercent,
  parsedTotalFee,
  countryId,
  visaCountry,
  visaType,
  visaValidity,
  visaDate,
  numberOfTravellers,
  status,
  adminRemarks,
}) => {
  try {
    // Validate required inputs
    if (!applicationId || !parsedTravellers || parsedTravellers.length === 0) {
      throw new Error("Missing required application data: applicationId or travellers");
    }

    // Generate PDF
    const pdfPath = path.join(__dirname, "../../Uploads", applicationId, `${applicationId}.pdf`);
    console.log("Generating PDF at:", pdfPath);
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const stream = require("fs").createWriteStream(pdfPath);
    doc.pipe(stream);

    // Register fonts
    doc.registerFont("Helvetica", "Helvetica");
    doc.registerFont("Helvetica-Bold", "Helvetica-Bold");

    // First Page: Header
    doc
      .font("Helvetica-Bold")
      .fontSize(24)
      .fillColor("#1E3A8A")
      .text("UrbanTravel Visa Application", 50, 50, { align: "center" });
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#4B5563")
      .text(`Generated on: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`, 50, 80, { align: "center" });
    doc
      .lineWidth(1)
      .moveTo(50, 100)
      .lineTo(550, 100)
      .strokeColor("#D1D5DB")
      .stroke();

    // Summary Section
    doc
      .font("Helvetica-Bold")
      .fontSize(16)
      .fillColor("#1E3A8A")
      .text("Application Summary", 50, 120, { align: "left" });
    doc
      .font("Helvetica")
      .fontSize(12)
      .fillColor("#4B5563")
      .text(
        `This document summarizes the visa application for ${parsedTravellers[0]?.first_name || "Applicant"} ${
          parsedTravellers[0]?.last_name || ""
        }. Please review all details and retain this document for your records.`,
        50,
        140,
        { align: "left", width: 300 }
      );
    doc.moveDown(2);

    // Application Details Table
    doc.y = 200;
    doc.font("Helvetica-Bold").fontSize(14).fillColor("#1E3A8A").text("Application Details");
    doc.moveDown(0.5);
    const appDetailsTable = {
      headers: ["Field", "Value"],
      rows: [
        ["Application ID", applicationId],
        ["Country", visaCountry],
        ["Visa Type", visaType],
        ["Validity", visaValidity],
        ["Travel Date", visaDate],
        ["Number of Travellers", numberOfTravellers.toString()],
        ["Status", status || "Pending"],
        ["Admin Remarks", adminRemarks || "None"],
      ],
    };
    drawTable(doc, appDetailsTable, {
      width: 500,
      x: 50,
      columnWidth: [150, 350],
      padding: 8,
      rowHeight: 25,
    });

    // Pricing Details Table
    doc.moveDown(1.5);
    doc.font("Helvetica-Bold").fontSize(14).fillColor("#1E3A8A").text("Pricing Details");
    doc.moveDown(0.5);
    const pricingTable = {
      headers: ["Item", "Amount"],
      rows: [
        ["Embassy Fee", `₹${parsedEmbassyFee.toLocaleString()}`],
        ["VFS Fee", `₹${parsedVfsFee.toLocaleString()}`],
        ["Application Fee", `₹${parsedApplicationFee.toLocaleString()}`],
        ["GST", `₹${((parsedEmbassyFee + parsedVfsFee + parsedApplicationFee) * parsedGstPercent / 100).toLocaleString()}`],
        ["Total Fee", `₹${parsedTotalFee.toLocaleString()}`],
      ],
    };
    drawTable(doc, pricingTable, {
      width: 500,
      x: 50,
      columnWidth: [150, 350],
      padding: 8,
      rowHeight: 25,
    });

    // Traveller Details
    parsedTravellers.forEach((traveller, index) => {
      doc.moveDown(1.5);
      doc.font("Helvetica-Bold").fontSize(14).fillColor("#1E3A8A").text(`Traveller ${index + 1} Details`);
      doc.moveDown(0.5);
      const travellerTable = {
        headers: ["Field", "Value"],
        rows: [
          ["Name", `${traveller.first_name || "N/A"} ${traveller.last_name || "N/A"}`],
          ["Date of Birth", traveller.dob || "N/A"],
          ["Gender", traveller.gender || "N/A"],
          ["Passport Number", traveller.passport_number || "N/A"],
          ["Passport Issue Date", traveller.passport_issue_date || "N/A"],
          ["Passport Expiry Date", traveller.passport_expiry_date || "N/A"],
          ["Passport Place of Issue", traveller.passport_place_of_issue || "N/A"],
          ["Passport Issuing Authority", traveller.passport_issuing_authority || "N/A"],
          ["Passport Type", traveller.passport_type || "N/A"],
          ["Nationality", traveller.nationality || "N/A"],
          ["Phone Number", traveller.phone_no || "N/A"],
          ["Email", traveller.email_id || "N/A"],
        ],
      };
      drawTable(doc, travellerTable, {
        width: 500,
        x: 50,
        columnWidth: [150, 350],
        padding: 8,
        rowHeight: 25,
      });
    });

    // Documents Table
    doc.moveDown(1.5);
    doc.font("Helvetica-Bold").fontSize(14).fillColor("#1E3A8A").text("Uploaded Documents");
    doc.moveDown(0.5);
    const documentsTable = {
      headers: ["Document", "Status"],
      rows: Object.keys(documents).map((field) => [
        documentNames[field] || field,
        documents[field] ? "Uploaded" : "Not provided",
      ]),
    };
    drawTable(doc, documentsTable, {
      width: 500,
      x: 50,
      columnWidth: [250, 250],
      padding: 8,
      rowHeight: 30,
    });

    // Footer
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#8B4B4D")
      .text("UrbanTravel Visa Services", 50, doc.page.height - 50, { align: "left" });
    doc.text(`Page ${doc.bufferedPageRange().start + 1}`, 500, doc.page.height - 50, { align: "right", width: 50 });

    doc.end();
    await new Promise((resolve) => stream.on("finish", resolve));
    console.log("PDF generated at:", pdfPath);

    // Save to Google Sheets
    const submissionTimestamp = new Date().toISOString();
    const sheetId = process.env.GOOGLE_SHEET_ID2;
    const range = "Sheet1!A:G";

    const sheetResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "Sheet1!A1:G1",
    });

    if (!sheetResponse.data.values) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: "Sheet1!A1:G1",
        valueInputOption: "RAW",
        resource: {
          values: [
            [
              "Application ID",
              "Submission Time",
              "Embassy Fee",
              "VFS Fee",
              "Application Fee",
              "Total Fee",
              "Status",
            ],
          ],
        },
      });
    }

    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range,
      valueInputOption: "RAW",
      resource: {
        values: [
          [
            applicationId,
            submissionTimestamp,
            parsedEmbassyFee,
            parsedVfsFee,
            parsedApplicationFee,
            parsedTotalFee,
            status,
          ],
        ],
      },
    });
    console.log("Data saved to Google Sheet");

    // Send PDF via Email
    const applicantName = `${parsedTravellers[0]?.first_name || ""} ${parsedTravellers[0]?.last_name || ""}`.trim() || "Applicant";
    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: process.env.ADMIN_GMAIL,
      subject: `Visa Application Confirmation - ${applicationId}`,
      html: generateEmailTemplate({
        applicationId,
        totalFee: parsedTotalFee,
        driveFolderLink: null,
        applicantName,
        visaType,
        visaCountry,
        documentLinks: documents, // Include document paths
        status,
        adminRemarks,
      }),
      attachments: [{ filename: `${applicationId}.pdf`, path: pdfPath }],
    };

    await transporter.sendMail(mailOptions);
    console.log("Email sent with PDF attachment");

    return { pdfPath };
  } catch (error) {
    console.error("Error processing application:", error.message, error.stack);
    throw error;
  }
};

module.exports = { processApplication };