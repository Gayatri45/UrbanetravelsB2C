const express = require('express');
const availabilityRoutes = require('./hotelroutes/availabilityRoutes');
const bookingRoutes = require('./hotelroutes/bookingRoutes');
const contentRoutes = require('./hotelroutes/contentRoutes');
const pdfRoutes = require('./hotelroutes/pdfRoutes');

const router = express.Router();

console.log('Defining routes for hotelapp.js');

// Mount hotel routes under /hotels
router.use('/hotels', availabilityRoutes); 
router.use('/hotels', bookingRoutes);
router.use('/hotels', contentRoutes);
router.use('/hotels', pdfRoutes);

module.exports = router;
