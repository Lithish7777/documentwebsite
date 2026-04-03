const supabase = require('../config/supabaseClient');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

class UserController {
  
  // Insert a new user into Supabase
  async createUser(req, res) {
    try {
      const { email, password, full_name, organization_name, role } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      // Hash the password securely
      const password_hash = await bcrypt.hash(password, 10);
      const uuid = uuidv4();

      // Insert using official Supabase client
      const { data, error } = await supabase
        .from('users')
        .insert([{
          uuid,
          email,
          password_hash,
          full_name,
          organization_name,
          role: role || 'user',
          is_active: true
        }])
        .select('id, uuid, email, full_name, organization_name, role, is_active, created_at')
        .single();

      if (error) {
        // Check if unique violation
        if (error.code === '23505') {
          return res.status(400).json({ error: 'Email already registered' });
        }
        throw error;
      }

      res.status(201).json({
        message: 'User created successfully in Supabase',
        user: data
      });

    } catch (err) {
      console.error('Error creating user:', err.message);
      res.status(500).json({ error: 'Failed to create user securely' });
    }
  }

  // Fetch all users from Supabase
  async getUsers(req, res) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, uuid, email, full_name, organization_name, role, is_active, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;

      res.status(200).json({
        message: 'Users fetched from Supabase successfully',
        count: data.length,
        users: data
      });
    } catch (err) {
      console.error('Error fetching users:', err.message);
      res.status(500).json({ error: 'Failed to fetch users securely' });
    }
  }
}

module.exports = new UserController();
