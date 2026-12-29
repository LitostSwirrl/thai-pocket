import type { PhraseItem, PhraseVariant, TagId } from '../types'

export interface ResolvedPhrase {
  zh: string
  thai: string
  roman: string
  tip: string
  variant?: PhraseVariant
}

export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\s\-_/'’".,!?！？，。、（）()]+/g, '')
    .trim()
}

export function getDefaultVariant(phrase: PhraseItem): PhraseVariant | undefined {
  if (!phrase.options || phrase.options.length === 0) return undefined
  return phrase.options.find((opt) => opt.thai === phrase.thai) ?? phrase.options[0]
}

export function resolvePhraseDisplay(
  phrase: PhraseItem,
  selectedVariantId?: string,
): ResolvedPhrase {
  if (!phrase.options || phrase.options.length === 0) {
    return {
      zh: phrase.zh,
      thai: phrase.thai,
      roman: phrase.roman,
      tip: phrase.tip,
    }
  }

  const variant =
    phrase.options.find((opt) => opt.id === selectedVariantId) ??
    getDefaultVariant(phrase)!

  return {
    zh: variant.zh,
    thai: variant.thai,
    roman: variant.roman,
    tip: variant.tip ?? phrase.tip,
    variant,
  }
}

export function matchesSearch(phrase: PhraseItem, rawQuery: string): boolean {
  const trimmed = rawQuery.trim()
  if (!trimmed) return true

  const rawLower = trimmed.toLowerCase()
  const normQuery = normalizeSearchText(trimmed)

  const haystackParts: string[] = [
    phrase.zh,
    phrase.thai,
    phrase.roman,
    phrase.tip,
    ...phrase.keywords,
  ]

  if (phrase.options) {
    for (const opt of phrase.options) {
      haystackParts.push(opt.label, opt.zh, opt.thai, opt.roman)
      if (opt.tip) haystackParts.push(opt.tip)
    }
  }

  for (const part of haystackParts) {
    if (part.toLowerCase().includes(rawLower)) return true
    if (normQuery && normalizeSearchText(part).includes(normQuery)) return true
  }

  return false
}

export function matchesAllTags(phrase: PhraseItem, selectedTags: TagId[]): boolean {
  if (selectedTags.length === 0) return true
  return selectedTags.every((tag) => phrase.tags.includes(tag))
}

export function filterPhrases(
  phrases: PhraseItem[],
  selectedTags: TagId[],
  searchQuery: string,
): PhraseItem[] {
  const matched = phrases.filter(
    (phrase) => matchesAllTags(phrase, selectedTags) && matchesSearch(phrase, searchQuery),
  )

  if (selectedTags.length === 0 && !searchQuery.trim()) {
    return [...matched].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
  }

  return matched
}

export function computeTagCounts(
  phrases: PhraseItem[],
  selectedTags: TagId[],
  allTagIds: TagId[],
  searchQuery: string,
): Record<TagId, number> {
  const baseMatched = phrases.filter(
    (phrase) => matchesAllTags(phrase, selectedTags) && matchesSearch(phrase, searchQuery),
  )

  const selectedSet = new Set(selectedTags)
  const counts = {} as Record<TagId, number>

  for (const tagId of allTagIds) {
    if (selectedSet.has(tagId)) {
      counts[tagId] = baseMatched.length
    } else {
      let n = 0
      for (const phrase of baseMatched) {
        if (phrase.tags.includes(tagId)) n += 1
      }
      counts[tagId] = n
    }
  }

  return counts
}
