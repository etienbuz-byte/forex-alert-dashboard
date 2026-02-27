// Sound utility for price alerts

// Sound URLs (using free sound effects)
const SOUND_URLS = {
  alert: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleQwlUqTR2bVwGjFDp9XdtHMXOkukz9O1dRM8UKfL0LF0E0JUpcvQsHQTSFKly9CwdBJLU6XL0LB0EklSpevPsHMUClKmz9C0cxVIU6jKz7R0GUpTqMrMtHUZT1Ooy8y0dRlPU6jKzLR1GU9TqMrMtHUZT1Ooy8y0dRlPU6jKzLR1GU9TqMrMtHUZT1Ooy8y0dRlOU6jKzLR1GU5TqMrMtHUZTlOoy8y0dRlOU6jKzLR1GU5TqMrMtHUZTlOoy8y0dRlOU6jKzLR1GU5TqMrMtHUZTlOoy8y0dRlOU6jKzLR1GU5TqMrMtHUZTlOoy8y0dRlOU6jKzLR1GU5TqMrMtHUZTlOoy8y0dRlOU6jKzLR1GU5TqMrMtHQ='
}

class SoundManager {
  private audioContext: AudioContext | null = null
  private soundEnabled: boolean = true
  private volume: number = 0.5

  setEnabled(enabled: boolean) {
    this.soundEnabled = enabled
  }

  setVolume(volume: number) {
    this.volume = volume
  }

  private getAudioContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    return this.audioContext
  }

  // Generate a simple beep sound
  playBeep(frequency: number = 800, duration: number = 200, type: OscillatorType = 'sine') {
    if (!this.soundEnabled) return

    try {
      const ctx = this.getAudioContext()
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.frequency.value = frequency
      oscillator.type = type

      gainNode.gain.setValueAtTime(this.volume * 0.3, ctx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration / 1000)

      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + duration / 1000)
    } catch (e) {
      console.log('Sound playback failed:', e)
    }
  }

  // Play alert sound (3 beeps)
  playAlert() {
    if (!this.soundEnabled) return
    
    this.playBeep(880, 150, 'sine')
    setTimeout(() => this.playBeep(1100, 150, 'sine'), 200)
    setTimeout(() => this.playBeep(880, 150, 'sine'), 400)
  }

  // Play breakout sound (ascending beeps)
  playBreakout() {
    if (!this.soundEnabled) return
    
    this.playBeep(600, 100, 'square')
    setTimeout(() => this.playBeep(800, 100, 'square'), 150)
    setTimeout(() => this.playBeep(1000, 100, 'square'), 300)
    setTimeout(() => this.playBeep(1200, 200, 'square'), 450)
  }

  // Play success sound
  playSuccess() {
    if (!this.soundEnabled) return
    
    this.playBeep(523, 100, 'sine')
    setTimeout(() => this.playBeep(659, 100, 'sine'), 120)
    setTimeout(() => this.playBeep(784, 200, 'sine'), 240)
  }

  // Play error sound
  playError() {
    if (!this.soundEnabled) return
    
    this.playBeep(300, 300, 'sawtooth')
  }
}

export const soundManager = new SoundManager()
