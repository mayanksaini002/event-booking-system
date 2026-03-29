const ApiError = require('../utils/ApiError');

const isPositiveInteger = (value) => Number.isInteger(value) && value > 0;

const validateCreateUser = (req, res, next) => {
  const { name, email } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    return next(new ApiError(400, 'name is required'));
  }

  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return next(new ApiError(400, 'valid email is required'));
  }

  next();
};

const validateCreateEvent = (req, res, next) => {
  const { title, date, totalCapacity, description } = req.body;

  if (!title || typeof title !== 'string' || !title.trim()) {
    return next(new ApiError(400, 'title is required'));
  }

  if (!date || Number.isNaN(Date.parse(date))) {
    return next(new ApiError(400, 'valid date is required'));
  }

  if (!isPositiveInteger(totalCapacity)) {
    return next(new ApiError(400, 'totalCapacity must be a positive integer'));
  }

  if (description !== undefined && typeof description !== 'string') {
    return next(new ApiError(400, 'description must be a string'));
  }

  next();
};

const validateCreateBooking = (req, res, next) => {
  const { userId, eventId, ticketCount } = req.body;

  if (!isPositiveInteger(userId)) {
    return next(new ApiError(400, 'userId must be a positive integer'));
  }

  if (!isPositiveInteger(eventId)) {
    return next(new ApiError(400, 'eventId must be a positive integer'));
  }

  if (ticketCount !== undefined && !isPositiveInteger(ticketCount)) {
    return next(new ApiError(400, 'ticketCount must be a positive integer'));
  }

  next();
};

const validateAttendance = (req, res, next) => {
  const { bookingCode } = req.body;

  if (!bookingCode || typeof bookingCode !== 'string' || !bookingCode.trim()) {
    return next(new ApiError(400, 'bookingCode is required'));
  }

  next();
};

module.exports = {
  validateCreateUser,
  validateCreateEvent,
  validateCreateBooking,
  validateAttendance
};
