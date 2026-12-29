import { useState } from 'react'
import type { CustomCard } from '../types'
import { CloseIcon, EditIcon, PlusIcon, SpeakerIcon, StopSquareIcon, TrashIcon } from './Icons'

interface CustomCardsViewProps {
  cards: CustomCard[]
  playingText: string | null
  onSaveCard: (card: Omit<CustomCard, 'updatedAt'>) => void
  onDeleteCard: (id: string) => void
  onOpenFullscreen: (card: CustomCard) => void
  onPlayCustom: (thai: string) => void
}

const SAMPLE_HOTEL_CARD = {
  title: '我的飯店地址（範例）',
  thai: 'ไปโรงแรมนี้ครับ\nสุขุมวิท ซอย 24 กรุงเทพฯ',
  note: '可換成你實際入住的飯店泰文名稱與地址，上車直接點開全螢幕給司機看。',
}

export function CustomCardsView({
  cards,
  playingText,
  onSaveCard,
  onDeleteCard,
  onOpenFullscreen,
  onPlayCustom,
}: CustomCardsViewProps) {
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [thai, setThai] = useState('')
  const [note, setNote] = useState('')

  const openNew = (preset?: { title: string; thai: string; note: string }) => {
    setEditingId(null)
    setTitle(preset?.title ?? '')
    setThai(preset?.thai ?? '')
    setNote(preset?.note ?? '')
    setEditorOpen(true)
  }

  const openEdit = (card: CustomCard) => {
    setEditingId(card.id)
    setTitle(card.title)
    setThai(card.thai)
    setNote(card.note)
    setEditorOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanTitle = title.trim()
    const cleanThai = thai.trim()
    if (!cleanTitle || !cleanThai) return
    const id = editingId ?? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    onSaveCard({
      id,
      title: cleanTitle,
      thai: cleanThai,
      note: note.trim(),
    })
    setEditorOpen(false)
  }

  return (
    <section className="custom-view" aria-label="我的離線字卡">
      <div className="section-toolbar">
        <div>
          <h2 className="section-heading">我的地址與字卡</h2>
          <p className="section-desc">存在本機離線使用，適合貼上飯店泰文地址、包車上車點或個人過敏清單。</p>
        </div>
        <button
          id="add-custom-card-btn"
          type="button"
          className="primary-btn"
          onClick={() => openNew()}
        >
          <PlusIcon className="icon-18" />
          <span>新增字卡</span>
        </button>
      </div>

      {cards.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">還沒有自訂字卡</p>
          <p className="empty-desc">
            把飯店的泰文地址、Grab 上車位置或特別交代先貼進來，到當地沒網路也能一鍵全螢幕秀給司機看。
          </p>
          <div className="empty-actions">
            <button
              id="add-first-custom-btn"
              type="button"
              className="primary-btn"
              onClick={() => openNew()}
            >
              <PlusIcon className="icon-18" />
              <span>建立第一張字卡</span>
            </button>
            <button
              id="add-sample-hotel-btn"
              type="button"
              className="secondary-btn"
              onClick={() => openNew(SAMPLE_HOTEL_CARD)}
            >
              帶入飯店地址範例
            </button>
          </div>
        </div>
      ) : (
        <div className="card-list">
          {cards.map((card) => {
            const isPlaying = playingText === card.thai.trim()
            return (
              <article key={card.id} className="phrase-card custom-card" data-custom-id={card.id}>
                <div className="phrase-card-main">
                  <button
                    type="button"
                    className="phrase-card-body-btn"
                    onClick={() => onOpenFullscreen(card)}
                    aria-label={`展開全螢幕大字卡：${card.title}`}
                  >
                    <div className="phrase-zh">{card.title}</div>
                    <div className="phrase-thai custom-card-thai" lang="th">
                      {card.thai}
                    </div>
                    {card.note && <p className="custom-card-note">{card.note}</p>}
                  </button>

                  <button
                    type="button"
                    className={`play-btn ${isPlaying ? 'is-playing' : ''}`}
                    onClick={() => onPlayCustom(card.thai)}
                    aria-label={`播放語音：${card.title}`}
                    aria-pressed={isPlaying}
                  >
                    {isPlaying ? (
                      <StopSquareIcon className="icon-20" />
                    ) : (
                      <SpeakerIcon className="icon-22" />
                    )}
                  </button>
                </div>

                <div className="custom-card-footer">
                  <button
                    type="button"
                    className="text-action-btn"
                    onClick={() => openEdit(card)}
                  >
                    <EditIcon className="icon-15" />
                    <span>編輯</span>
                  </button>
                  <button
                    type="button"
                    className="text-action-btn is-danger"
                    onClick={() => onDeleteCard(card.id)}
                  >
                    <TrashIcon className="icon-15" />
                    <span>刪除</span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {editorOpen && (
        <div
          id="custom-card-editor"
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? '編輯我的字卡' : '新增我的字卡'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false)
          }}
        >
          <form className="sheet-panel" onSubmit={handleSubmit}>
            <div className="sheet-header">
              <h3 className="sheet-title">{editingId ? '編輯字卡' : '新增我的字卡'}</h3>
              <button
                type="button"
                className="header-icon-btn"
                aria-label="關閉視窗"
                onClick={() => setEditorOpen(false)}
              >
                <CloseIcon className="icon-18" />
              </button>
            </div>

            <div className="form-field">
              <label htmlFor="custom-title-input" className="form-label">
                字卡標題（自己辨識用）
              </label>
              <input
                id="custom-title-input"
                type="text"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：曼谷飯店地址、花生與蝦蟹嚴重過敏"
                required
                autoFocus
              />
            </div>

            <div className="form-field">
              <label htmlFor="custom-thai-input" className="form-label">
                泰文大字內容（秀給當地人看）
              </label>
              <textarea
                id="custom-thai-input"
                className="form-textarea"
                lang="th"
                rows={4}
                value={thai}
                onChange={(e) => setThai(e.target.value)}
                placeholder="可直接從 Google Maps 複製貼上飯店泰文地址或自訂泰文句子"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="custom-note-input" className="form-label">
                個人備註（選填）
              </label>
              <input
                id="custom-note-input"
                type="text"
                className="form-input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="例如：訂房編號、巷口有 7-11"
              />
            </div>

            <div className="sheet-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setEditorOpen(false)}
              >
                取消
              </button>
              <button
                id="save-custom-card-btn"
                type="submit"
                className="primary-btn"
                disabled={!title.trim() || !thai.trim()}
              >
                儲存字卡
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
