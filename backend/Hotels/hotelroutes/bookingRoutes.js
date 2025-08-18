const express = require('express');
const router = express.Router();
const verifyToken = require('../../middlewares/verifyToken');
const { createBooking, cancelBooking, updateBooking } = require('../HotelContollers/bookingController');
const { getGroupBookings, getGroups, manageGroups, getCustomers, getAllBookings, getBooking } = require('../HotelContollers/hotelAgentController');


// Apply JWT authentication to all routes
router.use(verifyToken);

// Create a new booking
router.post('/book', createBooking);

// Get all bookings for authenticated user
router.get('/bookings', getAllBookings);

// Get customer data
router.get('/customers', getCustomers);

// Routes for HotelBedAgents
router.get('/group/:group_id', getGroupBookings); // Get bookings by group_id
router.get('/customer-groups', getGroups); // Get all groups
router.post('/customer-groups', manageGroups); // Manage groups (create, update, delete)

// Routes for specific booking_id operations
router
  .route('/bookings/:booking_id')
  .get(getBooking) // Get single booking
  .put(updateBooking) // Update booking
  .delete(cancelBooking); // Cancel booking



module.exports = router;