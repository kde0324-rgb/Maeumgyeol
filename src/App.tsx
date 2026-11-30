import {useEffect, useMemo, useState} from 'react';
import {ArchiveView} from './components/ArchiveView';
import {BackupView} from './components/BackupView';
import {ComfortLetterPanel} from './components/ComfortLetterPanel';
import {DiaryComposer} from './components/DiaryComposer';
import {TopBar} from './components/TopBar';
import {
  type ActiveTab,
  type ComfortReply,
  type DiaryEntry,
  type EmotionKey,
  type ThemeMode,
  type ToneKey,
  getTodayDateString,
} from './types/diary';
import {
  loadDiaryEntries,
  loadThemeMode,
  saveDiaryEntries,
  saveThemeMode,
} from './utils/storage';

function createEntryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `entry_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [entries, setEntries] = useState<DiaryEntry[]>(() => loadDiaryEntries());
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeMode());
  const [activeTab, setActiveTab] = useState<ActiveTab>('write');

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getTodayDateString()
  );
  const initialTodayEntry = useMemo(
    () => entries.find((item) => item.date === getTodayDateString()) ?? null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [editingId, setEditingId] = useState<string | null>(
    initialTodayEntry?.id ?? null
  );
  const [momentText, setMomentText] = useState<string>(
    initialTodayEntry?.momentText ?? ''
  );
  const [emotion, setEmotion] = useState<EmotionKey>(
    initialTodayEntry?.emotion ?? 'calm'
  );
  const [tone, setTone] = useState<ToneKey>(initialTodayEntry?.tone ?? 'friend');
  const [currentReply, setCurrentReply] = useState<ComfortReply | null>(
    initialTodayEntry?.reply ?? null
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemeMode(theme);
  }, [theme]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const persistEntries = (nextEntries: DiaryEntry[]) => {
    const sorted = [...nextEntries].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
    setEntries(sorted);
    const result = saveDiaryEntries(sorted);
    if (!result.ok && result.error) {
      setValidationMessage(result.error);
    }
  };

  const loadDateIntoComposer = (nextDate: string, list: DiaryEntry[] = entries) => {
    setSelectedDate(nextDate);
    setApiError(null);
    setValidationMessage(null);
    const matched = list.find((item) => item.date === nextDate) ?? null;
    if (matched) {
      setEditingId(matched.id);
      setMomentText(matched.momentText);
      setEmotion(matched.emotion);
      setTone(matched.tone);
      setCurrentReply(matched.reply);
    } else {
      setEditingId(null);
      setMomentText('');
      setEmotion('calm');
      setTone('friend');
      setCurrentReply(null);
    }
  };

  const upsertCurrentDraft = (replyOverride?: ComfortReply | null): DiaryEntry | null => {
    const trimmed = momentText.trim();
    if (!trimmed) {
      setValidationMessage('오늘의 감동적인 순간을 한 줄 이상 적어 주세요.');
      return null;
    }

    setValidationMessage(null);
    const now = new Date().toISOString();
    const existing = editingId
      ? entries.find((item) => item.id === editingId) ?? null
      : entries.find((item) => item.date === selectedDate) ?? null;

    const nextReply = replyOverride !== undefined ? replyOverride : currentReply;

    if (existing) {
      const updated: DiaryEntry = {
        ...existing,
        date: selectedDate,
        momentText: trimmed,
        emotion,
        tone,
        reply: nextReply,
        updatedAt: now,
      };
      const nextList = entries.map((item) =>
        item.id === existing.id ? updated : item
      );
      setEditingId(updated.id);
      persistEntries(nextList);
      return updated;
    }

    const created: DiaryEntry = {
      id: createEntryId(),
      date: selectedDate,
      momentText: trimmed,
      emotion,
      tone,
      reply: nextReply,
      createdAt: now,
      updatedAt: now,
    };
    setEditingId(created.id);
    persistEntries([created, ...entries]);
    return created;
  };

  const handleSaveOnly = () => {
    const saved = upsertCurrentDraft();
    if (saved) {
      setToastMessage('웹 브라우저에 기록이 저장되었습니다.');
    }
  };

  const requestComfortLetter = async (savedEntry: DiaryEntry) => {
    setIsGenerating(true);
    setApiError(null);

    try {
      const response = await fetch('/api/comfort', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          momentText: savedEntry.momentText,
          emotion: savedEntry.emotion,
          tone: savedEntry.tone,
          date: savedEntry.date,
        }),
      });

      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          '현재 단독 HTML 오프라인 환경에서는 AI 서버와 연결할 수 없습니다. 작성하신 기록은 브라우저에 저장되었습니다.'
        );
      }

      const data = (await response.json()) as {
        reply?: ComfortReply;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error ?? '답장을 받아오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.'
        );
      }

      const repliedAt = new Date().toISOString();
      const updatedWithReply: DiaryEntry = {
        ...savedEntry,
        reply: data.reply,
        updatedAt: repliedAt,
      };

      setCurrentReply(data.reply);
      setEntries((prev) => {
        const nextList = prev.map((item) =>
          item.id === savedEntry.id ? updatedWithReply : item
        );
        saveDiaryEntries(nextList);
        return nextList;
      });
      setToastMessage('오늘의 위로 편지가 도착했습니다.');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : '네트워크 연결을 확인한 뒤 다시 시도해 주세요.';
      setApiError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmitForComfort = async () => {
    const saved = upsertCurrentDraft();
    if (!saved) return;
    await requestComfortLetter(saved);
  };

  const handleRetryComfort = async () => {
    const saved = upsertCurrentDraft();
    if (!saved) return;
    await requestComfortLetter(saved);
  };

  const handleDeleteById = (id: string) => {
    const nextList = entries.filter((item) => item.id !== id);
    persistEntries(nextList);
    if (editingId === id) {
      setEditingId(null);
      setMomentText('');
      setCurrentReply(null);
      setApiError(null);
      setValidationMessage(null);
    }
    setToastMessage('선택한 기록을 삭제했습니다.');
  };

  const handleOpenInEditor = (entry: DiaryEntry) => {
    setSelectedDate(entry.date);
    setEditingId(entry.id);
    setMomentText(entry.momentText);
    setEmotion(entry.emotion);
    setTone(entry.tone);
    setCurrentReply(entry.reply);
    setApiError(null);
    setValidationMessage(null);
    setActiveTab('write');
  };

  const handleImportEntries = (imported: DiaryEntry[]) => {
    const mergedMap = new Map<string, DiaryEntry>();
    for (const item of entries) {
      mergedMap.set(item.id, item);
    }
    for (const item of imported) {
      const existing = mergedMap.get(item.id);
      if (!existing || item.updatedAt > existing.updatedAt) {
        mergedMap.set(item.id, item);
      }
    }
    const mergedList = Array.from(mergedMap.values());
    persistEntries(mergedList);
    loadDateIntoComposer(selectedDate, mergedList);
  };

  const handleClearAllEntries = () => {
    persistEntries([]);
    setEditingId(null);
    setMomentText('');
    setCurrentReply(null);
    setApiError(null);
    setValidationMessage(null);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
        }
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {activeTab === 'write' && (
          <div className="space-y-8">
            <div className="no-print max-w-2xl">
              <h1
                style={{textWrap: 'balance'}}
                className="font-serif-editorial text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl dark:text-stone-100"
              >
                오늘 마음을 울린 순간 한 가지
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                하루의 모든 일을 다 적지 않아도 괜찮아요. 따뜻했던 기억 하나만 남겨주시면, 그 마음을 읽은 위로의 편지가 답장으로 도착합니다.
              </p>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="no-print flex flex-col lg:col-span-6">
                <DiaryComposer
                  date={selectedDate}
                  onDateChange={(nextDate) => loadDateIntoComposer(nextDate)}
                  momentText={momentText}
                  onMomentTextChange={(text) => {
                    setMomentText(text);
                    if (validationMessage) setValidationMessage(null);
                  }}
                  emotion={emotion}
                  onEmotionChange={setEmotion}
                  tone={tone}
                  onToneChange={setTone}
                  hasExistingEntry={editingId !== null}
                  hasReply={currentReply !== null}
                  isGenerating={isGenerating}
                  onSaveOnly={handleSaveOnly}
                  onSubmitForComfort={handleSubmitForComfort}
                  onDeleteEntry={() => {
                    if (editingId) handleDeleteById(editingId);
                  }}
                  onStartNewToday={() => loadDateIntoComposer(getTodayDateString())}
                  validationMessage={validationMessage}
                />
              </div>

              <div className="flex flex-col lg:col-span-6">
                <ComfortLetterPanel
                  date={selectedDate}
                  emotion={emotion}
                  tone={tone}
                  reply={currentReply}
                  isGenerating={isGenerating}
                  errorMessage={apiError}
                  onRetry={handleRetryComfort}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'archive' && (
          <ArchiveView
            entries={entries}
            onOpenInEditor={handleOpenInEditor}
            onDeleteEntry={handleDeleteById}
          />
        )}

        {activeTab === 'backup' && (
          <BackupView
            entries={entries}
            onImportEntries={handleImportEntries}
            onClearAllEntries={handleClearAllEntries}
          />
        )}
      </main>

      <footer className="no-print border-t border-stone-200/70 py-6 text-center text-xs text-stone-500 dark:border-stone-800/70 dark:text-stone-500">
        온기 · 모든 일기는 이 브라우저에 안전하게 보관됩니다.
      </footer>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-4 bottom-5 z-50 rounded-xl border border-stone-200 bg-stone-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:border-stone-700 dark:bg-stone-100 dark:text-stone-900"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
