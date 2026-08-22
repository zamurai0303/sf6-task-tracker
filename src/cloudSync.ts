import { supabase } from './supabase';
import type { DailyRecord, NotesData } from './types';
import type { Theme } from './storage';

export interface CloudSettings {
  characterMode: boolean;
  theme: Theme;
}

export async function pullDailyRecord(userId: string, date: string): Promise<DailyRecord | null> {
  const { data, error } = await supabase
    .from('daily_records')
    .select('date, tasks, counts, character_counts')
    .eq('user_id', userId)
    .eq('date', date)
    .maybeSingle();
  if (error || !data) return null;
  return {
    date: data.date,
    tasks: data.tasks ?? [],
    counts: data.counts ?? {},
    characterCounts: data.character_counts ?? {},
  };
}

export async function pushDailyRecord(userId: string, record: DailyRecord): Promise<void> {
  await supabase.from('daily_records').upsert({
    user_id: userId,
    date: record.date,
    tasks: record.tasks,
    counts: record.counts,
    character_counts: record.characterCounts,
    updated_at: new Date().toISOString(),
  });
}

export async function pullNotes(userId: string): Promise<NotesData | null> {
  const { data, error } = await supabase
    .from('notes')
    .select('common, character_items')
    .eq('user_id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return {
    common: data.common ?? [],
    characterItems: data.character_items ?? {},
  };
}

export async function pushNotes(userId: string, notes: NotesData): Promise<void> {
  await supabase.from('notes').upsert({
    user_id: userId,
    common: notes.common,
    character_items: notes.characterItems,
    updated_at: new Date().toISOString(),
  });
}

export async function pullSettings(userId: string): Promise<CloudSettings | null> {
  const { data, error } = await supabase
    .from('settings')
    .select('character_mode, theme')
    .eq('user_id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return {
    characterMode: Boolean(data.character_mode),
    theme: data.theme === 'dark' ? 'dark' : 'light',
  };
}

export async function pushSettings(userId: string, settings: CloudSettings): Promise<void> {
  await supabase.from('settings').upsert({
    user_id: userId,
    character_mode: settings.characterMode,
    theme: settings.theme,
    updated_at: new Date().toISOString(),
  });
}
