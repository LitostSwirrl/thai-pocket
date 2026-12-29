import { resolvePhraseDisplay } from '../lib/filter'
import type { PhraseItem } from '../types'
import { SpeakerIcon, StopSquareIcon } from './Icons'

interface PhraseCardProps {
  phrase: PhraseItem
  selectedVariantId?: string
  showDetails: boolean
  isPlaying: boolean
  onSelectVariant: (phraseId: string, variantId: string) => void
  onOpenFullscreen: (phrase: PhraseItem, variantId?: string) => void
  onPlayAudio: (phrase: PhraseItem, thai: string, variantId?: string) => void
}

export function PhraseCard({
  phrase,
  selectedVariantId,
  showDetails,
  isPlaying,
  onSelectVariant,
  onOpenFullscreen,
  onPlayAudio,
}: PhraseCardProps) {
  const resolved = resolvePhraseDisplay(phrase, selectedVariantId)
  const activeVariantId = resolved.variant?.id

  return (
    <article
      className={`phrase-card ${isPlaying ? 'is-playing' : ''}`}
      data-phrase-id={phrase.id}
    >
      <div className="phrase-card-main">
        <button
          type="button"
          className="phrase-card-body-btn"
          onClick={() => onOpenFullscreen(phrase, activeVariantId)}
          aria-label={`展開全螢幕大字卡：${resolved.zh}`}
        >
          <div className="phrase-zh">{resolved.zh}</div>
          <div className="phrase-thai" lang="th">
            {resolved.thai}
          </div>

          {showDetails && (
            <div className="phrase-details">
              <div className="phrase-roman">{resolved.roman}</div>
              <p className="phrase-tip">{resolved.tip}</p>
            </div>
          )}
        </button>

        <button
          type="button"
          className={`play-btn ${isPlaying ? 'is-playing' : ''}`}
          onClick={() => onPlayAudio(phrase, resolved.thai, activeVariantId)}
          aria-label={isPlaying ? `停止播放：${resolved.zh}` : `播放泰語語音：${resolved.zh}`}
          aria-pressed={isPlaying}
        >
          {isPlaying ? (
            <StopSquareIcon className="icon-20" />
          ) : (
            <SpeakerIcon className="icon-22" />
          )}
        </button>
      </div>

      {phrase.options && phrase.options.length > 0 && (
        <div
          className="inline-options-row"
          role="group"
          aria-label={`${phrase.zh} 快速選項`}
        >
          {phrase.options.map((opt) => {
            const isSelected = opt.id === activeVariantId
            return (
              <button
                key={opt.id}
                type="button"
                className={`option-pill ${isSelected ? 'is-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onSelectVariant(phrase.id, opt.id)}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      )}
    </article>
  )
}
