const express = require('express');
const router = express.Router();
const { getHotelAvailability, getHotelAvailabilityByCode } = require('../HotelContollers/availabilityController');

router.post('/hotel-availability', getHotelAvailability);
router.post('/hotel-availability-by-code/:hotelCode', getHotelAvailabilityByCode);

module.exports = router;