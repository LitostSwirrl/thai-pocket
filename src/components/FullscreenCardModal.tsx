import { useEffect, useState } from 'react'
import { resolvePhraseDisplay } from '../lib/filter'
import type { CustomCard, PhraseItem } from '../types'
import { CloseIcon, MoonIcon, SpeakerIcon, StopSquareIcon, SunIcon } from './Icons'

export type FullscreenTarget =
  | { kind: 'phrase'; phrase: PhraseItem; variantId?: string }
  | { kind: 'custom'; card: CustomCard }

interface FullscreenCardModalProps {
  target: FullscreenTarget | null
  showDetails: boolean
  playingText: string | null
  onSelectVariant: (phraseId: string, variantId: string) => void
  onPlayPhrase: (phrase: PhraseItem, thai: string, variantId?: string) => void
  onPlayCustom: (thai: string) => void
  onClose: () => void
}

function getThaiSizeClass(thai: string): string {
  const len = thai.trim().length
  if (len <= 14) return 'fs-thai-xl'
  if (len <= 26) return 'fs-thai-lg'
  if (len <= 48) return 'fs-thai-md'
  return 'fs-thai-sm'
}

export function FullscreenCardModal({
  target,
  showDetails,
  playingText,
  onSelectVariant,
  onPlayPhrase,
  onPlayCustom,
  onClose,
}: FullscreenCardModalProps) {
  const [lightPaper, setLightPaper] = useState(false)

  useEffect(() => {
    if (!target) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)

    let sentinel: WakeLockSentinel | null = null
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator && navigator.wakeLock) {
          sentinel = await navigator.wakeLock.request('screen')
        }
      } catch {
        // Wake Lock may be unavailable or denied; fail silently
      }
    }
    void requestWakeLock()

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
      if (sentinel) {
        void sentinel.release().catch(() => {})
      }
    }
  }, [target, onClose])

  if (!target) return null

  const isPhrase = target.kind === 'phrase'
  const resolved = isPhrase ? resolvePhraseDisplay(target.phrase, target.variantId) : null

  const titleZh = isPhrase ? resolved!.zh : target.card.title
  const thaiText = isPhrase ? resolved!.thai : target.card.thai
  const romanText = isPhrase ? resolved!.roman : ''
  const noteText = isPhrase ? resolved!.tip : target.card.note
  const options = isPhrase ? target.phrase.options : undefined
  const activeVariantId = isPhrase ? resolved!.variant?.id : undefined
  const isPlaying = playingText === thaiText.trim()

  const handlePlay = () => {
    if (isPhrase) {
      onPlayPhrase(target.phrase, thaiText, activeVariantId)
    } else {
      onPlayCustom(thaiText)
    }
  }

  return (
    <div
      id="fullscreen-modal"
      className={`fullscreen-overlay ${lightPaper ? 'is-light-paper' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`全螢幕泰文大字卡：${titleZh}`}
    >
      <div className="fs-topbar">
        <div className="fs-confirm-zh" title={titleZh}>
          {titleZh}
        </div>
        <div className="fs-topbar-actions">
          <button
            id="fs-contrast-btn"
            type="button"
            className="fs-icon-btn"
            onClick={() => setLightPaper((v) => !v)}
            aria-label={lightPaper ? '切換黑底白字' : '切換白底黑字（強光用）'}
            title={lightPaper ? '黑底白字' : '白底黑字（強光用）'}
          >
            {lightPaper ? <MoonIcon className="icon-20" /> : <SunIcon className="icon-20" />}
          </button>
          <button
            id="fs-close-btn"
            type="button"
            className="fs-icon-btn"
            onClick={onClose}
            aria-label="關閉全螢幕大字卡"
          >
            <CloseIcon className="icon-22" />
          </button>
        </div>
      </div>

      <div className="fs-stage">
        <div className={`fs-thai-text ${getThaiSizeClass(thaiText)}`} lang="th">
          {thaiText}
        </div>

        {showDetails && romanText && <div className="fs-roman">{romanText}</div>}
        {((showDetails && noteText) || (!isPhrase && noteText)) && (
          <p className="fs-note">{noteText}</p>
        )}
      </div>

      <div className="fs-bottom-dock">
        {options && options.length > 0 && isPhrase && (
          <div className="fs-options-row" role="group" aria-label="快速切換句內選項">
            {options.map((opt) => {
              const selected = opt.id === activeVariantId
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`fs-option-pill ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => onSelectVariant(target.phrase.id, opt.id)}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        )}

        <button
          id="fs-play-btn"
          type="button"
          className={`fs-play-btn ${isPlaying ? 'is-playing' : ''}`}
          onClick={handlePlay}
          aria-pressed={isPlaying}
        >
          {isPlaying ? (
            <>
              <StopSquareIcon className="icon-22" />
              <span>停止播放</span>
            </>
          ) : (
            <>
              <SpeakerIcon className="icon-24" />
              <span>{isPhrase ? '播放泰語男聲' : '朗讀泰文'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
