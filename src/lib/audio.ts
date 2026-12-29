import audioManifest from '../data/audioManifest.json'

const MANIFEST = audioManifest as Record<string, string>

export function getAudioUrl(thaiText: string): string | null {
  const rel = MANIFEST[thaiText.trim()]
  if (!rel) return null
  return `./${rel.replace(/^\.?\//, '')}`
}

type PlayingListener = (playingText: string | null) => void

class ThaiAudioPlayer {
  private audio: HTMLAudioElement | null = null
  private currentText: string | null = null
  private listeners = new Set<PlayingListener>()

  subscribe(listener: PlayingListener): () => void {
    this.listeners.add(listener)
    listener(this.currentText)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private emit(text: string | null): void {
    this.currentText = text
    for (const listener of this.listeners) {
      listener(text)
    }
  }

  stop(): void {
    if (this.audio) {
      this.audio.pause()
      this.audio.currentTime = 0
      this.audio.onended = null
      this.audio.onerror = null
      this.audio = null
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    this.emit(null)
  }

  async play(thaiText: string): Promise<boolean> {
    const trimmed = thaiText.trim()
    if (!trimmed) return false

    // Tapping the currently playing phrase toggles stop
    if (this.currentText === trimmed) {
      this.stop()
      return false
    }

    this.stop()

    const url = getAudioUrl(trimmed)
    if (url) {
      const audio = new Audio(url)
      audio.preload = 'auto'
      this.audio = audio
      this.emit(trimmed)

      audio.onended = () => {
        if (this.audio === audio) {
          this.audio = null
          this.emit(null)
        }
      }
      audio.onerror = () => {
        if (this.audio === audio) {
          this.audio = null
          this.emit(null)
        }
      }

      try {
        await audio.play()
        return true
      } catch {
        if (this.audio === audio) {
          this.audio = null
          this.emit(null)
        }
        return false
      }
    }

    // Fallback for user-authored custom Thai cards via browser SpeechSynthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utterance = new SpeechSynthesisUtterance(trimmed)
        utterance.lang = 'th-TH'
        utterance.rate = 0.95
        this.emit(trimmed)
        utterance.onend = () => this.emit(null)
        utterance.onerror = () => this.emit(null)
        window.speechSynthesis.speak(utterance)
        return true
      } catch {
        this.emit(null)
        return false
      }
    }

    return false
  }
}

export const thaiAudioPlayer = new ThaiAudioPlayer()
