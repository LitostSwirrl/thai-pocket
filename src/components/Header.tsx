import type { AppSettings, NavTab, ThemeMode } from '../types'
import { CloseIcon, ContrastAutoIcon, MoonIcon, SearchIcon, SunIcon } from './Icons'

interface HeaderProps {
  activeTab: NavTab
  searchQuery: string
  onSearchChange: (value: string) => void
  settings: AppSettings
  onToggleDetails: () => void
  onCycleTheme: () => void
  resultCount: number
}

const THEME_LABELS: Record<ThemeMode, string> = {
  system: '自動主題（點擊切換淺色）',
  light: '日間模式（點擊切換夜間）',
  dark: '夜間模式（點擊切換自動）',
}

export function Header({
  activeTab,
  searchQuery,
  onSearchChange,
  settings,
  onToggleDetails,
  onCycleTheme,
  resultCount,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="header-top-row">
          <div className="brand-block">
            <span className="brand-badge" aria-hidden="true">
              ไท
            </span>
            <div className="brand-text">
              <h1 className="brand-title">Thai Pocket</h1>
              <span className="brand-subtitle">
                {activeTab === 'phrases'
                  ? `${resultCount} 句可用 · 男聲 ครับ`
                  : activeTab === 'recent'
                    ? '最近出示與播音'
                    : '個人離線泰文字卡'}
              </span>
            </div>
          </div>

          <div className="header-controls">
            <button
              id="toggle-details-btn"
              type="button"
              className={`header-pill-btn ${settings.showDetails ? 'is-active' : ''}`}
              aria-pressed={settings.showDetails}
              onClick={onToggleDetails}
              title="顯示或隱藏羅馬拼音與在地提醒"
            >
              <span>拼音・提醒</span>
            </button>

            <button
              id="toggle-theme-btn"
              type="button"
              className="header-icon-btn"
              aria-label={THEME_LABELS[settings.theme]}
              title={THEME_LABELS[settings.theme]}
              onClick={onCycleTheme}
            >
              {settings.theme === 'light' ? (
                <SunIcon className="icon-18" />
              ) : settings.theme === 'dark' ? (
                <MoonIcon className="icon-18" />
              ) : (
                <ContrastAutoIcon className="icon-18" />
              )}
            </button>
          </div>
        </div>

        {activeTab === 'phrases' && (
          <div className="search-wrap">
            <SearchIcon className="search-icon" />
            <input
              id="phrase-search-input"
              type="search"
              className="search-input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜尋中文、泰文、香菜、去冰、跳錶…"
              aria-label="搜尋泰語句子"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            {searchQuery && (
              <button
                id="clear-search-btn"
                type="button"
                className="search-clear-btn"
                aria-label="清除搜尋"
                onClick={() => onSearchChange('')}
              >
                <CloseIcon className="icon-16" />
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
