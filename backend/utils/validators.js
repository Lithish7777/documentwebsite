const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};
const validatePassword = (password) => {
  return password.length >= 8 && /[A-Z]/.test(password) && /\d/.test(password);
};
const validateFile = (file) => {
  const maxSize = parseInt(process.env.MAX_FILE_SIZE || 10485760, 10);
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
  if (file.size > maxSize) return { valid: false, error: 'File too large' };
  if (!allowedTypes.includes(file.mimetype)) return { valid: false, error: 'Invalid file type' };
  return { valid: true };
};
module.exports = { validateEmail, validatePassword, validateFile };
