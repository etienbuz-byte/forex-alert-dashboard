'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Bell, Check, X, Settings, Smartphone, Cloud } from 'lucide-react'
import { useForexStore } from '@/lib/forex-store'
import { useToast } from '@/hooks/use-toast'

export function PushNotificationSetup() {
  const { notificationsEnabled, setNotificationsEnabled, pushToken, setPushToken } = useForexStore()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [selectedService, setSelectedService] = useState<'firebase' | 'onesignal'>('firebase')
  const [firebaseConfig, setFirebaseConfig] = useState({
    apiKey: '',
    authDomain: '',
    projectId: '',
    messagingSenderId: '',
    appId: ''
  })
  const [onesignalAppId, setOnesignalAppId] = useState('')

  // Check notification permission status
  useEffect(() => {
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted')
    }
  }, [setNotificationsEnabled])

  // Request browser notification permission
  const requestBrowserPermission = async () => {
    if (!('Notification' in window)) {
      toast({ title: 'Not Supported', description: 'Notifications not supported in this browser', variant: 'destructive' })
      return
    }

    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        setNotificationsEnabled(true)
        new Notification('✅ Notifications Enabled!', {
          body: 'You will now receive price alerts',
          icon: '/icons/icon-192x192.png'
        })
        toast({ title: 'Notifications enabled!' })
      } else {
        toast({ title: 'Permission denied', description: 'Enable notifications in browser settings', variant: 'destructive' })
      }
    } catch (error) {
      console.error('Notification permission error:', error)
    }
  }

  // Setup Firebase Cloud Messaging
  const setupFirebase = async () => {
    setIsLoading(true)
    try {
      // In production, you would initialize Firebase with the config
      // and get the FCM token
      // const app = initializeApp(firebaseConfig)
      // const messaging = getMessaging(app)
      // const token = await getToken(messaging, { vapidKey: 'YOUR_VAPID_KEY' })
      
      // Simulated for demo
      const mockToken = 'fcm_' + Math.random().toString(36).substr(2, 40)
      setPushToken(mockToken)
      
      toast({ 
        title: 'Firebase FCM Setup Complete! 🔥', 
        description: 'Push notifications are now active' 
      })
    } catch (error) {
      toast({ title: 'Setup Failed', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  // Setup OneSignal
  const setupOneSignal = async () => {
    setIsLoading(true)
    try {
      // In production, you would initialize OneSignal SDK
      // window.OneSignal = window.OneSignal || []
      // window.OneSignal.push(() => {
      //   window.OneSignal.init({ appId: onesignalAppId })
      // })
      
      const mockToken = 'os_' + Math.random().toString(36).substr(2, 40)
      setPushToken(mockToken)
      
      toast({ 
        title: 'OneSignal Setup Complete! 🔔', 
        description: 'Push notifications are now active' 
      })
    } catch (error) {
      toast({ title: 'Setup Failed', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  const disableNotifications = () => {
    setPushToken(null)
    setNotificationsEnabled(false)
    toast({ title: 'Push notifications disabled' })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Push Notifications
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Browser Permission */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted">
          <div className="flex items-center gap-3">
            <Smartphone className="w-5 h-5" />
            <div>
              <p className="font-medium">Browser Notifications</p>
              <p className="text-xs text-muted-foreground">Required for alerts to work</p>
            </div>
          </div>
          {notificationsEnabled ? (
            <Badge className="bg-green-500">
              <Check className="w-3 h-3 mr-1" /> Enabled
            </Badge>
          ) : (
            <Button size="sm" onClick={requestBrowserPermission}>
              Enable
            </Button>
          )}
        </div>

        {/* Push Service Selection */}
        {notificationsEnabled && (
          <>
            <div className="flex gap-2">
              <Button 
                variant={selectedService === 'firebase' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setSelectedService('firebase')}
              >
                <span className="mr-2">🔥</span>
                Firebase FCM
              </Button>
              <Button 
                variant={selectedService === 'onesignal' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setSelectedService('onesignal')}
              >
                <span className="mr-2">🔔</span>
                OneSignal
              </Button>
            </div>

            {/* Firebase Config */}
            {selectedService === 'firebase' && !pushToken && (
              <div className="space-y-3 p-3 border rounded-lg">
                <p className="text-sm font-medium">Firebase Configuration</p>
                <div className="grid gap-2">
                  <Input 
                    placeholder="API Key" 
                    value={firebaseConfig.apiKey}
                    onChange={e => setFirebaseConfig({...firebaseConfig, apiKey: e.target.value})}
                    className="h-8 text-sm"
                  />
                  <Input 
                    placeholder="Project ID" 
                    value={firebaseConfig.projectId}
                    onChange={e => setFirebaseConfig({...firebaseConfig, projectId: e.target.value})}
                    className="h-8 text-sm"
                  />
                </div>
                <Button className="w-full" onClick={setupFirebase} disabled={isLoading}>
                  {isLoading ? 'Setting up...' : 'Setup Firebase FCM'}
                </Button>
              </div>
            )}

            {/* OneSignal Config */}
            {selectedService === 'onesignal' && !pushToken && (
              <div className="space-y-3 p-3 border rounded-lg">
                <p className="text-sm font-medium">OneSignal Configuration</p>
                <Input 
                  placeholder="OneSignal App ID" 
                  value={onesignalAppId}
                  onChange={e => setOnesignalAppId(e.target.value)}
                  className="h-8 text-sm"
                />
                <Button className="w-full" onClick={setupOneSignal} disabled={isLoading}>
                  {isLoading ? 'Setting up...' : 'Setup OneSignal'}
                </Button>
              </div>
            )}

            {/* Token Status */}
            {pushToken && (
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                <div className="flex items-center gap-3">
                  <Cloud className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-700 dark:text-green-400">Push Active</p>
                    <p className="text-xs text-muted-foreground">Token: {pushToken.slice(0, 20)}...</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={disableNotifications}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </>
        )}

        {/* Info */}
        <div className="text-xs text-muted-foreground p-3 bg-muted/50 rounded-lg">
          <p className="font-medium mb-1">💡 How to get push credentials:</p>
          <p><strong>Firebase:</strong> Go to console.firebase.google.com → Project Settings → Cloud Messaging</p>
          <p><strong>OneSignal:</strong> Go to onesignal.com → Create App → Get App ID</p>
        </div>
      </CardContent>
    </Card>
  )
}
