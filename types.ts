export type ViewState = 'CALENDAR' | 'PROJECTS' | 'JOURNAL' | 'SETTINGS';
export type CalendarTab = 'BRIEFING' | 'TODAY' | 'WEEK' | 'QUICK_WINS';

export type ProjectStatus = 'BEHIND' | 'ON_TRACK' | 'EARLY' | 'NOT_STARTED';

export interface ProjectTask {
  id: string;
  title: string;
  deadline: string;
  duration?: string;
  notes?: string;
  link?: string;
  file?: string; // Simulated file name
  completed: boolean;
}

export interface ProjectDetails {
  status: ProjectStatus;
  progress: number; // 0-100
  goalDate: string;
  tasks: ProjectTask[];
  links?: { title: string; url: string }[];
}

export interface Project {
  id: string;
  title: string;
  context: string;
  completed: boolean;
  projectDetails: ProjectDetails;
  // Survey Data
  category?: string;
  purpose?: string;
  successCriteria?: string;
  blockers?: string;
}

// Alias for backwards compatibility if needed, but we are moving towards Project
export type Priority = Project; 

export interface Session {
  id: string;
  timeRange: string;
  title: string;
  steps: string[];
}

export interface NonNegotiable {
  id: string;
  title: string;
  time?: string;
  completed: boolean;
}

export interface DailyWin {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
  relatedPriorityId?: string;
}

export interface ThemeConfig {
  name: string;
  description: string; 
  colors: {
    background: string;
    backgroundAlt: string;
    textMain: string;
    textSub: string;
    accent: string;
    border: string;
  };
  fonts: {
    serif: string; 
    sans: string;  
    sub: string;   
  };
  shapes: {
    borderRadius: string;
  }
}

export interface WeeklyReflectData {
  themeSet: boolean;
  themeTitle: string;
  themeColor: string;
  personaDescription?: string;
  heroImage?: string;
  monthlyFocus: string[];
  proposedPriorities: Project[];
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  refinedEntry: string;
  tags: string[];
  mood: string; // The text description (e.g., "Grounded")
  moodSmiley?: 'neutral' | 'happy' | 'very_happy';
  prompts?: { question: string; answer: string }[];
}

export interface Podcast {
  id: string;
  name: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface RitualsState {
  wake: boolean;
  movement: boolean;
  journal: boolean;
  sleep: boolean;
}

export interface PromptsConfig {
  journalRefine: string;
  weeklyPriorities: string;
  projectBreakdown: string;
}

export interface NewsSettings {
  categories: string[];
  sources: string[];
}
