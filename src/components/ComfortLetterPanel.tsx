import {Check, Copy, Feather, Printer, RotateCw} from 'lucide-react';
import {useState} from 'react';
import {
  type ComfortReply,
  type EmotionKey,
  type ToneKey,
  formatKoreanDate,
  getEmotionLabel,
  getToneLabel,
} from '../types/diary';

interface ComfortLetterPanelProps {
  date: string;
  emotion: EmotionKey;
  tone: ToneKey;
  reply: ComfortReply | null;
  isGenerating: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

export function ComfortLetterPanel({
  date,
  emotion,
  tone,
  reply,
  isGenerating,
  errorMessage,
  onRetry,
}: ComfortLetterPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!reply) return;
    const text = `${reply.title}\n\n${reply.body}\n\n${reply.closing}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <aside
      aria-label="도착한 위로의 편지"
      className="print-letter-card flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 dark:border-stone-800/90 dark:bg-[#1C1B19]"
    >
      {isGenerating ? (
        <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-stone-200 bg-[#FAF8F5] text-[#2D5A4C] dark:border-stone-700 dark:bg-[#141312] dark:text-[#73B59F]">
            <Feather className="h-5 w-5 animate-pulse" aria-hidden="true" />
          </div>
          <h2 className="font-serif-editorial text-lg font-medium text-stone-900 dark:text-stone-100">
            마음을 담아 답장을 쓰고 있어요
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone-500 dark:text-stone-400">
            남겨주신 오늘의 이야기를 천천히 읽고,{' '}
            <span className="font-medium text-stone-700 dark:text-stone-300">
              {getToneLabel(tone)}
            </span>
            의 목소리로 편지를 고르고 있습니다.
          </p>
        </div>
      ) : errorMessage ? (
        <div className="flex flex-1 flex-col justify-between py-6">
          <div>
            <div className="text-xs text-stone-500 dark:text-stone-400">
              <span>{formatKoreanDate(date)}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>답장 전달 안내</span>
            </div>
            <h2 className="font-serif-editorial mt-4 text-xl font-semibold text-stone-900 dark:text-stone-100">
              잠시 편지가 도착하지 못했습니다
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              {errorMessage}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
              작성하신 일기는 웹 브라우저에 이미 안전하게 저장되어 있으니 걱정하지 마세요.
            </p>
          </div>
          <div className="mt-8">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#2D5A4C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#23473C] dark:bg-[#3B7462] dark:hover:bg-[#326454]"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              <span>다시 답장 요청하기</span>
            </button>
          </div>
        </div>
      ) : reply ? (
        <div className="flex flex-1 flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200/70 pb-4 text-xs text-stone-500 dark:border-stone-800/70 dark:text-stone-400">
              <span>{formatKoreanDate(date)}</span>
              <span aria-hidden="true">·</span>
              <span>{getEmotionLabel(emotion)}</span>
              <span aria-hidden="true">·</span>
              <span>{getToneLabel(tone)}의 답장</span>
            </div>

            <h2
              style={{textWrap: 'balance'}}
              className="font-serif-editorial mt-6 text-xl font-semibold leading-snug text-stone-900 sm:text-2xl dark:text-stone-100"
            >
              {reply.title}
            </h2>

            <div className="font-serif-editorial mt-6 space-y-4 text-[15.5px] leading-[1.9] text-stone-700 dark:text-stone-300">
              {reply.body
                .split(/\n{2,}/)
                .map((paragraph) => paragraph.trim())
                .filter(Boolean)
                .map((paragraph, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
            </div>

            <div className="mt-8 border-t border-stone-200/70 pt-5 dark:border-stone-800/70">
              <p className="font-serif-editorial text-sm font-medium leading-relaxed text-[#2D5A4C] dark:text-[#73B59F]">
                {reply.closing}
              </p>
            </div>
          </div>

          <div className="no-print mt-8 flex flex-wrap items-center justify-end gap-2 border-t border-stone-200/70 pt-4 dark:border-stone-800/70">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-200 px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2D5A4C] dark:text-[#73B59F]" aria-hidden="true" />
                  <span>복사되었습니다</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>편지 복사</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-200 px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>인쇄 · PDF 저장</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-between py-6">
          <div>
            <div className="border-b border-stone-200/70 pb-4 text-xs text-stone-500 dark:border-stone-800/70 dark:text-stone-400">
              <span>{formatKoreanDate(date)}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>빈 편지지</span>
            </div>

            <h2
              style={{textWrap: 'balance'}}
              className="font-serif-editorial mt-8 text-xl font-medium leading-snug text-stone-900 dark:text-stone-100"
            >
              오늘 마음에 남았던 일 한 가지를 들려주세요
            </h2>
            <p className="mt-4 max-w-md text-sm leading-[1.8] text-stone-600 dark:text-stone-400">
              거창한 하루 전체를 정리할 필요는 없습니다. 지나가던 바람, 누군가의 따뜻한 말, 스스로를 대견하게 여긴 짧은 순간이면 충분합니다.
            </p>
            <p className="mt-3 max-w-md text-sm leading-[1.8] text-stone-600 dark:text-stone-400">
              왼쪽에 기록을 남기고 <strong className="font-medium text-stone-800 dark:text-stone-200">저장하고 위로 받기</strong>를 누르면, 그 이야기를 천천히 읽어낸 편지가 이 자리에 도착합니다.
            </p>
          </div>

          <div className="mt-10 border-t border-stone-200/70 pt-4 text-xs text-stone-500 dark:border-stone-800/70 dark:text-stone-400">
            선택된 답장 어조: <span className="font-medium text-stone-700 dark:text-stone-300">{getToneLabel(tone)}</span>
          </div>
        </div>
      )}
    </aside>
  );
}
