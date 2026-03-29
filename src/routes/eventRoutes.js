const express = require('express');

const eventController = require('../controllers/eventController');
const asyncHandler = require('../utils/asyncHandler');
const { validateAttendance, validateCreateEvent } = require('../middleware/validateRequest');

const router = express.Router();

router.get('/', asyncHandler(eventController.listUpcomingEvents));
router.post('/', validateCreateEvent, asyncHandler(eventController.createEvent));
router.post('/:id/attendance', validateAttendance, asyncHandler(eventController.markAttendance));

module.exports = router;
