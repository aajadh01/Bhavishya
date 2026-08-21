import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Compass, BookOpen, MessageSquare, Award, Flame } from 'lucide-react';
import { useJourney } from '../../context/JourneyContext';

export const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { journey } = useJourney();

  const navItems = [
    { label: 'Journey', icon: Flame, path: '/profile' },
    { label: 'Careers', icon: Compass, path: '/careers' },
    { label: 'Roadmap', icon: BookOpen, path: '/roadmap' },
    { label: 'AI Mentor', icon: MessageSquare, path: '/mentor' },
    { label: 'Report', icon: Award, path: '/report' }
  ];

  return (
    <nav className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-100 px-2 py-1.5 pb-[max(8px,env(safe-area-inset-bottom))] flex items-center justify-around shadow-lg">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;

        return (
          <button
            key={item.label}
            type="button"
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all duration-150 min-w-[56px] select-none ${
              isActive
                ? 'text-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-800 active:scale-95'
            }`}
          >
            <div className="relative">
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
            </div>
            <span className="text-[10px] mt-0.5 font-medium">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
