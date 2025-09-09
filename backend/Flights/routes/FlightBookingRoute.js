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
const { downloadCsv, sendCsvEmail, getUserBookings, getUserImportBookings, getProjectsBookings, getUserBookingBySearchId} = require('../controllers/FlightBookingController');
const { getProjects } = require('../../controllers/CooperateController');

router.get('/bookings/:userType/:userId', getUserBookings);
router.get('/bookings/:userType/:userId/:searchRequestId', getUserBookingBySearchId);
router.get('/bookings/:userType/:userId/:productionId/:corperateProjectId', getProjectsBookings);
router.get('/importbookings/:userType/:userId', getUserImportBookings);
router.post('/bookings/:userType/:userId/download-csv', downloadCsv);
router.post('/bookings/:userType/:userId/send-csv-email', sendCsvEmail);

module.exports = router;