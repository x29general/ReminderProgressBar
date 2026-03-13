import type { Period, UserSettings, StorageData } from '../types';

const STORAGE_KEY = 'reminderProgressBar_v1';

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  language: 'ja',
  showRemainingDays: true,
  defaultSortOrder: 'endDateAsc',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function getDefaultData(): StorageData {
  return {
    periods: [],
    userSettings: { ...DEFAULT_SETTINGS },
  };
}

export function loadData(): StorageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    const parsed = JSON.parse(raw) as Partial<StorageData>;
    return {
      periods: parsed.periods ?? [],
      userSettings: { ...DEFAULT_SETTINGS, ...(parsed.userSettings ?? {}) },
    };
  } catch {
    return getDefaultData();
  }
}

export function saveData(data: StorageData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    throw new Error('ブラウザのストレージへの保存に失敗しました。');
  }
}

export function savePeriods(periods: Period[]): void {
  const data = loadData();
  data.periods = periods;
  saveData(data);
}

export function saveUserSettings(settings: UserSettings): void {
  const data = loadData();
  data.userSettings = settings;
  saveData(data);
}
