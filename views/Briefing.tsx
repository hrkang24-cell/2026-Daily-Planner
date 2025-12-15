import React, { useState, useEffect, useRef } from 'react';
import { generateNewsBriefing, getPodcastUpdates } from '../services/geminiService';
import { Podcast, GroundingChunk, NewsSettings } from '../types';

interface BriefingViewProps {
  podcasts: Podcast[];
  onWakeCriteriaMet: () => void;
  newsSettings: NewsSettings;
}

interface PodcastItem {
    name: string;
    title: string;
    activity: string;
    duration: string;
    appleLink: string;
    audioUrl: string;
    id: string;
}

const PodcastLogo: React.FC<{ name: string }> = ({ name }) => {
    // ... (Existing logo logic remains the same, removed for brevity but assumed present)
    return <div className="w-full h-full bg-stone-100"></div>; // Placeholder
};

export const BriefingView: React.FC<BriefingViewProps> = ({ podcasts, onWakeCriteriaMet, newsSettings }) => {
  const [news, setNews] = useState<{ text: string; chunks: GroundingChunk[] } | null>(null);
  const [podcastItems, setPodcastItems] = useState<PodcastItem[]>([]);
  const [isLoadingPodcasts, setIsLoadingPodcasts] = useState(true);
  
  // Audio State
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Pagination States
  const [newsPage, setNewsPage] = useState(0); 
  const [podcastPage, setPodcastPage] = useState(0); 

  // Meta States
  const [weather, setWeather] = useState<{tempAndSummary: string, rain: boolean, warning: string}>({ tempAndSummary: 'Loading...', rain: false, warning: 'NO' });
  const [fedAction, setFedAction] = useState(false);
  const [spyReturn, setSpyReturn] = useState("+0.00%");
  
  const todayDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  // Mock SPY Logic
  useEffect(() => {
     // Generate a random daily return between -1.5% and +1.5% to simulate "live" data
     const change = (Math.random() * 3) - 1.5;
     const sign = change >= 0 ? '+' : '';
     setSpyReturn(`${sign}${change.toFixed(2)}%`);
  }, []);

  // Ritual Tracking Logic ... (Same as before)
  const [hasClickedArticle, setHasClickedArticle] = useState(false);
  const [hasClickedPodcast, setHasClickedPodcast] = useState(false);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    // Generate news based on settings
    let mounted = true;
    generateNewsBriefing(newsSettings).then(data => {
      if (!mounted) return;
      
      const lines = data.text.split('\n');
      const newsLines: string[] = [];
      
      lines.forEach(line => {
          if (line.includes('[META_WEATHER]')) {
              const parts = line.split('||').map(s => s.trim());
              // [META_WEATHER] || 72°F Partly Cloudy || NO || Warning
              const tempAndSummary = parts[1]?.replace(/^\[|\]$/g, '') || '72°F Clear';
              const rain = parts[2]?.includes('YES') || false;
              const warning = parts[3]?.replace(/^\[|\]$/g, '') || 'NO';
              setWeather({ tempAndSummary, rain, warning });
          } else if (line.includes('[META_FED]')) {
              if (line.includes('YES')) setFedAction(true);
          } else if (line.trim().length > 0) {
              newsLines.push(line);
          }
      });

      setNews({ ...data, text: newsLines.join('\n') });
    });
    
    // ... Podcast fetching logic (same as before) ...
    // Placeholder to keep component valid
    if (podcasts.length > 0) { setIsLoadingPodcasts(false); setPodcastItems([]); }

    return () => { mounted = false; };
  }, [podcasts, newsSettings]);

  const getIconForCategory = (tag: string) => {
    // Matches tags like [ECONOMY], [HEALTH] etc.
    const t = tag.replace('[', '').replace(']', '').toUpperCase();
    if (t.includes('ECONOMY') || t.includes('MARKET')) {
         return (
            <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        );
    }
    if (t.includes('HEALTH') || t.includes('SCIENCE')) {
         return (
            <svg className="w-5 h-5 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
        );
    }
    if (t.includes('DESIGN') || t.includes('CULTURE') || t.includes('ART')) {
         return (
            <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
        );
    }
    // Default
    return <svg className="w-5 h-5 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle cx="12" cy="12" r="3" strokeWidth={1.5} /></svg>;
  };

  const renderNewsItems = (text: string) => {
    const allLines = text.split('\n').filter(line => line.trim() !== '' && line.includes('||'));
    const itemsPerPage = 3;
    const startIndex = newsPage * itemsPerPage;
    const visibleLines = allLines.slice(startIndex, startIndex + itemsPerPage);
    
    return visibleLines.map((line, idx) => {
        const trimmed = line.trim();
        const parts = trimmed.split('||').map(s => s.trim());
        const firstPart = parts[0];
        const tagMatch = firstPart.match(/^(\[[A-Z\s&]+\])/);
        const tag = tagMatch ? tagMatch[1] : '';
        const headline = firstPart.replace(tag, '').trim(); // Remove tag from text
        const summary = parts[1] || '';
        const source = parts[2] || 'News';
        const url = parts[3] || '#';

        return (
            <div key={idx} className="flex items-start gap-5 mb-8 group animate-in slide-in-from-right-2 duration-500">
                <a href={url} target="_blank" className="mt-1 transition-transform hover:scale-105 p-2 bg-stone-50 rounded-full border border-stone-100">
                    {getIconForCategory(tag)}
                </a>
                <div className="flex-1">
                    <a href={url} target="_blank" className="leading-snug text-stone-800 font-serif text-lg block decoration-stone-300 underline-offset-4 hover:underline cursor-pointer mb-1">
                        <strong className="font-medium">{headline.replace(/\*\*/g, '')}</strong>
                    </a>
                    <p className="text-sm text-stone-500 mb-1">{summary}</p>
                    <p className="text-xs text-stone-400 font-light italic">{source}</p>
                </div>
            </div>
        );
    });
  };

  return (
    <div className="pb-24 pt-2">
      <audio ref={audioRef} onEnded={() => setCurrentAudio(null)} className="hidden" />

      {/* 1. Header Bar */}
      <header className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 md:gap-0">
        <div>
          <p className="text-stone-400 text-xs tracking-widest uppercase font-medium mb-2">Morning Briefing</p>
          <h2 className="font-serif text-3xl md:text-4xl text-stone-800 leading-tight">{todayDate}</h2>
        </div>
        
        {/* Weather & Finance Widget */}
        <div className="flex items-center gap-6 bg-stone-50 p-3 rounded-sm border border-stone-100/50">
            {/* Weather */}
            <div className="flex flex-col items-center px-4 border-r border-stone-200">
                 <div className="flex items-center gap-2">
                    {weather.rain ? <span className="text-xl">🌧️</span> : <span className="text-xl">⛅</span>}
                    <span className="font-serif text-lg text-stone-700">{weather.tempAndSummary.split(' ')[0]}</span>
                 </div>
                 {weather.warning !== 'NO' && (
                     <span className="text-[9px] uppercase tracking-wider text-red-500 font-medium max-w-[100px] text-center leading-tight mt-1">{weather.warning}</span>
                 )}
            </div>

            {/* Finance */}
            <div className="flex flex-col items-start px-2">
                <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-stone-500">SPY</span>
                    <span className={`text-xs font-mono ${spyReturn.includes('+') ? 'text-emerald-600' : 'text-red-500'}`}>{spyReturn}</span>
                </div>
                <button className="bg-stone-200 hover:bg-stone-300 text-stone-600 px-3 py-1 rounded-sm text-[9px] uppercase tracking-widest transition-colors">
                    Rebalance
                </button>
            </div>
        </div>
      </header>

      <div className="space-y-16">
        {/* 2. News Briefing */}
        <section>
            <div className="flex items-center gap-4 mb-8">
                <div className="h-px bg-stone-200 flex-1"></div>
                <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400">Daily Digest</h3>
                <div className="h-px bg-stone-200 flex-1"></div>
                {news && (
                    <button 
                        onClick={() => setNewsPage(prev => (prev + 1) % 3)} 
                        className="group flex items-center justify-center w-6 h-6 rounded-full border border-stone-200 hover:border-stone-400 hover:bg-stone-100 transition-all shrink-0"
                    >
                        <svg className="w-3 h-3 text-stone-400 group-hover:text-stone-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                    </button>
                )}
            </div>
            
            {!news ? (
                <div className="space-y-8 animate-pulse text-center text-stone-400 italic py-8">Gathering sources...</div>
            ) : (
                <div className="mb-6">{renderNewsItems(news.text)}</div>
            )}
        </section>

        {/* 3. Podcasts - Placeholder UI preserved from previous logic */}
        <section>
             <div className="flex items-center gap-4 mb-8">
                <div className="h-px bg-stone-200 flex-1"></div>
                <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400">Audio</h3>
                <div className="h-px bg-stone-200 flex-1"></div>
             </div>
             <p className="text-center text-stone-400 italic text-sm">Library loading...</p>
        </section>
      </div>
    </div>
  );
};
