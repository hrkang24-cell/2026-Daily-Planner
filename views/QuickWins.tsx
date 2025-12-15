import React, { useState } from 'react';
import { DailyWin } from '../types';

interface QuickWinsViewProps {
  dailyWins: DailyWin[];
  toggleDailyWin: (id: string) => void;
  addDailyWin: (title: string, dueDate?: string) => void;
}

interface ArchivedWin extends DailyWin {
    completedDate: string;
}

export const QuickWinsView: React.FC<QuickWinsViewProps> = ({ dailyWins, toggleDailyWin, addDailyWin }) => {
  const [newWinTitle, setNewWinTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  
  // Local state for Archives (usually this would be passed down, but holding here for display logic)
  const [archived, setArchived] = useState<ArchivedWin[]>([
      { id: 'old-1', title: 'Call insurance', completed: true, completedDate: '10/24' },
      { id: 'old-2', title: 'Buy stamps', completed: true, completedDate: '10/23' },
  ]);

  // Mock Energy Level (High = 4, Low = 1)
  const energyLevel = 'High'; 
  const targetWins = energyLevel === 'High' ? 4 : 1;

  const handleToggle = (id: string) => {
      // If completing, move to archive locally after delay handled in App.tsx
      // Here we just trigger the prop
      toggleDailyWin(id);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      // Logic to actually delete handled via toggle logic or new prop in future
      // For now, assume toggle handles removal
      toggleDailyWin(id); 
  };

  return (
    <div className="pt-2 pb-24 space-y-16">
      <section className="mb-12">
        <p className="text-stone-400 text-xs tracking-widest uppercase font-medium mb-2">Momentum & Clarity</p>
        <h2 className="font-serif text-3xl md:text-4xl text-stone-800 leading-tight">Quick Wins</h2>
        <p className="text-stone-500 text-sm mt-2 italic">Please complete {targetWins} for today.</p>
      </section>

      <div className="bg-white p-10 rounded-sm border border-stone-200 shadow-sm">
        <div className="space-y-2">
          {dailyWins.length === 0 ? (
            <p className="text-center text-stone-400 italic py-12">No active wins.</p>
          ) : (
            dailyWins.map((win) => (
              <div 
                key={win.id} 
                className="flex items-center gap-6 p-4 hover:bg-stone-50 transition-colors rounded-sm cursor-pointer group border-b border-stone-50 last:border-0 relative"
                onClick={() => handleToggle(win.id)}
              >
                <div 
                  className={`w-6 h-6 border rounded-sm flex items-center justify-center transition-all ${
                    win.completed ? 'bg-stone-400 border-stone-400' : 'border-stone-300 group-hover:border-stone-400'
                  }`}
                >
                  {win.completed && (
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                
                <div className="flex-1">
                    <span className={`text-stone-700 font-serif text-lg ${win.completed ? 'line-through text-stone-400' : ''}`}>
                    {win.title}
                    </span>
                </div>

                {/* Delete Button */}
                <button 
                    onClick={(e) => handleDelete(e, win.id)}
                    className="opacity-0 group-hover:opacity-100 text-stone-300 hover:text-red-400 transition-all px-2"
                >
                    ✕
                </button>
              </div>
            ))
          )}
        </div>

        {/* Add New Section */}
        <div className="mt-8 pt-4 border-t border-stone-100">
            {!isAdding ? (
                <button 
                    onClick={() => setIsAdding(true)}
                    className="flex items-center gap-2 text-stone-400 hover:text-stone-600 transition-colors text-xs uppercase tracking-widest mx-auto"
                >
                    <span>+ Add Quick Win</span>
                </button>
            ) : (
                <form onSubmit={(e) => { e.preventDefault(); if(newWinTitle.trim()) { addDailyWin(newWinTitle.trim()); setNewWinTitle(''); setIsAdding(false); } }} className="flex gap-4">
                    <input 
                        type="text"
                        placeholder="Task..."
                        className="flex-1 bg-transparent border-b border-stone-200 py-2 font-serif text-lg outline-none"
                        value={newWinTitle}
                        onChange={(e) => setNewWinTitle(e.target.value)}
                        autoFocus
                    />
                    <button type="submit" className="text-xs uppercase tracking-widest bg-stone-800 text-white px-4 rounded-sm">Add</button>
                </form>
            )}
        </div>
      </div>

      {/* Archives */}
      {archived.length > 0 && (
          <section className="opacity-60">
              <div className="flex items-center justify-between mb-6 border-b border-stone-200 pb-2">
                  <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400">Completed Wins</h3>
                  <button className="text-[10px] uppercase text-stone-400 hover:text-stone-600">Refresh</button>
              </div>
              <div className="space-y-3">
                  {archived.map(win => (
                      <div key={win.id} className="flex justify-between items-center text-stone-400">
                          <span className="font-serif text-sm line-through">{win.title}</span>
                          <span className="font-mono text-[10px]">{win.completedDate}</span>
                      </div>
                  ))}
              </div>
          </section>
      )}
    </div>
  );
};