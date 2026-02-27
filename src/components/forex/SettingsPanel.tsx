'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Sun, Moon, Monitor, Volume2, VolumeX, Bell, BellOff, Trash2 } from 'lucide-react'
import { useThemeStore } from '@/lib/theme-store'
import { useForexStore } from '@/lib/forex-store'
import { soundManager } from '@/lib/sounds'

export function SettingsPanel() {
  const { theme, setTheme, soundEnabled, soundVolume, toggleSound, setVolume } = useThemeStore()
  const { 
    notificationsEnabled, 
    setNotificationsEnabled, 
    alerts, 
    boxBreakoutAlerts,
    triggeredAlerts,
    clearTriggeredAlerts 
  } = useForexStore()

  const handleTestSound = () => {
    soundManager.playAlert()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Monitor className="w-4 h-4" />
          Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Theme Selection */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Theme</Label>
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant={theme === 'light' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTheme('light')}
              className="justify-start"
            >
              <Sun className="w-4 h-4 mr-2" />
              Light
            </Button>
            <Button
              variant={theme === 'dark' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTheme('dark')}
              className="justify-start"
            >
              <Moon className="w-4 h-4 mr-2" />
              Dark
            </Button>
            <Button
              variant={theme === 'system' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTheme('system')}
              className="justify-start"
            >
              <Monitor className="w-4 h-4 mr-2" />
              Auto
            </Button>
          </div>
        </div>

        {/* Sound Settings */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Alert Sounds</Label>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleTestSound}>
                Test
              </Button>
              <Switch
                checked={soundEnabled}
                onCheckedChange={toggleSound}
              />
            </div>
          </div>
          {soundEnabled && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <VolumeX className="w-4 h-4 text-muted-foreground" />
                )}
                <Label className="text-xs">Volume: {Math.round(soundVolume * 100)}%</Label>
              </div>
              <Slider
                value={[soundVolume * 100]}
                onValueChange={(value) => setVolume(value[0] / 100)}
                max={100}
                step={10}
                className="w-full"
              />
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {notificationsEnabled ? (
              <Bell className="w-4 h-4" />
            ) : (
              <BellOff className="w-4 h-4 text-muted-foreground" />
            )}
            <Label className="text-sm font-medium">Push Notifications</Label>
          </div>
          <Switch
            checked={notificationsEnabled}
            onCheckedChange={setNotificationsEnabled}
          />
        </div>

        {/* Stats */}
        <div className="pt-4 border-t">
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Active Price Alerts</span>
              <Badge variant="secondary">{alerts.filter(a => a.status === 'active').length}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Active Breakout Alerts</span>
              <Badge variant="secondary">{boxBreakoutAlerts.filter(a => a.status === 'active').length}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Triggered Today</span>
              <Badge variant="outline">{triggeredAlerts.length}</Badge>
            </div>
          </div>
        </div>

        {/* Clear History */}
        {triggeredAlerts.length > 0 && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearTriggeredAlerts}
            className="w-full text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear Alert History
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
