'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useForexStore, PriceData, PriceHistory, AsianSessionBox } from '@/lib/forex-store'
import { useDataSourceStore } from '@/lib/datasource-store'
import { PriceCard } from '@/components/forex/PriceCard'
import { AlertForm } from '@/components/forex/AlertForm'
import { AlertList } from '@/components/forex/AlertList'
import { NotificationPermission } from '@/components/forex/NotificationPermission'
import { EnhancedPriceChart } from '@/components/forex/EnhancedPriceChart'
import { BoxBreakoutAlerts } from '@/components/forex/BoxBreakoutAlerts'
import { InstallPrompt } from '@/components/forex/InstallPrompt'
import { ThemeToggle } from '@/components/forex/ThemeToggle'
import { TradingJournal } from '@/components/forex/TradingJournal'
import { EconomicCalendar } from '@/components/forex/EconomicCalendar'
import { PushNotificationSetup } from '@/components/forex/PushNotificationSetup'
import { DataSourceSettings } from '@/components/forex/DataSourceSettings'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  TrendingUp, Activity, RefreshCw, Clock, Target, Bitcoin, 
  Coins, DollarSign, Settings, BookOpen, Calendar, Bell,
  BarChart3, Wifi, Database
} from 'lucide-react'

const SYMBOLS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'GBP/JPY', 'XAU/USD', 'BTC/USD', 'GBP/CHF', 'AUD/USD']
const TIMEFRAMES = ['1m', '5m', '15m', '1h', '4h', '1d'] as const

function formatPriceForSymbol(price: number, symbol: string): string {
  if (symbol === 'BTC/USD') return price.toFixed(0)
  if (symbol === 'XAU/USD') return price.toFixed(2)
  if (symbol === 'USD/JPY' || symbol === 'GBP/JPY') return price.toFixed(3)
  return price.toFixed(5)
}

interface ApiResponse {
  success: boolean
  data: Record<string, PriceData>
  history: Record<string, PriceHistory>
  asianBox: Record<string, AsianSessionBox>
  source?: string
  timestamp: string
}

export default function ForexDashboard() {
  const { 
    prices, setPrices, priceHistory, setPriceHistory, asianBox, setAsianBox,
    selectedPair, setSelectedPair, timeframe, setTimeframe,
    isLoading, setIsLoading, error, setError
  } = useForexStore()

  const {
    activeSource,
    traderMadeConfig,
    alphaVantageConfig,
    twelveDataConfig,
    mt4Config,
    mt5Config
  } = useDataSourceStore()
  
  // Fix hydration: initialize with null, set on client only
  const [lastUpdate, setLastUpdate] = useState<string>('')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [activeTab, setActiveTab] = useState('chart')
  const [dataSource, setDataSource] = useState<string>('simulated')
  const [mounted, setMounted] = useState(false)
  const isLoadingRef = useRef(false)
  
  // Fix hydration: only render time after mount
  useEffect(() => {
    setMounted(true)
  }, [])

  const fetchPrices = useCallback(async () => {
    if (isLoadingRef.current) return
    isLoadingRef.current = true
    
    try {
      // Build URL with data source parameters
      let url = '/api/forex/prices'
      const params = new URLSearchParams()
      
      params.set('source', activeSource)
      
      if (activeSource === 'alphavantage' && alphaVantageConfig.apiKey) {
        params.set('apiKey', alphaVantageConfig.apiKey)
      }
      
      if (activeSource === 'twelvedata' && twelveDataConfig.apiKey) {
        params.set('apiKey', twelveDataConfig.apiKey)
      }
      
      if (activeSource === 'tradermade' && traderMadeConfig.apiKey) {
        params.set('apiKey', traderMadeConfig.apiKey)
      }
      
      if (activeSource === 'mt4' && mt4Config.login && mt4Config.password) {
        // For MT4, we need MetaApi token for cloud connection
        // Direct connection requires bridge software
      }
      
      if (activeSource === 'mt5' && mt5Config.login && mt5Config.password) {
        // For MT5, we need MetaApi token for cloud connection
      }
      
      const queryString = params.toString()
      if (queryString) {
        url += `?${queryString}`
      }
      
      const response = await fetch(url)
      const data: ApiResponse = await response.json()
      
      if (data.success) {
        setPrices(data.data)
        setPriceHistory(data.history)
        setAsianBox(data.asianBox)
        setLastUpdate(new Date().toLocaleTimeString())
        setDataSource(data.source || 'simulated')
        setError(null)
      }
    } catch (err) {
      console.error('Failed to fetch prices:', err)
      setError('Failed to fetch prices. Retrying...')
    } finally {
      isLoadingRef.current = false
      setIsLoading(false)
    }
  }, [activeSource, traderMadeConfig.apiKey, alphaVantageConfig.apiKey, twelveDataConfig.apiKey, mt4Config, mt5Config, setPrices, setPriceHistory, setAsianBox, setError, setIsLoading])

  useEffect(() => {
    setIsLoading(true)
  }, [setIsLoading])

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(console.log)
    }
  }, [])

  useEffect(() => {
    if (!autoRefresh) return
    fetchPrices()
    const interval = setInterval(fetchPrices, 2000)
    return () => clearInterval(interval)
  }, [autoRefresh, fetchPrices])

  // Data source indicator
  const DataSourceIndicator = () => (
    <div className="flex items-center gap-1 text-xs">
      {dataSource === 'simulated' ? (
        <>
          <Database className="w-3 h-3 text-muted-foreground" />
          <span className="text-muted-foreground hidden sm:inline">Simulated</span>
        </>
      ) : (
        <>
          <Wifi className="w-3 h-3 text-green-500" />
          <span className="text-green-600 font-medium hidden sm:inline">Live ({dataSource.toUpperCase()})</span>
        </>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold">Forex Alerts</h1>
                <p className="text-[10px] text-muted-foreground">8 pairs • Pro Indicators</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <DataSourceIndicator />
              <ThemeToggle />
              <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{mounted && lastUpdate ? lastUpdate : '--:--:--'}</span>
              </div>
              <Button
                variant={autoRefresh ? "default" : "outline"}
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
                className="gap-1 h-8"
              >
                <RefreshCw className={`w-3 h-3 ${autoRefresh ? 'animate-spin' : ''}`} />
                {autoRefresh ? 'Live' : 'Paused'}
              </Button>
            </div>
          </div>

          {/* All Pairs Scrollable Row */}
          <div className="mt-3 -mx-4 px-4 overflow-x-auto scrollbar-hide">
            <div className="flex gap-2">
              {SYMBOLS.map((symbol) => {
                const data = prices[symbol]
                const isPositive = data ? data.change >= 0 : true
                const isSelected = selectedPair === symbol
                
                return (
                  <button
                    key={symbol}
                    onClick={() => setSelectedPair(symbol)}
                    className={`flex-shrink-0 px-3 py-2 rounded-lg border transition-all text-left ${
                      isSelected 
                        ? 'ring-2 ring-primary bg-primary/5 border-primary' 
                        : 'hover:bg-muted/50 border-border'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">{symbol}</span>
                      {data && (
                        <Badge variant={isPositive ? 'default' : 'destructive'} className="text-[10px] px-1 py-0 h-4">
                          {isPositive ? '↑' : '↓'} {Math.abs(data.changePercent).toFixed(2)}%
                        </Badge>
                      )}
                    </div>
                    {data && (
                      <span className="text-sm font-bold font-mono block">
                        {formatPriceForSymbol(data.bid, symbol)}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-4">
            <TabsTrigger value="chart" className="gap-1 text-xs sm:text-sm">
              <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Chart</span>
            </TabsTrigger>
            <TabsTrigger value="alerts" className="gap-1 text-xs sm:text-sm">
              <Bell className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Alerts</span>
            </TabsTrigger>
            <TabsTrigger value="journal" className="gap-1 text-xs sm:text-sm">
              <BookOpen className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Journal</span>
            </TabsTrigger>
            <TabsTrigger value="calendar" className="gap-1 text-xs sm:text-sm">
              <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Calendar</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-1 text-xs sm:text-sm">
              <Settings className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          {/* Chart Tab */}
          <TabsContent value="chart" className="space-y-4">
            {/* Timeframe Selector */}
            <div className="flex gap-1">
              {TIMEFRAMES.map(tf => (
                <Button
                  key={tf}
                  variant={timeframe === tf ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTimeframe(tf)}
                  className="text-xs px-3"
                >
                  {tf}
                </Button>
              ))}
            </div>

            {/* Selected Pair Card */}
            <PriceCard
              symbol={selectedPair}
              data={prices[selectedPair]}
              isSelected={true}
              onClick={() => {}}
            />

            {/* Enhanced Chart with All Indicators */}
            <EnhancedPriceChart 
              symbol={selectedPair} 
              priceHistory={priceHistory[selectedPair]}
              currentPrice={prices[selectedPair]}
              asianBox={asianBox[selectedPair]}
            />

            {/* Alert List */}
            <AlertList prices={prices} />
          </TabsContent>

          {/* Alerts Tab */}
          <TabsContent value="alerts" className="space-y-4">
            <NotificationPermission />
            
            <Tabs defaultValue="price" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="price" className="gap-1">
                  <TrendingUp className="w-3 h-3" />
                  Price Alert
                </TabsTrigger>
                <TabsTrigger value="box" className="gap-1">
                  <Target className="w-3 h-3" />
                  Box Breakout
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="price" className="mt-4">
                <AlertForm prices={prices} />
              </TabsContent>
              
              <TabsContent value="box" className="mt-4">
                <BoxBreakoutAlerts 
                  symbol={selectedPair}
                  asianBox={asianBox[selectedPair]}
                  currentPrice={prices[selectedPair]}
                />
              </TabsContent>
            </Tabs>

            <AlertList prices={prices} />
          </TabsContent>

          {/* Journal Tab */}
          <TabsContent value="journal">
            <TradingJournal />
          </TabsContent>

          {/* Calendar Tab */}
          <TabsContent value="calendar">
            <EconomicCalendar />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            {/* Data Source Settings - NEW */}
            <DataSourceSettings />
            
            <PushNotificationSetup />
            
            {/* Icon Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  App Icon Options
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center">
                    <img src="/icons/options/icon-professional.png" alt="Professional" className="w-16 h-16 mx-auto rounded-xl shadow-md" />
                    <p className="text-xs mt-2 font-medium">Professional</p>
                  </div>
                  <div className="text-center">
                    <img src="/icons/options/icon-gold.png" alt="Gold" className="w-16 h-16 mx-auto rounded-xl shadow-md" />
                    <p className="text-xs mt-2 font-medium">Gold Theme</p>
                  </div>
                  <div className="text-center">
                    <img src="/icons/options/icon-crypto.png" alt="Crypto" className="w-16 h-16 mx-auto rounded-xl shadow-md" />
                    <p className="text-xs mt-2 font-medium">Crypto Style</p>
                  </div>
                  <div className="text-center">
                    <img src="/icons/options/icon-signals.png" alt="Signals" className="w-16 h-16 mx-auto rounded-xl shadow-md" />
                    <p className="text-xs mt-2 font-medium">Trading Signals</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-3 text-center">
                  To change the app icon, replace /public/icons/icon-*.png with your preferred style
                </p>
              </CardContent>
            </Card>

            {/* Features Summary */}
            <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30">
              <CardHeader>
                <CardTitle className="text-base">✨ Pro Features</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-orange-500">●</span> EMA 200
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-purple-500">●</span> RSI (14)
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-teal-500">●</span> MACD
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-cyan-500">●</span> Bollinger Bands
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-pink-500">●</span> Stochastic
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-amber-500">●</span> Fibonacci
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-blue-500">●</span> Asian Box
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">●</span> S/R Levels
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-500">●</span> Price Patterns
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-indigo-500">●</span> Multi-Timeframe
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-blue-500">●</span> Live Data Sources
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-purple-500">●</span> MT4/MT5 Connect
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* PWA Install Prompt */}
      <InstallPrompt />
    </div>
  )
}
