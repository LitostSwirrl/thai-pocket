export type PlaceTagId =
  | 'food'
  | 'drink'
  | 'transport'
  | 'market'
  | 'massage'
  | 'hotel'
  | 'store'
  | 'social'
  | 'emergency'
  | 'numbers'

export type IntentTagId = 'pay' | 'custom' | 'help' | 'direction'

export type TagId = PlaceTagId | IntentTagId

export interface TagDefinition {
  id: TagId
  label: string
  shortLabel: string
  track: 'place' | 'intent'
  description: string
}

export interface PhraseVariant {
  id: string
  label: string
  zh: string
  thai: string
  roman: string
  tip?: string
}

export interface PhraseItem {
  id: string
  zh: string
  thai: string
  roman: string
  tip: string
  tags: TagId[]
  keywords: string[]
  featured?: boolean
  options?: PhraseVariant[]
}

export interface CustomCard {
  id: string
  title: string
  thai: string
  note: string
  updatedAt: number
}

export interface RecentEntry {
  phraseId: string
  variantId?: string
  usedAt: number
}

export type ThemeMode = 'system' | 'light' | 'dark'

export type NavTab = 'phrases' | 'recent' | 'custom'

export interface AppSettings {
  showDetails: boolean
  theme: ThemeMode
}
