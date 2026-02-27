'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart, ComposedChart, Bar, ReferenceLine, Rectangle } from 'recharts'
import { PriceData, PriceHistory, AsianSessionBox, useForexStore } from '@/lib/forex-store'
import { calculateEMA, calculateRSI, getRSILevel } from '@/lib/indicators'
import { TrendingUp, BarChart3, Activity, Target } from 'lucide-react'

interface PriceChartProps {
  symbol: string
  priceHistory: PriceHistory | undefined
  currentPrice?: PriceData
  asianBox?: AsianSessionBox
}

export function PriceChart({ symbol, priceHistory, currentPrice, asianBox }: PriceChartProps) {
  const { showEMA, showRSI, showAsianBox, setShowEMA, setShowRSI, setShowAsianBox } = useForexStore()

  // Get prices array safely
  const prices = priceHistory?.prices ?? []
  const timestamps = priceHistory?.timestamps ?? []

  // Calculate EMA 200
  const emaData = useMemo(() => {
    if (prices.length < 200) return []
    return calculateEMA(prices, 200)
  }, [prices])

  // Calculate RSI
  const rsiData = useMemo(() => {
    if (prices.length < 15) return []
    return calculateRSI(prices, 14)
  }, [prices])

  // Current RSI value
  const currentRSI = useMemo(() => {
    if (rsiData.length === 0) return null
    const lastRSI = rsiData[rsiData.length - 1]
    return lastRSI
  }, [rsiData])

  // Current EMA value
  const currentEMA = useMemo(() => {
    if (emaData.length === 0) return null
    return emaData[emaData.length - 1]
  }, [emaData])

  // Prepare chart data
  const chartData = useMemo(() => {
    if (prices.length === 0) return []
    
    return prices.map((price, index) => ({
      price,
      ema: emaData[index],
      rsi: rsiData[index],
      time: timestamps[index] 
        ? new Date(timestamps[index]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        : `${index}`,
      index
    }))
  }, [prices, timestamps, emaData, rsiData])

  const minPrice = useMemo(() => {
    if (chartData.length === 0) return 0
    const chartPrices = chartData.map(d => d.price).filter(Boolean)
    const emas = chartData.map(d => d.ema).filter(Boolean) as number[]
    const allValues = [...chartPrices, ...emas]
    return Math.min(...allValues) * 0.9999
  }, [chartData])

  const maxPrice = useMemo(() => {
    if (chartData.length === 0) return 1
    const chartPrices = chartData.map(d => d.price).filter(Boolean)
    const emas = chartData.map(d => d.ema).filter(Boolean) as number[]
    const allValues = [...chartPrices, ...emas]
    return Math.max(...allValues) * 1.0001
  }, [chartData])

  const formatPrice = (price: number) => {
    // Handle different decimal places for different instruments
    if (symbol === 'BTC/USD') {
      return price.toFixed(0) // Whole numbers for BTC
    }
    if (symbol === 'XAU/USD') {
      return price.toFixed(2)
    }
    if (symbol === 'USD/JPY' || symbol === 'GBP/JPY') {
      return price.toFixed(3)
    }
    return price.toFixed(5) // Standard forex pairs
  }

  const isPositive = currentPrice ? currentPrice.change >= 0 : true
  const chartColor = isPositive ? '#22c55e' : '#ef4444'

  // Price relative to EMA
  const priceVsEMA = useMemo(() => {
    if (!currentPrice || !currentEMA) return null
    const diff = currentPrice.bid - currentEMA
    const percent = (diff / currentEMA) * 100
    return { diff, percent, above: diff > 0 }
  }, [currentPrice, currentEMA])

  // RSI interpretation
  const rsiInterpretation = useMemo(() => {
    if (currentRSI === null) return null
    return getRSILevel(currentRSI)
  }, [currentRSI])

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart3 className="w-5 h-5" />
            Price Chart
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center text-muted-foreground">
            Collecting price data...
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Chart Controls */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="w-5 h-5" />
              {symbol} Chart
            </CardTitle>
            {currentPrice && (
              <div className={`flex items-center gap-1 text-sm ${
                isPositive ? 'text-green-600' : 'text-red-600'
              }`}>
                <TrendingUp className="w-4 h-4" />
                {isPositive ? '+' : ''}{formatPrice(currentPrice.change)} ({isPositive ? '+' : ''}{currentPrice.changePercent.toFixed(2)}%)
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Indicator Toggles */}
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Switch
                id="show-ema"
                checked={showEMA}
                onCheckedChange={setShowEMA}
              />
              <Label htmlFor="show-ema" className="text-sm flex items-center gap-1">
                <span className="w-3 h-0.5 bg-orange-500 rounded"></span>
                EMA 200
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-rsi"
                checked={showRSI}
                onCheckedChange={setShowRSI}
              />
              <Label htmlFor="show-rsi" className="text-sm flex items-center gap-1">
                <Activity className="w-3 h-3 text-purple-500" />
                RSI (14)
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-asian-box"
                checked={showAsianBox}
                onCheckedChange={setShowAsianBox}
              />
              <Label htmlFor="show-asian-box" className="text-sm flex items-center gap-1">
                <Target className="w-3 h-3 text-blue-500" />
                Asian Box
              </Label>
            </div>
          </div>

          {/* Indicator Values */}
          <div className="flex flex-wrap gap-3 mb-4">
            {showEMA && currentEMA && (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-sm">
                <span className="font-medium">EMA 200:</span>
                <span className="font-mono">{formatPrice(currentEMA)}</span>
                {priceVsEMA && (
                  <Badge variant={priceVsEMA.above ? 'default' : 'destructive'} className="text-xs ml-1">
                    {priceVsEMA.above ? '↑' : '↓'} {Math.abs(priceVsEMA.percent).toFixed(3)}%
                  </Badge>
                )}
              </div>
            )}
            {showRSI && currentRSI !== null && rsiInterpretation && (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full text-sm"
                   style={{ backgroundColor: `${rsiInterpretation.color}20`, color: rsiInterpretation.color }}>
                <span className="font-medium">RSI:</span>
                <span className="font-mono">{currentRSI.toFixed(1)}</span>
                <Badge variant="outline" className="text-xs" style={{ borderColor: rsiInterpretation.color }}>
                  {rsiInterpretation.level}
                </Badge>
              </div>
            )}
          </div>

          {/* Main Price Chart */}
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  domain={[minPrice, maxPrice]}
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => formatPrice(value)}
                  width={70}
                />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    value ? formatPrice(value) : 'N/A',
                    name === 'price' ? 'Price' : name === 'ema' ? 'EMA 200' : name
                  ]}
                  labelFormatter={(label) => `Time: ${label}`}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                
                {/* Asian Session Box */}
                {showAsianBox && asianBox && (
                  <>
                    <ReferenceLine y={asianBox.high} stroke="#3b82f6" strokeDasharray="5 5" />
                    <ReferenceLine y={asianBox.low} stroke="#3b82f6" strokeDasharray="5 5" />
                  </>
                )}
                
                {/* Price Area */}
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke={chartColor}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorPrice)"
                />
                
                {/* EMA Line */}
                {showEMA && (
                  <Line 
                    type="monotone" 
                    dataKey="ema" 
                    stroke="#f97316"
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="5 3"
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Asian Box Info */}
          {showAsianBox && asianBox && (
            <div className="mt-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  📦 Asian Session Box (Tokyo + Sydney)
                </span>
              </div>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Box High:</span>
                  <p className="font-mono font-medium text-blue-600">{formatPrice(asianBox.high)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Box Low:</span>
                  <p className="font-mono font-medium text-blue-600">{formatPrice(asianBox.low)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Range:</span>
                  <p className="font-mono font-medium">{formatPrice(asianBox.high - asianBox.low)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Current:</span>
                  <p className={`font-mono font-medium ${currentPrice ? 
                    (currentPrice.bid > asianBox.high ? 'text-green-600' : 
                     currentPrice.bid < asianBox.low ? 'text-red-600' : 'text-gray-600') : ''}`}>
                    {currentPrice ? formatPrice(currentPrice.bid) : '-'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* RSI Chart */}
      {showRSI && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="w-4 h-4 text-purple-500" />
              RSI (14)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[100px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 9 }}
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    domain={[0, 100]}
                    tick={{ fontSize: 9 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => value.toString()}
                    width={30}
                  />
                  <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="3 3" />
                  <ReferenceLine y={30} stroke="#22c55e" strokeDasharray="3 3" />
                  <ReferenceLine y={50} stroke="#6b7280" strokeDasharray="3 3" />
                  <Area 
                    type="monotone" 
                    dataKey="rsi" 
                    stroke="#a855f7"
                    strokeWidth={2}
                    fill="#a855f7"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-2">
              <span className="text-red-500">Overbought (70+)</span>
              <span>Neutral (30-70)</span>
              <span className="text-green-500">Oversold (30-)</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
