import React from 'react';
import type { UserSettings, Theme, SortOrder } from '../types';

interface SettingsPanelProps {
  settings: UserSettings;
  onApply: (settings: UserSettings) => void;
  onClose: () => void;
}

const SORT_ORDER_LABELS: Record<SortOrder, string> = {
  endDateAsc: '終了日が近い順',
  endDateDesc: '終了日が遠い順',
  startDateAsc: '開始日が早い順',
  startDateDesc: '開始日が遅い順',
  createdAtDesc: '登録が新しい順',
};

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onApply,
  onClose,
}) => {
  const [draft, setDraft] = React.useState<UserSettings>({ ...settings });

  React.useEffect(() => {
    setDraft({ ...settings });
  }, [settings]);

  const handleApply = () => {
    onApply({ ...draft, updatedAt: new Date().toISOString() });
  };

  return (
    <div
      className="settings-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="settings-panel">
        <h2 id="settings-title" className="settings-panel__title">
          表示設定
        </h2>

        <div className="settings-panel__field">
          <label htmlFor="theme-select" className="settings-panel__label">
            テーマ
          </label>
          <select
            id="theme-select"
            className="settings-panel__select"
            value={draft.theme}
            onChange={(e) => setDraft({ ...draft, theme: e.target.value as Theme })}
          >
            <option value="system">システム既定</option>
            <option value="light">ライト</option>
            <option value="dark">ダーク</option>
          </select>
        </div>

        <div className="settings-panel__field">
          <label htmlFor="sort-order-select" className="settings-panel__label">
            並び順
          </label>
          <select
            id="sort-order-select"
            className="settings-panel__select"
            value={draft.defaultSortOrder}
            onChange={(e) =>
              setDraft({ ...draft, defaultSortOrder: e.target.value as SortOrder })
            }
          >
            {(Object.entries(SORT_ORDER_LABELS) as [SortOrder, string][]).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              )
            )}
          </select>
        </div>

        <div className="settings-panel__field settings-panel__field--checkbox">
          <input
            id="show-remaining-days"
            type="checkbox"
            className="settings-panel__checkbox"
            checked={draft.showRemainingDays}
            onChange={(e) => setDraft({ ...draft, showRemainingDays: e.target.checked })}
          />
          <label htmlFor="show-remaining-days" className="settings-panel__label">
            残り日数を表示する
          </label>
        </div>

        <div className="settings-panel__actions">
          <button className="btn btn--primary" onClick={handleApply}>
            適用
          </button>
          <button className="btn btn--secondary" onClick={onClose}>
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
