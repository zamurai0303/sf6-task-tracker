export type ResultType = 'success' | 'fail' | 'none';

export interface Task {
  id: string;
  text: string;
}

export interface TaskCounts {
  success: number;
  fail: number;
  none: number;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  tasks: Task[];
  counts: Record<string, TaskCounts>;
  characterCounts: Record<string, Record<string, TaskCounts>>; // characterName -> itemId -> counts
}

export interface NoteItem {
  id: string;
  text: string;
  checked?: boolean; // used for character task items (キャラ対策モード); not used for common
}

export interface NotesData {
  common: NoteItem[];
  characterItems: Record<string, NoteItem[]>;
}
