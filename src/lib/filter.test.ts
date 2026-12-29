import { describe, expect, it } from 'vitest'
import { PHRASES, PHRASE_BY_ID } from '../data/phrases'
import { TAGS } from '../data/tags'
import { getAudioUrl } from './audio'
import { computeTagCounts, filterPhrases, resolvePhraseDisplay } from './filter'

const ALL_TAG_IDS = TAGS.map((t) => t.id)

describe('Thai Pocket dual-track filtering & search', () => {
  it('returns featured phrases first when no filter or search is active', () => {
    const result = filterPhrases(PHRASES, [], '')
    expect(result.length).toBe(PHRASES.length)
    expect(result[0].featured).toBe(true)
  })

  it('intersects multiple tags using AND semantics (e.g. food + pay)', () => {
    const foodAndPay = filterPhrases(PHRASES, ['food', 'pay'], '')
    expect(foodAndPay.length).toBeGreaterThan(0)
    for (const item of foodAndPay) {
      expect(item.tags).toContain('food')
      expect(item.tags).toContain('pay')
    }
    expect(foodAndPay.some((p) => p.id === 'food-check-please')).toBe(true)
  })

  it('computes accurate zero-match dimming counts for unselected tags', () => {
    const counts = computeTagCounts(PHRASES, ['massage', 'custom'], ALL_TAG_IDS, '')
    expect(counts.massage).toBeGreaterThan(0)
    expect(counts.custom).toBe(counts.massage)
    // A completely unrelated place tag combined with massage+custom should have 0 matches
    expect(counts.transport).toBe(0)
  })

  it('matches everyday travel keywords, normalized punctuation, and inline option labels', () => {
    expect(filterPhrases(PHRASES, [], '711').some((p) => p.id === 'store-heat-up')).toBe(true)
    expect(filterPhrases(PHRASES, [], '香菜').some((p) => p.id === 'food-no-ingredient')).toBe(true)
    expect(filterPhrases(PHRASES, [], 'PromptPay').some((p) => p.id === 'market-payment-method')).toBe(true)
    expect(filterPhrases(PHRASES, [], '拉肚子').some((p) => p.id === 'emergency-symptoms-medicine')).toBe(true)
    expect(filterPhrases(PHRASES, [], '跳錶').some((p) => p.id === 'transport-meter')).toBe(true)
  })

  it('resolves inline option variants and maps every single variant to a pre-recorded MP3', () => {
    const noIngredient = PHRASE_BY_ID['food-no-ingredient']
    expect(noIngredient.options?.length).toBeGreaterThanOrEqual(4)

    const peanut = resolvePhraseDisplay(noIngredient, 'no-peanut')
    expect(peanut.thai).toBe('ไม่ใส่ถั่วลิสงครับ')
    expect(getAudioUrl(peanut.thai)).toMatch(/^\.\/audio\/th\/[a-f0-9]{12}\.mp3$/)

    for (const phrase of PHRASES) {
      expect(getAudioUrl(phrase.thai)).toBeTruthy()
      for (const opt of phrase.options ?? []) {
        expect(getAudioUrl(opt.thai)).toBeTruthy()
      }
    }
  })
})
