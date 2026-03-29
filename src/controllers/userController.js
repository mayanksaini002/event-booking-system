const userService = require('../services/userService');

const createUser = async (req, res) => {
  const user = await userService.createUser(req.body);

  res.status(201).json({
    success: true,
    data: user
  });
};

const getUserBookings = async (req, res) => {
  const bookings = await userService.getUserBookings(Number(req.params.id));

  res.status(200).json({
    success: true,
    data: bookings
  });
};

module.exports = {
  createUser,
  getUserBookings
};
