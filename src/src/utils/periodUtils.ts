import type { Period, ProgressInfo } from '../types';

/**
 * 今日の日付を "YYYY-MM-DD" 形式で返す
 */
export function getTodayString(): string {
  const today = new Date();
  return formatDateString(today);
}

/**
 * Date を "YYYY-MM-DD" 形式に変換する
 */
export function formatDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * "YYYY-MM-DD" 形式の文字列を Date に変換する（UTC midnight で扱う）
 */
function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * 期間の総日数を計算する
 */
export function calculateDuration(period: Period): number {
  const start = parseDate(period.startDate);
  const end = parseDate(period.endDate);
  const diffMs = end.getTime() - start.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * 開始日から今日までの経過日数を計算する
 */
export function calculateElapsedDays(period: Period): number {
  const start = parseDate(period.startDate);
  const today = parseDate(getTodayString());
  const diffMs = today.getTime() - start.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * 今日から終了日までの残り日数を計算する（今日を含む）
 */
export function calculateRemainingDays(period: Period): number {
  const today = parseDate(getTodayString());
  const end = parseDate(period.endDate);
  const diffMs = end.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * 期間の進捗情報をまとめて計算する
 */
export function calculateProgress(period: Period): ProgressInfo {
  const duration = calculateDuration(period);
  const elapsed = calculateElapsedDays(period);
  const remaining = calculateRemainingDays(period);

  const isNotStarted = elapsed < 0;
  const isCompleted = elapsed > duration;

  let progressPercentage: number;
  if (duration <= 0) {
    progressPercentage = 100;
  } else if (isNotStarted) {
    progressPercentage = 0;
  } else if (isCompleted) {
    progressPercentage = 100;
  } else {
    progressPercentage = Math.min(100, Math.max(0, (elapsed / duration) * 100));
  }

  return {
    progressPercentage,
    remainingDays: remaining,
    isCompleted,
    isNotStarted,
  };
}

/**
 * "YYYY-MM-DD" 形式の日付を表示用にフォーマットする
 */
export function formatDisplayDate(dateStr: string): string {
  const date = parseDate(dateStr);
  return date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

/**
 * Period のバリデーション
 */
export function validatePeriod(
  title: string,
  startDate: string,
  endDate: string
): string | null {
  if (!title.trim()) {
    return 'タイトルを入力してください。';
  }
  if (!startDate) {
    return '開始日を入力してください。';
  }
  if (!endDate) {
    return '終了日を入力してください。';
  }
  if (endDate <= startDate) {
    return '終了日は開始日より後の日付を指定してください。';
  }
  return null;
}
