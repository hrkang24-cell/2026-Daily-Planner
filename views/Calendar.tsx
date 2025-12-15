import React, { useState } from 'react';
import { CalendarTab, Podcast, WeeklyReflectData, ViewState, DailyWin, RitualsState, ThemeConfig, Priority, NewsSettings } from '../types';
import { BriefingView } from './Briefing';
import { TodayView } from './Today';
import { WeeklyView } from './Weekly';
import { QuickWinsView } from './QuickWins';

interface CalendarViewProps {
    podcasts: Podcast[];
    weeklyData: WeeklyReflectData;
    dailyWins: DailyWin[];
    rituals: RitualsState;
    updateWeeklyData: (data: WeeklyReflectData) => void;
    togglePriority: (id: string) => void;
    toggleDailyWin: (id: string) => void;
    addDailyWin: (title: string, dueDate?: string) => void;
    setView: (view: ViewState) => void;
    toggleRitual: (key: keyof RitualsState) => void;
    setRitualComplete: (key: keyof RitualsState) => void;
    onUpdateTheme: (theme: ThemeConfig) => void;
    projects: Priority[];
    setProjects: (projects: Priority[]) => void;
    isAuthenticated: boolean;
    newsSettings: NewsSettings;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ 
    podcasts, 
    weeklyData, 
    dailyWins,
    rituals,
    updateWeeklyData, 
    togglePriority,
    toggleDailyWin,
    addDailyWin,
    setView,
    toggleRitual,
    setRitualComplete,
    onUpdateTheme,
    projects,
    setProjects,
    isAuthenticated,
    newsSettings
}) => {
  const [activeTab, setActiveTab] = useState<CalendarTab>('TODAY');

  return (
    <div className="min-h-screen">
      {/* Sub Navigation */}
      <div className="flex justify-center mb-10 mt-2">
        <div className="inline-flex bg-stone-100 p-1 rounded-full whitespace-nowrap shadow-sm">
          {[
            { id: 'BRIEFING', label: 'Briefing' },
            { id: 'TODAY', label: 'Today' },
            { id: 'WEEK', label: 'Week' },
            { id: 'QUICK_WINS', label: 'Quick Wins' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as CalendarTab)}
              className={`px-6 py-2 rounded-full text-[10px] uppercase tracking-widest transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-white text-stone-900 shadow-sm font-semibold'
                  : 'text-stone-400 hover:text-stone-600 hover:bg-stone-200/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* View Content */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
        {activeTab === 'BRIEFING' && (
            <BriefingView 
                podcasts={podcasts} 
                onWakeCriteriaMet={() => setRitualComplete('wake')}
                newsSettings={newsSettings}
            />
        )}
        {activeTab === 'TODAY' && (
            <TodayView 
                weeklyData={weeklyData} 
                dailyWins={dailyWins}
                rituals={rituals}
                goToProjects={() => setView('PROJECTS')}
                togglePriority={togglePriority}
                toggleDailyWin={toggleDailyWin}
                toggleRitual={toggleRitual}
                projects={projects}
                setProjects={setProjects}
                isAuthenticated={isAuthenticated}
            />
        )}
        {activeTab === 'WEEK' && (
            <WeeklyView 
                weeklyData={weeklyData} 
                updateWeeklyData={updateWeeklyData} 
                togglePriority={togglePriority}
                onUpdateTheme={onUpdateTheme}
            />
        )}
        {activeTab === 'QUICK_WINS' && (
            <QuickWinsView 
                dailyWins={dailyWins}
                toggleDailyWin={toggleDailyWin}
                addDailyWin={addDailyWin}
            />
        )}
      </div>
    </div>
  );
};