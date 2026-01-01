
export type EntryType = 'plus' | 'minus' | 'todo';

export interface TimeSlot {
  id: number;
  label: string; // e.g., "08:00", "Morning"
  description?: string; // e.g., "Breakfast time"
}

export interface SlotEntry {
  slotId: number;
  seedCategory: string; // The "Seed" or Target
  plus: string; // What I did right (+)
  minus: string; // What I did wrong (-)
  todo: string; // Correction/Plan
  timestamp: number;
}

// New checklist interface for specific practices
export interface DailyChecklist {
  penStory: boolean;          // 笔的故事
  fourAwarenesses: boolean;   // 四觉知
  consciousnessSelfie: boolean; // 意识自拍
  miniFourSteps: boolean;     // mini四步骤
  toothbrushMeditation: boolean; // 刷牙冥想
  gratitudeJournal: boolean;  // 感恩日记
  successJournal: boolean;    // 成功日记
  encourageOthers: boolean;   // 鼓励他人
}

export interface DailyReflection {
  date: string; // YYYY-MM-DD
  goal: string; // Keep for backward compatibility or "Today's specific intention"
  bestThings: string[]; // 3 things
  improvements: string[]; // 3 things
  coffeeMeditation: string; // End of day joy
  meditationDuration: string; // Minutes
  meditationNotes: string; // Brief feeling
  yogaDuration: string; // Minutes
  dailyChecklist: DailyChecklist; // New field
}

export interface DayData {
  date: string; // YYYY-MM-DD
  entries: { [slotId: number]: SlotEntry };
  reflection: DailyReflection;
}

// --- New Goal System Types ---
export type GoalType = 'short' | 'long'; // short: e.g. lose 5kg, long: e.g. IPO

export interface Goal {
  id: string;
  content: string;
  type: GoalType;
  isCompleted: boolean;
  createdAt: number;
  completedAt?: number;
}

export const DEFAULT_SLOTS: TimeSlot[] = [
  { id: 1, label: "07:00", description: "起床/早餐" },
  { id: 2, label: "10:00", description: "上午工作" },
  { id: 3, label: "12:00", description: "午餐/休息" },
  { id: 4, label: "15:00", description: "下午工作" },
  { id: 5, label: "18:00", description: "晚餐/家庭" },
  { id: 6, label: "21:00", description: "睡前" },
];

export const COMMON_SEEDS = [
  "保护生命 (健康)",
  "尊重他人财物 (财富)",
  "尊重他人关系 (和谐)",
  "诚实的言语 (诚信)",
  "促进人和谐 (团结)",
  "友善的言语 (悦耳)",
  "有意义的言语 (智慧)",
  "为他人开心 (不嫉妒)",
  "同情他人 (慈悲)",
  "正确的各种观 (笔的故事)"
];
