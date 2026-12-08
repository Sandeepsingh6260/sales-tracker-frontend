import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon, LogOut, Menu } from 'lucide-react';

export default function Navbar({ setMobileOpen }) {
  const { logout } = useAuth();
  const { darkMode, setDarkMode } = useTheme();

  return (
    <nav className="bg-[#0B101E]/90 backdrop-blur-md border-b border-white/10 fixed top-0 right-0 left-0 lg:left-64 z-10">
      <div className="px-5 py-3.5 flex justify-between items-center">
        <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setMobileOpen(true)}>
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center space-x-3 ml-auto">
          <button 
            onClick={() => setDarkMode(!darkMode)} 
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition"
            title="Toggle theme appearance"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-cyan-400" />}
          </button>
          <button 
            onClick={logout} 
            className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/30 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  );
}