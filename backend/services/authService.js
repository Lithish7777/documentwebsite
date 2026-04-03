const supabase = require('../config/supabaseClient');
const bcryptjs = require('bcryptjs');
const { generateToken } = require('../config/jwt');
const { validateEmail, validatePassword } = require('../utils/validators');
const { v4: uuidv4 } = require('uuid');

class AuthService {
  async register(email, password, role, fullName, organizationName = null) {
    try {
      if (!validateEmail(email)) throw new Error('Invalid email format');
      if (!validatePassword(password)) throw new Error('Password must be 8+ chars with uppercase and number');
      
      // Check existing email
      const { data: existing } = await supabase
        .from('users')
        .select('id')
        .eq('email', email);
        
      if (existing && existing.length > 0) throw new Error('Email already registered');
      
      const password_hash = await bcryptjs.hash(password, 10);
      const uuid = uuidv4();
      
      const { data: result, error } = await supabase
        .from('users')
        .insert([{
          uuid,
          email,
          password_hash,
          role,
          full_name: fullName,
          organization_name: organizationName,
          is_active: true
        }])
        .select('id, uuid, email, role, full_name')
        .single();
        
      if (error) throw new Error(error.message);
      
      const user = result;
      const token = generateToken({ id: user.id, uuid: user.uuid, email: user.email, role: user.role });
      
      return { user, token };
    } catch (error) {
      throw error;
    }
  }

  async login(email, password) {
    try {
      const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .eq('is_active', true)
        .limit(1);
        
      if (error) throw new Error(error.message);
      if (!users || users.length === 0) throw new Error('Invalid credentials');
      
      const user = users[0];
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
