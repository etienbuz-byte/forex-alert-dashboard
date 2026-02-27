'use client'

import { useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Bell, BellRing, Trash2, ArrowUp, ArrowDown, Clock, CheckCircle2 } from 'lucide-react'
import { useForexStore, PriceAlert, PriceData } from '@/lib/forex-store'
import { useToast } from '@/hooks/use-toast'

interface AlertListProps {
  prices: Record<string, PriceData>
}

export function AlertList({ prices }: AlertListProps) {
  const { alerts, removeAlert, triggerAlert, notificationsEnabled, setNotificationsEnabled } = useForexStore()
  const { toast } = useToast()

  // Check if any alerts should trigger
  useEffect(() => {
    const activeAlerts = alerts.filter(a => a.status === 'active')
    
    for (const alert of activeAlerts) {
      const currentPrice = prices[alert.symbol]?.bid
      if (!currentPrice) continue

      const shouldTrigger = 
        (alert.condition === 'above' && currentPrice >= alert.targetPrice) ||
        (alert.condition === 'below' && currentPrice <= alert.targetPrice)

      if (shouldTrigger) {
        triggerAlert(alert.id, currentPrice)
        
        // Show notification
        if (notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(`🚨 ${alert.symbol} Alert Triggered!`, {
            body: `Price reached ${currentPrice.toFixed(
              alert.symbol === 'XAU/USD' ? 2 : alert.symbol === 'USD/JPY' ? 3 : 5
            )} (Target: ${alert.targetPrice})`,
            icon: '/logo.svg',
            tag: alert.id
          })
        }

        toast({
          title: `🔔 ${alert.symbol} Alert Triggered!`,
          description: `${alert.symbol} went ${alert.condition} ${alert.targetPrice}. Current: ${currentPrice.toFixed(
            alert.symbol === 'XAU/USD' ? 2 : alert.symbol === 'USD/JPY' ? 3 : 5
          )}`,
        })
      }
    }
  }, [prices, alerts, triggerAlert, notificationsEnabled, toast])

  const activeAlerts = alerts.filter(a => a.status === 'active')
  const triggeredAlerts = alerts.filter(a => a.status === 'triggered')

  const formatPrice = (price: number, symbol: string) => {
    return price.toFixed(symbol === 'XAU/USD' ? 2 : symbol === 'USD/JPY' ? 3 : 5)
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    })
  }

  return (
    <div className="space-y-4">
      {/* Active Alerts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="w-5 h-5" />
              Active Alerts
              {activeAlerts.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {activeAlerts.length}
                </Badge>
              )}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {activeAlerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No active alerts</p>
              <p className="text-sm">Create an alert to get notified when price reaches your target.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeAlerts.map((alert) => (
                <AlertItem 
                  key={alert.id} 
                  alert={alert} 
                  currentPrice={prices[alert.symbol]?.bid}
                  onRemove={() => removeAlert(alert.id)}
                  formatPrice={formatPrice}
                  formatTime={formatTime}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Triggered Alerts */}
      {triggeredAlerts.length > 0 && (
        <Card className="border-green-200 dark:border-green-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg text-green-600 dark:text-green-400">
              <BellRing className="w-5 h-5" />
              Recently Triggered
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {triggeredAlerts.slice(0, 5).map((alert) => (
                <div 
                  key={alert.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{alert.symbol}</span>
                        <span className="text-sm text-muted-foreground">
                          went {alert.condition} {formatPrice(alert.targetPrice, alert.symbol)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {alert.triggeredAt && formatTime(alert.triggeredAt)}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeAlert(alert.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

interface AlertItemProps {
  alert: PriceAlert
  currentPrice?: number
  onRemove: () => void
  formatPrice: (price: number, symbol: string) => string
  formatTime: (dateString: string) => string
}

function AlertItem({ alert, currentPrice, onRemove, formatPrice, formatTime }: AlertItemProps) {
  const isClose = currentPrice ? 
    Math.abs(currentPrice - alert.targetPrice) / alert.targetPrice < 0.001 : 
    false

  const progressPercent = currentPrice ? 
    Math.min(100, Math.max(0, 
      alert.condition === 'above' 
        ? ((currentPrice / alert.targetPrice) * 100)
        : ((alert.targetPrice / currentPrice) * 100)
    )) : 0

  return (
    <div className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
      isClose 
        ? 'bg-yellow-50 dark:bg-yellow-950/30 border-yellow-300 dark:border-yellow-800' 
        : 'bg-muted/50'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
          alert.condition === 'above' 
            ? 'bg-green-100 dark:bg-green-900/30 text-green-600' 
            : 'bg-red-100 dark:bg-red-900/30 text-red-600'
        }`}>
          {alert.condition === 'above' 
            ? <ArrowUp className="w-4 h-4" />
            : <ArrowDown className="w-4 h-4" />
          }
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">{alert.symbol}</span>
            <Badge variant="outline" className="text-xs">
              {alert.condition === 'above' ? '↑' : '↓'} {formatPrice(alert.targetPrice, alert.symbol)}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            {formatTime(alert.createdAt)}
            {currentPrice && (
              <>
                <span>•</span>
                <span>Current: {formatPrice(currentPrice, alert.symbol)}</span>
                {isClose && (
                  <Badge variant="outline" className="text-yellow-600 border-yellow-300 text-xs">
                    Close!
                  </Badge>
                )}
              </>
            )}
          </div>
          {alert.notes && (
            <p className="text-xs text-muted-foreground mt-1 italic">
              "{alert.notes}"
            </p>
          )}
        </div>
      </div>
      
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
            <Trash2 className="w-4 h-4" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Alert</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this alert for {alert.symbol} at {formatPrice(alert.targetPrice, alert.symbol)}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onRemove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
