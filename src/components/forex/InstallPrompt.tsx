'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Download, X, Smartphone, Share } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [platform, setPlatform] = useState<'android' | 'ios' | 'other'>('other')
  const hasCheckedRef = useRef(false)

  // Detect platform on client side only - use callback pattern
  useEffect(() => {
    const detectPlatform = () => {
      const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
      const isAndroid = /Android/.test(navigator.userAgent)
      
      if (isIOSDevice) return 'ios' as const
      if (isAndroid) return 'android' as const
      return 'other' as const
    }
    
    // Defer setState to next tick
    const timer = setTimeout(() => {
      setPlatform(detectPlatform())
    }, 0)
    
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    // Only run once
    if (hasCheckedRef.current) return
    hasCheckedRef.current = true

    // Check if running as standalone
    const standalone = window.matchMedia('(display-mode: standalone)').matches
    const iOSStandalone = ('standalone' in window.navigator) && (window.navigator as any).standalone
    if (standalone || iOSStandalone) {
      return
    }

    // Listen for beforeinstallprompt event (Android/Desktop)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // Show prompt after a delay
    const timer = setTimeout(() => {
      const dismissed = localStorage.getItem('pwa-install-dismissed')
      if (!dismissed) {
        setShowPrompt(true)
      }
    }, 5000)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      clearTimeout(timer)
    }
  }, [])

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setShowPrompt(false)
      }
      setDeferredPrompt(null)
    }
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    localStorage.setItem('pwa-install-dismissed', 'true')
  }

  // Don't show if dismissed or not needed
  if (!showPrompt) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-sm">
      <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0 shadow-2xl">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Smartphone className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">Install App</h3>
              <p className="text-sm text-white/80 mt-1">
                {platform === 'ios' 
                  ? 'Add to home screen for the best experience'
                  : 'Install for quick access and notifications'}
              </p>
              
              {/* iOS Instructions */}
              {platform === 'ios' ? (
                <div className="mt-3 text-sm bg-white/10 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Share className="w-4 h-4" />
                    <span>Tap the Share button</span>
                  </div>
                  <p className="text-white/70">Then scroll down and tap "Add to Home Screen"</p>
                </div>
              ) : (
                <div className="flex gap-2 mt-3">
                  <Button 
                    onClick={handleInstall}
                    className="bg-white text-blue-600 hover:bg-white/90 flex-1"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Install
                  </Button>
                  <Button 
                    onClick={handleDismiss}
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}

              {platform === 'ios' && (
                <Button 
                  onClick={handleDismiss}
                  variant="ghost"
                  size="sm"
                  className="text-white/60 hover:text-white hover:bg-white/10 mt-2 w-full"
                >
                  Not now
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
