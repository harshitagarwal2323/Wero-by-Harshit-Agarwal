import React from 'react';
import { ViewType } from '../types';
import { Plus, Compass, User, Home, PlusCircle, Search, Megaphone, ShieldAlert, MessageSquare } from 'lucide-react';

interface NavbarProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  setPortalType: (type: 'citizen' | 'authority') => void;
}

export default function Navbar({ currentView, setView, setPortalType }: NavbarProps) {
  const navItems = [
    { id: 'home', label: 'Home', pill: false },
    { id: 'track', label: 'Track', pill: true },
    { id: 'noticeboard', label: 'Notice Board', pill: false },
  ] as const;

  const mobileNavItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'report', label: 'Report', icon: PlusCircle },
    { id: 'track', label: 'Track', icon: Search },
    { id: 'noticeboard', label: 'Notice', icon: Megaphone }
  ] as const;

  return (
    <>
      {/* Top Header - Desktop & Mobile */}
      <header className="sticky top-0 z-[100] w-full border-b border-[#2d3e47] bg-brand-dark-slate shadow-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Logo Brand with Vertical Divider & Pilot text as seen in Mockup */}
          <div className="flex items-center space-x-4 cursor-pointer" onClick={() => setView('home')}>
            <span className="font-serif text-3xl font-bold tracking-tight text-brand-accent hover:opacity-95 transition-opacity">Wero</span>
            
            <div className="hidden sm:block h-8 w-[1px] bg-[#2d3e47]" />
            
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-[10px] font-mono tracking-widest text-white/40 font-bold leading-none uppercase">CIVIC GAZETTE</span>
              <span className="text-[9px] font-mono tracking-wider text-brand-accent/60 font-medium leading-none uppercase mt-1">REGIONAL • PILOT</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => {
              const isActive = currentView === item.id || (item.id === 'track' && currentView === 'confirmation');
              
              if (item.pill) {
                // Track item has a nice locator-crosshair pill layout in the mockup
                return (
                  <button
                    key={item.id}
                    onClick={() => setView(item.id)}
                    className={`flex items-center space-x-1 px-4 py-1.5 rounded-full text-sm font-sans font-semibold border transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-brand-accent/15 text-brand-accent border-brand-accent/40 shadow-xs'
                        : 'text-gray-300 border-[#2d3e47] hover:text-brand-accent hover:border-brand-accent/30 bg-white/5'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5 text-brand-accent" />
                    <span>{item.label}</span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className={`relative py-2 text-sm font-sans font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'text-brand-accent font-bold'
                      : 'text-gray-300 hover:text-brand-accent'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-accent rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center space-x-4">
            
            {/* Desktop Authority Portal Link */}
            <button
              onClick={() => setPortalType('authority')}
              className="hidden md:flex items-center space-x-1 px-3 py-2 text-xs font-sans font-semibold text-gray-300 hover:text-white transition-colors cursor-pointer"
            >
              <User className="h-3.5 w-3.5 mr-1" />
              Authority Portal
            </button>

            {/* Quick Report Issue Action Button - Desktop Only */}
            <button
              onClick={() => setView('report')}
              className="hidden md:flex items-center space-x-1.5 px-4.5 py-2.2 bg-brand-accent hover:bg-[#ecd2aa] text-brand-dark-slate font-sans text-sm font-bold rounded-lg shadow-xs hover:shadow-md transition-all cursor-pointer border border-[#d3b281]/40"
            >
              <Plus className="h-4 w-4 text-brand-dark-slate" />
              <span>Report an Issue</span>
            </button>

            {/* Authority Portal Action Button - Mobile Only */}
            <button
              onClick={() => setPortalType('authority')}
              className="md:hidden flex items-center space-x-1.5 px-4.5 py-2.2 bg-brand-accent hover:bg-[#ecd2aa] text-brand-dark-slate font-sans text-sm font-bold rounded-lg shadow-xs hover:shadow-md transition-all cursor-pointer border border-[#d3b281]/40"
            >
              <User className="h-4 w-4 text-brand-dark-slate" />
              <span>Authority Portal</span>
            </button>

          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar - styled matching warm sand theme with clean iconography */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-[#ebdcb9] bg-[#fbf9f4]/95 backdrop-blur-md pb-safe shadow-lg">
        <nav className="flex justify-around items-center h-15.5">
          {mobileNavItems.map((item) => {
            const isActive = currentView === item.id || (item.id === 'track' && currentView === 'confirmation');
            const IconComponent = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id as ViewType)}
                className={`flex flex-col items-center justify-center w-full h-full space-y-0.5 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-brand-primary'
                    : 'text-gray-500 hover:text-brand-primary'
                }`}
              >
                <IconComponent className={`h-5.5 w-5.5 ${isActive ? 'text-brand-primary' : 'text-gray-400'}`} />
                <span className={`text-[9px] tracking-wide uppercase font-mono font-bold ${isActive ? 'text-brand-primary font-extrabold' : 'text-gray-500 font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
