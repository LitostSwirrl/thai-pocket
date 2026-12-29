import type { AppSettings, CustomCard, RecentEntry } from '../types'

const SETTINGS_KEY = 'thai-pocket:settings:v1'
const RECENT_KEY = 'thai-pocket:recent:v1'
const CUSTOM_KEY = 'thai-pocket:custom-cards:v1'

const MAX_RECENT = 24

const DEFAULT_SETTINGS: AppSettings = {
  showDetails: false,
  theme: 'system',
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

export function loadSettings(): AppSettings {
  const stored = safeRead<Partial<AppSettings>>(SETTINGS_KEY, {})
  return {
    showDetails: typeof stored.showDetails === 'boolean' ? stored.showDetails : DEFAULT_SETTINGS.showDetails,
    theme:
      stored.theme === 'light' || stored.theme === 'dark' || stored.theme === 'system'
        ? stored.theme
        : DEFAULT_SETTINGS.theme,
  }
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(SETTINGS_KEY, settings)
}

export function loadRecent(): RecentEntry[] {
  const items = safeRead<unknown>(RECENT_KEY, [])
  if (!Array.isArray(items)) return []
  return items.filter(
    (entry): entry is RecentEntry =>
      Boolean(entry) &&
      typeof entry === 'object' &&
      typeof (entry as RecentEntry).phraseId === 'string' &&
      typeof (entry as RecentEntry).usedAt === 'number',
  )
}

export function addRecentEntry(
  current: RecentEntry[],
  phraseId: string,
  variantId?: string,
  now = Date.now(),
): RecentEntry[] {
  const next: RecentEntry[] = [
    { phraseId, variantId, usedAt: now },
    ...current.filter((e) => e.phraseId !== phraseId),
  ].slice(0, MAX_RECENT)
  saveRecent(next)
  return next
}

export function saveRecent(entries: RecentEntry[]): void {
  safeWrite(RECENT_KEY, entries)
}

export function loadCustomCards(): CustomCard[] {
  const items = safeRead<unknown>(CUSTOM_KEY, [])
  if (!Array.isArray(items)) return []
  return items.filter(
    (card): card is CustomCard =>
      Boolean(card) &&
      typeof card === 'object' &&
      typeof (card as CustomCard).id === 'string' &&
      typeof (card as CustomCard).title === 'string' &&
      typeof (card as CustomCard).thai === 'string',
  )
}

export function saveCustomCards(cards: CustomCard[]): void {
  safeWrite(CUSTOM_KEY, cards)
}
