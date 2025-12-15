import React, { useEffect, useState } from 'react';
import { ViewState } from '../types';

interface NavigationProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const [appTitle, setAppTitle] = useState('2026.');

  useEffect(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const formattedDate = `${year}.${month}.${day}`;
    
    setAppTitle(formattedDate);
    document.title = formattedDate;
  }, []);

  const navItems: { label: string; view: ViewState }[] = [
    { label: 'Home', view: 'CALENDAR' },
    { label: 'Projects', view: 'PROJECTS' },
    { label: 'Journal', view: 'JOURNAL' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-[#FAF9F6]/95 backdrop-blur-sm pt-8 pb-6 transition-all duration-300">
      <div className="max-w-3xl mx-auto px-6 flex items-center justify-between border-b border-stone-200/50 pb-4">
        <h1 
          className="font-serif text-2xl tracking-tight text-stone-800 cursor-pointer select-none hover:text-stone-600 transition-colors"
          onClick={() => setView('CALENDAR')}
        >
          {appTitle}
        </h1>
        
        <div className="flex space-x-6 md:space-x-8">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`text-xs uppercase tracking-widest transition-all duration-300 ${
                currentView === item.view 
                  ? 'text-stone-800 font-medium' 
                  : 'text-stone-400 hover:text-stone-600'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
             onClick={() => setView('SETTINGS')}
             className={`text-xs uppercase tracking-widest transition-all duration-300 ${
                currentView === 'SETTINGS' 
                  ? 'text-stone-800 font-medium' 
                  : 'text-stone-400 hover:text-stone-600'
              }`}
          >
            Settings
          </button>
        </div>
      </div>
    </nav>
  );
};