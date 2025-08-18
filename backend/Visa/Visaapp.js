const express = require('express');
// const visaRoutes = require('./routes/visaRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const verifyToken = require('../middlewares/verifyToken');
const router = express.Router();
const app = express();

console.log('Defining routes for visaRoutes.js');

// Visa routes
// router.use('/', visaRoutes); // /api/visas, /api/visas/:country
router.use('/', verifyToken, applicationRoutes); // /api/applications/submit
// /api/razorpay/order, /api/razorpay/verify, /api/razorpay/status/:applicationId

// Log routes
console.log('Routes defined:', router.stack.map(layer => layer.route?.path));

module.exports = router;