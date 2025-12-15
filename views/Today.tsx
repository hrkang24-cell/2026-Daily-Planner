import React, { useState, useEffect, useMemo } from 'react';
import { USER_NAME, BOTTOM_HERO_IMAGES } from '../constants';
import { ViewState, WeeklyReflectData, DailyWin, RitualsState, ProjectTask, Priority } from '../types';
import { fetchUpcomingEvents, GoogleCalendarEvent } from '../services/calendarService';

interface TodayViewProps {
    weeklyData: WeeklyReflectData;
    dailyWins: DailyWin[];
    rituals: RitualsState;
    goToProjects: () => void;
    togglePriority: (id: string) => void;
    toggleDailyWin: (id: string) => void;
    toggleRitual: (key: keyof RitualsState) => void;
    projects: Priority[];
    setProjects: (projects: Priority[]) => void;
    isAuthenticated: boolean;
}

const QUOTE = "The only way to achieve greatness is to start before you are ready.";
const HEALTH_REMINDER = "Drink more water. Shoulders back. Deep breath.";

export const TodayView: React.FC<TodayViewProps> = ({ weeklyData, dailyWins, rituals, goToProjects, togglePriority, toggleDailyWin, toggleRitual, projects, setProjects, isAuthenticated }) => {
  const [greeting, setGreeting] = useState('');
  const [bottomHeroImage, setBottomHeroImage] = useState(BOTTOM_HERO_IMAGES[0]);
  const [events, setEvents] = useState<GoogleCalendarEvent[]>([]);
  
  // Task Completion Modal State
  const [completingTask, setCompletingTask] = useState<{ projectId: string, task: ProjectTask } | null>(null);
  const [taskNotes, setTaskNotes] = useState('');
  const [taskLink, setTaskLink] = useState('');
  const [taskFile, setTaskFile] = useState('');

  // Automatically determine focus based on due dates
  const todaysFocus = useMemo(() => {
    // Flatten all tasks
    const allTasks: { task: ProjectTask, projectTitle: string, projectId: string }[] = [];
    projects.forEach(p => {
        p.projectDetails.tasks.forEach(t => {
            // Include completed tasks to show them crossed out
            allTasks.push({ task: t, projectTitle: p.title, projectId: p.id });
        });
    });
    // Sort by deadline, then completion status
    return allTasks.sort((a, b) => {
        if (a.task.completed === b.task.completed) {
             return new Date(a.task.deadline).getTime() - new Date(b.task.deadline).getTime();
        }
        return a.task.completed ? 1 : -1;
    }).slice(0, 3);
  }, [projects]);

  const initiateTaskComplete = (projectId: string, task: ProjectTask) => {
      if (task.completed) {
          // If unchecking, just toggle immediately without modal
           const proj = projects.find(p => p.id === projectId);
           if (!proj) return;
           const updatedTasks = proj.projectDetails.tasks.map(t => t.id === task.id ? { ...t, completed: false } : t);
           setProjects(projects.map(p => p.id === projectId ? { ...proj, projectDetails: { ...proj.projectDetails, tasks: updatedTasks } } : p));
      } else {
          // Open Modal
          setCompletingTask({ projectId, task });
          setTaskNotes(task.notes || '');
          setTaskLink(task.link || '');
          setTaskFile(task.file || '');
      }
  };

  const finalizeTaskComplete = () => {
      if (!completingTask) return;
      const { projectId, task } = completingTask;
      
      const proj = projects.find(p => p.id === projectId);
      if (proj) {
          const updatedTasks = proj.projectDetails.tasks.map(t => t.id === task.id ? { 
              ...t, 
              completed: true,
              notes: taskNotes,
              link: taskLink,
              file: taskFile
          } : t);
          
          // Recalculate project progress
          const completedCount = updatedTasks.filter(t => t.completed).length;
          const progress = Math.round((completedCount / updatedTasks.length) * 100);

          setProjects(projects.map(p => p.id === projectId ? { 
              ...proj, 
              projectDetails: { ...proj.projectDetails, tasks: updatedTasks, progress } 
          } : p));
      }
      setCompletingTask(null);
  };

  useEffect(() => {
    const hour = new Date().getHours();
    let timeGreeting = "Good morning";
    if (hour >= 12 && hour < 17) timeGreeting = "Good afternoon";
    else if (hour >= 17 && hour < 21) timeGreeting = "Good evening";
    else if (hour >= 21) timeGreeting = "Goodnight";
    setGreeting(`${timeGreeting}, ${USER_NAME}`);

    const day = new Date().getDate();
    setBottomHeroImage(BOTTOM_HERO_IMAGES[day % BOTTOM_HERO_IMAGES.length]);

    if (isAuthenticated) fetchUpcomingEvents().then(setEvents);
  }, [isAuthenticated]);

  const currentWeekday = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  
  // Mood Logic
  const quickWinsComplete = dailyWins.filter(w => w.completed).length >= 2;
  const ritualsPartial = rituals.wake && rituals.movement && rituals.journal;
  const ritualsAll = ritualsPartial && rituals.sleep;

  const isVeryHappy = quickWinsComplete && ritualsAll;
  const isHappy = quickWinsComplete || ritualsPartial;

  return (
    <div className="space-y-16 pb-24 pt-2 relative">
      
      {/* 1. Header Section */}
      <section className="flex flex-col mb-12">
          <p className="text-stone-400 text-xs tracking-widest uppercase font-medium mb-2">Today is {currentWeekday}</p>
          <div className="flex items-center gap-4">
            <h2 className="font-serif text-3xl md:text-4xl text-stone-800 leading-tight">
                {greeting}
            </h2>
            <div className="transition-all duration-700">
                {isVeryHappy ? (
                   <svg className="w-8 h-8 text-stone-800 animate-in spin-in-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 15c1.5 2 4.5 2 6 0" /></svg>
                ) : isHappy ? (
                   <svg className="w-8 h-8 text-stone-800" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 15h6" /></svg>
                ) : (
                   <svg className="w-8 h-8 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 15h6" /></svg>
                )}
            </div>
          </div>
      </section>

      {/* 2. Today's Focus (Priorities) */}
      <section>
        <div className="flex items-center gap-4 mb-8">
            <div className="h-px bg-stone-200 flex-1"></div>
            <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400">Today's Focus</h3>
            <div className="h-px bg-stone-200 flex-1"></div>
        </div>
        
        <div className="space-y-6">
          {todaysFocus.length > 0 ? (
              todaysFocus.map((item, index) => (
                <div key={item.task.id} className="group relative pl-8 border-l border-stone-200 transition-all hover:border-stone-400 py-2">
                    <span className="absolute -left-[5px] top-3 text-[10px] text-stone-300 font-serif">0{index + 1}</span>
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                            <button 
                                onClick={() => initiateTaskComplete(item.projectId, item.task)}
                                className={`w-5 h-5 rounded-full border border-stone-300 flex items-center justify-center shrink-0 mt-1 transition-all ${item.task.completed ? 'bg-stone-800 border-stone-800' : 'hover:border-stone-500'}`}
                            >
                                {item.task.completed && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
                            </button>
                            <div>
                                <h4 className={`font-serif text-xl mb-1 transition-colors ${item.task.completed ? 'text-stone-400 line-through' : 'text-stone-800'}`}>{item.task.title}</h4>
                                <p className="text-sm text-stone-500 font-light">{item.projectTitle} • Due {item.task.deadline}</p>
                            </div>
                        </div>
                        <button onClick={goToProjects} className="opacity-0 group-hover:opacity-100 text-[10px] uppercase tracking-widest text-stone-400 hover:text-stone-600 transition-all">Project →</button>
                    </div>
                </div>
              ))
          ) : (
             <div className="text-center py-8">
                 <p className="text-stone-400 italic">No pressing tasks found in active projects.</p>
             </div>
          )}
        </div>
        <div className="text-center mt-6">
            <button className="text-[10px] uppercase tracking-widest text-stone-400 hover:text-stone-600 border-b border-stone-200">Edit Priorities</button>
        </div>
      </section>

      {/* 3. Daily Rituals */}
      <section className="bg-stone-50/50 py-6 px-4 rounded-sm border border-stone-100/50">
         <div className="flex justify-between items-center max-w-lg mx-auto">
            {['wake', 'movement', 'journal', 'sleep'].map((key) => {
                const k = key as keyof RitualsState;
                const active = rituals[k];
                
                let icon;
                if (k === 'wake') icon = <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
                if (k === 'movement') icon = <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>; 
                if (k === 'journal') icon = <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
                if (k === 'sleep') icon = <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>;

                return (
                    <div key={key} onClick={() => toggleRitual(k)} className="flex flex-col items-center gap-2 cursor-pointer group">
                        <div className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${active ? 'bg-stone-800 border-stone-800 text-stone-50' : 'bg-white border-stone-200 text-stone-300 group-hover:border-stone-400'}`}>
                            {icon}
                        </div>
                        <span className={`text-[9px] uppercase tracking-widest transition-colors ${active ? 'text-stone-800 font-medium' : 'text-stone-400'}`}>{key}</span>
                    </div>
                )
            })}
         </div>
      </section>

      {/* 4. Upcoming Events */}
      <section>
          <div className="flex items-center gap-4 mb-8">
              <div className="h-px bg-stone-200 flex-1"></div>
              <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400">Upcoming Events</h3>
              <div className="h-px bg-stone-200 flex-1"></div>
          </div>
          
          <div className="space-y-4">
              {!isAuthenticated ? (
                  <div className="text-center py-8 bg-stone-50 rounded-sm">
                      <p className="text-stone-400 text-sm mb-2">Sign in to sync calendar.</p>
                  </div>
              ) : (
                  <>
                    {events.length === 0 && <p className="text-stone-400 italic text-center py-4">No events retrieved.</p>}
                    {events.map(event => (
                        <div key={event.id} className="flex items-center justify-between p-5 bg-white border border-stone-100 shadow-sm transition-all hover:shadow-md hover:border-stone-200 rounded-sm">
                            <div className="flex items-center gap-6">
                                <div className="flex flex-col items-center justify-center min-w-[3rem]">
                                    <span className="text-xs font-mono text-stone-500 font-medium">
                                        {new Date(event.start.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                </div>
                                <div className="w-px h-6 bg-stone-100"></div>
                                <div><h4 className="font-serif text-stone-700 leading-tight">{event.summary}</h4></div>
                            </div>
                            {event.location && <span className="text-[10px] uppercase tracking-widest text-stone-400 bg-stone-50 px-3 py-1 rounded-sm border border-stone-100/50">{event.location.split(' ')[0]}</span>}
                        </div>
                    ))}
                  </>
              )}
          </div>
      </section>

      {/* 5. Bottom Hero with Context */}
      <div className="relative w-full h-[500px] mt-16 rounded-sm overflow-hidden shadow-sm">
        <div className="absolute inset-0 bg-stone-900/30 z-10 mix-blend-multiply"></div>
        <img src={bottomHeroImage} alt="Rest" className="w-full h-full object-cover object-center" />
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 px-8 text-center space-y-12">
            <h2 className="font-serif italic text-4xl md:text-5xl text-stone-50 drop-shadow-lg opacity-90 leading-tight max-w-xl">
                {HEALTH_REMINDER}
            </h2>
            <div className="space-y-6 max-w-md">
                <p className="text-stone-50 text-lg font-serif leading-relaxed drop-shadow-md">Amazing momentum from yesterday. Keep it going.</p>
                <p className="text-stone-50 text-xs font-light tracking-wide opacity-90 drop-shadow-md pt-4">{QUOTE}</p>
            </div>
        </div>
      </div>

      {/* Task Completion Modal */}
      {completingTask && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setCompletingTask(null)}>
            <div className="bg-white w-full max-w-md p-8 rounded-sm shadow-xl" onClick={e => e.stopPropagation()}>
                <h3 className="font-serif text-2xl mb-2 text-stone-800">Complete Task</h3>
                <p className="text-stone-500 text-sm mb-6">{completingTask.task.title}</p>
                
                <div className="space-y-4">
                    <div>
                        <label className="text-xs uppercase tracking-widest text-stone-400 block mb-2">Notes</label>
                        <textarea 
                            className="w-full bg-stone-50 border border-stone-200 p-3 text-sm rounded-sm" 
                            placeholder="Any final thoughts?"
                            value={taskNotes}
                            onChange={(e) => setTaskNotes(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="text-xs uppercase tracking-widest text-stone-400 block mb-2">Link</label>
                        <input 
                            className="w-full bg-stone-50 border border-stone-200 p-3 text-sm rounded-sm" 
                            placeholder="https://..."
                            value={taskLink}
                            onChange={(e) => setTaskLink(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="text-xs uppercase tracking-widest text-stone-400 block mb-2">File (Simulated)</label>
                        <input 
                            className="w-full bg-stone-50 border border-stone-200 p-3 text-sm rounded-sm" 
                            placeholder="File name..."
                            value={taskFile}
                            onChange={(e) => setTaskFile(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-4 mt-8">
                    <button onClick={() => setCompletingTask(null)} className="text-xs uppercase text-stone-400 hover:text-stone-600">Cancel</button>
                    <button onClick={finalizeTaskComplete} className="bg-emerald-600 text-white px-6 py-2 text-xs uppercase rounded-sm hover:bg-emerald-700">Mark Complete</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};