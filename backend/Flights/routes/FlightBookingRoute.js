const express = require('express');
const router = express.Router();
const { getAgentBookings } = require('../controllers/FlightBookingController');
const { downloadCsv, sendCsvEmail } = require('../controllers/BookingCsv');

router.get('/agent/:agentId/bookings', getAgentBookings);
router.post('/agent/:agentId/bookings/csv/download', downloadCsv);
router.post('/agent/:agentId/bookings/csv/email', sendCsvEmail);

module.exports = router;