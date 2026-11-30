import {
  type DiaryEntry,
  type EmotionKey,
  type ThemeMode,
  type ToneKey,
  formatKoreanDate,
  getEmotionLabel,
  getToneLabel,
} from '../types/diary';

const ENTRIES_STORAGE_KEY = 'ongi_diary_entries_v1';
const THEME_STORAGE_KEY = 'ongi_theme_v1';

const VALID_EMOTIONS = new Set<EmotionKey>([
  'calm',
  'grateful',
  'touched',
  'happy',
  'comfort',
]);

const VALID_TONES = new Set<ToneKey>(['friend', 'poet', 'mentor']);

function isValidEntry(raw: unknown): raw is DiaryEntry {
  if (!raw || typeof raw !== 'object') return false;
  const item = raw as Record<string, unknown>;
  if (typeof item.id !== 'string' || !item.id) return false;
  if (typeof item.date !== 'string' || !item.date) return false;
  if (typeof item.momentText !== 'string') return false;
  if (typeof item.emotion !== 'string' || !VALID_EMOTIONS.has(item.emotion as EmotionKey)) {
    return false;
  }
  if (typeof item.tone !== 'string' || !VALID_TONES.has(item.tone as ToneKey)) {
    return false;
  }
  if (item.reply !== null && item.reply !== undefined) {
    if (typeof item.reply !== 'object') return false;
    const reply = item.reply as Record<string, unknown>;
    if (
      typeof reply.title !== 'string' ||
      typeof reply.body !== 'string' ||
      typeof reply.closing !== 'string'
    ) {
      return false;
    }
  }
  return true;
}

export function loadDiaryEntries(): DiaryEntry[] {
  try {
    const raw = window.localStorage.getItem(ENTRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidEntry)
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  } catch {
    return [];
  }
}

export function saveDiaryEntries(entries: DiaryEntry[]): {ok: boolean; error?: string} {
  try {
    window.localStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(entries));
    return {ok: true};
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error && err.name === 'QuotaExceededError'
          ? '브라우저 저장 공간이 부족합니다. 오래된 기록을 JSON으로 백업한 뒤 정리해 주세요.'
          : '브라우저 저장소에 기록을 저장하지 못했습니다.',
    };
  }
}

export function loadThemeMode(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveThemeMode(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors for theme preference
  }
}

export function exportEntriesAsJson(entries: DiaryEntry[]): void {
  const payload = {
    app: '온기 (Ongi)',
    version: 1,
    exportedAt: new Date().toISOString(),
    entries,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const today = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ongi-diary-backup-${today}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedEntriesJson(jsonText: string): {
  ok: boolean;
  entries?: DiaryEntry[];
  error?: string;
} {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    const rawList = Array.isArray(parsed)
      ? parsed
      : parsed &&
          typeof parsed === 'object' &&
          Array.isArray((parsed as {entries?: unknown}).entries)
        ? (parsed as {entries: unknown[]}).entries
        : null;

    if (!rawList) {
      return {ok: false, error: '올바른 온기 백업 JSON 형식이 아닙니다.'};
    }

    const valid = rawList.filter(isValidEntry);
    if (valid.length === 0 && rawList.length > 0) {
      return {ok: false, error: '가져올 수 있는 유효한 일기 항목이 없습니다.'};
    }

    return {ok: true, entries: valid};
  } catch {
    return {ok: false, error: 'JSON 파일을 읽는 중 구문 오류가 발생했습니다.'};
  }
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function exportArchiveAsStandaloneHtml(entries: DiaryEntry[]): void {
  const today = new Date().toISOString().slice(0, 10);
  const cardsHtml = entries
    .map((entry) => {
      const paragraphs = entry.reply
        ? entry.reply.body
            .split(/\n{2,}/)
            .map((p) => `<p>${escapeHtml(p.trim()).replaceAll('\n', '<br />')}</p>`)
            .join('')
        : '';

      const replySection = entry.reply
        ? `
        <div class="reply">
          <div class="meta">${escapeHtml(getToneLabel(entry.tone))}의 답장</div>
          <h3>${escapeHtml(entry.reply.title)}</h3>
          <div class="reply-body">${paragraphs}</div>
          <p class="closing">${escapeHtml(entry.reply.closing)}</p>
        </div>`
        : `<div class="reply empty">아직 도착한 위로의 편지가 없습니다.</div>`;

      return `
      <article class="entry">
        <div class="meta">${escapeHtml(formatKoreanDate(entry.date))} · ${escapeHtml(getEmotionLabel(entry.emotion))}</div>
        <div class="moment">${escapeHtml(entry.momentText).replaceAll('\n', '<br />')}</div>
        ${replySection}
      </article>`;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>온기 (Ongi) — 나의 감성 일기 보관함 (${today})</title>
  <style>
    body {
      margin: 0;
      padding: 48px 20px;
      background: #FAF8F5;
      color: #1C1917;
      font-family: 'Noto Serif KR', Georgia, serif;
      line-height: 1.8;
    }
    main {
      max-width: 760px;
      margin: 0 auto;
    }
    header {
      border-bottom: 1px solid rgba(28, 25, 23, 0.12);
      padding-bottom: 24px;
      margin-bottom: 40px;
    }
    h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 600;
    }
    .subtitle {
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 14px;
      color: #57534E;
    }
    .entry {
      background: #FFFFFF;
      border: 1px solid rgba(28, 25, 23, 0.08);
      border-radius: 16px;
      padding: 32px;
      margin-bottom: 28px;
    }
    .meta {
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 13px;
      color: #57534E;
      margin-bottom: 12px;
    }
    .moment {
      font-size: 17px;
      margin-bottom: 24px;
      white-space: normal;
    }
    .reply {
      border-top: 1px solid rgba(28, 25, 23, 0.08);
      padding-top: 24px;
    }
    .reply h3 {
      margin: 0 0 14px 0;
      font-size: 19px;
      color: #2D5A4C;
    }
    .reply-body p {
      margin: 0 0 14px 0;
      font-size: 15.5px;
      color: #292524;
    }
    .closing {
      margin: 18px 0 0 0;
      font-size: 15px;
      font-weight: 600;
      color: #2D5A4C;
    }
    .empty {
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 14px;
      color: #78716C;
    }
  </style>
</head>
<body>
  <main>
    <header>
      <h1>온기 (Ongi) — 나의 감성 일기 보관함</h1>
      <div class="subtitle">내보낸 날짜: ${escapeHtml(today)} · 총 ${entries.length}편의 기록</div>
    </header>
    ${cardsHtml || '<p>저장된 일기가 아직 없습니다.</p>'}
  </main>
</body>
</html>`;

  const blob = new Blob([html], {type: 'text/html;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ongi-diary-archive-${today}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
