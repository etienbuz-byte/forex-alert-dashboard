'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Calendar, Clock, TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react'
import { useForexStore, EconomicEvent } from '@/lib/forex-store'

// Static event templates with fixed values to avoid hydration issues
const getStaticEvents = (baseDate: Date): EconomicEvent[] => {
  const eventTemplates = [
    { title: 'Non-Farm Payrolls', currency: 'USD', impact: 'high' as const, forecast: '1.8%', previous: '1.5%' },
    { title: 'GDP Growth Rate', currency: 'USD', impact: 'high' as const, forecast: '2.1%', previous: '2.0%' },
    { title: 'CPI YoY', currency: 'USD', impact: 'high' as const, forecast: '3.2%', previous: '3.1%' },
    { title: 'Fed Interest Rate Decision', currency: 'USD', impact: 'high' as const, forecast: '5.25%', previous: '5.25%' },
    { title: 'Unemployment Rate', currency: 'USD', impact: 'high' as const, forecast: '3.8%', previous: '3.7%' },
    { title: 'Retail Sales MoM', currency: 'USD', impact: 'medium' as const, forecast: '0.5%', previous: '0.4%' },
    { title: 'BOE Interest Rate Decision', currency: 'GBP', impact: 'high' as const, forecast: '5.0%', previous: '5.0%' },
    { title: 'UK GDP MoM', currency: 'GBP', impact: 'medium' as const, forecast: '0.2%', previous: '0.1%' },
    { title: 'UK CPI YoY', currency: 'GBP', impact: 'high' as const, forecast: '4.0%', previous: '4.2%' },
    { title: 'BOJ Interest Rate Decision', currency: 'JPY', impact: 'high' as const, forecast: '0.1%', previous: '0.1%' },
    { title: 'Japan GDP', currency: 'JPY', impact: 'medium' as const, forecast: '1.2%', previous: '1.0%' },
    { title: 'ECB Interest Rate Decision', currency: 'EUR', impact: 'high' as const, forecast: '4.5%', previous: '4.5%' },
    { title: 'Eurozone CPI YoY', currency: 'EUR', impact: 'high' as const, forecast: '2.4%', previous: '2.6%' },
    { title: 'RBA Interest Rate Decision', currency: 'AUD', impact: 'high' as const, forecast: '4.35%', previous: '4.35%' },
    { title: 'SNB Interest Rate Decision', currency: 'CHF', impact: 'high' as const, forecast: '1.75%', previous: '1.75%' },
  ]

  // Fixed hours for events (no random)
  const fixedHours = [8, 10, 12, 14, 16, 18, 9, 11, 13, 15, 17, 10, 14, 8, 12]
  
  const events: EconomicEvent[] = []
  
  for (let i = 0; i < 15; i++) {
    const template = eventTemplates[i % eventTemplates.length]
    const eventDate = new Date(baseDate.getTime() + (i * 4 * 60 * 60 * 1000))
    const hours = fixedHours[i]
    
    events.push({
      id: `event-${i}`,
      title: template.title,
      currency: template.currency,
      impact: template.impact,
      forecast: template.forecast,
      previous: template.previous,
      date: eventDate.toISOString().split('T')[0],
      time: `${hours.toString().padStart(2, '0')}:00`
    })
  }

  return events
}

const currencyColors: Record<string, string> = {
  USD: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  EUR: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  GBP: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  JPY: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  AUD: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  CHF: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
}

const impactStyles = {
  high: { bg: 'bg-red-500', text: 'High', icon: TrendingUp },
  medium: { bg: 'bg-yellow-500', text: 'Medium', icon: Minus },
  low: { bg: 'bg-green-500', text: 'Low', icon: TrendingDown }
}

// Custom hook for mounted state to avoid hydration issues
function useMounted() {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    // Use requestAnimationFrame to ensure we're past the initial render
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  
  return mounted
}

export function EconomicCalendar() {
  const { economicEvents, setEconomicEvents } = useForexStore()
  const [selectedCurrency, setSelectedCurrency] = useState<string>('all')
  const mounted = useMounted()

  // Set events on client only - wrapped in separate effect
  useEffect(() => {
    if (mounted && economicEvents.length === 0) {
      setEconomicEvents(getStaticEvents(new Date()))
    }
  }, [mounted, economicEvents.length, setEconomicEvents])

  // Filter events - use empty array during SSR
  const displayEvents = mounted ? economicEvents : []
  const filteredEvents = selectedCurrency === 'all' 
    ? displayEvents 
    : displayEvents.filter(e => e.currency === selectedCurrency)

  // Group by date
  const groupedEvents = filteredEvents.reduce((acc, event) => {
    if (!acc[event.date]) acc[event.date] = []
    acc[event.date].push(event)
    return acc
  }, {} as Record<string, EconomicEvent[]>)

  const currencies = ['all', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CHF']

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Economic Calendar
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {/* Currency Filter */}
        <div className="flex gap-1 mb-4 overflow-x-auto pb-2">
          {currencies.map(c => (
            <Badge 
              key={c}
              variant={selectedCurrency === c ? 'default' : 'outline'}
              className="cursor-pointer whitespace-nowrap"
              onClick={() => setSelectedCurrency(c)}
            >
              {c === 'all' ? 'All' : c}
            </Badge>
          ))}
        </div>

        {/* Events List */}
        <ScrollArea className="h-[300px]">
          {!mounted ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              Loading calendar...
            </div>
          ) : Object.entries(groupedEvents).map(([date, events]) => (
            <div key={date} className="mb-4">
              <div className="sticky top-0 bg-card z-10 py-1 mb-2 border-b">
                <p className="text-xs font-medium text-muted-foreground">
                  {new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </p>
              </div>
              <div className="space-y-2">
                {events.map(event => {
                  const impact = impactStyles[event.impact]
                  const ImpactIcon = impact.icon
                  
                  return (
                    <div 
                      key={event.id}
                      className="p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge className={currencyColors[event.currency] || ''}>
                            {event.currency}
                          </Badge>
                          <span className="text-sm font-medium">{event.title}</span>
                        </div>
                        <Badge variant="outline" className={`text-xs ${event.impact === 'high' ? 'border-red-500 text-red-500' : ''}`}>
                          <ImpactIcon className="w-3 h-3 mr-1" />
                          {impact.text}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {event.time}
                        </div>
                        <div className="flex gap-4">
                          {event.forecast && (
                            <span className="text-blue-600">F: {event.forecast}</span>
                          )}
                          {event.previous && (
                            <span className="text-muted-foreground">P: {event.previous}</span>
                          )}
                        </div>
                      </div>
                      {event.impact === 'high' && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                          <AlertTriangle className="w-3 h-3" />
                          High volatility expected
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
