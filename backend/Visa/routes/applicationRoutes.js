const express = require('express');
const router = express.Router();
const verifyToken = require('../../middlewares/verifyToken');
const {
  submitApplication,
  getAgentInquiries,
  acceptRejectRequestLog,
  getAgentApplications,
  updateInquiry,

  getAgentTravellers,
  generateInvoice,

} = require('../controllers/VisaApplicationController');
const { downloadInvoice} = require('../controllers/generateReceiptPDF');

// Apply JWT authentication to all routes
router.use(verifyToken);

// Visa Application Routes
router.post('/applications/visa-travellers', submitApplication);
router.get('/inquiries', getAgentInquiries);
router.post('/request-log/:inquiryId', acceptRejectRequestLog);
router.get('/applications', getAgentApplications);
router.put('/inquiries/:inquiryId', updateInquiry);
router.post('/generate-invoice', generateInvoice);
router.get('/download-invoice/:fileName', downloadInvoice)
router.get('/travellers', getAgentTravellers);

module.exports = router;