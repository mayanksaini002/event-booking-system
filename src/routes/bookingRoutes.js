const express = require('express');

const bookingController = require('../controllers/bookingController');
const asyncHandler = require('../utils/asyncHandler');
const { validateCreateBooking } = require('../middleware/validateRequest');

const router = express.Router();

router.post('/', validateCreateBooking, asyncHandler(bookingController.createBooking));

module.exports = router;
