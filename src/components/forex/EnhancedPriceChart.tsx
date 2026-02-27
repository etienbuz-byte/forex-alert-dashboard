'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  Area, AreaChart, ComposedChart, ReferenceLine
} from 'recharts'
import { PriceData, PriceHistory, AsianSessionBox, useForexStore } from '@/lib/forex-store'
import { 
  calculateEMA, calculateRSI, calculateMACD, calculateBollingerBands, 
  calculateStochastic, calculateFibonacciLevels, detectSupportResistance, 
  detectPriceActionPatterns, getRSILevel, getMACDSignal, getStochasticSignal 
} from '@/lib/indicators'
import { 
  TrendingUp, BarChart3, Activity, Target, Waves, 
  Gauge, TrendingUpDown, LineChartIcon, Star, CandlestickChart
} from 'lucide-react'

interface EnhancedPriceChartProps {
  symbol: string
  priceHistory: PriceHistory | undefined
  currentPrice?: PriceData
  asianBox?: AsianSessionBox
}

// Helper function to format price
function formatPrice(price: number, symbol: string): string {
  if (symbol === 'BTC/USD') return price.toFixed(0)
  if (symbol === 'XAU/USD') return price.toFixed(2)
  if (symbol === 'USD/JPY' || symbol === 'GBP/JPY') return price.toFixed(3)
  return price.toFixed(5)
}

// Custom Candlestick SVG Renderer Component
function CandlestickSVGRenderer({ 
  data, 
  minPrice, 
  maxPrice 
}: { 
  data: any[], 
  minPrice: number, 
  maxPrice: number 
}) {
  if (data.length === 0) return null
  
  const chartHeight = 280
  const chartWidth = 100 // percentage based
  const padding = { top: 10, bottom: 10, left: 70, right: 20 }
  const innerHeight = chartHeight - padding.top - padding.bottom
  
  // Scale function to convert price to Y pixel position
  const scaleY = (price: number) => {
    const range = maxPrice - minPrice
    if (range === 0) return innerHeight / 2
    return padding.top + innerHeight - ((price - minPrice) / range) * innerHeight
  }
  
  // Calculate bar width based on number of candles
  const availableWidth = 100 - padding.left - padding.right
  const barWidth = Math.max(availableWidth / data.length * 0.7, 3)
  const gap = availableWidth / data.length
  
  return (
    <svg 
      width="100%" 
      height={chartHeight} 
      style={{ position: 'absolute', top: 0, left: 0 }}
    >
      {data.map((candle, index) => {
        const x = padding.left + (index * gap) + gap / 2
        const isPositive = candle.close >= candle.open
        const color = isPositive ? '#22c55e' : '#ef4444'
        
        const bodyTop = scaleY(Math.max(candle.open, candle.close))
        const bodyBottom = scaleY(Math.min(candle.open, candle.close))
        const bodyHeight = Math.max(bodyBottom - bodyTop, 1)
        const wickTop = scaleY(candle.high)
        const wickBottom = scaleY(candle.low)
        
        return (
          <g key={index}>
            {/* Wick */}
            <line
              x1={x}
              y1={wickTop}
              x2={x}
              y2={wickBottom}
              stroke={color}
              strokeWidth={1}
            />
            {/* Body */}
            <rect
              x={x - barWidth / 2}
              y={bodyTop}
              width={barWidth}
              height={bodyHeight}
              fill={color}
              stroke={color}
              strokeWidth={1}
            />
          </g>
        )
      })}
    </svg>
  )
}

export function EnhancedPriceChart({ symbol, priceHistory, currentPrice, asianBox }: EnhancedPriceChartProps) {
  const { 
    showEMA, setShowEMA,
    showRSI, setShowRSI,
    showMACD, setShowMACD,
    showBollinger, setShowBollinger,
    showStochastic, setShowStochastic,
    showAsianBox, setShowAsianBox,
    showSupportResistance, setShowSupportResistance,
    showPatterns, setShowPatterns,
    showFibonacci, setShowFibonacci,
    chartType, setChartType
  } = useForexStore()

  const prices = priceHistory?.prices ?? []
  const timestamps = priceHistory?.timestamps ?? []
  const candles = priceHistory?.candles

  // Calculate all indicators
  const emaData = useMemo(() => calculateEMA(prices, 200), [prices])
  const ema20Data = useMemo(() => calculateEMA(prices, 20), [prices])
  const rsiData = useMemo(() => calculateRSI(prices, 14), [prices])
  const macdData = useMemo(() => calculateMACD(prices), [prices])
  const bollingerData = useMemo(() => calculateBollingerBands(prices), [prices])
  
  // Current values
  const currentEMA = emaData[emaData.length - 1]
  const currentEMA20 = ema20Data[ema20Data.length - 1]
  const currentRSI = rsiData[rsiData.length - 1]
  const currentMACD = macdData.macd[macdData.macd.length - 1]
  const currentSignal = macdData.signal[macdData.signal.length - 1]
  const currentHistogram = macdData.histogram[macdData.histogram.length - 1]

  // Support/Resistance
  const supportResistance = useMemo(() => {
    if (prices.length < 50) return { support: [], resistance: [] }
    const highs = prices.map((p, i) => p)
    const lows = prices.map((p, i) => p)
    const closes = prices
    return detectSupportResistance(highs, lows, closes, 20)
  }, [prices])

  // Fibonacci levels
  const fibLevels = useMemo(() => {
    if (prices.length < 50) return []
    const periodHigh = Math.max(...prices.slice(-50))
    const periodLow = Math.min(...prices.slice(-50))
    return calculateFibonacciLevels(periodHigh, periodLow)
  }, [prices])

  // Generate simulated candle data if not provided
  const simulatedCandles = useMemo(() => {
    if (candles && candles.length > 0) return candles
    if (prices.length < 2) return []
    
    const result: { open: number; high: number; low: number; close: number; time: string }[] = []
    for (let i = 0; i < prices.length; i++) {
      const currentPriceVal = prices[i]
      const prevPrice = i > 0 ? prices[i - 1] : currentPriceVal
      const volatility = Math.abs(currentPriceVal - prevPrice) || currentPriceVal * 0.0005
      
      // Simulate OHLC from close prices
      const open = i > 0 ? prices[i - 1] : currentPriceVal
      const close = currentPriceVal
      const high = Math.max(open, close) + Math.random() * volatility
      const low = Math.min(open, close) - Math.random() * volatility
      
      result.push({
        open,
        high,
        low,
        close,
        time: timestamps[i] || `${i}`
      })
    }
    return result
  }, [prices, timestamps, candles])

  // Prepare chart data
  const chartData = useMemo(() => {
    if (prices.length === 0) return []
    
    return prices.map((price, index) => {
      const candle = simulatedCandles[index]
      return {
        price,
        open: candle?.open ?? price,
        high: candle?.high ?? price,
        low: candle?.low ?? price,
        close: candle?.close ?? price,
        ema: emaData[index],
        ema20: ema20Data[index],
        bollingerUpper: bollingerData.upper[index],
        bollingerMiddle: bollingerData.middle[index],
        bollingerLower: bollingerData.lower[index],
        rsi: rsiData[index],
        macd: macdData.macd[index],
        macdSignal: macdData.signal[index],
        macdHistogram: macdData.histogram[index],
        time: timestamps[index] 
          ? new Date(timestamps[index]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
          : `${index}`,
        fullTime: timestamps[index],
        index
      }
    })
  }, [prices, timestamps, emaData, ema20Data, bollingerData, rsiData, macdData, simulatedCandles])

  // Chart bounds
  const minPrice = useMemo(() => {
    if (chartData.length === 0) return 0
    const allValues = chartData.flatMap(d => [d.price, d.ema, d.bollingerUpper, d.bollingerLower, d.low].filter(Boolean) as number[])
    return Math.min(...allValues) * 0.9999
  }, [chartData])

  const maxPrice = useMemo(() => {
    if (chartData.length === 0) return 1
    const allValues = chartData.flatMap(d => [d.price, d.ema, d.bollingerUpper, d.bollingerLower, d.high].filter(Boolean) as number[])
    return Math.max(...allValues) * 1.0001
  }, [chartData])

  const isPositive = currentPrice ? currentPrice.change >= 0 : true
  const chartColor = isPositive ? '#22c55e' : '#ef4444'

  // RSI interpretation
  const rsiInterpretation = currentRSI !== null ? getRSILevel(currentRSI) : null

  // MACD interpretation
  const macdInterpretation = (currentMACD !== null && currentSignal !== null && currentHistogram !== null)
    ? getMACDSignal(currentMACD, currentSignal, currentHistogram)
    : null

  // Custom tooltip for candlestick
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-card border border-border rounded-lg p-2 text-xs shadow-lg">
          <p className="font-medium mb-1">{label}</p>
          {chartType === 'candlestick' ? (
            <div className="space-y-1">
              <p><span className="text-muted-foreground">Open:</span> <span className="font-mono">{formatPrice(data.open, symbol)}</span></p>
              <p><span className="text-muted-foreground">High:</span> <span className="font-mono text-green-600">{formatPrice(data.high, symbol)}</span></p>
              <p><span className="text-muted-foreground">Low:</span> <span className="font-mono text-red-600">{formatPrice(data.low, symbol)}</span></p>
              <p><span className="text-muted-foreground">Close:</span> <span className="font-mono">{formatPrice(data.close, symbol)}</span></p>
            </div>
          ) : (
            <p><span className="text-muted-foreground">Price:</span> <span className="font-mono">{formatPrice(data.price, symbol)}</span></p>
          )}
        </div>
      )
    }
    return null
  }

  if (chartData.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>Collecting price data...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Main Price Chart */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="w-5 h-5" />
              {symbol}
            </CardTitle>
            {currentPrice && (
              <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                <TrendingUp className="w-4 h-4" />
                {isPositive ? '+' : ''}{formatPrice(currentPrice.change, symbol)} ({isPositive ? '+' : ''}{currentPrice.changePercent.toFixed(2)}%)
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Chart Type Toggle */}
          <div className="flex items-center gap-2 mb-3">
            <Button
              variant={chartType === 'line' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('line')}
              className="gap-1 h-7 text-xs"
            >
              <LineChartIcon className="w-3 h-3" />
              Line
            </Button>
            <Button
              variant={chartType === 'candlestick' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('candlestick')}
              className="gap-1 h-7 text-xs"
            >
              <CandlestickChart className="w-3 h-3" />
              Candlestick
            </Button>
          </div>

          {/* Indicator Toggles */}
          <div className="flex flex-wrap gap-3 mb-4">
            <div className="flex items-center gap-1">
              <Switch id="show-ema" checked={showEMA} onCheckedChange={setShowEMA} />
              <Label htmlFor="show-ema" className="text-xs flex items-center gap-1">
                <span className="w-2 h-0.5 bg-orange-500 rounded" />
                EMA 200
              </Label>
            </div>
            <div className="flex items-center gap-1">
              <Switch id="show-bollinger" checked={showBollinger} onCheckedChange={setShowBollinger} />
              <Label htmlFor="show-bollinger" className="text-xs flex items-center gap-1">
                <Waves className="w-3 h-3 text-cyan-500" />
                BB
              </Label>
            </div>
            <div className="flex items-center gap-1">
              <Switch id="show-rsi" checked={showRSI} onCheckedChange={setShowRSI} />
              <Label htmlFor="show-rsi" className="text-xs flex items-center gap-1">
                <Activity className="w-3 h-3 text-purple-500" />
                RSI
              </Label>
            </div>
            <div className="flex items-center gap-1">
              <Switch id="show-macd" checked={showMACD} onCheckedChange={setShowMACD} />
              <Label htmlFor="show-macd" className="text-xs flex items-center gap-1">
                <Gauge className="w-3 h-3 text-teal-500" />
                MACD
              </Label>
            </div>
            <div className="flex items-center gap-1">
              <Switch id="show-sr" checked={showSupportResistance} onCheckedChange={setShowSupportResistance} />
              <Label htmlFor="show-sr" className="text-xs flex items-center gap-1">
                <TrendingUpDown className="w-3 h-3 text-gray-500" />
                S/R
              </Label>
            </div>
            <div className="flex items-center gap-1">
              <Switch id="show-fib" checked={showFibonacci} onCheckedChange={setShowFibonacci} />
              <Label htmlFor="show-fib" className="text-xs flex items-center gap-1">
                <LineChartIcon className="w-3 h-3 text-amber-500" />
                Fib
              </Label>
            </div>
          </div>

          {/* Indicator Values Summary */}
          <div className="flex flex-wrap gap-2 mb-4">
            {showEMA && currentEMA && (
              <div className="px-2 py-1 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-xs">
                EMA 200: {formatPrice(currentEMA, symbol)}
                {currentPrice && (
                  <Badge variant="outline" className="ml-1 text-[10px]">
                    {currentPrice.bid > currentEMA ? '↑ Above' : '↓ Below'}
                  </Badge>
                )}
              </div>
            )}
            {showRSI && currentRSI !== null && rsiInterpretation && (
              <div 
                className="px-2 py-1 rounded-full text-xs"
                style={{ backgroundColor: `${rsiInterpretation.color}20`, color: rsiInterpretation.color }}
              >
                RSI: {currentRSI.toFixed(1)} - {rsiInterpretation.level}
              </div>
            )}
            {showMACD && macdInterpretation && (
              <div className="px-2 py-1 rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs">
                MACD: {macdInterpretation.trend} ({macdInterpretation.strength})
              </div>
            )}
          </div>

          {/* Main Chart */}
          <div className="h-[280px] w-full relative">
            {chartType === 'candlestick' ? (
              // Candlestick Chart - using Recharts for axis and tooltip only
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[minPrice, maxPrice]} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} 
                         tickFormatter={(v) => formatPrice(v, symbol)} width={70} />
                  <Tooltip content={<CustomTooltip />} />
                  
                  {/* Asian Box Lines */}
                  {showAsianBox && asianBox && (
                    <>
                      <ReferenceLine y={asianBox.high} stroke="#3b82f6" strokeDasharray="5 5" />
                      <ReferenceLine y={asianBox.low} stroke="#3b82f6" strokeDasharray="5 5" />
                    </>
                  )}

                  {/* Support/Resistance Lines */}
                  {showSupportResistance && supportResistance.resistance.map((r, i) => (
                    <ReferenceLine key={`r-${i}`} y={r} stroke="#ef4444" strokeDasharray="3 3" strokeOpacity={0.5} />
                  ))}
                  {showSupportResistance && supportResistance.support.map((s, i) => (
                    <ReferenceLine key={`s-${i}`} y={s} stroke="#22c55e" strokeDasharray="3 3" strokeOpacity={0.5} />
                  ))}

                  {/* Bollinger Bands */}
                  {showBollinger && (
                    <>
                      <Line type="monotone" dataKey="bollingerUpper" stroke="#06b6d4" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                      <Line type="monotone" dataKey="bollingerMiddle" stroke="#06b6d4" strokeWidth={1} dot={false} />
                      <Line type="monotone" dataKey="bollingerLower" stroke="#06b6d4" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                    </>
                  )}

                  {/* Invisible line for tooltip triggering */}
                  <Line type="monotone" dataKey="close" stroke="transparent" dot={false} strokeWidth={0} />
                  
                  {/* EMA Lines */}
                  {showEMA && (
                    <>
                      <Line type="monotone" dataKey="ema" stroke="#f97316" strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
                      <Line type="monotone" dataKey="ema20" stroke="#f59e0b" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                    </>
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              // Line Chart
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPrice2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[minPrice, maxPrice]} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} 
                         tickFormatter={(v) => formatPrice(v, symbol)} width={70} />
                  <Tooltip content={<CustomTooltip />} />
                  
                  {/* Asian Box Lines */}
                  {showAsianBox && asianBox && (
                    <>
                      <ReferenceLine y={asianBox.high} stroke="#3b82f6" strokeDasharray="5 5" />
                      <ReferenceLine y={asianBox.low} stroke="#3b82f6" strokeDasharray="5 5" />
                    </>
                  )}

                  {/* Support/Resistance Lines */}
                  {showSupportResistance && supportResistance.resistance.map((r, i) => (
                    <ReferenceLine key={`r-${i}`} y={r} stroke="#ef4444" strokeDasharray="3 3" strokeOpacity={0.5} />
                  ))}
                  {showSupportResistance && supportResistance.support.map((s, i) => (
                    <ReferenceLine key={`s-${i}`} y={s} stroke="#22c55e" strokeDasharray="3 3" strokeOpacity={0.5} />
                  ))}

                  {/* Bollinger Bands */}
                  {showBollinger && (
                    <>
                      <Line type="monotone" dataKey="bollingerUpper" stroke="#06b6d4" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                      <Line type="monotone" dataKey="bollingerMiddle" stroke="#06b6d4" strokeWidth={1} dot={false} />
                      <Line type="monotone" dataKey="bollingerLower" stroke="#06b6d4" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                    </>
                  )}

                  {/* Area Chart */}
                  <Area type="monotone" dataKey="price" stroke={chartColor} strokeWidth={2} fillOpacity={1} fill="url(#colorPrice2)" />
                  
                  {/* EMA Lines */}
                  {showEMA && (
                    <>
                      <Line type="monotone" dataKey="ema" stroke="#f97316" strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
                      <Line type="monotone" dataKey="ema20" stroke="#f59e0b" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                    </>
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            )}
            
            {/* Candlestick overlay */}
            {chartType === 'candlestick' && (
              <div className="absolute inset-0 pointer-events-none" style={{ marginLeft: -10 }}>
                <CandlestickSVGRenderer data={chartData} minPrice={minPrice} maxPrice={maxPrice} />
              </div>
            )}
          </div>

          {/* Fibonacci Levels */}
          {showFibonacci && fibLevels.length > 0 && (
            <div className="mt-3 p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20">
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-1">Fibonacci Levels (50 period)</p>
              <div className="flex flex-wrap gap-2">
                {fibLevels.map(fib => (
                  <Badge key={fib.level} variant="outline" className="text-xs">
                    {fib.level}%: {formatPrice(fib.price, symbol)}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* RSI Chart */}
      {showRSI && (
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-500" />
              RSI (14)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[80px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <XAxis dataKey="time" tick={{ fontSize: 8 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 8 }} tickLine={false} axisLine={false} width={25} />
                  <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="3 3" />
                  <ReferenceLine y={30} stroke="#22c55e" strokeDasharray="3 3" />
                  <ReferenceLine y={50} stroke="#6b7280" strokeDasharray="2 2" />
                  <Area type="monotone" dataKey="rsi" stroke="#a855f7" strokeWidth={1.5} fill="#a855f7" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* MACD Chart */}
      {showMACD && (
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-sm flex items-center gap-2">
              <Gauge className="w-4 h-4 text-teal-500" />
              MACD (12, 26, 9)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[100px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <XAxis dataKey="time" tick={{ fontSize: 8 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 8 }} tickLine={false} axisLine={false} width={40} />
                  <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="2 2" />
                  <Line type="monotone" dataKey="macd" stroke="#14b8a6" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="macdSignal" stroke="#f97316" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
