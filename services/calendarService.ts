// Simulating Google Calendar API response structure
export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  start: { dateTime: string };
  end: { dateTime: string };
  location?: string;
  colorId?: string;
}

export const fetchUpcomingEvents = async (): Promise<GoogleCalendarEvent[]> => {
  // Simulate API latency
  await new Promise(resolve => setTimeout(resolve, 800));

  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];

  return [
    {
      id: 'cal-1',
      summary: 'Product Strategy Sync',
      start: { dateTime: `${dateStr}T13:00:00` },
      end: { dateTime: `${dateStr}T14:00:00` },
      location: 'Google Meet',
    },
    {
      id: 'cal-2',
      summary: 'Design Review: Q4',
      start: { dateTime: `${dateStr}T15:30:00` },
      end: { dateTime: `${dateStr}T16:30:00` },
      location: 'Figma',
    },
    {
      id: 'cal-3',
      summary: 'Dinner w/ Sarah',
      start: { dateTime: `${dateStr}T19:00:00` },
      end: { dateTime: `${dateStr}T21:00:00` },
      location: 'West Village',
    }
  ];
};