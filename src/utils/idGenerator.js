const crypto = require('crypto');

function generateId(prefix = '') {
  const time = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}${time}${rand}`;
}

module.exports = { generateId };
