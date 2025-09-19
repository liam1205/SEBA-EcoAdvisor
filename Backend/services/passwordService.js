const crypto = require('crypto');

function generateSecurePassword(length = 16) {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*=+?';
  const charsetLength = charset.length;
  let password = '';

  const randomBytes = crypto.randomBytes(length);

  for (let i = 0; i < length; i++) {
    const index = randomBytes[i] % charsetLength;
    password += charset[index];
  }

  return password;
}

module.exports = { generateSecurePassword };