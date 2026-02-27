'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useForexStore } from '@/lib/forex-store'

interface PushSubscription {
  endpoint: string
  keys: {
    p256dh: string
    auth: string
  }
}

interface NotificationSettings {
  enabled: boolean
  soundEnabled: boolean
  priceAlerts: boolean
  breakoutAlerts: boolean
  rsiAlerts: boolean
}

// Play alert sound using Web Audio API
function createAlertSound() {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    oscillator.frequency.value = 800
    oscillator.type = 'sine'
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.5)
  } catch (error) {
    console.log('Could not play sound:', error)
  }
}

// Check notification support
function checkNotificationSupport(): { supported: boolean; permission: NotificationPermission } {
  if (typeof window === 'undefined') {
    return { supported: false, permission: 'default' }
  }
  
  const supported = 'Notification' in window && 'serviceWorker' in navigator
  return {
    supported,
    permission: supported ? Notification.permission : 'denied'
  }
}

export function useNotifications() {
  const { setNotificationsEnabled } = useForexStore()
  const hasInitialized = useRef(false)
  
  // Initialize state from browser
  const [state, setState] = useState(() => {
    const { supported, permission } = checkNotificationSupport()
    
    // Load settings from localStorage
    let settings: NotificationSettings = {
      enabled: false,
      soundEnabled: true,
      priceAlerts: true,
      breakoutAlerts: true,
      rsiAlerts: false
    }
    
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('notification-settings')
      if (saved) {
        settings = { ...settings, ...JSON.parse(saved) }
      }
    }
    
    return {
      isSupported: supported,
      permission,
      subscription: null as PushSubscription | null,
      settings
    }
  })

  // Save settings when they change
  useEffect(() => {
    localStorage.setItem('notification-settings', JSON.stringify(state.settings))
  }, [state.settings])

  // Check for existing subscription
  useEffect(() => {
    if (hasInitialized.current) return
    hasInitialized.current = true
    
    if (!state.isSupported) return
    
    navigator.serviceWorker.ready.then(async (registration) => {
      const existingSub = await registration.pushManager.getSubscription()
      if (existingSub) {
        setState(prev => ({
          ...prev,
          subscription: existingSub.toJSON() as PushSubscription
        }))
      }
    })
  }, [state.isSupported])

  // Request permission and subscribe
  const requestPermission = useCallback(async () => {
    if (!state.isSupported) return false
    
    try {
      const result = await Notification.requestPermission()
      setState(prev => ({ ...prev, permission: result }))
      
      if (result === 'granted') {
        setNotificationsEnabled(true)
        setState(prev => ({
          ...prev,
          settings: { ...prev.settings, enabled: true }
        }))
        
        // Test notification
        new Notification('✅ Notifications Enabled!', {
          body: 'You will now receive price alerts',
          icon: '/icons/icon-192x192.png',
          badge: '/icons/icon-72x72.png'
        })
        
        // Play sound
        if (state.settings.soundEnabled) {
          createAlertSound()
        }
        
        return true
      }
      
      return false
    } catch (error) {
      console.error('Failed to request permission:', error)
      return false
    }
  }, [state.isSupported, state.settings.soundEnabled, setNotificationsEnabled])

  // Send notification
  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (!state.isSupported || state.permission !== 'granted') return
    
    const notification = new Notification(title, {
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      requireInteraction: true,
      ...options
    })
    
    notification.onclick = () => {
      window.focus()
      notification.close()
    }
    
    // Play sound if enabled
    if (state.settings.soundEnabled) {
      createAlertSound()
    }
    
    return notification
  }, [state.isSupported, state.permission, state.settings.soundEnabled])

  // Play alert sound (public method)
  const playAlertSound = useCallback(() => {
    createAlertSound()
  }, [])

  // Update settings
  const updateSettings = useCallback((newSettings: Partial<NotificationSettings>) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings }
    }))
  }, [])

  // Disable notifications
  const disableNotifications = useCallback(async () => {
    setNotificationsEnabled(false)
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, enabled: false }
    }))
    
    // Unsubscribe from push
    if (state.subscription) {
      try {
        const registration = await navigator.serviceWorker.ready
        const existingSub = await registration.pushManager.getSubscription()
        if (existingSub) {
          await existingSub.unsubscribe()
          await fetch('/api/notifications', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ endpoint: state.subscription.endpoint })
          })
        }
      } catch (error) {
        console.error('Failed to unsubscribe:', error)
      }
    }
    
    setState(prev => ({ ...prev, subscription: null }))
  }, [state.subscription, setNotificationsEnabled])

  return {
    isSupported: state.isSupported,
    permission: state.permission,
    subscription: state.subscription,
    settings: state.settings,
    requestPermission,
    sendNotification,
    playAlertSound,
    updateSettings,
    disableNotifications
  }
}
