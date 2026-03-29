const bookingService = require('../services/bookingService');

const createBooking = async (req, res) => {
  const booking = await bookingService.createBooking(req.body);

  res.status(201).json({
    success: true,
    data: booking
  });
};

module.exports = {
  createBooking
};
