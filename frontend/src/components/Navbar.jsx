import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Shield } from 'lucide-react';

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };
  
  return (
    <nav className="fixed top-0 w-full z-50 glass-nav shadow-lg">
      <div className="flex justify-between items-center max-w-7xl mx-auto px-6 py-4">
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => navigate(user ? `/dashboard/${user.role}` : '/')}
        >
          <div className="bg-cyan-500/20 p-2 rounded-lg group-hover:bg-cyan-500/30 transition-colors">
            <Shield className="text-cyan-400 group-hover:text-cyan-300" size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Doc<span className="glow-text-cyan">Verify</span>
          </h1>
        </div>
        
        {user && (
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-sm font-semibold text-gray-200">{user.email}</span>
              <span className="text-xs uppercase tracking-wider text-cyan-400 font-bold">{user.role}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 px-4 py-2 rounded-lg transition-all"
            >
              <LogOut size={16} /> <span className="font-semibold">Logout</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
