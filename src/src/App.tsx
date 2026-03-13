import { useCallback, useEffect, useReducer, useState } from 'react'
import type { Period, UserSettings, NoticeMessage, AppState } from './types'
import { loadData, savePeriods, saveUserSettings } from './utils/storage'
import { sortPeriods } from './utils/sortUtils'
import { NoticeBanner } from './components/NoticeBanner'
import { PeriodForm } from './components/PeriodForm'
import { ProgressBarCard } from './components/ProgressBarCard'
import { SettingsPanel } from './components/SettingsPanel'
import './App.css'

// ────────────────────────────────────────────────
// 通知ヘルパー
// ────────────────────────────────────────────────
type NoticesAction =
  | { type: 'ADD'; notice: NoticeMessage }
  | { type: 'DISMISS'; id: string }

function noticesReducer(state: NoticeMessage[], action: NoticesAction): NoticeMessage[] {
  switch (action.type) {
    case 'ADD':
      return [...state, action.notice]
    case 'DISMISS':
      return state.map((n) =>
        n.noticeId === action.id ? { ...n, isDismissed: true } : n
      )
    default:
      return state
  }
}

function createNotice(
  type: NoticeMessage['noticeType'],
  message: string
): NoticeMessage {
  return {
    noticeId: crypto.randomUUID(),
    noticeType: type,
    message,
    timestamp: new Date().toISOString(),
    isDismissed: false,
  }
}

// ────────────────────────────────────────────────
// テーマ適用
// ────────────────────────────────────────────────
function applyTheme(theme: UserSettings['theme']): void {
  const root = document.documentElement
  if (theme === 'dark') {
    root.setAttribute('data-theme', 'dark')
  } else if (theme === 'light') {
    root.setAttribute('data-theme', 'light')
  } else {
    root.removeAttribute('data-theme')
  }
}

// ────────────────────────────────────────────────
// App コンポーネント
// ────────────────────────────────────────────────
function App() {
  const { periods: initialPeriods, userSettings: initialSettings } = loadData()

  const [periods, setPeriods] = useState<Period[]>(initialPeriods)
  const [settings, setSettings] = useState<UserSettings>(initialSettings)
  const [notices, dispatchNotice] = useReducer(noticesReducer, [])
  const [appState, setAppState] = useState<AppState>({
    editingPeriodId: null,
    isDeleteMode: false,
    isAddingNew: false,
    isSettingsPanelOpen: false,
    formError: null,
    saveStatus: 'idle',
  })

  // テーマ適用
  useEffect(() => {
    applyTheme(settings.theme)
  }, [settings.theme])

  // 進捗バーを毎分更新
  useEffect(() => {
    const id = setInterval(() => {
      setPeriods((prev) => [...prev])
    }, 60_000)
    return () => clearInterval(id)
  }, [])

  const addNotice = useCallback(
    (type: NoticeMessage['noticeType'], message: string) => {
      dispatchNotice({ type: 'ADD', notice: createNotice(type, message) })
    },
    []
  )

  const dismissNotice = useCallback((id: string) => {
    dispatchNotice({ type: 'DISMISS', id })
  }, [])

  // 期間追加
  const handleAddSubmit = useCallback(
    (title: string, startDate: string, endDate: string) => {
      const newPeriod: Period = {
        id: crypto.randomUUID(),
        title,
        startDate,
        endDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      const updated = [...periods, newPeriod]
      setPeriods(updated)
      try {
        savePeriods(updated)
        addNotice('success', '期間を追加しました。')
      } catch {
        addNotice('error', '保存に失敗しました。')
      }
      setAppState((s) => ({ ...s, isAddingNew: false }))
    },
    [periods, addNotice]
  )

  // 期間編集
  const handleEditSubmit = useCallback(
    (title: string, startDate: string, endDate: string) => {
      const updated = periods.map((p) =>
        p.id === appState.editingPeriodId
          ? { ...p, title, startDate, endDate, updatedAt: new Date().toISOString() }
          : p
      )
      setPeriods(updated)
      try {
        savePeriods(updated)
        addNotice('success', '期間を更新しました。')
      } catch {
        addNotice('error', '保存に失敗しました。')
      }
      setAppState((s) => ({ ...s, editingPeriodId: null }))
    },
    [periods, appState.editingPeriodId, addNotice]
  )

  // 期間削除
  const handleDelete = useCallback(
    (period: Period) => {
      if (!window.confirm(`「${period.title}」を削除しますか？`)) return
      const updated = periods.filter((p) => p.id !== period.id)
      setPeriods(updated)
      try {
        savePeriods(updated)
        addNotice('success', '期間を削除しました。')
      } catch {
        addNotice('error', '保存に失敗しました。')
      }
    },
    [periods, addNotice]
  )

  // 設定適用
  const handleApplySettings = useCallback(
    (newSettings: UserSettings) => {
      setSettings(newSettings)
      try {
        saveUserSettings(newSettings)
        addNotice('success', '設定を保存しました。')
      } catch {
        addNotice('error', '設定の保存に失敗しました。')
      }
      setAppState((s) => ({ ...s, isSettingsPanelOpen: false }))
    },
    [addNotice]
  )

  const sortedPeriods = sortPeriods(periods, settings.defaultSortOrder)
  const editingPeriod = periods.find((p) => p.id === appState.editingPeriodId) ?? null

  return (
    <div className="app">
      <NoticeBanner notices={notices} onDismiss={dismissNotice} />

      <header className="app-header">
        <h1 className="app-header__title">Reminder Progress Bar</h1>
        <button
          className="btn btn--icon btn--settings"
          onClick={() =>
            setAppState((s) => ({ ...s, isSettingsPanelOpen: !s.isSettingsPanelOpen }))
          }
          aria-label="表示設定を開く"
          title="表示設定"
        >
          ⚙️
        </button>
      </header>

      <main className="app-main">
        {appState.isAddingNew && (
          <div className="form-section">
            <PeriodForm
              period={null}
              onSubmit={handleAddSubmit}
              onCancel={() => setAppState((s) => ({ ...s, isAddingNew: false }))}
            />
          </div>
        )}

        {appState.editingPeriodId && !appState.isAddingNew && (
          <div className="form-section">
            <PeriodForm
              period={editingPeriod}
              onSubmit={handleEditSubmit}
              onCancel={() => setAppState((s) => ({ ...s, editingPeriodId: null }))}
            />
          </div>
        )}

        <section className="period-list" aria-label="期間一覧">
          {sortedPeriods.length === 0 ? (
            <p className="period-list__empty">
              期間が登録されていません。「追加」ボタンから期間を登録してください。
            </p>
          ) : (
            sortedPeriods.map((period) => (
              <ProgressBarCard
                key={period.id}
                period={period}
                showRemainingDays={settings.showRemainingDays}
                isDeleteMode={appState.isDeleteMode}
                isEditing={appState.editingPeriodId === period.id}
                onEdit={(p) => {
                  setAppState((s) => ({
                    ...s,
                    editingPeriodId: p.id,
                    isAddingNew: false,
                  }))
                }}
                onDelete={handleDelete}
              />
            ))
          )}
        </section>
      </main>

      <footer className="app-toolbar">
        <button
          className="btn btn--primary"
          onClick={() =>
            setAppState((s) => ({
              ...s,
              isAddingNew: !s.isAddingNew,
              editingPeriodId: null,
            }))
          }
          aria-label="期間を追加"
        >
          ＋ 追加
        </button>

        <button
          className={`btn ${appState.isDeleteMode ? 'btn--danger' : 'btn--secondary'}`}
          onClick={() =>
            setAppState((s) => ({ ...s, isDeleteMode: !s.isDeleteMode }))
          }
          aria-pressed={appState.isDeleteMode}
          aria-label="削除ボタンの表示切り替え"
        >
          {appState.isDeleteMode ? '削除モード ON' : '削除モード'}
        </button>
      </footer>

      {appState.isSettingsPanelOpen && (
        <SettingsPanel
          settings={settings}
          onApply={handleApplySettings}
          onClose={() =>
            setAppState((s) => ({ ...s, isSettingsPanelOpen: false }))
          }
        />
      )}
    </div>
  )
}

export default App
