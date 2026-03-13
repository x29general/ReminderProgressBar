// ドメインエンティティの型定義

export interface Period {
  id: string;
  title: string;
  startDate: string; // ISO date string "YYYY-MM-DD"
  endDate: string;   // ISO date string "YYYY-MM-DD"
  createdAt: string;
  updatedAt: string;
}

export type Theme = 'light' | 'dark' | 'system';
export type SortOrder = 'endDateAsc' | 'endDateDesc' | 'startDateAsc' | 'startDateDesc' | 'createdAtDesc';

export interface UserSettings {
  theme: Theme;
  language: string;
  showRemainingDays: boolean;
  defaultSortOrder: SortOrder;
  createdAt: string;
  updatedAt: string;
}

export type SaveStatus = 'idle' | 'saving' | 'error';

export interface AppState {
  editingPeriodId: string | null;
  isDeleteMode: boolean;
  isAddingNew: boolean;
  isSettingsPanelOpen: boolean;
  formError: string | null;
  saveStatus: SaveStatus;
}

export type NoticeType = 'info' | 'success' | 'warning' | 'error';

export interface NoticeMessage {
  noticeId: string;
  noticeType: NoticeType;
  message: string;
  timestamp: string;
  isDismissed: boolean;
}

export interface StorageData {
  periods: Period[];
  userSettings: UserSettings;
}

// 進捗計算の結果
export interface ProgressInfo {
  progressPercentage: number;
  remainingDays: number;
  isCompleted: boolean;
  isNotStarted: boolean;
}
