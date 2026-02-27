'use client'

import { useEffect, useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Bell, BellOff, Check, X } from 'lucide-react'
import { useForexStore } from '@/lib/forex-store'

export function NotificationPermission() {
  const { notificationsEnabled, setNotificationsEnabled } = useForexStore()
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [isSupported, setIsSupported] = useState<boolean | null>(null)
  const hasInitialized = useRef(false)

  useEffect(() => {
    if (hasInitialized.current) return
    hasInitialized.current = true
    
    if (typeof window !== 'undefined' && 'Notification' in window) {
      // Use setTimeout to defer state update
      const timer = setTimeout(() => {
        setPermission(Notification.permission)
        setIsSupported(true)
      }, 0)
      return () => clearTimeout(timer)
    } else {
      const timer = setTimeout(() => {
        setIsSupported(false)
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [])

  const requestPermission = async () => {
    if (!isSupported) return

    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      if (result === 'granted') {
        setNotificationsEnabled(true)
        // Send test notification
        new Notification('✅ Notifications Enabled!', {
          body: 'You will now receive price alerts.',
          icon: '/logo.svg'
        })
      }
    } catch (error) {
      console.error('Failed to request notification permission:', error)
    }
  }

  const disableNotifications = () => {
    setNotificationsEnabled(false)
  }

  if (isSupported === null) {
    return null
  }

  if (!isSupported) {
    return (
      <Card className="bg-muted/50">
        <CardContent className="p-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <BellOff className="w-4 h-4" />
            <span className="text-sm">Notifications not supported in this browser</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (permission === 'granted' && notificationsEnabled) {
    return (
      <Card className="bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900">
        <CardContent className="p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <Check className="w-4 h-4" />
              <span className="text-sm font-medium">Notifications enabled</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={disableNotifications}
              className="text-xs"
            >
              Disable
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (permission === 'denied') {
    return (
      <Card className="bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900">
        <CardContent className="p-3">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
            <X className="w-4 h-4" />
            <span className="text-sm">Notifications blocked. Enable in browser settings.</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-950/50 transition-colors" onClick={requestPermission}>
      <CardContent className="p-3">
        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
          <Bell className="w-4 h-4" />
          <span className="text-sm font-medium">Click to enable browser notifications</span>
        </div>
      </CardContent>
    </Card>
  )
}
