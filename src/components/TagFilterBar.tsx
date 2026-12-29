import { INTENT_TAGS, PLACE_TAGS, TAG_BY_ID } from '../data/tags'
import type { TagId } from '../types'
import { CloseIcon } from './Icons'

interface TagFilterBarProps {
  selectedTags: TagId[]
  tagCounts: Record<TagId, number>
  resultCount: number
  onToggleTag: (tagId: TagId) => void
  onClearTags: () => void
}

export function TagFilterBar({
  selectedTags,
  tagCounts,
  resultCount,
  onToggleTag,
  onClearTags,
}: TagFilterBarProps) {
  const selectedSet = new Set(selectedTags)

  return (
    <section className="tag-bar-section" aria-label="情境與動作標籤篩選">
      <div className="tag-row">
        <span className="tag-track-label">場景</span>
        <div className="tag-scroll" role="group" aria-label="10 個情境場景標籤">
          {PLACE_TAGS.map((tag) => {
            const active = selectedSet.has(tag.id)
            const count = tagCounts[tag.id] ?? 0
            const disabled = !active && count === 0
            return (
              <button
                key={tag.id}
                id={`tag-${tag.id}`}
                type="button"
                className={`tag-chip tag-chip-place ${active ? 'is-active' : ''} ${disabled ? 'is-disabled' : ''}`}
                aria-pressed={active}
                disabled={disabled}
                onClick={() => onToggleTag(tag.id)}
              >
                <span>{tag.shortLabel}</span>
                <span className="tag-count">{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="tag-row">
        <span className="tag-track-label tag-track-label-intent">動作</span>
        <div className="tag-scroll" role="group" aria-label="4 個跨場景動作標籤">
          {INTENT_TAGS.map((tag) => {
            const active = selectedSet.has(tag.id)
            const count = tagCounts[tag.id] ?? 0
            const disabled = !active && count === 0
            return (
              <button
                key={tag.id}
                id={`tag-${tag.id}`}
                type="button"
                className={`tag-chip tag-chip-intent ${active ? 'is-active' : ''} ${disabled ? 'is-disabled' : ''}`}
                aria-pressed={active}
                disabled={disabled}
                onClick={() => onToggleTag(tag.id)}
              >
                <span>{tag.shortLabel}</span>
                <span className="tag-count">{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      {selectedTags.length > 0 && (
        <div className="active-filter-strip" aria-live="polite">
          <div className="active-filter-summary">
            <span className="active-filter-tags">
              {selectedTags.map((id) => TAG_BY_ID[id].label).join(' ＋ ')}
            </span>
            <span className="active-filter-count">符合 {resultCount} 句</span>
          </div>
          <button
            id="clear-tags-btn"
            type="button"
            className="clear-tags-btn"
            onClick={onClearTags}
          >
            <CloseIcon className="icon-14" />
            <span>清除</span>
          </button>
        </div>
      )}
    </section>
  )
}
