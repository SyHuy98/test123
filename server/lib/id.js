const crypto = require('crypto');

/**
 * Tạo UUID unique cho entities
 */
function generateId(prefix = '') {
  const uuid = crypto.randomUUID();
  return prefix ? `${prefix}_${uuid.split('-')[0]}` : uuid;
}

module.exports = { generateId };
