import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { DailyRecord, NoteItem, NotesData, ResultType, Task } from './types';
import {
  getTodayDate,
  loadCharacterMode,
  loadDailyRecord,
  loadNotes,
  loadTheme,
  saveCharacterMode,
  saveDailyRecord,
  saveNotes,
  saveTheme,
  type Theme,
} from './storage';
import { COMMON_TASK_SUGGESTIONS, MAX_TASKS } from './constants';
import { ROUND_LABELS } from './roundLabels';
import { supabase } from './supabase';
import {
  pullDailyRecord,
  pullNotes,
  pullSettings,
  pushDailyRecord,
  pushNotes,
  pushSettings,
} from './cloudSync';
import { TaskInputForm } from './components/TaskInputForm';
import { TaskList } from './components/TaskList';
import { SwipeScreen } from './components/SwipeScreen';
import { NotesMenuScreen } from './components/NotesMenuScreen';
import { NoteEditScreen } from './components/NoteEditScreen';
import { BottomNav } from './components/BottomNav';
import { CharacterSelectScreen } from './components/CharacterSelectScreen';
import { CharacterStatsScreen } from './components/CharacterStatsScreen';
import { PreSwipeScreen } from './components/PreSwipeScreen';
import { RoundRecapScreen } from './components/RoundRecapScreen';
import './styles.css';

type Screen =
  | 'input'
  | 'home'
  | 'swipe'
  | 'notes'
  | 'noteEdit'
  | 'charSelect'
  | 'charStats'
  | 'preSwipe'
  | 'roundRecap';
type SwipeHistoryEntry =
  | { kind: 'daily'; taskId: string; result: ResultType }
  | { kind: 'character'; characterName: string; itemId: string; result: ResultType };

function buildRecord(date: string, tasks: Task[], previous: DailyRecord | null): DailyRecord {
  const counts: DailyRecord['counts'] = {};
  for (const task of tasks) {
    counts[task.id] = previous?.counts[task.id] ?? { success: 0, fail: 0, none: 0 };
  }
  return { date, tasks, counts, characterCounts: previous?.characterCounts ?? {} };
}

function App() {
  const today = getTodayDate();
  const [record, setRecord] = useState<DailyRecord | null>(() => loadDailyRecord(today));
  const [screen, setScreen] = useState<Screen>(record === null ? 'input' : 'home');
  const [swipeHistory, setSwipeHistory] = useState<SwipeHistoryEntry[]>([]);
  const [swipeMode, setSwipeMode] = useState<'daily' | 'character'>('daily');
  const [swipeCharacter, setSwipeCharacter] = useState<string | null>(null);
  const [swipeStartIndex, setSwipeStartIndex] = useState(0);
  const [sessionKey, setSessionKey] = useState(0);
  const [notes, setNotes] = useState<NotesData>(() => loadNotes());
  const [activeNoteKey, setActiveNoteKey] = useState<string | null>(null);
  const [statsCharacter, setStatsCharacter] = useState<string | null>(null);
  const [characterModeOn, setCharacterModeOn] = useState(() => loadCharacterMode());
  const [preSwipeCharacter, setPreSwipeCharacter] = useState<string | null>(null);
  const [reviewedRounds, setReviewedRounds] = useState<string[]>([]);
  const [selectedRounds, setSelectedRounds] = useState<Set<string>>(new Set());
  const [theme, setTheme] = useState(() => loadTheme());
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [cloudRecord, cloudNotes, cloudSettings] = await Promise.all([
        pullDailyRecord(user.id, today),
        pullNotes(user.id),
        pullSettings(user.id),
      ]);

      if (cloudRecord) {
        saveDailyRecord(cloudRecord);
        setRecord(cloudRecord);
      } else if (record) {
        pushDailyRecord(user.id, record);
      }

      if (cloudNotes) {
        saveNotes(cloudNotes);
        setNotes(cloudNotes);
      } else {
        pushNotes(user.id, notes);
      }

      if (cloudSettings) {
        saveCharacterMode(cloudSettings.characterMode);
        saveTheme(cloudSettings.theme);
        setCharacterModeOn(cloudSettings.characterMode);
        setTheme(cloudSettings.theme);
      } else {
        pushSettings(user.id, { characterMode: characterModeOn, theme });
      }
    })();
    // Only re-run when the signed-in user changes, not on every local edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  function persistRecord(next: DailyRecord) {
    saveDailyRecord(next);
    if (user) pushDailyRecord(user.id, next);
  }

  function persistNotes(next: NotesData) {
    saveNotes(next);
    if (user) pushNotes(user.id, next);
  }

  function persistSettings(nextCharacterMode: boolean, nextTheme: Theme) {
    saveCharacterMode(nextCharacterMode);
    saveTheme(nextTheme);
    if (user) pushSettings(user.id, { characterMode: nextCharacterMode, theme: nextTheme });
  }

  function toggleRound(label: string) {
    setSelectedRounds((prev) => {
      const next = new Set(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  }

  function handleStartSwipeFromPreSwipe() {
    setReviewedRounds(ROUND_LABELS.filter((label) => selectedRounds.has(label)));
    if (preSwipeCharacter) {
      startCharSwipe(preSwipeCharacter, 0);
    } else {
      startSwipe(0);
    }
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  function handleToggleTheme() {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      persistSettings(characterModeOn, next);
      return next;
    });
  }

  function handleTasksSubmit(tasks: Task[]) {
    const next = buildRecord(today, tasks, record);
    persistRecord(next);
    setRecord(next);

    setNotes((prev) => {
      const existingTexts = new Set(prev.common.map((c) => c.text));
      const newItems: NoteItem[] = tasks
        .filter((t) => !existingTexts.has(t.text))
        .map((t) => ({ id: crypto.randomUUID(), text: t.text }));
      if (newItems.length === 0) return prev;
      const merged = { ...prev, common: [...prev.common, ...newItems] };
      persistNotes(merged);
      return merged;
    });

    setScreen('home');
  }

  function handleRecord(taskId: string, result: ResultType) {
    setRecord((prev) => {
      if (!prev) return prev;
      const next: DailyRecord = {
        ...prev,
        counts: {
          ...prev.counts,
          [taskId]: {
            ...prev.counts[taskId],
            [result]: prev.counts[taskId][result] + 1,
          },
        },
      };
      persistRecord(next);
      return next;
    });
    setSwipeHistory((prev) => [...prev, { kind: 'daily', taskId, result }]);
  }

  function handleCharRecord(characterName: string, itemId: string, result: ResultType) {
    setRecord((prev) => {
      if (!prev) return prev;
      const charCounts = prev.characterCounts[characterName] ?? {};
      const current = charCounts[itemId] ?? { success: 0, fail: 0, none: 0 };
      const next: DailyRecord = {
        ...prev,
        characterCounts: {
          ...prev.characterCounts,
          [characterName]: {
            ...charCounts,
            [itemId]: { ...current, [result]: current[result] + 1 },
          },
        },
      };
      persistRecord(next);
      return next;
    });
    setSwipeHistory((prev) => [...prev, { kind: 'character', characterName, itemId, result }]);
  }

  function startSwipe(startIndex: number) {
    setSwipeMode('daily');
    setSwipeCharacter(null);
    setSwipeStartIndex(startIndex);
    setSessionKey((k) => k + 1);
    setScreen('swipe');
  }

  function startCharSwipe(characterName: string, startIndex: number) {
    setSwipeMode('character');
    setSwipeCharacter(characterName);
    setSwipeStartIndex(startIndex);
    setSessionKey((k) => k + 1);
    setScreen('swipe');
  }

  function handleUndo() {
    if (swipeHistory.length === 0 || !record) return;
    const last = swipeHistory[swipeHistory.length - 1];
    setSwipeHistory((prev) => prev.slice(0, -1));

    if (last.kind === 'daily') {
      setRecord((prev) => {
        if (!prev) return prev;
        const current = prev.counts[last.taskId];
        const next: DailyRecord = {
          ...prev,
          counts: {
            ...prev.counts,
            [last.taskId]: {
              ...current,
              [last.result]: Math.max(0, current[last.result] - 1),
            },
          },
        };
        persistRecord(next);
        return next;
      });
      const idx = record.tasks.findIndex((t) => t.id === last.taskId);
      startSwipe(idx < 0 ? 0 : idx);
    } else {
      setRecord((prev) => {
        if (!prev) return prev;
        const charCounts = prev.characterCounts[last.characterName] ?? {};
        const current = charCounts[last.itemId] ?? { success: 0, fail: 0, none: 0 };
        const next: DailyRecord = {
          ...prev,
          characterCounts: {
            ...prev.characterCounts,
            [last.characterName]: {
              ...charCounts,
              [last.itemId]: {
                ...current,
                [last.result]: Math.max(0, current[last.result] - 1),
              },
            },
          },
        };
        persistRecord(next);
        return next;
      });
      const items = (notes.characterItems[last.characterName] ?? []).filter((i) => i.checked);
      const idx = items.findIndex((i) => i.id === last.itemId);
      startCharSwipe(last.characterName, idx < 0 ? 0 : idx);
    }
  }

  function getNoteItems(key: string): NoteItem[] {
    return key === 'common' ? notes.common : (notes.characterItems[key] ?? []);
  }

  function setNoteItems(key: string, items: NoteItem[]) {
    setNotes((prev) => {
      const next: NotesData =
        key === 'common'
          ? { ...prev, common: items }
          : { ...prev, characterItems: { ...prev.characterItems, [key]: items } };
      persistNotes(next);
      return next;
    });
  }

  function openNoteEdit(key: string) {
    setActiveNoteKey(key);
    setScreen('noteEdit');
  }

  function isCommonChecked(text: string): boolean {
    return record?.tasks.some((t) => t.text === text) ?? false;
  }

  function handleToggleCommonTask(item: NoteItem) {
    setRecord((prev) => {
      if (!prev) return prev;
      const exists = prev.tasks.some((t) => t.text === item.text);
      let next: DailyRecord;
      if (exists) {
        const removedIds = prev.tasks.filter((t) => t.text === item.text).map((t) => t.id);
        const nextCounts = { ...prev.counts };
        for (const id of removedIds) delete nextCounts[id];
        next = {
          ...prev,
          tasks: prev.tasks.filter((t) => t.text !== item.text),
          counts: nextCounts,
        };
      } else {
        if (prev.tasks.length >= MAX_TASKS) return prev;
        const newTask: Task = { id: crypto.randomUUID(), text: item.text };
        next = {
          ...prev,
          tasks: [...prev.tasks, newTask],
          counts: { ...prev.counts, [newTask.id]: { success: 0, fail: 0, none: 0 } },
        };
      }
      persistRecord(next);
      return next;
    });
  }

  function countCharacterChecked(characterName: string): number {
    return (notes.characterItems[characterName] ?? []).filter((i) => i.checked).length;
  }

  function handleToggleCharacterCheck(characterName: string, item: NoteItem) {
    setNotes((prev) => {
      const items = prev.characterItems[characterName] ?? [];
      const isChecked = items.find((i) => i.id === item.id)?.checked ?? false;
      if (!isChecked && items.filter((i) => i.checked).length >= MAX_TASKS) {
        return prev;
      }
      const nextItems = items.map((i) => (i.id === item.id ? { ...i, checked: !isChecked } : i));
      const next: NotesData = {
        ...prev,
        characterItems: { ...prev.characterItems, [characterName]: nextItems },
      };
      persistNotes(next);
      return next;
    });
  }

  function handleToggleCharacterMode(on: boolean) {
    setCharacterModeOn(on);
    persistSettings(on, theme);
  }

  function handleStartRecord() {
    if (characterModeOn) {
      setScreen('charSelect');
    } else {
      setPreSwipeCharacter(null);
      setSelectedRounds(new Set());
      setScreen('preSwipe');
    }
  }

  if (screen === 'input' || !record) {
    return (
      <div className="app">
        <TaskInputForm
          initialTasks={record?.tasks ?? []}
          commonTasks={notes.common}
          onSubmit={handleTasksSubmit}
          onCancel={record ? () => setScreen('home') : undefined}
        />
      </div>
    );
  }

  if (screen === 'swipe') {
    if (swipeMode === 'character' && swipeCharacter) {
      const items = (notes.characterItems[swipeCharacter] ?? []).filter((i) => i.checked);
      return (
        <SwipeScreen
          key={sessionKey}
          tasks={items}
          startIndex={swipeStartIndex}
          canUndo={swipeHistory.length > 0}
          onRecord={(itemId, result) => handleCharRecord(swipeCharacter, itemId, result)}
          onUndo={handleUndo}
          onFinish={() => startSwipe(0)}
          onCancel={() => setScreen('home')}
        />
      );
    }
    return (
      <SwipeScreen
        key={sessionKey}
        tasks={record.tasks}
        startIndex={swipeStartIndex}
        canUndo={swipeHistory.length > 0}
        onRecord={handleRecord}
        onUndo={handleUndo}
        onFinish={() => setScreen(reviewedRounds.length > 0 ? 'roundRecap' : 'home')}
        onCancel={() => setScreen('home')}
      />
    );
  }

  if (screen === 'charSelect') {
    return (
      <div className="app">
        <CharacterSelectScreen
          checkedCounts={Object.fromEntries(
            Object.keys(notes.characterItems).map((name) => [name, countCharacterChecked(name)])
          )}
          onSelectCharacter={(name) => {
            if (countCharacterChecked(name) === 0) return;
            setPreSwipeCharacter(name);
            setSelectedRounds(new Set());
            setScreen('preSwipe');
          }}
          onSkip={() => {
            setPreSwipeCharacter(null);
            setSelectedRounds(new Set());
            setScreen('preSwipe');
          }}
        />
        <BottomNav active="home" onSelect={setScreen} onRecord={handleStartRecord} />
      </div>
    );
  }

  if (screen === 'preSwipe') {
    return (
      <div className="app">
        <PreSwipeScreen
          commonTasks={record.tasks}
          characterName={preSwipeCharacter ?? undefined}
          characterTasks={
            preSwipeCharacter
              ? (notes.characterItems[preSwipeCharacter] ?? []).filter((i) => i.checked)
              : undefined
          }
          selectedRounds={selectedRounds}
          onToggleRound={toggleRound}
          onStart={handleStartSwipeFromPreSwipe}
        />
        <BottomNav active="home" onSelect={setScreen} />
      </div>
    );
  }

  if (screen === 'roundRecap') {
    return (
      <div className="app">
        <RoundRecapScreen rounds={reviewedRounds} onDone={() => setScreen('home')} />
        <BottomNav active="home" onSelect={setScreen} onRecord={handleStartRecord} />
      </div>
    );
  }

  if (screen === 'charStats' && statsCharacter) {
    return (
      <div className="app">
        <CharacterStatsScreen
          characterName={statsCharacter}
          items={notes.characterItems[statsCharacter] ?? []}
          counts={record.characterCounts[statsCharacter] ?? {}}
          onBack={() => setScreen('home')}
        />
        <BottomNav active="home" onSelect={setScreen} onRecord={handleStartRecord} />
      </div>
    );
  }

  if (screen === 'noteEdit' && activeNoteKey) {
    const isCommon = activeNoteKey === 'common';
    return (
      <div className="app">
        <NoteEditScreen
          title={isCommon ? '共通課題' : activeNoteKey}
          items={getNoteItems(activeNoteKey)}
          onChange={(items) => setNoteItems(activeNoteKey, items)}
          onBack={() => setScreen('notes')}
          suggestions={isCommon ? COMMON_TASK_SUGGESTIONS : undefined}
          checkHint={
            isCommon
              ? '✓ を押すと今日の課題に追加/削除できます'
              : `✓ を押すとキャラ対策モードの課題になります（最大${MAX_TASKS}個）`
          }
          checkable={
            isCommon
              ? {
                  isChecked: (item) => isCommonChecked(item.text),
                  onToggle: handleToggleCommonTask,
                  isDisabled: (item) =>
                    !isCommonChecked(item.text) && record.tasks.length >= MAX_TASKS,
                }
              : {
                  isChecked: (item) => item.checked ?? false,
                  onToggle: (item) => handleToggleCharacterCheck(activeNoteKey, item),
                  isDisabled: (item) =>
                    !(item.checked ?? false) && countCharacterChecked(activeNoteKey) >= MAX_TASKS,
                }
          }
        />
      </div>
    );
  }

  if (screen === 'notes') {
    return (
      <div className="app">
        <NotesMenuScreen
          commonCount={notes.common.length}
          characterCounts={Object.fromEntries(
            Object.entries(notes.characterItems).map(([name, items]) => [name, items.length])
          )}
          onSelectCommon={() => openNoteEdit('common')}
          onSelectCharacter={openNoteEdit}
        />
        <BottomNav active="notes" onSelect={setScreen} onRecord={handleStartRecord} />
      </div>
    );
  }

  const lastEntry = swipeHistory[swipeHistory.length - 1];
  let resumeLabel: string | undefined;
  if (lastEntry) {
    if (lastEntry.kind === 'daily') {
      resumeLabel = record.tasks.find((t) => t.id === lastEntry.taskId)?.text;
    } else {
      const item = (notes.characterItems[lastEntry.characterName] ?? []).find(
        (i) => i.id === lastEntry.itemId
      );
      resumeLabel = item ? `${lastEntry.characterName}: ${item.text}` : undefined;
    }
  }

  return (
    <div className="app">
      <TaskList
        record={record}
        onEditTasks={() => setScreen('input')}
        resumeTaskText={resumeLabel}
        onResume={resumeLabel ? handleUndo : undefined}
        characterModeOn={characterModeOn}
        onToggleCharacterMode={handleToggleCharacterMode}
        onSelectCharacterStats={(name) => {
          setStatsCharacter(name);
          setScreen('charStats');
        }}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        user={user}
      />
      <BottomNav active="home" onSelect={setScreen} onRecord={handleStartRecord} />
    </div>
  );
}

export default App;
