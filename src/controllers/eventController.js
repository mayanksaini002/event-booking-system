const eventService = require('../services/eventService');

const listUpcomingEvents = async (req, res) => {
  const events = await eventService.listUpcomingEvents();

  res.status(200).json({
    success: true,
    data: events
  });
};

const createEvent = async (req, res) => {
  const event = await eventService.createEvent(req.body);

  res.status(201).json({
    success: true,
    data: event
  });
};

const markAttendance = async (req, res) => {
  const result = await eventService.markAttendance(Number(req.params.id), req.body.bookingCode);

  res.status(200).json({
    success: true,
    data: result
  });
};

module.exports = {
  listUpcomingEvents,
  createEvent,
  markAttendance
};
