import { useCallback, useEffect, useMemo, useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { CustomCardsView } from './components/CustomCardsView'
import { FullscreenCardModal, type FullscreenTarget } from './components/FullscreenCardModal'
import { Header } from './components/Header'
import { PhraseCard } from './components/PhraseCard'
import { TagFilterBar } from './components/TagFilterBar'
import { PHRASES, PHRASE_BY_ID } from './data/phrases'
import { TAGS } from './data/tags'
import { thaiAudioPlayer } from './lib/audio'
import { computeTagCounts, filterPhrases, resolvePhraseDisplay } from './lib/filter'
import {
  addRecentEntry,
  loadCustomCards,
  loadRecent,
  loadSettings,
  saveCustomCards,
  saveRecent,
  saveSettings,
} from './lib/storage'
import type { AppSettings, CustomCard, NavTab, PhraseItem, RecentEntry, TagId, ThemeMode } from './types'

const ALL_TAG_IDS: TagId[] = TAGS.map((t) => t.id)

function nextTheme(current: ThemeMode): ThemeMode {
  if (current === 'system') return 'light'
  if (current === 'light') return 'dark'
  return 'system'
}

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('phrases')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<TagId[]>([])
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({})
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings())
  const [recentEntries, setRecentEntries] = useState<RecentEntry[]>(() => loadRecent())
  const [customCards, setCustomCards] = useState<CustomCard[]>(() => loadCustomCards())
  const [playingText, setPlayingText] = useState<string | null>(null)
  const [fullscreenTarget, setFullscreenTarget] = useState<FullscreenTarget | null>(null)

  useEffect(() => {
    return thaiAudioPlayer.subscribe(setPlayingText)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (settings.theme === 'system') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', settings.theme)
    }
    saveSettings(settings)
  }, [settings])

  const filteredPhrases = useMemo(
    () => filterPhrases(PHRASES, selectedTags, searchQuery),
    [selectedTags, searchQuery],
  )

  const tagCounts = useMemo(
    () => computeTagCounts(PHRASES, selectedTags, ALL_TAG_IDS, searchQuery),
    [selectedTags, searchQuery],
  )

  const handleToggleTag = useCallback((tagId: TagId) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId],
    )
  }, [])

  const handleClearTags = useCallback(() => {
    setSelectedTags([])
  }, [])

  const handleSelectVariant = useCallback((phraseId: string, variantId: string) => {
    setSelectedVariants((prev) => ({ ...prev, [phraseId]: variantId }))
    setFullscreenTarget((prev) => {
      if (prev && prev.kind === 'phrase' && prev.phrase.id === phraseId) {
        return { ...prev, variantId }
      }
      return prev
    })
  }, [])

  const recordUsage = useCallback((phraseId: string, variantId?: string) => {
    setRecentEntries((prev) => addRecentEntry(prev, phraseId, variantId))
  }, [])

  const handlePlayPhrase = useCallback(
    (phrase: PhraseItem, thai: string, variantId?: string) => {
      recordUsage(phrase.id, variantId)
      void thaiAudioPlayer.play(thai)
    },
    [recordUsage],
  )

  const handlePlayCustom = useCallback((thai: string) => {
    void thaiAudioPlayer.play(thai)
  }, [])

  const handleOpenPhraseFullscreen = useCallback(
    (phrase: PhraseItem, variantId?: string) => {
      recordUsage(phrase.id, variantId)
      setFullscreenTarget({ kind: 'phrase', phrase, variantId })
    },
    [recordUsage],
  )

  const handleOpenCustomFullscreen = useCallback((card: CustomCard) => {
    setFullscreenTarget({ kind: 'custom', card })
  }, [])

  const handleCloseFullscreen = useCallback(() => {
    setFullscreenTarget(null)
  }, [])

  const handleToggleDetails = useCallback(() => {
    setSettings((prev) => ({ ...prev, showDetails: !prev.showDetails }))
  }, [])

  const handleCycleTheme = useCallback(() => {
    setSettings((prev) => ({ ...prev, theme: nextTheme(prev.theme) }))
  }, [])

  const handleClearRecent = useCallback(() => {
    setRecentEntries([])
    saveRecent([])
  }, [])

  const handleSaveCustomCard = useCallback((draft: Omit<CustomCard, 'updatedAt'>) => {
    setCustomCards((prev) => {
      const updated: CustomCard = { ...draft, updatedAt: Date.now() }
      const exists = prev.some((c) => c.id === draft.id)
      const next = exists
        ? prev.map((c) => (c.id === draft.id ? updated : c))
        : [updated, ...prev]
      saveCustomCards(next)
      return next
    })
  }, [])

  const handleDeleteCustomCard = useCallback((id: string) => {
    setCustomCards((prev) => {
      const next = prev.filter((c) => c.id !== id)
      saveCustomCards(next)
      return next
    })
  }, [])

  const recentPhrases = useMemo(() => {
    const out: Array<{ entry: RecentEntry; phrase: PhraseItem }> = []
    for (const entry of recentEntries) {
      const phrase = PHRASE_BY_ID[entry.phraseId]
      if (phrase) out.push({ entry, phrase })
    }
    return out
  }, [recentEntries])

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        settings={settings}
        onToggleDetails={handleToggleDetails}
        onCycleTheme={handleCycleTheme}
        resultCount={filteredPhrases.length}
      />

      <main className="app-main">
        {activeTab === 'phrases' && (
          <>
            <TagFilterBar
              selectedTags={selectedTags}
              tagCounts={tagCounts}
              resultCount={filteredPhrases.length}
              onToggleTag={handleToggleTag}
              onClearTags={handleClearTags}
            />

            {filteredPhrases.length === 0 ? (
              <div className="empty-state">
                <p className="empty-title">找不到符合條件的句子</p>
                <p className="empty-desc">
                  試著減少篩選標籤，或換個生活關鍵字（如「辣」「冰塊」「刷卡」「廁所」）。
                </p>
                <div className="empty-actions">
                  <button
                    id="reset-all-filters-btn"
                    type="button"
                    className="primary-btn"
                    onClick={() => {
                      setSearchQuery('')
                      setSelectedTags([])
                    }}
                  >
                    重設搜尋與標籤
                  </button>
                </div>
              </div>
            ) : (
              <div className="card-list" role="list" aria-label="泰語實用句庫">
                {filteredPhrases.map((phrase) => {
                  const activeVarId = selectedVariants[phrase.id]
                  const resolved = resolvePhraseDisplay(phrase, activeVarId)
                  return (
                    <PhraseCard
                      key={phrase.id}
                      phrase={phrase}
                      selectedVariantId={activeVarId}
                      showDetails={settings.showDetails}
                      isPlaying={playingText === resolved.thai.trim()}
                      onSelectVariant={handleSelectVariant}
                      onOpenFullscreen={handleOpenPhraseFullscreen}
                      onPlayAudio={handlePlayPhrase}
                    />
                  )
                })}
              </div>
            )}
          </>
        )}

        {activeTab === 'recent' && (
          <section className="recent-view" aria-label="最近使用的句子">
            <div className="section-toolbar">
              <div>
                <h2 className="section-heading">最近使用</h2>
                <p className="section-desc">剛播過音或展開大字卡的句子會自動留在這裡，方便同一場合重複出示。</p>
              </div>
              {recentPhrases.length > 0 && (
                <button
                  id="clear-recent-btn"
                  type="button"
                  className="secondary-btn"
                  onClick={handleClearRecent}
                >
                  清除紀錄
                </button>
              )}
            </div>

            {recentPhrases.length === 0 ? (
              <div className="empty-state">
                <p className="empty-title">還沒有最近使用紀錄</p>
                <p className="empty-desc">
                  回到句庫點擊任一張卡片展開全螢幕大字，或按下播音鍵，就會自動出現在這裡。
                </p>
                <div className="empty-actions">
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => setActiveTab('phrases')}
                  >
                    前往句庫
                  </button>
                </div>
              </div>
            ) : (
              <div className="card-list">
                {recentPhrases.map(({ entry, phrase }) => {
                  const activeVarId = selectedVariants[phrase.id] ?? entry.variantId
                  const resolved = resolvePhraseDisplay(phrase, activeVarId)
                  return (
                    <PhraseCard
                      key={phrase.id}
                      phrase={phrase}
                      selectedVariantId={activeVarId}
                      showDetails={settings.showDetails}
                      isPlaying={playingText === resolved.thai.trim()}
                      onSelectVariant={handleSelectVariant}
                      onOpenFullscreen={handleOpenPhraseFullscreen}
                      onPlayAudio={handlePlayPhrase}
                    />
                  )
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'custom' && (
          <CustomCardsView
            cards={customCards}
            playingText={playingText}
            onSaveCard={handleSaveCustomCard}
            onDeleteCard={handleDeleteCustomCard}
            onOpenFullscreen={handleOpenCustomFullscreen}
            onPlayCustom={handlePlayCustom}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        recentCount={recentPhrases.length}
        customCount={customCards.length}
        onSelectTab={setActiveTab}
      />

      <FullscreenCardModal
        target={fullscreenTarget}
        showDetails={settings.showDetails}
        playingText={playingText}
        onSelectVariant={handleSelectVariant}
        onPlayPhrase={handlePlayPhrase}
        onPlayCustom={handlePlayCustom}
        onClose={handleCloseFullscreen}
      />
    </div>
  )
}

export default App
