const crypto = require('crypto');
const generateSHA256 = (data) => {
  return crypto.createHash('sha256').update(data).digest('hex');
};
const hashFile = (fileBuffer) => {
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
};
module.exports = { generateSHA256, hashFile };
