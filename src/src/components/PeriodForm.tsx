import React, { useState, useEffect } from 'react';
import type { Period } from '../types';
import { validatePeriod, getTodayString } from '../utils/periodUtils';

interface PeriodFormProps {
  /** 編集対象の期間。null の場合は新規追加モード */
  period: Period | null;
  onSubmit: (title: string, startDate: string, endDate: string) => void;
  onCancel: () => void;
}

export const PeriodForm: React.FC<PeriodFormProps> = ({ period, onSubmit, onCancel }) => {
  const [title, setTitle] = useState(period?.title ?? '');
  const [startDate, setStartDate] = useState(period?.startDate ?? getTodayString());
  const [endDate, setEndDate] = useState(period?.endDate ?? '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(period?.title ?? '');
    setStartDate(period?.startDate ?? getTodayString());
    setEndDate(period?.endDate ?? '');
    setError(null);
  }, [period]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validatePeriod(title, startDate, endDate);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onSubmit(title.trim(), startDate, endDate);
  };

  return (
    <form className="period-form" onSubmit={handleSubmit} noValidate>
      <h3 className="period-form__title">{period ? '期間の編集' : '期間の追加'}</h3>

      <div className="period-form__field">
        <label htmlFor="period-title" className="period-form__label">
          タイトル
        </label>
        <input
          id="period-title"
          type="text"
          className="period-form__input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例: 資格試験まで"
          maxLength={100}
          required
          aria-required="true"
        />
      </div>

      <div className="period-form__row">
        <div className="period-form__field">
          <label htmlFor="period-start" className="period-form__label">
            開始日
          </label>
          <input
            id="period-start"
            type="date"
            className="period-form__input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
            aria-required="true"
          />
        </div>

        <div className="period-form__field">
          <label htmlFor="period-end" className="period-form__label">
            終了日
          </label>
          <input
            id="period-end"
            type="date"
            className="period-form__input"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
            aria-required="true"
          />
        </div>
      </div>

      {error && (
        <p className="period-form__error" role="alert">
          {error}
        </p>
      )}

      <div className="period-form__actions">
        <button type="submit" className="btn btn--primary">
          {period ? '更新する' : '追加する'}
        </button>
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          キャンセル
        </button>
      </div>
    </form>
  );
};
