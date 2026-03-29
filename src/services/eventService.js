const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');

const listUpcomingEvents = async () => {
  const [rows] = await pool.execute(
    `SELECT
      id,
      title,
      description,
      event_date AS date,
      total_capacity AS totalCapacity,
      remaining_tickets AS remainingTickets,
      created_at AS createdAt
    FROM events
    WHERE event_date >= NOW()
    ORDER BY event_date ASC`
  );

  return rows;
};

const createEvent = async ({ title, description = null, date, totalCapacity }) => {
  const eventDate = new Date(date);

  if (eventDate <= new Date()) {
    throw new ApiError(400, 'event date must be in the future');
  }

  const [result] = await pool.execute(
    `INSERT INTO events (title, description, event_date, total_capacity, remaining_tickets)
    VALUES (?, ?, ?, ?, ?)`,
    [title.trim(), description, eventDate, totalCapacity, totalCapacity]
  );

  const [rows] = await pool.execute(
    `SELECT
      id,
      title,
      description,
      event_date AS date,
      total_capacity AS totalCapacity,
      remaining_tickets AS remainingTickets,
      created_at AS createdAt
    FROM events
    WHERE id = ?`,
    [result.insertId]
  );

  return rows[0];
};

const markAttendance = async (eventId, bookingCode) => {
  if (!Number.isInteger(eventId) || eventId < 1) {
    throw new ApiError(400, 'event id must be a positive integer');
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [bookingRows] = await connection.execute(
      `SELECT
        b.id,
        b.user_id AS userId,
        b.event_id AS eventId,
        b.ticket_count AS ticketCount,
        b.booking_code AS bookingCode,
        u.name AS userName,
        u.email AS userEmail
      FROM bookings b
      INNER JOIN users u ON u.id = b.user_id
      WHERE b.event_id = ? AND b.booking_code = ?
      FOR UPDATE`,
      [eventId, bookingCode.trim()]
    );

    if (!bookingRows.length) {
      throw new ApiError(404, 'booking code not found for this event');
    }

    const booking = bookingRows[0];

    const [attendanceRows] = await connection.execute(
      'SELECT id FROM event_attendance WHERE booking_id = ? LIMIT 1',
      [booking.id]
    );

    if (attendanceRows.length) {
      throw new ApiError(409, 'attendance already marked for this booking');
    }

    await connection.execute(
      `INSERT INTO event_attendance (booking_id, user_id, event_id, entry_time, scanned_code, checked_in_tickets)
      VALUES (?, ?, ?, NOW(), ?, ?)`,
      [booking.id, booking.userId, eventId, booking.bookingCode, booking.ticketCount]
    );

    await connection.commit();

    return {
      eventId,
      bookingCode: booking.bookingCode,
      ticketCount: booking.ticketCount,
      attendee: {
        userId: booking.userId,
        name: booking.userName,
        email: booking.userEmail
      },
      entryTime: new Date().toISOString()
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  listUpcomingEvents,
  createEvent,
  markAttendance
};
