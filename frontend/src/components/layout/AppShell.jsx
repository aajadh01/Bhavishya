import React from 'react';
import { TopBar } from './TopBar';
import { JourneyStepper } from './JourneyStepper';
import { BottomNav } from './BottomNav';
import { useAuth } from '../../context/AuthContext';

export const AppShell = ({
  children,
  showStepper = true,
  showBottomNav = true,
  showTopBar = true,
  title
}) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen min-h-[100dvh] bg-slate-100 sm:bg-slate-200/80 flex items-center justify-center p-0 sm:py-6">
      <div className="w-full max-w-md bg-white sm:rounded-3xl sm:shadow-2xl overflow-hidden min-h-screen min-h-[100dvh] sm:min-h-[840px] flex flex-col relative sm:border sm:border-slate-200/70">
        {showTopBar && <TopBar title={title} />}
        {user && showStepper && <JourneyStepper />}

        <main className="flex-1 overflow-y-auto bg-slate-50 flex flex-col">
          {children}
        </main>

        {user && showBottomNav && <BottomNav />}
      </div>
    </div>
  );
};
