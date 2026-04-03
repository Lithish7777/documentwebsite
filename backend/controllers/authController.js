const authService = require('../services/authService');

const register = async (req, res, next) => {
  try {
    const { email, password, role, fullName, organizationName } = req.body;
    if (!email || !password || !role || !fullName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const result = await authService.register(email, password, role, fullName, organizationName);
    res.status(201).json({ success: true, user: result.user, token: result.token });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    const result = await authService.login(email, password);
    res.status(200).json({ success: true, user: result.user, token: result.token });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login };
