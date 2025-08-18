
const express = require('express');
const router = express.Router();
const { generateBookingPDF } = require('../HotelContollers/pdfController');

router.post('/generate-pdf', generateBookingPDF);

module.exports = router;
