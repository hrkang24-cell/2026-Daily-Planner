import { Priority, Session, NonNegotiable, WeeklyReflectData, Podcast, DailyWin, JournalEntry, PromptsConfig } from './types';

export const USER_NAME = "Hannah";

export const HERO_IMAGES = [
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=2073&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1608319989330-8d5427d14c2b?q=80&w=1974&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=2020&auto=format&fit=crop", 
];

export const BOTTOM_HERO_IMAGES = [
    "https://images.unsplash.com/photo-1520013573736-18c3937b7774?q=80&w=2070&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?q=80&w=2070&auto=format&fit=crop", 
];

export const WOOD_TEXTURE = "https://images.unsplash.com/photo-1516053676712-4299b9e69748?q=80&w=2072&auto=format&fit=crop";

export const ASPIRATIONAL_IMAGES = [
    "https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?q=80&w=800&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=800&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?q=80&w=800&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1556910103-1c02745a30bf?q=80&w=800&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1519671482538-518b5c2c681c?q=80&w=800&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=800&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=800&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=800&auto=format&fit=crop", 
];

export const DEFAULT_PODCASTS: Podcast[] = [
  { id: 'p1', name: 'The Daily' },
  { id: 'p2', name: 'Hot Smart Rich' },
  { id: 'p3', name: 'Glossy Beauty' },
  { id: 'p4', name: 'The Business of Fashion' },
  { id: 'p5', name: 'Acquired' },
  { id: 'p6', name: 'The Diary Of A CEO' }
];

export const MOCK_EVENTS = [
  { id: 'e1', time: '13:00', title: 'Product Strategy Sync', location: 'Google Meet' },
  { id: 'e2', time: '15:30', title: 'Design Review: Q4', location: 'Figma' },
  { id: 'e3', time: '19:00', title: 'Dinner w/ Sarah', location: 'West Village' },
];

export const MOCK_PRIORITIES: Priority[] = [
  {
    id: '1',
    title: 'Deep Work: Strategy Deck',
    context: 'Clarifying the vision for Q4 before the team sync.',
    completed: false,
    projectDetails: {
        status: 'BEHIND',
        progress: 35,
        goalDate: 'Dec 22',
        tasks: [
            { id: 't1', title: 'Compile Q3 Metrics', deadline: '2026-12-19', completed: false, duration: '2h' },
            { id: 't2', title: 'Draft Narrative Arc', deadline: '2026-12-20', completed: false, duration: '1h' },
            { id: 't3', title: 'Final Slide Design', deadline: '2026-12-21', completed: false, duration: '3h', link: 'https://figma.com/file/123' }
        ]
    }
  },
  {
    id: '2',
    title: 'Review Brand Assets',
    context: 'Ensuring consistency across the new campaign materials.',
    completed: false,
    projectDetails: {
        status: 'ON_TRACK',
        progress: 60,
        goalDate: 'Dec 24',
        tasks: [
            { id: 't4', title: 'Approve Photography', deadline: '2026-12-22', completed: true, duration: '30m' },
            { id: 't5', title: 'Copy Review', deadline: '2026-12-23', completed: false, duration: '45m' }
        ]
    }
  },
  {
    id: '3',
    title: 'Writing Session',
    context: 'Drafting the opening chapter for the personal project.',
    completed: false,
    projectDetails: {
        status: 'EARLY',
        progress: 85,
        goalDate: 'Dec 30',
        tasks: [
            { id: 't6', title: 'Character Sketches', deadline: '2026-12-15', completed: true, duration: '1h' },
            { id: 't7', title: 'First Draft', deadline: '2026-12-28', completed: false, duration: '2h' }
        ]
    }
  }
];

export const NON_NEGOTIABLES: NonNegotiable[] = [
  { id: 'nn1', title: 'Wake', time: '06:00', completed: true },
  { id: 'nn2', title: 'Movement', time: 'Morning', completed: true },
  { id: 'nn3', title: 'Journal', time: 'Evening', completed: false },
  { id: 'nn4', title: 'Sleep', time: '22:30', completed: false },
];

export const INITIAL_DAILY_WINS: DailyWin[] = [
  { id: 'w1', title: 'Water plants', completed: false },
  { id: 'w2', title: 'File expense report', completed: false },
  { id: 'w3', title: 'Text mom', completed: false },
  { id: 'w4', title: 'Clean desk surface', completed: false }
];

export const TODAY_CONTEXT: string[] = [
  'Full moon tonight — expect lower energy.',
  'Focus on completion, not initiation.',
  'Drink more water than usual.'
];

export const INITIAL_WEEKLY_DATA: WeeklyReflectData = {
  themeSet: false, 
  themeTitle: "",
  themeColor: "stone",
  monthlyFocus: [],
  proposedPriorities: [] 
};

export const MOCK_JOURNAL_HISTORY: JournalEntry[] = [
    {
        id: 'je-1',
        date: '2026.10.25',
        title: '2026.10.25',
        refinedEntry: "Today carried a quiet intensity. I learned that patience isn't about waiting, but about keeping a good attitude while working. The morning light in the studio felt particularly grounding, offering a moment of ease before the afternoon rush. I'm deeply grateful for the team's resilience during the launch.",
        tags: ['Growth', 'Gratitude'],
        mood: 'Grounded',
        moodSmiley: 'neutral',
        prompts: [
            { question: 'What did you learn today?', answer: 'Patience is about attitude.'},
            { question: 'What felt good?', answer: 'Morning light in studio.'}
        ]
    },
];

export const MOCK_LAST_WEEK_CONTEXT = {
  completedPriorities: ['Launch Q3 Review', 'Dentist Appointment'],
  incompletePriorities: ['Draft Newsletter', 'Organize Closet'],
  mood: 'Productive but drained',
  journalSummary: 'Felt overwhelmed by mid-week meetings. Craving more solitude.'
};

export const DEFAULT_THEMES = ["Creativity", "Gratitude", "Growth", "Confidence"];

export const DEFAULT_PROMPTS: PromptsConfig = {
    journalRefine: `Based on the following reflections, perform three tasks:
    1. Write a short, cohesive, and elegant journal entry in the first person (voice of the user). The tone should be calm, editorial, introspective, and grateful. No bullet points. One beautiful paragraph.
    2. Select tags ONLY from this list: {{THEMES}}.
    3. Determine the overall mood of the entry (one word).
    
    Inputs:
    {{INPUTS}}
    
    Output JSON: { "refinedEntry": "string", "tags": [], "mood": "string" }`,

    weeklyPriorities: `Act as a high-end executive life coach. Based on context, generate 5 priorities. Output JSON: { "priorities": [{ "title": "string", "context": "string" }] }`,
    
    projectBreakdown: `You are a project manager. Break down this project into actionable tasks.
    Project: {{TITLE}}
    Purpose: {{PURPOSE}}
    Success Criteria: {{CRITERIA}}
    Due Date: {{DUEDATE}}
    Blockers/Context: {{BLOCKERS}}

    Return a list of tasks.
    Output JSON: { "tasks": [ { "title": "string", "duration": "string (e.g. 2h)", "deadline": "YYYY-MM-DD" } ] }`
};
