const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');

const createUser = async ({ name, email }) => {
  try {
    const [result] = await pool.execute(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [name.trim(), email.trim().toLowerCase()]
    );

    const [rows] = await pool.execute(
      'SELECT id, name, email, created_at AS createdAt FROM users WHERE id = ?',
      [result.insertId]
    );

    return rows[0];
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'email already exists');
    }

    throw error;
  }
};

const getUserBookings = async (userId) => {
  if (!Number.isInteger(userId) || userId < 1) {
    throw new ApiError(400, 'user id must be a positive integer');
  }

  const [userRows] = await pool.execute(
    'SELECT id, name, email FROM users WHERE id = ?',
    [userId]
  );

  if (!userRows.length) {
    throw new ApiError(404, 'user not found');
  }

  const [rows] = await pool.execute(
    `SELECT
      b.id,
      b.booking_code AS bookingCode,
      b.ticket_count AS ticketCount,
      b.booking_date AS bookingDate,
      e.id AS eventId,
      e.title AS eventTitle,
      e.description AS eventDescription,
      e.event_date AS eventDate
    FROM bookings b
    INNER JOIN events e ON e.id = b.event_id
    WHERE b.user_id = ?
    ORDER BY b.booking_date DESC`,
    [userId]
  );

  return {
    user: userRows[0],
    bookings: rows
  };
};

module.exports = {
  createUser,
  getUserBookings
};
