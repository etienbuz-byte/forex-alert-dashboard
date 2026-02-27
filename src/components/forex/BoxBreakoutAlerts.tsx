'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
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
import { Target, TrendingUp, TrendingDown, Bell, BellRing, Trash2, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react'
import { useForexStore, AsianSessionBox, PriceData, BoxBreakoutAlert } from '@/lib/forex-store'
import { useToast } from '@/hooks/use-toast'

interface BoxBreakoutAlertsProps {
  symbol: string
  asianBox?: AsianSessionBox
  currentPrice?: PriceData
}

export function BoxBreakoutAlerts({ symbol, asianBox, currentPrice }: BoxBreakoutAlertsProps) {
  const { 
    boxBreakoutAlerts, 
    addBoxBreakoutAlert, 
    removeBoxBreakoutAlert, 
    triggerBoxBreakoutAlert,
    notificationsEnabled 
  } = useForexStore()
  const { toast } = useToast()

  // Filter alerts for current symbol
  const symbolAlerts = boxBreakoutAlerts.filter(a => a.symbol === symbol && a.status === 'active')

  // Helper function to format price based on symbol
  const formatPrice = (price: number) => {
    if (symbol === 'BTC/USD') {
      return price.toFixed(0)
    }
    if (symbol === 'XAU/USD') {
      return price.toFixed(2)
    }
    if (symbol === 'USD/JPY' || symbol === 'GBP/JPY') {
      return price.toFixed(3)
    }
    return price.toFixed(5)
  }

  // Check if price breaks the box
  useEffect(() => {
    if (!asianBox || !currentPrice) return

    const activeAlerts = boxBreakoutAlerts.filter(
      a => a.symbol === symbol && a.status === 'active'
    )

    for (const alert of activeAlerts) {
      let shouldTrigger = false
      
      if (alert.breakoutType === 'above' && currentPrice.bid >= alert.boxHigh) {
        shouldTrigger = true
      } else if (alert.breakoutType === 'below' && currentPrice.bid <= alert.boxLow) {
        shouldTrigger = true
      }

      if (shouldTrigger) {
        triggerBoxBreakoutAlert(alert.id)
        
        // Format price for display
        const priceStr = formatPrice(currentPrice.bid)
        
        // Show notification
        if (notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(`🚨 ${symbol} Box Breakout!`, {
            body: `Price broke ${alert.breakoutType} the Asian box at ${priceStr}`,
            icon: '/logo.svg'
          })
        }

        toast({
          title: `🔔 ${symbol} Box Breakout Alert!`,
          description: `Price broke ${alert.breakoutType} the Asian session box. Current: ${priceStr}`,
        })
      }
    }
  }, [currentPrice, asianBox, boxBreakoutAlerts, symbol, triggerBoxBreakoutAlert, notificationsEnabled, toast, formatPrice])

  const handleCreateAlert = (breakoutType: 'above' | 'below') => {
    if (!asianBox) return

    // Check if alert already exists
    const existing = symbolAlerts.find(a => a.breakoutType === breakoutType)
    if (existing) {
      toast({
        title: 'Alert Exists',
        description: `You already have a ${breakoutType} breakout alert for ${symbol}`,
        variant: 'destructive'
      })
      return
    }

    addBoxBreakoutAlert({
      symbol,
      boxHigh: asianBox.high,
      boxLow: asianBox.low,
      breakoutType
    })

    toast({
      title: 'Breakout Alert Created! 🎯',
      description: `You'll be notified when ${symbol} breaks ${breakoutType} the Asian box`,
    })
  }

  // Get current price position relative to box
  const getPricePosition = () => {
    if (!asianBox || !currentPrice) return null
    
    if (currentPrice.bid > asianBox.high) {
      return { status: 'above', message: 'Above Box', color: 'text-green-600' }
    } else if (currentPrice.bid < asianBox.low) {
      return { status: 'below', message: 'Below Box', color: 'text-red-600' }
    } else {
      return { status: 'inside', message: 'Inside Box', color: 'text-yellow-600' }
    }
  }

  const pricePosition = getPricePosition()

  if (!asianBox) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Target className="w-5 h-5" />
            Asian Box Breakout Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Collecting session data...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Target className="w-5 h-5" />
          Asian Box Breakout Alerts
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Tokyo & Sydney Session: Get notified when price breaks the range
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Box Info */}
        <div className="p-3 rounded-lg bg-muted/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Asian Session Range</span>
            {pricePosition && (
              <Badge variant="outline" className={pricePosition.color}>
                {pricePosition.message}
              </Badge>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">High:</span>
              <p className="font-mono font-medium text-blue-600">{formatPrice(asianBox.high)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Low:</span>
              <p className="font-mono font-medium text-blue-600">{formatPrice(asianBox.low)}</p>
            </div>
          </div>
        </div>

        {/* Breakout Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Button 
            variant="outline" 
            className="flex items-center gap-2 h-auto py-3"
            onClick={() => handleCreateAlert('above')}
            disabled={symbolAlerts.some(a => a.breakoutType === 'above')}
          >
            <div className="flex flex-col items-center gap-1">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">Break Above</span>
              <span className="text-xs text-muted-foreground">{formatPrice(asianBox.high)}</span>
            </div>
          </Button>
          <Button 
            variant="outline" 
            className="flex items-center gap-2 h-auto py-3"
            onClick={() => handleCreateAlert('below')}
            disabled={symbolAlerts.some(a => a.breakoutType === 'below')}
          >
            <div className="flex flex-col items-center gap-1">
              <TrendingDown className="w-5 h-5 text-red-500" />
              <span className="text-sm font-medium">Break Below</span>
              <span className="text-xs text-muted-foreground">{formatPrice(asianBox.low)}</span>
            </div>
          </Button>
        </div>

        {/* Active Alerts */}
        {symbolAlerts.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              <span className="text-sm font-medium text-muted-foreground">Active Breakout Alerts</span>
              {symbolAlerts.map((alert) => (
                <div 
                  key={alert.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-2">
                    {alert.breakoutType === 'above' ? (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    )}
                    <div>
                      <span className="font-medium text-sm">
                        Break {alert.breakoutType} {formatPrice(alert.breakoutType === 'above' ? alert.boxHigh : alert.boxLow)}
                      </span>
                    </div>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Breakout Alert</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this breakout alert?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => removeBoxBreakoutAlert(alert.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Triggered Alerts */}
        {boxBreakoutAlerts.filter(a => a.symbol === symbol && a.status === 'triggered').length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              <span className="text-sm font-medium text-muted-foreground">Recently Triggered</span>
              {boxBreakoutAlerts
                .filter(a => a.symbol === symbol && a.status === 'triggered')
                .slice(0, 3)
                .map((alert) => (
                  <div 
                    key={alert.id}
                    className="flex items-center gap-2 p-2 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900"
                  >
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span className="text-sm">
                      Broke {alert.breakoutType} at {formatPrice(alert.breakoutType === 'above' ? alert.boxHigh : alert.boxLow)}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-auto"
                      onClick={() => removeBoxBreakoutAlert(alert.id)}
                    >
                      <XCircle className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
