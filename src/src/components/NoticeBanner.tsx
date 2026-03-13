import React, { useEffect, useRef } from 'react';
import type { NoticeMessage } from '../types';

interface NoticeBannerProps {
  notices: NoticeMessage[];
  onDismiss: (id: string) => void;
}

const typeStyles: Record<string, string> = {
  success: 'notice-success',
  error: 'notice-error',
  warning: 'notice-warning',
  info: 'notice-info',
};

export const NoticeBanner: React.FC<NoticeBannerProps> = ({ notices, onDismiss }) => {
  const active = notices.filter((n) => !n.isDismissed);
  if (active.length === 0) return null;

  return (
    <div className="notice-container" role="alert" aria-live="polite">
      {active.map((notice) => (
        <NoticeItem key={notice.noticeId} notice={notice} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

interface NoticeItemProps {
  notice: NoticeMessage;
  onDismiss: (id: string) => void;
}

const NoticeItem: React.FC<NoticeItemProps> = ({ notice, onDismiss }) => {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      onDismiss(notice.noticeId);
    }, 4000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [notice.noticeId, onDismiss]);

  return (
    <div className={`notice-item ${typeStyles[notice.noticeType] ?? 'notice-info'}`}>
      <span className="notice-message">{notice.message}</span>
      <button
        className="notice-close"
        onClick={() => onDismiss(notice.noticeId)}
        aria-label="通知を閉じる"
      >
        ×
      </button>
    </div>
  );
};
