import type { TagDefinition, TagId } from '../types'

export const TAGS: TagDefinition[] = [
  // 10 場景標籤
  {
    id: 'food',
    label: '餐廳點餐',
    shortLabel: '餐廳',
    track: 'place',
    description: '點菜、辣度、忌口、加點、打包與用餐溝通',
  },
  {
    id: 'drink',
    label: '飲料咖啡',
    shortLabel: '飲料',
    track: 'place',
    description: '手搖、泰奶、咖啡甜度冰塊與外帶',
  },
  {
    id: 'transport',
    label: '交通搭車',
    shortLabel: '交通',
    track: 'place',
    description: '計程車、Grab、嘟嘟車、跳錶、機場與路況',
  },
  {
    id: 'market',
    label: '市集購物',
    shortLabel: '購物',
    track: 'place',
    description: '夜市攤販、問價、禮貌議價、試穿與付款',
  },
  {
    id: 'massage',
    label: '按摩 SPA',
    shortLabel: '按摩',
    track: 'place',
    description: '力道輕重、加強或避開部位、時間與體驗',
  },
  {
    id: 'hotel',
    label: '住宿飯店',
    shortLabel: '住宿',
    track: 'place',
    description: '入住退房、寄放行李、Wi-Fi 與房間需求',
  },
  {
    id: 'store',
    label: '超商藥妝',
    shortLabel: '超商',
    track: 'place',
    description: '7-11 加熱、袋子、藥妝與退稅購物',
  },
  {
    id: 'social',
    label: '社交禮貌',
    shortLabel: '社交',
    track: 'place',
    description: '打招呼、謝謝、不好意思、拍照詢問與基礎回應',
  },
  {
    id: 'emergency',
    label: '緊急健康',
    shortLabel: '緊急',
    track: 'place',
    description: '找廁所、過敏、身體不適、看診與求助',
  },
  {
    id: 'numbers',
    label: '數字量詞',
    shortLabel: '數字',
    track: 'place',
    description: '基本數字、金額、份數與時間單位',
  },

  // 4 跨場景動作標籤
  {
    id: 'pay',
    label: '結帳問價',
    shortLabel: '結帳問價',
    track: 'intent',
    description: '問價、殺價、刷卡、PromptPay、找零與買單',
  },
  {
    id: 'custom',
    label: '客製忌口',
    shortLabel: '客製忌口',
    track: 'intent',
    description: '甜度、冰塊、辣度、不要香菜花生、加熱與力道調整',
  },
  {
    id: 'help',
    label: '請求協助',
    shortLabel: '請求協助',
    track: 'intent',
    description: '請幫忙、詢問有無、問題處理與緊急求助',
  },
  {
    id: 'direction',
    label: '方向時間',
    shortLabel: '方向時間',
    track: 'intent',
    description: '上下車、左右轉、在哪裡、多久、幾點開關門',
  },
]

export const PLACE_TAGS = TAGS.filter((t) => t.track === 'place')
export const INTENT_TAGS = TAGS.filter((t) => t.track === 'intent')

export const TAG_BY_ID: Record<TagId, TagDefinition> = Object.fromEntries(
  TAGS.map((t) => [t.id, t]),
) as Record<TagId, TagDefinition>
