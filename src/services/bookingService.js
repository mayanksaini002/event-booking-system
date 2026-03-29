const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');
const { generateBookingCode } = require('../utils/bookingCode');

const createBooking = async ({ userId, eventId, ticketCount = 1 }) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [userRows] = await connection.execute(
      'SELECT id, name, email FROM users WHERE id = ? LIMIT 1',
      [userId]
    );

    if (!userRows.length) {
      throw new ApiError(404, 'user not found');
    }

    const [eventRows] = await connection.execute(
      `SELECT
        id,
        title,
        event_date AS eventDate,
        total_capacity AS totalCapacity,
        remaining_tickets AS remainingTickets
      FROM events
      WHERE id = ?
      FOR UPDATE`,
      [eventId]
    );

    if (!eventRows.length) {
      throw new ApiError(404, 'event not found');
    }

    const event = eventRows[0];

    if (new Date(event.eventDate) < new Date()) {
      throw new ApiError(400, 'cannot book tickets for past events');
    }

    if (event.remainingTickets < ticketCount) {
      throw new ApiError(409, 'not enough tickets available');
    }

    let bookingCode = generateBookingCode();
    let isUnique = false;

    while (!isUnique) {
      const [existingBooking] = await connection.execute(
        'SELECT id FROM bookings WHERE booking_code = ? LIMIT 1',
        [bookingCode]
      );

      if (!existingBooking.length) {
        isUnique = true;
      } else {
        bookingCode = generateBookingCode();
      }
    }

    const [bookingResult] = await connection.execute(
      `INSERT INTO bookings (user_id, event_id, ticket_count, booking_code, booking_date)
      VALUES (?, ?, ?, ?, NOW())`,
      [userId, eventId, ticketCount, bookingCode]
    );

    await connection.execute(
      'UPDATE events SET remaining_tickets = remaining_tickets - ? WHERE id = ?',
      [ticketCount, eventId]
    );

    await connection.commit();

    const [bookingRows] = await pool.execute(
      `SELECT
        b.id,
        b.booking_code AS bookingCode,
        b.ticket_count AS ticketCount,
        b.booking_date AS bookingDate,
        u.id AS userId,
        u.name AS userName,
        u.email AS userEmail,
        e.id AS eventId,
        e.title AS eventTitle,
        e.remaining_tickets AS remainingTickets
      FROM bookings b
      INNER JOIN users u ON u.id = b.user_id
      INNER JOIN events e ON e.id = b.event_id
      WHERE b.id = ?`,
      [bookingResult.insertId]
    );

    return bookingRows[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  createBooking
};
