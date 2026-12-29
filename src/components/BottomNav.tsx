import type { NavTab } from '../types'
import { BookOpenIcon, ClockIcon, IdCardIcon } from './Icons'

interface BottomNavProps {
  activeTab: NavTab
  recentCount: number
  customCount: number
  onSelectTab: (tab: NavTab) => void
}

export function BottomNav({
  activeTab,
  recentCount,
  customCount,
  onSelectTab,
}: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="主要導覽">
      <div className="bottom-nav-inner">
        <button
          id="nav-phrases"
          type="button"
          className={`bottom-nav-btn ${activeTab === 'phrases' ? 'is-active' : ''}`}
          aria-current={activeTab === 'phrases' ? 'page' : undefined}
          onClick={() => onSelectTab('phrases')}
        >
          <BookOpenIcon className="icon-22" />
          <span>句庫</span>
        </button>

        <button
          id="nav-recent"
          type="button"
          className={`bottom-nav-btn ${activeTab === 'recent' ? 'is-active' : ''}`}
          aria-current={activeTab === 'recent' ? 'page' : undefined}
          onClick={() => onSelectTab('recent')}
        >
          <span className="nav-icon-wrap">
            <ClockIcon className="icon-22" />
            {recentCount > 0 && <span className="nav-badge">{recentCount}</span>}
          </span>
          <span>最近</span>
        </button>

        <button
          id="nav-custom"
          type="button"
          className={`bottom-nav-btn ${activeTab === 'custom' ? 'is-active' : ''}`}
          aria-current={activeTab === 'custom' ? 'page' : undefined}
          onClick={() => onSelectTab('custom')}
        >
          <span className="nav-icon-wrap">
            <IdCardIcon className="icon-22" />
            {customCount > 0 && <span className="nav-badge">{customCount}</span>}
          </span>
          <span>我的字卡</span>
        </button>
      </div>
    </nav>
  )
}
