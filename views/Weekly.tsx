import React, { useState } from 'react';
import { WeeklyReflectData, Priority, ThemeConfig } from '../types';
import { generatePriorityProposals, generateWeeklyPersonaAndTheme } from '../services/geminiService';
import { MOCK_LAST_WEEK_CONTEXT, HERO_IMAGES } from '../constants';

interface WeeklyViewProps {
    weeklyData: WeeklyReflectData;
    updateWeeklyData: (data: WeeklyReflectData) => void;
    togglePriority: (id: string) => void;
    onUpdateTheme: (theme: ThemeConfig) => void;
}

export const WeeklyView: React.FC<WeeklyViewProps> = ({ weeklyData, updateWeeklyData, togglePriority, onUpdateTheme }) => {
  const [showSurvey, setShowSurvey] = useState(false);
  const [isGeneratingPersona, setIsGeneratingPersona] = useState(false);
  
  const [step, setStep] = useState<'REVIEW_PROJECTS' | 'INPUT' | 'PROCESSING_PRIORITIES' | 'SELECT_PRIORITIES'>('REVIEW_PROJECTS');
  
  const [inputs, setInputs] = useState({
      feeling: '',
      upcoming: '',
      travel: '',
      events: '',
      disruptors: ''
  });
  
  const [proposedPriorities, setProposedPriorities] = useState<Priority[]>([]);
  const [selectedPriorityIds, setSelectedPriorityIds] = useState<Set<string>>(new Set());
  
  const today = new Date();
  const weekNumber = Math.ceil(today.getDate() / 7);
  const month = today.toLocaleDateString('en-US', { month: 'long' });
  const weekLabel = `Week ${weekNumber} of ${month}`;

  // Mock Active Projects for the Review Step (In real app, pass from props)
  // Assuming weeklyData.proposedPriorities currently holds projects for now or reuse constants
  const activeProjects = weeklyData.proposedPriorities.filter(p => !p.completed);

  const handleGeneratePriorities = async () => {
      setStep('PROCESSING_PRIORITIES');
      const priorities = await generatePriorityProposals(inputs, MOCK_LAST_WEEK_CONTEXT);
      setProposedPriorities(priorities);
      setStep('SELECT_PRIORITIES');
  };

  const togglePrioritySelection = (id: string) => {
      const newSet = new Set(selectedPriorityIds);
      if (newSet.has(id)) newSet.delete(id);
      else if (newSet.size < 3) newSet.add(id);
      setSelectedPriorityIds(newSet);
  };

  const handleCommitToWeek = async () => {
      if (selectedPriorityIds.size === 0) return;
      
      setIsGeneratingPersona(true);

      const finalPriorities = proposedPriorities.filter(p => selectedPriorityIds.has(p.id));
      
      const result = await generateWeeklyPersonaAndTheme(finalPriorities);
      
      const cleanDescription = result.personaDescription.split('.').slice(0, 2).join('.') + '.';

      onUpdateTheme(result.themeConfig);
      
      updateWeeklyData({
          ...weeklyData,
          themeSet: true,
          themeTitle: result.personaTitle,
          personaDescription: cleanDescription,
          themeColor: 'stone', 
          heroImage: HERO_IMAGES[Math.floor(Math.random() * HERO_IMAGES.length)],
          proposedPriorities: finalPriorities
      });
      
      setIsGeneratingPersona(false);
      setShowSurvey(false);
      setStep('REVIEW_PROJECTS');
      setSelectedPriorityIds(new Set());
  };

  if (isGeneratingPersona) {
      return (
          <div className="fixed inset-0 z-50 bg-[#FAF9F6] flex flex-col items-center justify-center p-6">
              <div className="text-center animate-pulse">
                  <h2 className="font-serif text-3xl text-stone-800 mb-4">Curating Your Week</h2>
                  <p className="text-stone-500 italic">Designing a persona to match your ambitions...</p>
                  <div className="mt-8 w-12 h-1 bg-stone-300 mx-auto rounded-full overflow-hidden">
                      <div className="h-full bg-stone-800 w-1/2 animate-[shimmer_1s_infinite]"></div>
                  </div>
              </div>
          </div>
      );
  }

  if (showSurvey) {
      return (
          <div className="fixed inset-0 z-50 bg-stone-50 flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
             <div className="max-w-xl w-full">
                  
                  {/* Step 1: Project Review */}
                  {step === 'REVIEW_PROJECTS' && (
                       <div className="space-y-8 animate-in slide-in-from-bottom-2">
                           <h2 className="font-serif text-3xl text-stone-800 text-center">Active Projects</h2>
                           <p className="text-center text-stone-500 text-sm">Review what's in flight before setting intention.</p>
                           
                           <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                               {activeProjects.map(p => (
                                   <div key={p.id} className="bg-white p-6 rounded-sm border border-stone-200">
                                       <h4 className="font-serif text-lg text-stone-800 mb-1">{p.title}</h4>
                                       <p className="text-xs text-stone-400 uppercase tracking-widest mb-4">{p.projectDetails.status}</p>
                                       <div className="space-y-2">
                                            {p.projectDetails.tasks.filter(t => !t.completed).slice(0, 2).map(t => (
                                                <div key={t.id} className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                                                    <span className="text-sm text-stone-600">{t.title}</span>
                                                </div>
                                            ))}
                                       </div>
                                   </div>
                               ))}
                           </div>

                           <div className="flex justify-between pt-8">
                               <button onClick={() => setShowSurvey(false)} className="text-stone-400 text-xs uppercase tracking-widest">Cancel</button>
                               <button onClick={() => setStep('INPUT')} className="bg-stone-800 text-white px-8 py-3 text-xs uppercase tracking-widest rounded-sm">Next</button>
                           </div>
                       </div>
                  )}

                  {/* Step 2: Emotional Input */}
                  {step === 'INPUT' && (
                       <div className="space-y-8 animate-in slide-in-from-bottom-2">
                           <h2 className="font-serif text-3xl text-stone-800 text-center">Weekly Alignment</h2>
                           <div className="bg-stone-50 p-6 rounded-sm border border-stone-200/50 text-sm mb-6 shadow-sm">
                                <h4 className="uppercase tracking-widest text-[10px] text-stone-400 mb-2">Last Week's Trace</h4>
                                <p className="text-stone-600 italic">"{MOCK_LAST_WEEK_CONTEXT.journalSummary}"</p>
                           </div>
                           <div className="space-y-4">
                                <label className="text-xs uppercase tracking-widest text-stone-400">How are you feeling?</label>
                                <input className="w-full bg-transparent border-b border-stone-300 py-2 font-serif text-lg outline-none" 
                                    value={inputs.feeling} onChange={e => setInputs({...inputs, feeling: e.target.value})} />
                           </div>
                           <div className="flex justify-between pt-8">
                               <button onClick={() => setStep('REVIEW_PROJECTS')} className="text-stone-400 text-xs uppercase tracking-widest">Back</button>
                               <button onClick={handleGeneratePriorities} className="bg-stone-800 text-white px-8 py-3 text-xs uppercase tracking-widest rounded-sm">Next</button>
                           </div>
                       </div>
                  )}
                  {step === 'PROCESSING_PRIORITIES' && <div className="text-center animate-pulse">Synthesizing...</div>}
                  
                  {/* Step 3: Select */}
                  {step === 'SELECT_PRIORITIES' && (
                      <div className="space-y-8 animate-in slide-in-from-bottom-4">
                           <h2 className="font-serif text-3xl text-center">Priority Selection</h2>
                           <div className="space-y-3">
                               {proposedPriorities.map(p => (
                                   <div key={p.id} onClick={() => togglePrioritySelection(p.id)} className={`p-4 border cursor-pointer ${selectedPriorityIds.has(p.id) ? 'bg-stone-100 border-stone-800' : 'border-stone-200'}`}>
                                       <h4 className="font-serif text-lg">{p.title}</h4>
                                   </div>
                               ))}
                           </div>
                           <div className="flex justify-between pt-6">
                               <button onClick={() => setStep('INPUT')} className="text-stone-400 text-xs uppercase tracking-widest">Back</button>
                               <button onClick={handleCommitToWeek} className="bg-stone-800 text-white px-10 py-3 text-xs uppercase tracking-widest rounded-sm">Commit</button>
                           </div>
                      </div>
                  )}
             </div>
          </div>
      );
  }

  return (
    <div className="space-y-16 pb-24 pt-2">
      
      {/* Dynamic Header */}
      <section className="mb-12">
        <p className="text-stone-400 text-xs tracking-widest uppercase font-medium mb-2">{weekLabel}</p>
        <h2 className="font-serif text-3xl md:text-4xl text-stone-800 leading-tight">
            {weeklyData.themeSet ? weeklyData.themeTitle : "Weekly Reset"}
        </h2>
        {weeklyData.personaDescription && (
            <p className="text-stone-600 font-serif italic mt-3 text-lg border-l-2 border-stone-200 pl-4 max-w-xl">
                {weeklyData.personaDescription}
            </p>
        )}
      </section>

      {/* Main Content Area */}
      {!weeklyData.themeSet ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-stone-300 rounded-sm bg-stone-50/50">
              <button 
                onClick={() => setShowSurvey(true)}
                className="bg-stone-800 text-white px-8 py-3 text-xs uppercase tracking-widest rounded-sm hover:bg-stone-700 transition-colors shadow-sm"
              >
                  Begin Alignment
              </button>
          </div>
      ) : (
        <>
            <section className="bg-white p-8 rounded-sm border border-stone-200 shadow-sm">
                <div className="flex items-center gap-4 mb-8">
                    <div className="h-px bg-stone-200 flex-1"></div>
                    <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400">Your Focus</h3>
                    <div className="h-px bg-stone-200 flex-1"></div>
                </div>
                
                <div className="space-y-8">
                    {weeklyData.proposedPriorities.map((p, idx) => (
                        <div key={p.id} className="relative pl-6 border-l-2 border-stone-100 group">
                             <div className="flex items-start justify-between">
                                 <div className="flex items-start gap-4 mb-1">
                                    <span className="text-xs font-mono text-stone-300 font-medium mt-1">0{idx + 1}</span>
                                    
                                    <button 
                                        onClick={() => togglePriority(p.id)}
                                        className={`w-6 h-6 rounded-full border border-stone-300 shrink-0 flex items-center justify-center transition-all mt-0.5 ${p.completed ? 'bg-stone-400 border-stone-400' : 'hover:border-stone-500'}`}
                                    >
                                        {p.completed && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
                                    </button>
                                    <div>
                                        <h4 className={`font-serif text-xl ${p.completed ? 'text-stone-400 line-through' : 'text-stone-800'}`}>{p.title}</h4>
                                        <p className="text-sm text-stone-500 font-light leading-relaxed max-w-lg mt-1">{p.context}</p>
                                    </div>
                                 </div>
                             </div>
                        </div>
                    ))}
                </div>
            </section>
        </>
      )}
    </div>
  );
};