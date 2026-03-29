const express = require('express');

const userController = require('../controllers/userController');
const asyncHandler = require('../utils/asyncHandler');
const { validateCreateUser } = require('../middleware/validateRequest');

const router = express.Router();

router.post('/', validateCreateUser, asyncHandler(userController.createUser));
router.get('/:id/bookings', asyncHandler(userController.getUserBookings));

module.exports = router;
