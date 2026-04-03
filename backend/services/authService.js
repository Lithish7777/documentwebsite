const pool = require('../config/database');
const bcryptjs = require('bcryptjs');
const { generateToken } = require('../config/jwt');
const { validateEmail, validatePassword } = require('../utils/validators');
const { v4: uuidv4 } = require('uuid');

class AuthService {
  async register(email, password, role, fullName, organizationName = null) {
    try {
      if (!validateEmail(email)) throw new Error('Invalid email format');
      if (!validatePassword(password)) throw new Error('Password must be 8+ chars with uppercase and number');
      
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length > 0) throw new Error('Email already registered');
      
      const passwordHash = await bcryptjs.hash(password, 10);
      const uuid = uuidv4();
      
      const result = await pool.query(
        `INSERT INTO users (uuid, email, password_hash, role, full_name, organization_name, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, true)
        RETURNING id, uuid, email, role, full_name`,
        [uuid, email, passwordHash, role, fullName, organizationName]
      );
      
      const user = result.rows[0];
      const token = generateToken({ id: user.id, uuid: user.uuid, email: user.email, role: user.role });
      
      return { user, token };
    } catch (error) {
      throw error;
    }
  }

  async login(email, password) {
    try {
      const result = await pool.query('SELECT * FROM users WHERE email = $1 AND is_active = true', [email]);
      if (result.rows.length === 0) throw new Error('Invalid credentials');
      
      const user = result.rows[0];
      const isValid = await bcryptjs.compare(password, user.password_hash);
      
      if (!isValid) throw new Error('Invalid credentials');
      
      const token = generateToken({ id: user.id, uuid: user.uuid, email: user.email, role: user.role });
      return { user: { id: user.id, email: user.email, role: user.role, fullName: user.full_name }, token };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new AuthService();
