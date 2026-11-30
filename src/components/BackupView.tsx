import {Download, FileCode2, Trash2, Upload} from 'lucide-react';
import {useRef, useState, type ChangeEvent} from 'react';
import {type DiaryEntry, formatKoreanDate} from '../types/diary';
import {
  exportArchiveAsStandaloneHtml,
  exportEntriesAsJson,
  parseImportedEntriesJson,
} from '../utils/storage';

interface BackupViewProps {
  entries: DiaryEntry[];
  onImportEntries: (imported: DiaryEntry[]) => void;
  onClearAllEntries: () => void;
}

export function BackupView({
  entries,
  onImportEntries,
  onClearAllEntries,
}: BackupViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const repliedCount = entries.filter((entry) => entry.reply !== null).length;
  const latestDate = entries[0]?.date ? formatKoreanDate(entries[0].date) : '아직 없음';

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseImportedEntriesJson(text);
      if (!result.ok || !result.entries) {
        setStatusMessage({
          type: 'error',
          text: result.error ?? '파일을 불러오지 못했습니다.',
        });
        return;
      }

      onImportEntries(result.entries);
      setStatusMessage({
        type: 'success',
        text: `${result.entries.length}편의 기록을 현재 브라우저 저장소에 안전하게 병합했습니다.`,
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: '파일을 읽는 중 오류가 발생했습니다.',
      });
    }
  };

  return (
    <section aria-label="브라우저 저장 및 백업 관리" className="space-y-8">
      <div className="border-b border-stone-200/80 pb-6 dark:border-stone-800/80">
        <h1 className="font-serif-editorial text-2xl font-semibold text-stone-900 dark:text-stone-100">
          브라우저 저장 및 단일 HTML 보관
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          온기의 모든 일기와 AI 위로 편지는 외부 서버 DB가 아닌{' '}
          <strong className="font-medium text-stone-800 dark:text-stone-200">
            현재 웹 브라우저(localStorage)
          </strong>
          에만 보관됩니다. 언제든 JSON 파일로 백업하거나, 모든 기록이 담긴 단일 HTML 파일로 내려받아 소장할 수 있습니다.
        </p>
      </div>

      {/* Real Storage Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200/90 bg-white p-5 dark:border-stone-800/90 dark:bg-[#1C1B19]">
          <div className="text-xs text-stone-500 dark:text-stone-400">
            브라우저에 저장된 일기
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-stone-900 dark:text-stone-100">
            {entries.length}편
          </div>
        </div>
        <div className="rounded-xl border border-stone-200/90 bg-white p-5 dark:border-stone-800/90 dark:bg-[#1C1B19]">
          <div className="text-xs text-stone-500 dark:text-stone-400">
            도착한 위로의 편지
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-stone-900 dark:text-stone-100">
            {repliedCount}통
          </div>
        </div>
        <div className="rounded-xl border border-stone-200/90 bg-white p-5 dark:border-stone-800/90 dark:bg-[#1C1B19]">
          <div className="text-xs text-stone-500 dark:text-stone-400">
            가장 최근 기록일
          </div>
          <div className="tabular-nums mt-2 text-base font-semibold text-stone-900 dark:text-stone-100">
            {latestDate}
          </div>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            statusMessage.type === 'success'
              ? 'border-[#2D5A4C]/30 bg-[#2D5A4C]/8 text-[#23473C] dark:border-[#5E9F8A]/40 dark:bg-[#5E9F8A]/10 dark:text-[#98D2BE]'
              : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Export & Import Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 dark:border-stone-800/90 dark:bg-[#1C1B19]">
          <div>
            <h2 className="font-serif-editorial text-lg font-semibold text-stone-900 dark:text-stone-100">
              단일 HTML 파일로 내 일기장 소장하기
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              지금까지 작성한 일기와 AI 위로 편지를 별도의 CSS·JS 파일 없이{' '}
              <strong className="font-medium text-stone-800 dark:text-stone-200">
                하나의 HTML 파일(.html)
              </strong>
              로 내려받습니다. 인터넷 연결 없이도 브라우저에서 더블클릭만으로 언제든 열어볼 수 있습니다.
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              disabled={entries.length === 0}
              onClick={() => {
                exportArchiveAsStandaloneHtml(entries);
                setStatusMessage({
                  type: 'success',
                  text: '모든 일기와 편지가 담긴 단일 HTML 파일을 내려받았습니다.',
                });
              }}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#2D5A4C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#23473C] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#3B7462] dark:hover:bg-[#326454]"
            >
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
              <span>단일 HTML 파일 내려받기</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 dark:border-stone-800/90 dark:bg-[#1C1B19]">
          <div>
            <h2 className="font-serif-editorial text-lg font-semibold text-stone-900 dark:text-stone-100">
              JSON 백업 내보내기 및 복원
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              브라우저 캐시를 비우거나 다른 기기로 옮길 때를 대비해 기록 원본을 JSON으로 백업하고 다시 불러올 수 있습니다.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={entries.length === 0}
              onClick={() => {
                exportEntriesAsJson(entries);
                setStatusMessage({
                  type: 'success',
                  text: 'JSON 백업 파일을 내려받았습니다.',
                });
              }}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-stone-200 bg-transparent px-4 py-2.5 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>JSON 내보내기</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-stone-200 bg-transparent px-4 py-2.5 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>JSON 불러오기</span>
            </button>
          </div>
        </div>
      </div>

      {/* Clear Browser Data */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-6 dark:border-stone-800/90 dark:bg-[#1C1B19]">
        <div>
          <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            브라우저 저장 데이터 초기화
          </h2>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            현재 브라우저에 저장된 모든 일기 기록을 삭제합니다. 필요 시 먼저 JSON 또는 단일 HTML로 백업해 두세요.
          </p>
        </div>

        {!confirmClear ? (
          <button
            type="button"
            disabled={entries.length === 0}
            onClick={() => setConfirmClear(true)}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-200 px-4 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>모든 기록 비우기</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClearAllEntries();
                setConfirmClear(false);
                setStatusMessage({
                  type: 'success',
                  text: '브라우저 저장소의 모든 기록을 초기화했습니다.',
                });
              }}
              className="min-h-[40px] whitespace-nowrap rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white hover:bg-rose-800"
            >
              정말 모두 삭제하기
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="min-h-[40px] whitespace-nowrap rounded-lg border border-stone-200 px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              취소
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
