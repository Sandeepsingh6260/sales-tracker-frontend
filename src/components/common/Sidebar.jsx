import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // adjust to your auth hook
import { LogOut, User, Users, Briefcase, DollarSign, Target, BarChart3, Menu } from 'lucide-react';

export default function Sidebar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth(); // get logged-in user from your auth context

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <BarChart3 size={20} /> },
    { path: '/users', label: 'Users', icon: <Users size={20} /> },
    { path: '/leads', label: 'Leads', icon: <User size={20} /> },
    { path: '/deals', label: 'Deals', icon: <Briefcase size={20} /> },
    { path: '/sales', label: 'Sales', icon: <DollarSign size={20} /> },
    { path: '/targets', label: 'Targets', icon: <Target size={20} /> },
    { path: '/reports', label: 'Reports', icon: <BarChart3 size={20} /> },
  ];

  return (
    <div className="h-screen w-64 bg-gray-900 text-white flex flex-col fixed left-0 top-0">
      {/* Logo / Brand */}
      <div className="p-4 text-xl font-bold border-b border-gray-700">SalesTracker</div>

      {/* Profile Section */}
      <div className="p-4 border-b border-gray-700 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
          <span className="text-white font-bold">{user?.name?.charAt(0) || 'U'}</span>
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium">{user?.name || 'User'}</p>
          <p className="text-xs text-gray-400 truncate">{user?.email || 'user@example.com'}</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 text-sm transition ${
                isActive ? 'bg-gray-800 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout Button at bottom */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white rounded-lg transition"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
}