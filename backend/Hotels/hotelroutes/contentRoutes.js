const express = require('express');
const router = express.Router();
const { getHotelContent } = require('../HotelContollers/contentController');

router.get('/hotel-content', getHotelContent);

module.exports = router;