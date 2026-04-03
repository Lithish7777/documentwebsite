import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { motion } from 'framer-motion';
import { ShieldCheck, User, Lock, Mail, Building } from 'lucide-react';

export default function RegisterPage({ setUser }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '', role: 'citizen', fullName: '', organizationName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await authAPI.register(formData);
      const { token, user } = response.data;
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      
      if (user.role === 'citizen') navigate('/dashboard/citizen');
      else if (user.role === 'agency') navigate('/dashboard/agency');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center justify-center min-h-[80vh]"
    >
      <div className="glass-panel p-8 rounded-2xl w-full max-w-md">
        <div className="flex justify-center mb-4">
           <div className="bg-emerald-500/10 p-4 rounded-full border border-emerald-500/20">
              <ShieldCheck className="text-emerald-400" size={32} />
           </div>
        </div>
        <h1 className="text-2xl font-bold text-center mb-6 text-white">Initialize Account</h1>
        
        {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-sm">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex bg-white/5 rounded-lg p-1 mb-4 border border-white/10">
            <button
              type="button"
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${formData.role === 'citizen' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setFormData({...formData, role: 'citizen'})}
            >
              Citizen
            </button>
            <button
              type="button"
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${formData.role === 'agency' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setFormData({...formData, role: 'agency'})}
            >
              Agency
            </button>
          </div>

          <div className="relative">
            <User className="absolute left-3 top-3 text-gray-400" size={18} />
            <input type="text" name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} className="input-field w-full rounded-lg pl-10 pr-4 py-2" required />
          </div>

          <div className="relative">
            <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
            <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} className="input-field w-full rounded-lg pl-10 pr-4 py-2" required />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
            <input type="password" name="password" placeholder="Password (8+ chars, 1 uppercase, 1 num)" value={formData.password} onChange={handleChange} className="input-field w-full rounded-lg pl-10 pr-4 py-2" required />
          </div>

          {formData.role === 'agency' && (
            <div className="relative">
              <Building className="absolute left-3 top-3 text-gray-400" size={18} />
              <input type="text" name="organizationName" placeholder="Organization Name" value={formData.organizationName} onChange={handleChange} className="input-field w-full rounded-lg pl-10 pr-4 py-2" required={formData.role === 'agency'} />
            </div>
          )}

          <button type="submit" disabled={loading} className="primary-btn w-full py-2.5 rounded-lg mt-4 disabled:opacity-50">
            {loading ? 'Processing...' : 'Register'}
          </button>
        </form>
        <p className="text-center mt-6 text-sm text-gray-400">
          Already verified? <a href="/login" className="text-emerald-400 hover:text-emerald-300 font-medium">Login</a>
        </p>
      </div>
    </motion.div>
  );
}
