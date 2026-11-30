import {ArrowUpRight, Search, Trash2} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  type DiaryEntry,
  EMOTION_OPTIONS,
  type EmotionKey,
  formatKoreanDate,
  getEmotionLabel,
  getToneLabel,
} from '../types/diary';

interface ArchiveViewProps {
  entries: DiaryEntry[];
  onOpenInEditor: (entry: DiaryEntry) => void;
  onDeleteEntry: (id: string) => void;
}

export function ArchiveView({
  entries,
  onOpenInEditor,
  onDeleteEntry,
}: ArchiveViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [emotionFilter, setEmotionFilter] = useState<'all' | EmotionKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(
    entries[0]?.id ?? null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (emotionFilter !== 'all' && entry.emotion !== emotionFilter) {
        return false;
      }
      if (!query) return true;
      const inMoment = entry.momentText.toLowerCase().includes(query);
      const inTitle = entry.reply?.title.toLowerCase().includes(query) ?? false;
      const inBody = entry.reply?.body.toLowerCase().includes(query) ?? false;
      return inMoment || inTitle || inBody;
    });
  }, [entries, emotionFilter, searchQuery]);

  const activeEntry =
    filteredEntries.find((item) => item.id === selectedId) ??
    filteredEntries[0] ??
    null;

  return (
    <section aria-label="지난 편지함" className="space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200/80 pb-6 md:flex-row md:items-end dark:border-stone-800/80">
        <div>
          <h1 className="font-serif-editorial text-2xl font-semibold text-stone-900 dark:text-stone-100">
            지난 편지함
          </h1>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
            브라우저에 소중히 보관된 기록{' '}
            <span className="tabular-nums font-medium text-stone-900 dark:text-stone-200">
              {entries.length}편
            </span>
            을 날짜순으로 다시 펼쳐볼 수 있습니다.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <label htmlFor="archive-search" className="sr-only">
            일기 및 편지 검색
          </label>
          <input
            id="archive-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="기억 속 단어나 문장 검색"
            className="min-h-[42px] w-full rounded-lg border border-stone-200 bg-white py-2 pr-3.5 pl-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#2D5A4C] focus:outline-none dark:border-stone-800 dark:bg-[#1C1B19] dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-[#5E9F8A]"
          />
        </div>
      </div>

      {/* Emotion Filter Tabs */}
      <div
        role="group"
        aria-label="감정 결 필터"
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          onClick={() => setEmotionFilter('all')}
          className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            emotionFilter === 'all'
              ? 'border-[#2D5A4C] bg-[#2D5A4C] text-white dark:border-[#4A8B76] dark:bg-[#3B7462]'
              : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-100 dark:border-stone-800 dark:bg-[#1C1B19] dark:text-stone-300 dark:hover:bg-stone-800'
          }`}
        >
          전체
        </button>
        {EMOTION_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setEmotionFilter(opt.key)}
            className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              emotionFilter === opt.key
                ? 'border-[#2D5A4C] bg-[#2D5A4C] text-white dark:border-[#4A8B76] dark:bg-[#3B7462]'
                : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-100 dark:border-stone-800 dark:bg-[#1C1B19] dark:text-stone-300 dark:hover:bg-stone-800'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-stone-200/90 bg-white px-6 py-16 text-center dark:border-stone-800/90 dark:bg-[#1C1B19]">
          <h2 className="font-serif-editorial text-lg font-medium text-stone-900 dark:text-stone-100">
            {entries.length === 0
              ? '아직 남겨진 기록이 없습니다'
              : '조건에 맞는 기록을 찾지 못했습니다'}
          </h2>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
            {entries.length === 0
              ? '오늘의 기록 탭에서 하루 중 가장 따뜻했던 순간 한 가지를 남겨보세요.'
              : '검색어를 지우거나 다른 감정 결을 선택해 보세요.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Entry List */}
          <div className="space-y-3 lg:col-span-5">
            {filteredEntries.map((entry) => {
              const isSelected = activeEntry?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(entry.id);
                    setConfirmDeleteId(null);
                  }}
                  className={`w-full rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#2D5A4C] ${
                    isSelected
                      ? 'border-[#2D5A4C] bg-white dark:border-[#5E9F8A] dark:bg-[#1C1B19]'
                      : 'border-stone-200/80 bg-white/70 hover:bg-white dark:border-stone-800/80 dark:bg-[#1C1B19]/60 dark:hover:bg-[#1C1B19]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                    <span className="tabular-nums">
                      {formatKoreanDate(entry.date)}
                    </span>
                    <span>{getEmotionLabel(entry.emotion)}</span>
                  </div>
                  <p className="font-serif-editorial mt-2 line-clamp-2 text-sm leading-relaxed text-stone-900 dark:text-stone-100">
                    {entry.momentText}
                  </p>
                  <div className="mt-2.5 text-xs text-stone-500 dark:text-stone-400">
                    {entry.reply ? (
                      <span className="text-[#2D5A4C] dark:text-[#73B59F]">
                        {entry.reply.title}
                      </span>
                    ) : (
                      <span>답장 대기 중</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Entry Detail Reader */}
          {activeEntry && (
            <article className="print-letter-card rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-stone-800/90 dark:bg-[#1C1B19]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/70 pb-4 dark:border-stone-800/70">
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  <span className="tabular-nums">
                    {formatKoreanDate(activeEntry.date)}
                  </span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{getEmotionLabel(activeEntry.emotion)}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{getToneLabel(activeEntry.tone)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenInEditor(activeEntry)}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                  >
                    <span>편집하기</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  {confirmDeleteId !== activeEntry.id ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(activeEntry.id)}
                      aria-label="이 기록 삭제"
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteEntry(activeEntry.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[36px] whitespace-nowrap rounded-md bg-rose-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-800"
                      >
                        삭제 확인
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] whitespace-nowrap rounded-md border border-stone-200 px-2.5 py-1 text-xs text-stone-600 dark:border-stone-700 dark:text-stone-300"
                      >
                        취소
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* User Moment */}
              <div className="mt-6">
                <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                  내가 남긴 오늘의 순간
                </div>
                <p className="font-serif-editorial mt-2.5 whitespace-pre-line text-[15.5px] leading-[1.85] text-stone-900 dark:text-stone-100">
                  {activeEntry.momentText}
                </p>
              </div>

              {/* AI Reply */}
              <div className="mt-8 border-t border-stone-200/70 pt-6 dark:border-stone-800/70">
                {activeEntry.reply ? (
                  <>
                    <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                      도착한 위로의 편지
                    </div>
                    <h2
                      style={{textWrap: 'balance'}}
                      className="font-serif-editorial mt-3 text-xl font-semibold text-stone-900 dark:text-stone-100"
                    >
                      {activeEntry.reply.title}
                    </h2>
                    <div className="font-serif-editorial mt-4 space-y-4 text-[15.5px] leading-[1.9] text-stone-700 dark:text-stone-300">
                      {activeEntry.reply.body
                        .split(/\n{2,}/)
                        .map((p) => p.trim())
                        .filter(Boolean)
                        .map((p, idx) => (
                          <p key={idx} className="whitespace-pre-line">
                            {p}
                          </p>
                        ))}
                    </div>
                    <p className="font-serif-editorial mt-6 text-sm font-medium text-[#2D5A4C] dark:text-[#73B59F]">
                      {activeEntry.reply.closing}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-stone-500 dark:text-stone-400">
                    아직 AI 위로의 편지를 받지 않은 기록입니다. 상단의 <strong className="font-medium text-stone-700 dark:text-stone-200">편집하기</strong>를 눌러 답장을 요청할 수 있어요.
                  </p>
                )}
              </div>
            </article>
          )}
        </div>
      )}
    </section>
  );
}
