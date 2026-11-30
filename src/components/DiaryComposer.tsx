import {RefreshCw, RotateCcw, Send, Trash2} from 'lucide-react';
import {useState} from 'react';
import {
  DAILY_PROMPTS,
  EMOTION_OPTIONS,
  type EmotionKey,
  TONE_OPTIONS,
  type ToneKey,
  formatKoreanDate,
  getTodayDateString,
} from '../types/diary';

interface DiaryComposerProps {
  date: string;
  onDateChange: (nextDate: string) => void;
  momentText: string;
  onMomentTextChange: (text: string) => void;
  emotion: EmotionKey;
  onEmotionChange: (emotion: EmotionKey) => void;
  tone: ToneKey;
  onToneChange: (tone: ToneKey) => void;
  hasExistingEntry: boolean;
  hasReply: boolean;
  isGenerating: boolean;
  onSaveOnly: () => void;
  onSubmitForComfort: () => void;
  onDeleteEntry: () => void;
  onStartNewToday: () => void;
  validationMessage: string | null;
}

const MAX_LENGTH = 1500;

export function DiaryComposer({
  date,
  onDateChange,
  momentText,
  onMomentTextChange,
  emotion,
  onEmotionChange,
  tone,
  onToneChange,
  hasExistingEntry,
  hasReply,
  isGenerating,
  onSaveOnly,
  onSubmitForComfort,
  onDeleteEntry,
  onStartNewToday,
  validationMessage,
}: DiaryComposerProps) {
  const [promptIndex, setPromptIndex] = useState(0);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const today = getTodayDateString();
  const isToday = date === today;
  const charCount = momentText.length;

  const handleCyclePrompt = () => {
    setPromptIndex((prev) => (prev + 1) % DAILY_PROMPTS.length);
  };

  return (
    <section
      aria-label="오늘의 감동 기록 작성"
      className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 dark:border-stone-800/90 dark:bg-[#1C1B19]"
    >
      <div>
        {/* Date & Context Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/70 pb-4 dark:border-stone-800/70">
          <div className="flex items-center gap-3">
            <label htmlFor="diary-date-input" className="sr-only">
              기록 날짜
            </label>
            <input
              id="diary-date-input"
              type="date"
              value={date}
              max={today}
              onChange={(e) => {
                if (e.target.value) {
                  onDateChange(e.target.value);
                  setConfirmingDelete(false);
                }
              }}
              className="tabular-nums rounded-md border border-stone-200 bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-medium text-stone-700 focus-visible:outline-2 focus-visible:outline-[#2D5A4C] dark:border-stone-700 dark:bg-[#141312] dark:text-stone-200"
            />
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {formatKoreanDate(date)}
            </span>
          </div>

          {!isToday && (
            <button
              type="button"
              onClick={() => {
                onStartNewToday();
                setConfirmingDelete(false);
              }}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#2D5A4C] hover:underline dark:text-[#73B59F]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>오늘 날짜로</span>
            </button>
          )}
        </div>

        {/* Gentle Prompt Inspiration */}
        <div className="mt-5 flex items-start justify-between gap-4">
          <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
            {DAILY_PROMPTS[promptIndex]}
          </p>
          <button
            type="button"
            onClick={handleCyclePrompt}
            aria-label="다른 질문 보기"
            title="다른 질문 보기"
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-2 focus-visible:outline-[#2D5A4C] dark:hover:bg-stone-800 dark:hover:text-stone-200"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Main Diary Editor */}
        <div className="mt-4">
          <label htmlFor="moment-textarea" className="sr-only">
            하루의 감동적인 순간 한 가지
          </label>
          <textarea
            id="moment-textarea"
            rows={8}
            maxLength={MAX_LENGTH}
            value={momentText}
            onChange={(e) => onMomentTextChange(e.target.value)}
            placeholder="오늘 하루, 마음이 잠깐 멈추거나 따뜻해졌던 순간 하나를 편하게 적어보세요."
            className="font-serif-editorial w-full resize-y rounded-xl border border-stone-200 bg-[#FAF8F5]/70 p-4 text-[15.5px] leading-[1.85] text-stone-900 placeholder:text-stone-400 focus:border-[#2D5A4C] focus:bg-white focus:outline-none dark:border-stone-800 dark:bg-[#141312]/70 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-[#5E9F8A] dark:focus:bg-[#141312]"
          />
          <div className="mt-2 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>
              {validationMessage ? (
                <span className="font-medium text-rose-700 dark:text-rose-400">
                  {validationMessage}
                </span>
              ) : (
                '기록은 이 브라우저에 자동으로 안전하게 보관됩니다.'
              )}
            </span>
            <span className="tabular-nums shrink-0">
              {charCount.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Emotion Selector */}
        <div className="mt-6">
          <span className="block text-xs font-medium text-stone-600 dark:text-stone-300">
            오늘의 감정 결
          </span>
          <div
            role="group"
            aria-label="감정 결 선택"
            className="mt-2.5 flex flex-wrap gap-2"
          >
            {EMOTION_OPTIONS.map((opt) => {
              const selected = emotion === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onEmotionChange(opt.key)}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D5A4C] ${
                    selected
                      ? 'border-[#2D5A4C] bg-[#2D5A4C] text-white dark:border-[#4A8B76] dark:bg-[#3B7462]'
                      : 'border-stone-200 bg-transparent text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:text-stone-300 dark:hover:bg-stone-800'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* AI Tone Selector */}
        <div className="mt-6">
          <span className="block text-xs font-medium text-stone-600 dark:text-stone-300">
            받고 싶은 답장 어조
          </span>
          <div
            role="group"
            aria-label="답장 어조 선택"
            className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3"
          >
            {TONE_OPTIONS.map((opt) => {
              const selected = tone === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onToneChange(opt.key)}
                  className={`flex min-h-[44px] flex-col items-start justify-center rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D5A4C] ${
                    selected
                      ? 'border-[#2D5A4C] bg-[#2D5A4C]/8 text-stone-900 dark:border-[#5E9F8A] dark:bg-[#5E9F8A]/12 dark:text-stone-100'
                      : 'border-stone-200 bg-transparent text-stone-600 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-400 dark:hover:bg-stone-800/60'
                  }`}
                >
                  <span className="whitespace-nowrap text-xs font-semibold">
                    {opt.label}
                  </span>
                  <span className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                    {opt.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/70 pt-5 dark:border-stone-800/70">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isGenerating}
            onClick={onSubmitForComfort}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#2D5A4C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#23473C] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D5A4C] dark:bg-[#3B7462] dark:hover:bg-[#326454]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>
              {isGenerating
                ? '답장을 적고 있어요...'
                : hasReply
                  ? '내용 저장 후 다시 답장 받기'
                  : '저장하고 위로 받기'}
            </span>
          </button>

          <button
            type="button"
            disabled={isGenerating}
            onClick={onSaveOnly}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-stone-200 bg-transparent px-4 py-2.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D5A4C] dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            브라우저에만 저장
          </button>
        </div>

        {hasExistingEntry && (
          <div className="flex items-center gap-2">
            {!confirmingDelete ? (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium text-stone-500 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:text-stone-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>삭제</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteEntry();
                    setConfirmingDelete(false);
                  }}
                  className="min-h-[36px] whitespace-nowrap rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800"
                >
                  삭제 확인
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="min-h-[36px] whitespace-nowrap rounded-md border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
                >
                  취소
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
