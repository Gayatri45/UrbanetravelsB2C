const puppeteer = require('puppeteer');
const { Agents } = require('../../models/index');
const fs = require('fs').promises;
const path = require('path');
const nodemailer = require('nodemailer');

// Format currency in INR
const formatCurrency = (value) => {
  const number = parseFloat(value) || 0;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(number);
};

// Format date to DD/MM/YYYY
const formatDate = (date) => {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

// Convert number to words (INR)
const numberToWords = (num) => {
  const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const thousands = ['', 'Thousand', 'Lakh', 'Crore'];

  if (num === 0) return 'Zero';
  let amount = Math.floor(num);
  let words = '';

  const convertLessThanThousand = (n) => {
    if (n === 0) return '';
    if (n < 10) return units[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) return `${tens[Math.floor(n / 10)]} ${units[n % 10]}`.trim();
    return `${units[Math.floor(n / 100)]} Hundred ${convertLessThanThousand(n % 100)}`.trim();
  };

  if (amount < 1000) {
    words = convertLessThanThousand(amount);
  } else {
    let i = 0;
    let parts = [];
    while (amount > 0) {
      if (i === 0) {
        parts.push(convertLessThanThousand(amount % 1000));
      } else if (i === 1) {
        parts.push(convertLessThanThousand(amount % 100));
      } else if (i === 2) {
        parts.push(convertLessThanThousand(amount % 100));
      }
      amount = Math.floor(amount / (i === 1 ? 100 : 1000));
      i++;
    }
    parts = parts.filter(part => part !== '');
    for (let j = 0; j < parts.length; j++) {
      if (parts[j]) words = `${parts[j]} ${thousands[j]} ${words}`.trim();
    }
  }
  return `INR ${words} Only`;
};

// Send Email with Invoice
const sendInvoiceEmail = async (agentEmail, applicationId, pdfBuffer) => {
  console.log(`sendInvoiceEmail: Sending invoice email to ${agentEmail} for applicationId ${applicationId}`);
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"Urbane Travel LLP" <${process.env.EMAIL_USER}>`,
    to: agentEmail,
    subject: `Visa Application Invoice - UT-VISA-${applicationId}`,
    text: `Dear Agent,

Attached is the invoice for your visa application (Application ID: UT-VISA-${applicationId}). Please review the details and contact us at accounts@urbanetravels.com if you have any questions.

Thank you,
Urbane Travel LLP`,
    attachments: [
      {
        filename: `UT-VISA-${applicationId}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`sendInvoiceEmail: Email sent successfully to ${agentEmail}`);
  } catch (error) {
    console.error(`sendInvoiceEmail: Failed to send email to ${agentEmail}: ${error.message}`);
    throw new Error(`Failed to send invoice email: ${error.message}`);
  }
};

const generateInvoicePDF = async (applicationData, travellers) => {
  console.log(`generateInvoicePDF: Starting PDF generation for applicationId ${applicationData.applicationId}`);
  const noOfTravellers = applicationData.noOfTravellers || travellers.length || 1;
  const serviceChargesPerTraveller = parseFloat(applicationData.serviceCharges) || 500;
  const applicationFeesPerTraveller = parseFloat(applicationData.applicationFees) || 0;
  const odmvFeePerTraveller = parseFloat(applicationData.odmvFee) || 0;
  const premiumLoungeFeePerTraveller = parseFloat(applicationData.premiumLoungeFee) || 0;
  const embassyFeePerTraveller = parseFloat(applicationData.embassyFee) || 0;
  const vfsFeePerTraveller = parseFloat(applicationData.vfsFee) || 0;
  const courierFeePerTraveller = parseFloat(applicationData.courierFee) || 0;
  const gstPerTraveller = serviceChargesPerTraveller * (parseFloat(applicationData.gstPercent) || 0) / 100;
  const totalPerTraveller = applicationFeesPerTraveller + serviceChargesPerTraveller + odmvFeePerTraveller + premiumLoungeFeePerTraveller + embassyFeePerTraveller + vfsFeePerTraveller + courierFeePerTraveller + gstPerTraveller;
  const grandTotal = totalPerTraveller * noOfTravellers;

  // Validate input data
  if (!applicationData.applicationId || !applicationData.agent || !travellers.every(t => t.first_name && t.last_name)) {
    console.error(`generateInvoicePDF: Invalid input data: ${JSON.stringify({ applicationId: applicationData.applicationId, agent: !!applicationData.agent, travellers: travellers.map(t => ({ first_name: !!t.first_name, last_name: !!t.last_name })) })}`);
    throw new Error('Invalid application data or traveller information');
  }

  const logoPath = path.join(__dirname, '../../public/logo.png');
  const signaturePath = path.join(__dirname, '../../public/signature.jpeg');

  // Read and encode images to base64
  let logoBase64 = '';
  let signatureBase64 = '';
  try {
    const logoBuffer = await fs.readFile(logoPath);
    logoBase64 = `data:image/png;base64,${logoBuffer.toString('base64')}`;
    console.log(`generateInvoicePDF: Logo loaded successfully: ${logoPath}, size: ${logoBuffer.length} bytes`);
  } catch (error) {
    console.warn(`generateInvoicePDF: Failed to load logo at ${logoPath}: ${error.message}`);
  }

  try {
    const signatureBuffer = await fs.readFile(signaturePath);
    signatureBase64 = `data:image/jpeg;base64,${signatureBuffer.toString('base64')}`;
    console.log(`generateInvoicePDF: Signature loaded successfully: ${signaturePath}, size: ${signatureBuffer.length} bytes`);
  } catch (error) {
    console.warn(`generateInvoicePDF: Failed to load signature at ${signaturePath}: ${error.message}`);
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Visa Application Invoice</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 10px;
          padding: 0;
          background-color: #ffffff;
          color: #000;
        }
        .container {
          max-width: 794px;
          margin: 0 auto;
          padding: 10px;
          background-color: #ffffff;
          border: 1px solid #000;
          box-sizing: border-box;
        }
        .header {
          position: relative;
          margin-bottom: 10px;
          text-align: center;
        }
        .header .logo {
          position: absolute;
          top: 0;
          left: 0;
          width: 150px;
          height: 50px;
          object-fit: contain;
        }
        .header h1 {
          font-size: 24px;
          font-weight: bold;
          margin: 0;
          color: #1a3c5e;
        }
        .header p {
          font-size: 10px;
          margin: 3px 0;
          color: #333;
        }
        .info-container {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        .seller-info, .buyer-info {
          width: 48%;
          padding: 8px;
          box-sizing: border-box;
          font-size: 10px;
          line-height: 1.4;
          background-color: #fff;
          border: 1px solid #000;
        }
        .seller-info p, .buyer-info p {
          margin: 3px 0;
          color: #333;
        }
        .section-title {
          font-size: 14px;
          font-weight: bold;
          margin: 10px 0;
          text-align: center;
          color: #1a3c5e;
        }
        .traveller-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 9px;
          margin-bottom: 10px;
          background-color: #fff;
        }
        .traveller-table th, .traveller-table td {
          border: 1px solid #000;
          padding: 4px;
          text-align: center;
        }
        .traveller-table th {
          background-color: #1a3c5e;
          color: #fff;
          font-weight: bold;
          font-size: 10px;
        }
        .traveller-table tr:nth-child(even) {
          background-color: #f5f5f5;
        }
        .cost-breakdown {
          font-size: 10px;
          margin-bottom: 10px;
          line-height: 1.4;
          text-align: right;
        }
        .cost-breakdown p {
          margin: 3px 0;
          color: #333;
        }
        .cost-breakdown .bold {
          font-weight: bold;
        }
        .divider {
          border: 0;
          border-top: 1px solid #000;
          margin: 5px 0;
        }
        .signature {
          margin-top: 10px;
          margin-bottom: 10px;
          text-align: right;
          padding-right: 8px;
        }
        .signature p {
          margin: 3px 0;
          font-size: 10px;
          color: #333;
        }
        .signature img {
          width: 80px;
          height: auto;
          object-fit: contain;
        }
        .footer {
          font-size: 9px;
          margin-top: 5px;
          padding-top: 5px;
          border-top: 1px solid #ccc;
        }
        .footer p {
          margin: 3px 0;
          color: #333;
        }
        .watermark {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-45deg);
          font-size: 50px;
          color: rgba(0, 0, 0, 0.1);
          pointer-events: none;
          z-index: -1;
        }
        .rightside {
          text-align: left;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="watermark">URBANE TRAVEL LLP</div>
        <div class="header">
          ${logoBase64 ? `<img src="${logoBase64}" alt="Urbane Travel LLP Logo" class="logo" />` : '<p>Logo not available</p>'}
          <h1>Visa Application Invoice</h1>
          <p>Application ID: UT-VISA-${applicationData.applicationId || 'N/A'}</p>
          <p>Invoice Date: ${formatDate(new Date())}</p>
        </div>

        <div class="info-container">
          <div class="seller-info">
            <p><strong>Seller:</strong> URBANE TRAVEL LLP</p>
            <p>Basement, N-2, DLF Phase-II, Gurugram, Haryana, 122002</p>
            <p>Email: accounts@urbanetravels.com</p>
            <p>GST No: 06AAGFU7531C2B</p>
          </div>
          <div class="buyer-info">
            <p><strong>Buyer:</strong> ${applicationData.agent.orgName || 'N/A'}</p>
            <p>Address: ${applicationData.agent.orgAddress || 'N/A'}, ${applicationData.agent.state || 'N/A'}, ${applicationData.agent.pincode || 'N/A'}</p>
            <p>GST No: ${applicationData.agent.gst || 'N/A'}</p>
            <p>Contact Person: ${applicationData.agent.contactPersonName || 'N/A'}</p>
            <p>Agent Reference ID: ${applicationData.agent.agentUniqueKey || 'N/A'}</p>
            <p>Email: ${applicationData.agent.email || 'N/A'}</p>
            <p>Phone: ${applicationData.agent.phoneNo || 'N/A'}</p>
          </div>
        </div>

        <div class="section-title">Traveller Details</div>
        <table class="traveller-table">
          <thead>
            <tr>
              <th style="width: 5%">No</th>
              <th style="width: 20%">Name</th>
              <th style="width: 15%">Country & Visa Type</th>
              <th style="width: 12%">Application Fees</th>
              <th style="width: 12%">Service Charges</th>
              <th style="width: 12%">ODMV Fee</th>
              <th style="width: 12%">Premium Lounge</th>
              <th style="width: 12%">Other Fees</th>
              <th style="width: 12%">GST</th>
              <th style="width: 12%">Total Cost</th>
            </tr>
          </thead>
          <tbody>
            ${travellers.length === 0 ? `
              <tr>
                <td colspan="10">No travellers</td>
              </tr>
            ` : travellers.map((traveller, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${(traveller.first_name || 'N/A') + ' ' + (traveller.last_name || 'N/A')}</td>
                <td>${applicationData.countryName || 'N/A'} - ${applicationData.typeOfVisa || 'N/A'}</td>
                <td>${formatCurrency(applicationFeesPerTraveller)}</td>
                <td>${formatCurrency(serviceChargesPerTraveller)}</td>
                <td>${formatCurrency(odmvFeePerTraveller)}</td>
                <td>${formatCurrency(premiumLoungeFeePerTraveller)}</td>
                <td>${formatCurrency(embassyFeePerTraveller + vfsFeePerTraveller + courierFeePerTraveller)}</td>
                <td>${formatCurrency(gstPerTraveller)}</td>
                <td>${formatCurrency(totalPerTraveller)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="section-title">Cost Breakdown</div>
        <div class="cost-breakdown">
          <p>Application Fees: ${formatCurrency(applicationFeesPerTraveller)}</p>
          <p>Service Charges: ${formatCurrency(serviceChargesPerTraveller)}</p>
          <p>ODMV Fee: ${formatCurrency(odmvFeePerTraveller)}</p>
          <p>Premium Lounge Fee: ${formatCurrency(premiumLoungeFeePerTraveller)}</p>
          <p>Embassy Fee: ${formatCurrency(embassyFeePerTraveller)}</p>
          <p>VFS Fee: ${formatCurrency(vfsFeePerTraveller)}</p>
          <p>Courier Fee: ${formatCurrency(courierFeePerTraveller)}</p>
          <p>GST @${applicationData.gstPercent || 0}% on Service Charges: ${formatCurrency(gstPerTraveller)}</p>
          <hr class="divider">
          <p class="bold">Total Cost per Traveller: ${formatCurrency(totalPerTraveller)}</p>
          <p>No. of Travellers: ${noOfTravellers}</p>
          <hr class="divider">
          <p class="bold">Gross Total: ${formatCurrency(grandTotal)}</p>
          <p class="rightside">${numberToWords(grandTotal)}</p>
        </div>

        <div class="signature">
          <p>Digitally Signed by URBANE TRAVEL LLP</p>
          ${signatureBase64 ? `<img src="${signatureBase64}" alt="Digital Signature" />` : '<p>Signature not available</p>'}
        </div>

        <div class="footer">
          <p>Place of Supply: Maharashtra</p>
          <p>For URBANE TRAVEL LLP</p>
          <p>Cheque: All cheques should drawn in favour of URBANE TRAVEL LLP and crossed A/C Payee</p>
          <p>HDFC BANK A/C NO. 50200057101592, IFSC CODE-HDFC0004817, SWIFT CODE-HDFCINBB</p>
          <p>OUTSTANDINGS: We reserve the right to charge interest @ 24% per annum on all outstanding overdue account.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-accelerated-2d-canvas', '--disable-gpu'],
      timeout: 30000,
    });
    const page = await browser.newPage();

    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', error => console.error('PAGE ERROR:', error.message));
    page.on('error', error => console.error('BROWSER ERROR:', error.message));

    await page.setContent(htmlContent, { waitUntil: 'networkidle0', timeout: 30000 });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '10px', right: '10px', bottom: '10px', left: '10px' },
      printBackground: true,
      scale: 1.0,
      preferCSSPageSize: true,
      dpi: 300,
    });

    if (!pdfBuffer || pdfBuffer.length === 0) {
      console.error('generateInvoicePDF: Generated PDF buffer is empty or invalid');
      throw new Error('Failed to generate a valid PDF');
    }

    console.log(`generateInvoicePDF: PDF generated successfully, size: ${pdfBuffer.length} bytes`);
    return pdfBuffer;
  } catch (error) {
    console.error(`generateInvoicePDF: Error generating PDF: ${error.message}`);
    throw error;
  } finally {
    if (browser) await browser.close().catch(err => console.error('generateInvoicePDF: Error closing browser:', err.message));
  }
};
const downloadInvoice = async (req, res) => {
  const { fileName } = req.params;
  const filePath = path.join(__dirname, '../../../../Uploads/invoices', fileName);

  try {
    await fs.access(filePath);
    const pdfBuffer = await fs.readFile(filePath);
    console.log(`downloadInvoice: Serving file ${fileName}, size: ${pdfBuffer.length} bytes`);

    // Validate PDF signature
    const pdfSignature = pdfBuffer.toString('utf8', 0, 5);
    if (pdfSignature !== '%PDF-') {
      console.error(`downloadInvoice: Invalid PDF signature for ${fileName}: ${pdfSignature}`);
      throw new Error('Invalid PDF file');
    }

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Content-Length': pdfBuffer.length.toString(),
    });

    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error(`downloadInvoice: Error serving file ${fileName}: ${error.message}`);
    res.removeHeader('Content-Type');
    res.set('Content-Type', 'application/json');
    return res.status(404).json({ error: 'File not found or invalid' });
  }
};
module.exports = { generateInvoicePDF, sendInvoiceEmail ,downloadInvoice};