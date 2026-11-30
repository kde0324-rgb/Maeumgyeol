export type EmotionKey = 'calm' | 'grateful' | 'touched' | 'happy' | 'comfort';

export type ToneKey = 'friend' | 'poet' | 'mentor';

export type ThemeMode = 'light' | 'dark';

export type ActiveTab = 'write' | 'archive' | 'backup';

export interface ComfortReply {
  title: string;
  body: string;
  closing: string;
}

export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  momentText: string;
  emotion: EmotionKey;
  tone: ToneKey;
  reply: ComfortReply | null;
  createdAt: string;
  updatedAt: string;
}

export interface EmotionOption {
  key: EmotionKey;
  label: string;
  description: string;
}

export interface ToneOption {
  key: ToneKey;
  label: string;
  description: string;
}

export const EMOTION_OPTIONS: EmotionOption[] = [
  {key: 'calm', label: '잔잔한 여운', description: '마음이 고요하게 머무른 순간'},
  {key: 'grateful', label: '벅찬 감사', description: '고마움이 크게 차오른 순간'},
  {key: 'touched', label: '뭉클한 고마움', description: '코끝이 시큰해질 만큼 따뜻했던 일'},
  {key: 'happy', label: '소소한 행복', description: '작지만 분명한 미소가 지어진 일'},
  {key: 'comfort', label: '조용한 위로', description: '지친 하루 끝 숨을 고르게 해준 일'},
];

export const TONE_OPTIONS: ToneOption[] = [
  {key: 'friend', label: '다정한 벗', description: '곁에서 다독이듯 따뜻한 공감'},
  {key: 'poet', label: '차분한 사색가', description: '서정적이고 여운이 남는 문장'},
  {key: 'mentor', label: '포근한 멘토', description: '오늘의 의미를 짚어주는 지지'},
];

export const DAILY_PROMPTS: string[] = [
  '오늘 누구의 말 한마디나 작은 배려가 마음에 오래 남았나요?',
  '바쁜 하루 중에 잠깐 멈춰 서서 바라본 풍경이나 계절의 기척이 있었나요?',
  '나 자신에게 “오늘 참 잘 버텼다”고 말해주고 싶은 순간이 있었나요?',
  '별것 아닌 듯 지나갈 뻔했지만, 돌이켜 보니 유독 따뜻했던 장면이 있나요?',
  '오늘 하루 중 가장 마음이 놓이거나 안도감을 느꼈던 때는 언제였나요?',
];

export function getEmotionLabel(key: EmotionKey): string {
  return EMOTION_OPTIONS.find((item) => item.key === key)?.label ?? '잔잔한 여운';
}

export function getToneLabel(key: ToneKey): string {
  return TONE_OPTIONS.find((item) => item.key === key)?.label ?? '다정한 벗';
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatKoreanDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return dateStr;
  const dateObj = new Date(year, month - 1, day);
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  const weekday = weekdays[dateObj.getDay()] ?? '';
  return `${year}년 ${month}월 ${day}일 ${weekday}요일`;
}
