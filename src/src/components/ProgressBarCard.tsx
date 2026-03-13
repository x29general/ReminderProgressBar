import React from 'react';
import type { Period } from '../types';
import { calculateProgress, formatDisplayDate } from '../utils/periodUtils';

interface ProgressBarCardProps {
  period: Period;
  showRemainingDays: boolean;
  isDeleteMode: boolean;
  isEditing: boolean;
  onEdit: (period: Period) => void;
  onDelete: (period: Period) => void;
}

export const ProgressBarCard: React.FC<ProgressBarCardProps> = ({
  period,
  showRemainingDays,
  isDeleteMode,
  isEditing,
  onEdit,
  onDelete,
}) => {
  const { progressPercentage, remainingDays, isCompleted, isNotStarted } =
    calculateProgress(period);

  const pct = Math.round(progressPercentage);

  let statusLabel: string;
  if (isNotStarted) {
    statusLabel = '未開始';
  } else if (isCompleted) {
    statusLabel = '完了';
  } else {
    statusLabel = `${pct}%`;
  }

  const remainingLabel = (() => {
    if (isCompleted) return '終了';
    if (isNotStarted) return `${-remainingDays + 1}日後に開始`;
    if (remainingDays <= 0) return '本日終了';
    return `残り ${remainingDays} 日`;
  })();

  const barColor = (() => {
    if (isCompleted) return 'var(--bar-completed)';
    if (progressPercentage >= 80) return 'var(--bar-danger)';
    if (progressPercentage >= 50) return 'var(--bar-warning)';
    return 'var(--bar-normal)';
  })();

  return (
    <div className={`progress-card ${isEditing ? 'progress-card--editing' : ''}`}>
      <div className="progress-card__header">
        <span className="progress-card__title">{period.title}</span>
        <div className="progress-card__actions">
          <button
            className="btn btn--icon"
            onClick={() => onEdit(period)}
            aria-label={`${period.title}を編集`}
            title="編集"
          >
            ✏️
          </button>
          {isDeleteMode && (
            <button
              className="btn btn--icon btn--danger"
              onClick={() => onDelete(period)}
              aria-label={`${period.title}を削除`}
              title="削除"
            >
              🗑️
            </button>
          )}
        </div>
      </div>

      <div className="progress-card__dates">
        <span className="progress-card__date">{formatDisplayDate(period.startDate)}</span>
        <span className="progress-card__date">{formatDisplayDate(period.endDate)}</span>
      </div>

      <div
        className="progress-card__bar-wrapper"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${period.title}の進捗`}
      >
        <div
          className="progress-card__bar-fill"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>

      <div className="progress-card__footer">
        <span className="progress-card__pct">{statusLabel}</span>
        {showRemainingDays && (
          <span className="progress-card__remaining">{remainingLabel}</span>
        )}
      </div>
    </div>
  );
};
