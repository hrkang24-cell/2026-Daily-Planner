import { GoogleGenAI } from "@google/genai";
import { GroundingChunk, Priority, ThemeConfig, ProjectTask, NewsSettings } from "../types";

// Safely initialize the client
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key is missing. AI features will not function.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const refineJournalEntry = async (
  promptAnswers: { learned: string; felt: string; grateful: string; hoping: string },
  allowedThemes: string[],
  promptTemplate: string
): Promise<{ refinedEntry: string, tags: string[], mood: string }> => {
  const client = getAiClient();
  if (!client) {
    return {
        refinedEntry: "Journaling is unavailable without an API Key.",
        tags: [],
        mood: "Neutral"
    };
  }

  const inputs = `
    - What I learned: ${promptAnswers.learned}
    - What felt good: ${promptAnswers.felt}
    - What I am grateful for: ${promptAnswers.grateful}
    - What I am hoping for: ${promptAnswers.hoping}`;

  const finalPrompt = promptTemplate
    .replace('{{THEMES}}', allowedThemes.join(', '))
    .replace('{{INPUTS}}', inputs);

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: finalPrompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    const text = response.text || "{}";
    const data = JSON.parse(text);

    return {
        refinedEntry: data.refinedEntry || "Entry generated.",
        tags: data.tags || [],
        mood: data.mood || "Reflective"
    };
  } catch (error) {
    console.error("Error generating journal entry:", error);
    return {
        refinedEntry: "An error occurred.",
        tags: [],
        mood: "Error"
    };
  }
};

export const generateProjectTasks = async (
    projectData: { title: string, purpose: string, successCriteria: string, dueDate: string, blockers: string },
    promptTemplate: string
): Promise<ProjectTask[]> => {
    const client = getAiClient();
    if (!client) return [];

    const finalPrompt = promptTemplate
        .replace('{{TITLE}}', projectData.title)
        .replace('{{PURPOSE}}', projectData.purpose)
        .replace('{{CRITERIA}}', projectData.successCriteria)
        .replace('{{DUEDATE}}', projectData.dueDate)
        .replace('{{BLOCKERS}}', projectData.blockers);

    try {
        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: finalPrompt,
            config: { responseMimeType: "application/json" }
        });
        const data = JSON.parse(response.text || "{}");
        return (data.tasks || []).map((t: any) => ({
            id: `gen-task-${Date.now()}-${Math.random()}`,
            title: t.title,
            duration: t.duration,
            deadline: t.deadline,
            completed: false
        }));
    } catch (e) {
        console.error(e);
        return [];
    }
}

// Keeping legacy functions for compatibility, but updated signatures where needed
export const generatePriorityProposals = async (
    survey: any,
    pastContext: any
): Promise<Priority[]> => {
    return []; 
}

export const generateWeeklyPersonaAndTheme = async (
    selectedPriorities: Priority[]
): Promise<{ personaTitle: string, personaDescription: string, themeConfig: ThemeConfig }> => {
    const client = getAiClient();
    if (!client) throw new Error("No API Key");

    const prompt = `
        Create a "Weekly Persona" and "Visual Theme" based on priorities: ${selectedPriorities.map(p => p.title).join(', ')}.
        Output JSON: { "personaTitle": "string", "personaDescription": "string", "themeConfig": { ... } }
    `;

    try {
        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        return JSON.parse(response.text || "{}");
    } catch (e) {
        return {
            personaTitle: "The Essentialist",
            personaDescription: "Focusing on what truly matters.",
            themeConfig: {
                name: "Default", description: "Default",
                colors: { background: "#FAF9F6", backgroundAlt: "#F5F5F4", textMain: "#292524", textSub: "#A8A29E", accent: "#1C1917", border: "#E7E5E4" },
                fonts: { serif: "Playfair Display", sans: "Inter", sub: "Inter" },
                shapes: { borderRadius: "2px" }
            }
        };
    }
}

export const generateThemeFromMood = async (moodDescription: string): Promise<ThemeConfig | null> => {
    const client = getAiClient();
    if (!client) return null;

    const prompt = `
        Create a sophisticated UI color palette (Hex codes) for a web app based on this mood: "${moodDescription}".
        The design should be minimal, editorial, and clean.
        Output JSON matching this structure:
        {
            "name": "Name of theme",
            "description": "Short explanation",
            "colors": {
                "background": "Main page bg",
                "backgroundAlt": "Secondary bg",
                "textMain": "Primary text",
                "textSub": "Secondary text",
                "accent": "Accent color",
                "border": "Border color"
            },
             "fonts": {
                "serif": "Playfair Display", 
                "sans": "Inter",
                "sub": "Inter"
             },
             "shapes": { "borderRadius": "2px" }
        }
    `;

    try {
        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        return JSON.parse(response.text || "{}");
    } catch (e) {
        console.error(e);
        return null;
    }
};

export const generateNewsBriefing = async (settings: NewsSettings): Promise<{ text: string; chunks: GroundingChunk[] }> => {
  const client = getAiClient();
  if (!client) return { text: "[META_WEATHER] || 72°F Partly Cloudy || NO || NO\n[SYSTEM] **API Key Missing** || . || . || #", chunks: [] };

  const prompt = `
    Generate a morning briefing for a user in Manhattan, NYC.
    
    User Settings:
    - Interested Categories: ${settings.categories.join(', ')}
    - Permitted Sources: ${settings.sources.join(', ')} (Prioritize these)

    Format requirements:
    1. First line MUST be weather metadata: [META_WEATHER] || {Temp & Summary} || {Rain: YES/NO} || {Warning: Max 6 words or NO}
    2. Second line: [META_FED] || YES (if fed news)
    3. 5-7 headlines based on settings. Format: [CATEGORY] Headline in **Bold** || Summary || Source || URL
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] }
    });
    return { text: response.text || "", chunks: (response.candidates?.[0]?.groundingMetadata?.groundingChunks || []) as GroundingChunk[] };
  } catch (error) {
    return { text: "Error fetching news.", chunks: [] };
  }
};

export const getPodcastUpdates = async (podcastNames: string[]): Promise<{ text: string }> => {
    const client = getAiClient();
    if (!client || podcastNames.length === 0) return { text: "" };
    const prompt = `Latest episode for: ${podcastNames.join(', ')}. Format: Name || Title || Activity || Duration || Link || AudioURL`;
    try {
        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { tools: [{ googleSearch: {} }] }
        });
        return { text: response.text || "" };
    } catch (error) {
        return { text: "" };
    }
}
