import React, { useState, useEffect, useRef } from 'react';
import { refineJournalEntry } from '../services/geminiService';
import { JournalEntry, PromptsConfig } from '../types';

interface JournalViewProps {
  onComplete: () => void;
  journalHistory: JournalEntry[];
  addJournalEntry: (entry: JournalEntry) => void;
  annualThemes: string[];
  promptsConfig: PromptsConfig;
}

export const JournalView: React.FC<JournalViewProps> = ({ onComplete, journalHistory, addJournalEntry, annualThemes, promptsConfig }) => {
  const [mode, setMode] = useState<'VIEW' | 'CREATE'>('VIEW');
  const [step, setStep] = useState(0); 
  const [isListening, setIsListening] = useState(false);
  const [answers, setAnswers] = useState({ learned: '', felt: '', grateful: '', hoping: '' });
  const [selectedMood, setSelectedMood] = useState<'neutral' | 'happy' | 'very_happy'>('neutral');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  const questions = [
      { key: 'learned', label: 'What did you learn today?', placeholder: 'A small realization...' },
      { key: 'felt', label: 'What felt good?', placeholder: 'A moment of ease...' },
      { key: 'grateful', label: 'What are you grateful for?', placeholder: 'Someone or something...' },
      { key: 'hoping', label: 'What are you hoping for?', placeholder: 'Tomorrow’s intention...' }
  ];

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Speech recognition setup (same as before)
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognition.onresult = (event: any) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
            }
            if (finalTranscript) {
                const currentKey = questions[step].key as keyof typeof answers;
                setAnswers(prev => ({ ...prev, [currentKey]: (prev[currentKey] + ' ' + finalTranscript).trim() }));
            }
        };
        recognition.onend = () => setIsListening(false);
        recognitionRef.current = recognition;
    }
  }, [step]);

  const toggleListening = () => {
      if (!recognitionRef.current) return;
      if (isListening) { recognitionRef.current.stop(); setIsListening(false); }
      else { recognitionRef.current.start(); setIsListening(true); }
  };

  const handleNext = async () => {
      if (step < 3) {
          setStep(step + 1);
      } else {
          // Move to processing
          setStep(4);
          const result = await refineJournalEntry(answers, annualThemes, promptsConfig.journalRefine);
          const newEntry: JournalEntry = {
              id: Date.now().toString(),
              date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '.'),
              title: new Date().toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '.'),
              refinedEntry: result.refinedEntry,
              tags: result.tags,
              mood: result.mood,
              moodSmiley: selectedMood,
              prompts: [
                  { question: 'What did you learn today?', answer: answers.learned },
                  { question: 'What felt good?', answer: answers.felt },
                  { question: 'What are you grateful for?', answer: answers.grateful },
                  { question: 'What are you hoping for?', answer: answers.hoping }
              ]
          };
          addJournalEntry(newEntry);
          onComplete();
          setMode('VIEW'); 
          setAnswers({ learned: '', felt: '', grateful: '', hoping: '' });
          setStep(0);
      }
  };

  const filteredHistory = journalHistory.filter(e => 
      e.refinedEntry.toLowerCase().includes(searchQuery.toLowerCase()) || 
      e.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // --- VIEW MODE ---
  if (mode === 'VIEW') {
      return (
        <div className="pt-8 pb-24 space-y-16">
            <section className="flex flex-col gap-6 mb-12">
                <div className="flex justify-between items-end">
                    <div>
                        <p className="text-stone-400 text-xs tracking-widest uppercase font-medium mb-2">Reflect & Unwind</p>
                        <h2 className="font-serif text-3xl md:text-4xl text-stone-800 leading-tight">Daily Log</h2>
                    </div>
                    <button 
                        onClick={() => setMode('CREATE')}
                        className="bg-stone-800 text-stone-50 px-6 py-2 text-xs uppercase tracking-widest rounded-sm hover:bg-stone-700 transition-colors shadow-sm mb-1"
                    >
                        + New Entry
                    </button>
                </div>
                {/* Search Bar */}
                <input 
                    type="text" 
                    placeholder="Search your reflections..." 
                    className="w-full bg-stone-50 border-b border-stone-200 py-3 px-4 font-serif text-lg outline-none focus:border-stone-400 transition-colors"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </section>

            <div className="space-y-8">
                {filteredHistory.length === 0 && <p className="text-center text-stone-400 italic">No entries found.</p>}
                {filteredHistory.map((entry) => (
                    <div 
                        key={entry.id} 
                        onClick={() => setSelectedEntry(entry)}
                        className="bg-white p-10 rounded-sm border border-stone-100 shadow-sm transition-all hover:shadow-md hover:border-stone-200 cursor-pointer group"
                    >
                        <div className="flex justify-between items-start mb-6">
                            <h3 className="font-serif text-2xl text-stone-800">{entry.title}</h3>
                            <div className="flex gap-2">
                                {entry.tags.map(tag => (
                                    <span key={tag} className="text-[10px] uppercase tracking-widest bg-stone-50 text-stone-500 px-2 py-1 rounded-sm border border-stone-100 group-hover:bg-stone-100 transition-colors">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="font-serif text-lg leading-loose text-stone-600 border-l-2 border-stone-100 pl-8 mb-4 line-clamp-3">
                            {entry.refinedEntry}
                        </div>
                    </div>
                ))}
            </div>

            {/* Entry Detail Modal */}
            {selectedEntry && (
                <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setSelectedEntry(null)}>
                    <div className="bg-[#FAF9F6] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-sm p-12 shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-8">
                             <h2 className="font-serif text-3xl text-stone-800">{selectedEntry.title}</h2>
                             {/* Mood Smiley */}
                             <div className="text-stone-800">
                                {selectedEntry.moodSmiley === 'very_happy' && (
                                   <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 15c1.5 2 4.5 2 6 0" /></svg>
                                )}
                                {(selectedEntry.moodSmiley === 'happy' || !selectedEntry.moodSmiley) && (
                                   <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 15h6" /></svg>
                                )}
                                {selectedEntry.moodSmiley === 'neutral' && (
                                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 15h6" /></svg>
                                )}
                             </div>
                        </div>

                        <div className="font-serif text-xl leading-loose text-stone-800 mb-12">
                            {selectedEntry.refinedEntry}
                        </div>

                        <div className="space-y-6 border-t border-stone-200 pt-8">
                            <h4 className="text-xs uppercase tracking-widest text-stone-400">Raw Reflections</h4>
                            {selectedEntry.prompts?.map((p, idx) => (
                                <div key={idx}>
                                    <p className="text-stone-500 font-medium text-sm mb-1">{p.question}</p>
                                    <p className="text-stone-700 font-serif italic">{p.answer}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
      );
  }

  // --- CREATE MODE ---
  if (step === 4) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center animate-pulse">
            <div className="w-px h-16 bg-stone-300 mb-6"></div>
            <p className="font-serif text-xl text-stone-500 italic">Weaving your thoughts...</p>
        </div>
      );
  }

  const currentQ = questions[step];
  
  return (
    <div className="min-h-[70vh] flex flex-col pt-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between mb-20">
            <button onClick={() => setMode('VIEW')} className="text-stone-400 hover:text-stone-600 text-xs uppercase tracking-widest">Cancel</button>
            <div className="flex gap-2">
                {[0, 1, 2, 3].map(i => <div key={i} className={`h-1 w-8 rounded-full transition-colors ${i <= step ? 'bg-stone-800' : 'bg-stone-200'}`}></div>)}
            </div>
            <span className="text-xs text-stone-400 font-mono">0{step + 1} / 04</span>
        </div>
        
        <div className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full">
            <label className="block font-serif text-4xl md:text-5xl text-stone-800 mb-12 text-center leading-tight">
                {currentQ.label}
            </label>
            <div className="relative mb-12 group">
                <textarea 
                    className="w-full bg-transparent border-b-2 border-stone-100 focus:border-stone-800 outline-none py-4 text-stone-700 font-serif text-2xl min-h-[120px] resize-none transition-colors placeholder:text-stone-200 text-center"
                    placeholder={currentQ.placeholder}
                    value={answers[currentQ.key as keyof typeof answers]}
                    onChange={(e) => setAnswers(prev => ({ ...prev, [currentQ.key]: e.target.value }))}
                    autoFocus
                />
                <button onClick={toggleListening} className={`absolute bottom-4 right-2 p-2 rounded-full transition-all ${isListening ? 'bg-red-100 text-red-500 animate-pulse' : 'bg-transparent text-stone-200 hover:text-stone-400'}`}>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                </button>
            </div>
            
            {/* Mood Selection on Last Step */}
            {step === 3 && (
                <div className="flex justify-center gap-6 mb-12">
                     <button onClick={() => setSelectedMood('neutral')} className={`p-4 rounded-full border transition-all ${selectedMood === 'neutral' ? 'bg-stone-100 border-stone-400' : 'border-stone-200'}`}>
                        <svg className="w-8 h-8 text-stone-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 15h6" /></svg>
                     </button>
                     <button onClick={() => setSelectedMood('happy')} className={`p-4 rounded-full border transition-all ${selectedMood === 'happy' ? 'bg-stone-100 border-stone-400' : 'border-stone-200'}`}>
                        <svg className="w-8 h-8 text-stone-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 15h6" /></svg>
                     </button>
                     <button onClick={() => setSelectedMood('very_happy')} className={`p-4 rounded-full border transition-all ${selectedMood === 'very_happy' ? 'bg-stone-100 border-stone-400' : 'border-stone-200'}`}>
                        <svg className="w-8 h-8 text-stone-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 15c1.5 2 4.5 2 6 0" /></svg>
                     </button>
                </div>
            )}

            <div className="text-center">
                <button onClick={handleNext} disabled={!answers[currentQ.key as keyof typeof answers].trim()} className="bg-stone-800 text-stone-50 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-stone-700 transition-all px-16 py-4 text-xs uppercase tracking-widest font-medium rounded-sm shadow-lg hover:shadow-xl">
                    {step === 3 ? 'Reflect & Save' : 'Next Question'}
                </button>
            </div>
        </div>
    </div>
  );
};
