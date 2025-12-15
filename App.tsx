import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { LoadingScreen } from './components/LoadingScreen';
import { LoginScreen } from './components/LoginScreen';
import { CalendarView } from './views/Calendar';
import { JournalView } from './views/Journal';
import { SettingsView } from './views/Settings';
import { ProjectsView } from './views/Projects';
import { ViewState, Podcast, WeeklyReflectData, DailyWin, RitualsState, JournalEntry, ThemeConfig, NonNegotiable, PromptsConfig, Priority, NewsSettings } from './types';
import { DEFAULT_PODCASTS, INITIAL_WEEKLY_DATA, MOCK_PRIORITIES, INITIAL_DAILY_WINS, MOCK_JOURNAL_HISTORY, NON_NEGOTIABLES, DEFAULT_THEMES, DEFAULT_PROMPTS } from './constants';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLoadingScreen, setShowLoadingScreen] = useState(false);
  
  const [currentView, setCurrentView] = useState<ViewState>('CALENDAR');
  const [podcasts, setPodcasts] = useState<Podcast[]>(DEFAULT_PODCASTS);
  
  // Data State
  const [dailyWins, setDailyWins] = useState<DailyWin[]>(INITIAL_DAILY_WINS);
  const [journalHistory, setJournalHistory] = useState<JournalEntry[]>(MOCK_JOURNAL_HISTORY);
  const [nonNegotiables, setNonNegotiables] = useState<NonNegotiable[]>(NON_NEGOTIABLES);
  const [workingHours, setWorkingHours] = useState({ start: '09:00', end: '17:00' });
  const [annualThemes, setAnnualThemes] = useState<string[]>(DEFAULT_THEMES);
  const [prompts, setPrompts] = useState<PromptsConfig>(DEFAULT_PROMPTS);
  const [newsSettings, setNewsSettings] = useState<NewsSettings>({
      categories: ['Local NYC', 'Global Economy', 'Health & Science', 'Design & Culture'],
      sources: ['Bloomberg', 'NYT', 'Vogue', 'HBR']
  });
  
  // Projects (formerly priorities in types, but now projects are the source of truth)
  const [projects, setProjects] = useState<Priority[]>(MOCK_PRIORITIES);

  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>({
      name: "Default Stone",
      description: "Original minimal aesthetic",
      colors: {
        background: "#FAF9F6",
        backgroundAlt: "#F5F5F4",
        textMain: "#292524",
        textSub: "#A8A29E",
        accent: "#1C1917",
        border: "#E7E5E4"
      },
      fonts: {
        serif: "Playfair Display",
        sans: "Inter",
        sub: "Inter"
      },
      shapes: {
        borderRadius: "2px"
      }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-bg', currentTheme.colors.background);
    root.style.setProperty('--theme-bg-alt', currentTheme.colors.backgroundAlt);
    root.style.setProperty('--theme-text-main', currentTheme.colors.textMain);
    root.style.setProperty('--theme-text-sub', currentTheme.colors.textSub);
    root.style.setProperty('--theme-accent', currentTheme.colors.accent);
    root.style.setProperty('--theme-border', currentTheme.colors.border);
    root.style.setProperty('--font-serif', currentTheme.fonts.serif);
    root.style.setProperty('--font-sans', currentTheme.fonts.sans);
    root.style.setProperty('--font-sub', currentTheme.fonts.sub);
    root.style.setProperty('--shape-radius', currentTheme.shapes.borderRadius);
  }, [currentTheme]);

  const [rituals, setRituals] = useState<RitualsState>({
    wake: false,
    movement: false,
    journal: false,
    sleep: false
  });

  // Derived state for Today's View (Top 3 tasks from projects)
  const [weeklyData, setWeeklyData] = useState<WeeklyReflectData>({
      ...INITIAL_WEEKLY_DATA,
      proposedPriorities: projects 
  });

  // Sync projects to weeklyData whenever projects change
  useEffect(() => {
      setWeeklyData(prev => ({ ...prev, proposedPriorities: projects }));
  }, [projects]);

  const handleLogin = () => {
    setIsAuthenticated(true);
    setShowLoadingScreen(true);
  };

  const toggleDailyWin = (id: string) => {
      const win = dailyWins.find(w => w.id === id);
      if (win && !win.completed) {
          setDailyWins(prev => prev.map(w => w.id === id ? { ...w, completed: true } : w));
          setTimeout(() => {
              setDailyWins(prev => prev.filter(w => w.id !== id));
          }, 800);
      }
  };

  const addDailyWin = (title: string, dueDate?: string) => {
    setDailyWins([...dailyWins, { id: Date.now().toString(), title, completed: false, dueDate }]);
  };

  const toggleRitual = (key: keyof RitualsState) => {
    setRituals(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (!isAuthenticated) {
      return <LoginScreen onLogin={handleLogin} />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'CALENDAR': 
        return (
            <CalendarView 
                podcasts={podcasts} 
                weeklyData={weeklyData}
                dailyWins={dailyWins}
                rituals={rituals}
                updateWeeklyData={setWeeklyData}
                togglePriority={() => {}} // Legacy prop
                toggleDailyWin={toggleDailyWin}
                addDailyWin={addDailyWin}
                setView={setCurrentView}
                toggleRitual={toggleRitual}
                setRitualComplete={(key) => setRituals(p => ({...p, [key]: true}))}
                onUpdateTheme={setCurrentTheme}
                projects={projects}
                setProjects={setProjects}
                isAuthenticated={isAuthenticated}
                newsSettings={newsSettings}
            />
        );
      case 'PROJECTS':
        return <ProjectsView projects={projects} setProjects={setProjects} prompts={prompts} />;
      case 'JOURNAL': 
        return (
          <JournalView 
            journalHistory={journalHistory}
            addJournalEntry={(entry) => setJournalHistory([entry, ...journalHistory])}
            onComplete={() => setRituals(p => ({...p, journal: true}))} 
            annualThemes={annualThemes}
            promptsConfig={prompts}
          />
        );
      case 'SETTINGS': 
        return (
          <SettingsView 
            podcasts={podcasts} 
            onAddPodcast={(name) => setPodcasts([...podcasts, {id: Date.now().toString(), name}])} 
            onRemovePodcast={(id) => setPodcasts(podcasts.filter(p => p.id !== id))} 
            currentTheme={currentTheme}
            onUpdateTheme={setCurrentTheme}
            nonNegotiables={nonNegotiables}
            onUpdateNonNegotiables={setNonNegotiables}
            workingHours={workingHours}
            onUpdateWorkingHours={setWorkingHours}
            annualThemes={annualThemes}
            onUpdateAnnualThemes={setAnnualThemes}
            prompts={prompts}
            onUpdatePrompts={setPrompts}
            projects={projects}
            newsSettings={newsSettings}
            onUpdateNewsSettings={setNewsSettings}
          />
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 selection:bg-stone-200 selection:text-stone-800 relative">
      {showLoadingScreen && <LoadingScreen onFinished={() => setShowLoadingScreen(false)} />}
      
      {!showLoadingScreen && (
          <div className="animate-in fade-in duration-1000">
            <Navigation currentView={currentView} setView={setCurrentView} />
            <main className="max-w-3xl mx-auto px-6">{renderView()}</main>
            <footer className="py-12 text-center opacity-30">
                <div className="w-1 h-1 rounded-full bg-stone-400 mx-auto mb-4"></div>
                <p className="text-[10px] uppercase tracking-widest text-stone-500 font-sans">Quietude &bull; Private v2.0</p>
            </footer>
          </div>
      )}
    </div>
  );
};

export default App;