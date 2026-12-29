import type { PhraseItem } from '../types'
import foodDrink from './phrases/food-drink.json'
import massageHotelStore from './phrases/massage-hotel-store.json'
import socialEmergencyNumbers from './phrases/social-emergency-numbers.json'
import transportMarket from './phrases/transport-market.json'

export const PHRASES: PhraseItem[] = [
  ...(foodDrink as PhraseItem[]),
  ...(transportMarket as PhraseItem[]),
  ...(massageHotelStore as PhraseItem[]),
  ...(socialEmergencyNumbers as PhraseItem[]),
]

export const PHRASE_BY_ID: Record<string, PhraseItem> = Object.fromEntries(
  PHRASES.map((item) => [item.id, item]),
)
