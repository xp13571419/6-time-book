
import { DayData, DailyReflection, SlotEntry, Goal, DailyChecklist } from '../types';

const STORAGE_KEY_PREFIX = 'six_time_book_';
const GOALS_STORAGE_KEY = 'six_time_book_goals_v1';

// --- User Context Helper ---
// In a real app, this would come from the Auth Provider.
// Here we accept userId as a parameter to support switching accounts.
const getUserPrefix = (userId?: string) => userId ? `${userId}_` : '';

const DEFAULT_CHECKLIST: DailyChecklist = {
  penStory: false,
  fourAwarenesses: false,
  consciousnessSelfie: false,
  miniFourSteps: false,
  toothbrushMeditation: false,
  gratitudeJournal: false,
  successJournal: false,
  encourageOthers: false
};

export const getDayData = (date: string, userId?: string): DayData => {
  try {
    const prefix = getUserPrefix(userId);
    const raw = localStorage.getItem(`${prefix}${STORAGE_KEY_PREFIX}${date}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Ensure new fields exist for backward compatibility
      if (!parsed.reflection.goal) parsed.reflection.goal = '';
      if (!parsed.reflection.meditationDuration) parsed.reflection.meditationDuration = '';
      if (!parsed.reflection.meditationNotes) parsed.reflection.meditationNotes = '';
      if (!parsed.reflection.yogaDuration) parsed.reflection.yogaDuration = '';
      
      // Initialize checklist if it doesn't exist
      if (!parsed.reflection.dailyChecklist) {
          parsed.reflection.dailyChecklist = { ...DEFAULT_CHECKLIST };
      }

      return parsed;
    }
  } catch (e) {
    console.error("Failed to load data", e);
  }
  
  // Return empty structure if not found
  return {
    date,
    entries: {},
    reflection: {
      date,
      goal: '',
      bestThings: ['', '', ''],
      improvements: ['', '', ''],
      coffeeMeditation: '',
      meditationDuration: '',
      meditationNotes: '',
      yogaDuration: '',
      dailyChecklist: { ...DEFAULT_CHECKLIST }
    }
  };
};

export const saveSlotEntry = (date: string, entry: SlotEntry, userId?: string): void => {
  const current = getDayData(date, userId);
  current.entries[entry.slotId] = entry;
  const prefix = getUserPrefix(userId);
  localStorage.setItem(`${prefix}${STORAGE_KEY_PREFIX}${date}`, JSON.stringify(current));
};

export const saveReflection = (date: string, reflection: DailyReflection, userId?: string): void => {
  const current = getDayData(date, userId);
  current.reflection = reflection;
  const prefix = getUserPrefix(userId);
  localStorage.setItem(`${prefix}${STORAGE_KEY_PREFIX}${date}`, JSON.stringify(current));
};

// New function to retrieve all data for statistics
export const getAllReflections = (userId?: string): DailyReflection[] => {
  const reflections: DailyReflection[] = [];
  const prefix = getUserPrefix(userId);
  const searchKey = `${prefix}${STORAGE_KEY_PREFIX}`;
  const goalsKey = `${prefix}${GOALS_STORAGE_KEY}`;

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(searchKey) && key !== goalsKey) {
        const raw = localStorage.getItem(key);
        if (raw) {
           const parsed = JSON.parse(raw) as DayData;
           if (parsed.reflection) {
             // Ensure checklist exists in stats too
             if (!parsed.reflection.dailyChecklist) {
                 parsed.reflection.dailyChecklist = { ...DEFAULT_CHECKLIST };
             }
             reflections.push(parsed.reflection);
           }
        }
      }
    }
  } catch (e) {
    console.error("Failed to load all data", e);
  }
  return reflections;
};

// --- Goal System Storage ---

export const getGoals = (userId?: string): Goal[] => {
    try {
        const prefix = getUserPrefix(userId);
        const raw = localStorage.getItem(`${prefix}${GOALS_STORAGE_KEY}`);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        console.error("Failed to load goals", e);
        return [];
    }
};

export const saveGoals = (goals: Goal[], userId?: string): void => {
    const prefix = getUserPrefix(userId);
    localStorage.setItem(`${prefix}${GOALS_STORAGE_KEY}`, JSON.stringify(goals));
};

export const addGoal = (content: string, type: 'short' | 'long', userId?: string): Goal[] => {
    const goals = getGoals(userId);
    const newGoal: Goal = {
        id: Date.now().toString(),
        content,
        type,
        isCompleted: false,
        createdAt: Date.now()
    };
    const updated = [...goals, newGoal];
    saveGoals(updated, userId);
    return updated;
};

export const completeGoal = (id: string, userId?: string): Goal[] => {
    const goals = getGoals(userId);
    const updated = goals.map(g => 
        g.id === id ? { ...g, isCompleted: true, completedAt: Date.now() } : g
    );
    saveGoals(updated, userId);
    return updated;
};

export const deleteGoal = (id: string, userId?: string): Goal[] => {
    const goals = getGoals(userId);
    const updated = goals.filter(g => g.id !== id);
    saveGoals(updated, userId);
    return updated;
};
