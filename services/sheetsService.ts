import { Priority } from "../types";

export const GOOGLE_SHEET_URL = "https://docs.google.com/spreadsheets/d/mock-sheet-id/edit";

export const fetchProjectsFromSheet = async (): Promise<Priority[]> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Mock Data reflecting columns: [Project #, Project Title, Subtasks, Due Date]
  return [
    {
        id: 'sheet-1',
        title: 'Q4 Brand Elevation',
        context: 'Refining the visual language for the holiday campaign.',
        completed: false,
        projectDetails: {
            status: 'ON_TRACK',
            progress: 45,
            goalDate: 'Nov 15',
            tasks: [
                { id: 't1', title: 'Finalize Moodboard', deadline: 'Oct 28', completed: true },
                { id: 't2', title: 'Asset Handoff', deadline: 'Nov 01', completed: false }
            ]
        }
    },
    {
        id: 'sheet-2',
        title: 'Personal Finance Audit',
        context: 'End of year review of investments and allocation.',
        completed: false,
        projectDetails: {
            status: 'BEHIND',
            progress: 20,
            goalDate: 'Nov 30',
            tasks: [
                { id: 't3', title: 'Download Statements', deadline: 'Oct 30', completed: false },
                { id: 't4', title: 'Spreadsheet Update', deadline: 'Nov 05', completed: false }
            ]
        }
    },
    {
        id: 'sheet-3',
        title: 'Apartment Renewal',
        context: 'Sourcing new pieces for the living room.',
        completed: false,
        projectDetails: {
            status: 'EARLY',
            progress: 80,
            goalDate: 'Dec 01',
            tasks: [
                { id: 't5', title: 'Order Sofa', deadline: 'Done', completed: true },
                { id: 't6', title: 'Select Rug', deadline: 'Oct 29', completed: false }
            ]
        }
    }
  ];
};