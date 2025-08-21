const express = require('express');
const VisaController = require('../controllers/VisaController');

const router = express.Router();

// VisaCountry Routes
router.get('/countries', VisaController.getAllCountries);
router.get('/visa-types', VisaController.getAllVisaTypes);

module.exports = router;