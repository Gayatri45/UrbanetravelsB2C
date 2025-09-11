// const express = require('express');
// const router = express.Router();
// const { getAgentBookings } = require('../controllers/FlightBookingController');
// const { downloadCsv, sendCsvEmail } = require('../controllers/BookingCsv');

// router.get('/agent/:agentId/bookings', getAgentBookings);
// router.post('/agent/:agentId/bookings/csv/download', downloadCsv);
// router.post('/agent/:agentId/bookings/csv/email', sendCsvEmail);

// module.exports = router;


const express = require('express');
const router = express.Router();
const { downloadCsv, sendCsvEmail, getUserBookings, getUserImportBookings, getProjectsBookings, getUserBookingBySearchId, sendFlightInvoicePDF, sendFlightInvoicePDFToClient} = require('../controllers/FlightBookingController');
const { getProjects } = require('../../controllers/CooperateController');

const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure upload dir exists
const uploadPath = path.join(process.env.HOME || process.env.USERPROFILE, "Documents/uploads");
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`),
});

const upload = multer({ storage });
 
router.get('/bookings/:userType/:userId', getUserBookings);
router.get('/bookings/:userType/:userId/:searchRequestId', getUserBookingBySearchId);
router.get('/bookings/:userType/:userId/:productionId/:corperateProjectId', getProjectsBookings);
router.get('/importbookings/:userType/:userId', getUserImportBookings);
router.post('/bookings/:userType/:userId/download-csv', downloadCsv);
router.post('/bookings/:userType/:userId/send-csv-email', sendCsvEmail);
router.post('/bookings/:userType/:userId/sendFlightInvoice',  upload.single("pdf"), sendFlightInvoicePDF); // <-- Updated
router.post('/bookings/:userType/:userId/:email/sendFlightInvoiceToClient',  upload.single("pdf"), sendFlightInvoicePDFToClient); // <-- Updated

module.exports = router;

