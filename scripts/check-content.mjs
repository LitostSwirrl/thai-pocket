#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PHRASES_DIR = path.join(ROOT, 'src', 'data', 'phrases')
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'audioManifest.json')
const PUBLIC_DIR = path.join(ROOT, 'public')

const VALID_TAGS = new Set([
  'food',
  'drink',
  'transport',
  'market',
  'massage',
  'hotel',
  'store',
  'social',
  'emergency',
  'numbers',
  'pay',
  'custom',
  'help',
  'direction',
])

const PLACE_TAGS = new Set([
  'food',
  'drink',
  'transport',
  'market',
  'massage',
  'hotel',
  'store',
  'social',
  'emergency',
  'numbers',
])

const THAI_RE = /[\u0E00-\u0E7F]/

const errors = []
const seenIds = new Set()
const tagCounts = Object.fromEntries([...VALID_TAGS].map((t) => [t, 0]))

const phraseFiles = fs
  .readdirSync(PHRASES_DIR)
  .filter((f) => f.endsWith('.json'))
  .sort()

const allPhrases = []
for (const file of phraseFiles) {
  const full = path.join(PHRASES_DIR, file)
  const items = JSON.parse(fs.readFileSync(full, 'utf8'))
  if (!Array.isArray(items)) {
    errors.push(`${file}: must export an array`)
    continue
  }
  for (const item of items) {
    allPhrases.push({ file, item })
  }
}

let manifest = {}
if (!fs.existsSync(MANIFEST_PATH)) {
  errors.push('Missing src/data/audioManifest.json — run npm run audio:gen')
} else {
  manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
}

function checkAudio(thai, ctx) {
  const rel = manifest[thai]
  if (!rel) {
    errors.push(`${ctx}: missing audioManifest entry for "${thai}"`)
    return
  }
  const abs = path.join(PUBLIC_DIR, rel)
  if (!fs.existsSync(abs)) {
    errors.push(`${ctx}: missing audio file public/${rel}`)
    return
  }
  const stat = fs.statSync(abs)
  if (stat.size < 800) {
    errors.push(`${ctx}: audio file public/${rel} is unexpectedly small (${stat.size} bytes)`)
  }
}

let optionCards = 0
let totalVariants = 0

for (const { file, item } of allPhrases) {
  const ctx = `${file}#${item.id ?? 'missing-id'}`
  if (!item.id || typeof item.id !== 'string') {
    errors.push(`${ctx}: missing string id`)
  } else if (seenIds.has(item.id)) {
    errors.push(`${ctx}: duplicate id "${item.id}"`)
  } else {
    seenIds.add(item.id)
  }

  for (const field of ['zh', 'thai', 'roman', 'tip']) {
    if (!item[field] || typeof item[field] !== 'string' || !item[field].trim()) {
      errors.push(`${ctx}: missing or empty "${field}"`)
    }
  }

  if (item.thai && !THAI_RE.test(item.thai)) {
    errors.push(`${ctx}: thai field must contain Thai script`)
  }
  if (item.thai && !item.thai.includes('ครับ')) {
    errors.push(`${ctx}: male polite particle ครับ missing in "${item.thai}"`)
  }
  if (item.thai) {
    checkAudio(item.thai, ctx)
  }

  if (!Array.isArray(item.tags) || item.tags.length === 0) {
    errors.push(`${ctx}: must have at least one tag`)
  } else {
    let hasPlace = false
    for (const tag of item.tags) {
      if (!VALID_TAGS.has(tag)) {
        errors.push(`${ctx}: unknown tag "${tag}"`)
      } else {
        tagCounts[tag] += 1
        if (PLACE_TAGS.has(tag)) hasPlace = true
      }
    }
    if (!hasPlace) {
      errors.push(`${ctx}: must include at least one place/situation tag`)
    }
  }

  if (!Array.isArray(item.keywords) || item.keywords.length === 0) {
    errors.push(`${ctx}: must include search keywords`)
  }

  if (item.options) {
    optionCards += 1
    if (!Array.isArray(item.options) || item.options.length < 2) {
      errors.push(`${ctx}: options must have at least 2 variants`)
    } else {
      const optIds = new Set()
      let defaultMatched = false
      for (const opt of item.options) {
        totalVariants += 1
        const optCtx = `${ctx}[${opt.id ?? '?'}]`
        if (!opt.id || optIds.has(opt.id)) {
          errors.push(`${optCtx}: missing or duplicate option id`)
        }
        optIds.add(opt.id)
        for (const field of ['label', 'zh', 'thai', 'roman']) {
          if (!opt[field] || typeof opt[field] !== 'string') {
            errors.push(`${optCtx}: missing "${field}"`)
          }
        }
        if (opt.thai && !opt.thai.includes('ครับ')) {
          errors.push(`${optCtx}: male polite particle ครับ missing in "${opt.thai}"`)
        }
        if (opt.thai === item.thai) defaultMatched = true
        if (opt.thai) checkAudio(opt.thai, optCtx)
      }
      if (!defaultMatched) {
        errors.push(`${ctx}: default item.thai does not match any option variant`)
      }
    }
  } else {
    totalVariants += 1
  }
}

for (const [tag, count] of Object.entries(tagCounts)) {
  if (count === 0) {
    errors.push(`tag "${tag}" has 0 phrases`)
  }
}

console.log(
  JSON.stringify(
    {
      corePhrases: allPhrases.length,
      optionCards,
      totalSpokenVariants: totalVariants,
      manifestEntries: Object.keys(manifest).length,
      tagCounts,
      errors: errors.length,
    },
    null,
    2,
  ),
)

if (errors.length > 0) {
  console.error('Content validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'))
  process.exit(1)
}
