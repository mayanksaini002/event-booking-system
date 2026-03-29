const crypto = require('crypto');

const generateBookingCode = () => {
  return `BKG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

module.exports = { generateBookingCode };
