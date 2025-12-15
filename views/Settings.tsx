import React, { useState } from 'react';
import { Podcast, ThemeConfig, NonNegotiable, PromptsConfig, Priority, NewsSettings } from '../types';
import { generateThemeFromMood } from '../services/geminiService';

interface SettingsViewProps {
    podcasts: Podcast[];
    onAddPodcast: (name: string) => void;
    onRemovePodcast: (id: string) => void;
    currentTheme: ThemeConfig;
    onUpdateTheme: (theme: ThemeConfig) => void;
    nonNegotiables: NonNegotiable[];
    onUpdateNonNegotiables: (items: NonNegotiable[]) => void;
    workingHours: { start: string, end: string };
    onUpdateWorkingHours: (hours: { start: string, end: string }) => void;
    annualThemes: string[];
    onUpdateAnnualThemes: (themes: string[]) => void;
    prompts: PromptsConfig;
    onUpdatePrompts: (prompts: PromptsConfig) => void;
    projects: Priority[];
    newsSettings: NewsSettings;
    onUpdateNewsSettings: (settings: NewsSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ 
    podcasts, onAddPodcast, onRemovePodcast, 
    currentTheme, onUpdateTheme, 
    nonNegotiables, onUpdateNonNegotiables,
    workingHours, onUpdateWorkingHours,
    annualThemes, onUpdateAnnualThemes,
    prompts, onUpdatePrompts,
    projects,
    newsSettings,
    onUpdateNewsSettings
}) => {
  const [newPodcast, setNewPodcast] = useState('');
  const [newThemeTag, setNewThemeTag] = useState('');
  const [themeMood, setThemeMood] = useState('');
  const [isGeneratingTheme, setIsGeneratingTheme] = useState(false);

  const handleColorChange = (key: keyof ThemeConfig['colors'], value: string) => onUpdateTheme({ ...currentTheme, colors: { ...currentTheme.colors, [key]: value } });
  
  const generateExportLink = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projects, null, 2));
    return dataStr;
  };

  const handleGenerateTheme = async () => {
      if (!themeMood) return;
      setIsGeneratingTheme(true);
      const newTheme = await generateThemeFromMood(themeMood);
      if (newTheme) {
          onUpdateTheme(newTheme);
      }
      setIsGeneratingTheme(false);
  };

  return (
    <div className="pb-24 pt-8">
       <section className="mb-12">
        <p className="text-stone-400 text-xs tracking-widest uppercase font-medium mb-2">Configuration</p>
        <h2 className="font-serif text-3xl md:text-4xl text-stone-800 leading-tight">Settings</h2>
      </section>

      <div className="space-y-16">
        
        {/* Visual Identity */}
        <div className="pb-10 border-b border-stone-200/50">
            <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400 mb-6">Visual Identity</h3>
            <div className="bg-stone-50 p-8 rounded-sm border border-stone-100 space-y-8">
                <div>
                    <span className="text-xs uppercase tracking-widest text-stone-400 block mb-4">Color Palette (Hex)</span>
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                        {Object.entries(currentTheme.colors).map(([key, value]) => (
                            <div key={key} className="space-y-2">
                                <div className="flex items-center gap-2 border border-stone-200 p-1 bg-white rounded-sm">
                                    <input type="color" value={value} onChange={(e) => handleColorChange(key as any, e.target.value)} className="w-8 h-8 rounded-sm border-none cursor-pointer" />
                                    <input type="text" value={value} onChange={(e) => handleColorChange(key as any, e.target.value)} className="w-full text-[10px] font-mono outline-none uppercase" />
                                </div>
                                <div className="flex flex-col"><span className="text-[10px] uppercase font-bold text-stone-500">{key}</span></div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* AI Theme Gen */}
                <div className="border-t border-stone-200 pt-6">
                    <span className="text-xs uppercase tracking-widest text-stone-400 block mb-4">AI Palette Generator</span>
                    <div className="flex gap-4">
                        <input 
                            className="flex-1 bg-white border border-stone-200 py-2 px-4 text-sm font-serif outline-none" 
                            placeholder="e.g., 'Rainy day in Kyoto' or 'High contrast minimalist fashion'"
                            value={themeMood}
                            onChange={(e) => setThemeMood(e.target.value)}
                        />
                        <button 
                            onClick={handleGenerateTheme} 
                            disabled={isGeneratingTheme || !themeMood}
                            className="bg-stone-800 text-white px-6 py-2 text-xs uppercase tracking-widest rounded-sm disabled:opacity-50"
                        >
                            {isGeneratingTheme ? 'Generating...' : 'Suggest Palette'}
                        </button>
                    </div>
                    <p className="text-[10px] text-stone-400 mt-2">Uses AI to generate a cohesive color scheme based on your mood.</p>
                </div>
            </div>
        </div>

        {/* News Settings */}
        <div className="pb-10 border-b border-stone-200/50">
            <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400 mb-6">News Feed</h3>
            <div className="bg-stone-50 p-8 rounded-sm border border-stone-100 space-y-6">
                 <div>
                    <label className="text-xs uppercase text-stone-400 block mb-2">Categories (Comma separated)</label>
                    <input 
                        className="w-full bg-white border border-stone-200 p-3 text-sm" 
                        value={newsSettings.categories.join(', ')} 
                        onChange={e => onUpdateNewsSettings({...newsSettings, categories: e.target.value.split(',').map(s => s.trim())})} 
                    />
                </div>
                <div>
                    <label className="text-xs uppercase text-stone-400 block mb-2">Permitted Sources (Comma separated)</label>
                    <input 
                        className="w-full bg-white border border-stone-200 p-3 text-sm" 
                        value={newsSettings.sources.join(', ')} 
                        onChange={e => onUpdateNewsSettings({...newsSettings, sources: e.target.value.split(',').map(s => s.trim())})} 
                    />
                </div>
            </div>
        </div>

        {/* Annual Themes */}
        <div className="pb-10 border-b border-stone-200/50">
            <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400 mb-6">Annual Themes (Journal Tags)</h3>
            <div className="bg-stone-50 p-8 rounded-sm border border-stone-100">
                <div className="flex flex-wrap gap-2 mb-4">
                    {annualThemes.map(tag => (
                        <div key={tag} className="bg-white px-3 py-1 rounded-full text-xs text-stone-600 border border-stone-200 flex items-center gap-2">
                            {tag} <button onClick={() => onUpdateAnnualThemes(annualThemes.filter(t => t !== tag))} className="text-stone-300 hover:text-red-400">×</button>
                        </div>
                    ))}
                </div>
                <div className="flex gap-4">
                    <input className="flex-1 bg-transparent border-b border-stone-200 py-2 outline-none" placeholder="New theme..." value={newThemeTag} onChange={e => setNewThemeTag(e.target.value)} />
                    <button onClick={() => { if(newThemeTag) { onUpdateAnnualThemes([...annualThemes, newThemeTag]); setNewThemeTag(''); }}} className="text-xs uppercase bg-stone-800 text-white px-4 rounded-sm">Add</button>
                </div>
            </div>
        </div>

        {/* API Prompts */}
        <div className="pb-10 border-b border-stone-200/50">
            <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400 mb-6">API Configuration</h3>
            <div className="bg-stone-50 p-8 rounded-sm border border-stone-100 space-y-6">
                <div>
                    <label className="text-xs uppercase text-stone-400 block mb-2">Project Breakdown Prompt</label>
                    <textarea className="w-full h-32 p-3 text-xs font-mono text-stone-600 bg-white border border-stone-200" value={prompts.projectBreakdown} onChange={e => onUpdatePrompts({...prompts, projectBreakdown: e.target.value})} />
                </div>
                <div>
                    <label className="text-xs uppercase text-stone-400 block mb-2">Journal Refinement Prompt</label>
                    <textarea className="w-full h-32 p-3 text-xs font-mono text-stone-600 bg-white border border-stone-200" value={prompts.journalRefine} onChange={e => onUpdatePrompts({...prompts, journalRefine: e.target.value})} />
                </div>
            </div>
        </div>

        {/* Data Export */}
        <div className="pb-10">
            <h3 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400 mb-6">Data Management</h3>
            <div className="bg-stone-50 p-8 rounded-sm border border-stone-100 flex items-center justify-between">
                <div>
                    <h4 className="font-serif text-lg text-stone-800">Export Project Data</h4>
                    <p className="text-sm text-stone-500">Download your projects and tasks as JSON.</p>
                </div>
                <a href={generateExportLink()} download="2026_projects.json" className="bg-stone-800 text-white px-6 py-2 text-xs uppercase rounded-sm hover:bg-stone-700">Download</a>
            </div>
        </div>
      </div>
    </div>
  );
};
