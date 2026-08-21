import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const TopBar = ({ title, showBack = true, onBack }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 py-2.5 pt-[max(10px,env(safe-area-inset-top))] flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-2">
        {showBack && !isAuthPage && location.pathname !== '/profile' && (
          <button
            onClick={handleBack}
            className="p-1.5 -ml-1 text-slate-600 hover:text-slate-900 active:bg-slate-100 rounded-xl transition"
            title="Go back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        <div className="flex items-center gap-2" onClick={() => !isAuthPage && navigate('/profile')}>
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-300">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-tight text-slate-900 leading-tight font-heading">
              BHAVISHYA
            </h1>
            <p className="text-[9px] font-semibold text-indigo-600 tracking-wide uppercase">
              Discover Today. Build Tomorrow.
            </p>
          </div>
        </div>
      </div>

      {user && !isAuthPage && (
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full bg-slate-50 border border-slate-100">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-400 text-white flex items-center justify-center text-[10px] font-bold">
              {user.name ? user.name[0].toUpperCase() : 'S'}
            </div>
            <span className="text-xs font-semibold text-slate-700 max-w-[70px] truncate">
              {user.name || 'Student'}
            </span>
          </div>
          <button
            onClick={logout}
            className="p-2 text-slate-400 hover:text-rose-600 active:bg-rose-50 rounded-xl transition"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}
    </header>
  );
};
