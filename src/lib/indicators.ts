/**
 * Technical Analysis Indicators - Complete Library
 */

/**
 * Calculate Exponential Moving Average (EMA)
 */
export function calculateEMA(prices: number[], period: number): (number | null)[] {
  if (prices.length < period) {
    return prices.map(() => null)
  }

  const k = 2 / (period + 1)
  const ema: (number | null)[] = []

  let sum = 0
  for (let i = 0; i < period; i++) {
    sum += prices[i]
    ema.push(null)
  }
  
  const firstEMA = sum / period
  ema[period - 1] = firstEMA

  let prevEMA = firstEMA
  for (let i = period; i < prices.length; i++) {
    const currentEMA = prices[i] * k + prevEMA * (1 - k)
    ema.push(currentEMA)
    prevEMA = currentEMA
  }

  return ema
}

/**
 * Calculate Simple Moving Average (SMA)
 */
export function calculateSMA(prices: number[], period: number): (number | null)[] {
  if (prices.length < period) {
    return prices.map(() => null)
  }

  const sma: (number | null)[] = []

  for (let i = 0; i < period - 1; i++) {
    sma.push(null)
  }

  for (let i = period - 1; i < prices.length; i++) {
    let sum = 0
    for (let j = i - period + 1; j <= i; j++) {
      sum += prices[j]
    }
    sma.push(sum / period)
  }

  return sma
}

/**
 * Calculate Relative Strength Index (RSI)
 */
export function calculateRSI(prices: number[], period: number = 14): (number | null)[] {
  if (prices.length < period + 1) {
    return prices.map(() => null)
  }

  const rsi: (number | null)[] = []
  const changes: number[] = []
  
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1])
  }

  let avgGain = 0
  let avgLoss = 0

  for (let i = 0; i < period; i++) {
    rsi.push(null)
    if (changes[i] > 0) {
      avgGain += changes[i]
    } else {
      avgLoss += Math.abs(changes[i])
    }
  }

  avgGain /= period
  avgLoss /= period

  if (avgLoss === 0) {
    rsi.push(100)
  } else {
    const rs = avgGain / avgLoss
    rsi.push(100 - (100 / (1 + rs)))
  }

  for (let i = period; i < changes.length; i++) {
    const change = changes[i]
    const gain = change > 0 ? change : 0
    const loss = change < 0 ? Math.abs(change) : 0

    avgGain = (avgGain * (period - 1) + gain) / period
    avgLoss = (avgLoss * (period - 1) + loss) / period

    if (avgLoss === 0) {
      rsi.push(100)
    } else {
      const rs = avgGain / avgLoss
      rsi.push(100 - (100 / (1 + rs)))
    }
  }

  return rsi
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 */
export function calculateMACD(
  prices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): { macd: (number | null)[]; signal: (number | null)[]; histogram: (number | null)[] } {
  const fastEMA = calculateEMA(prices, fastPeriod)
  const slowEMA = calculateEMA(prices, slowPeriod)

  const macdLine: (number | null)[] = []
  
  for (let i = 0; i < prices.length; i++) {
    if (fastEMA[i] === null || slowEMA[i] === null) {
      macdLine.push(null)
    } else {
      macdLine.push(fastEMA[i]! - slowEMA[i]!)
    }
  }

  // Calculate signal line (EMA of MACD)
  const validMacd = macdLine.filter(v => v !== null) as number[]
  const signalEMA = calculateEMA(validMacd, signalPeriod)
  
  const signal: (number | null)[] = []
  let validIndex = 0
  for (let i = 0; i < macdLine.length; i++) {
    if (macdLine[i] === null) {
      signal.push(null)
    } else {
      signal.push(signalEMA[validIndex] ?? null)
      validIndex++
    }
  }

  // Calculate histogram
  const histogram: (number | null)[] = []
  for (let i = 0; i < macdLine.length; i++) {
    if (macdLine[i] === null || signal[i] === null) {
      histogram.push(null)
    } else {
      histogram.push(macdLine[i]! - signal[i]!)
    }
  }

  return { macd: macdLine, signal, histogram }
}

/**
 * Calculate Bollinger Bands
 */
export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDev: number = 2
): { upper: (number | null)[]; middle: (number | null)[]; lower: (number | null)[] } {
  const sma = calculateSMA(prices, period)
  const upper: (number | null)[] = []
  const lower: (number | null)[] = []

  for (let i = 0; i < prices.length; i++) {
    if (sma[i] === null) {
      upper.push(null)
      lower.push(null)
      continue
    }

    // Calculate standard deviation
    let sumSq = 0
    let count = 0
    for (let j = Math.max(0, i - period + 1); j <= i; j++) {
      sumSq += Math.pow(prices[j] - sma[i]!, 2)
      count++
    }
    const std = Math.sqrt(sumSq / count)

    upper.push(sma[i]! + stdDev * std)
    lower.push(sma[i]! - stdDev * std)
  }

  return { upper, middle: sma, lower }
}

/**
 * Calculate Stochastic Oscillator
 */
export function calculateStochastic(
  high: number[],
  low: number[],
  close: number[],
  kPeriod: number = 14,
  dPeriod: number = 3
): { k: (number | null)[]; d: (number | null)[] } {
  const k: (number | null)[] = []

  for (let i = 0; i < close.length; i++) {
    if (i < kPeriod - 1) {
      k.push(null)
      continue
    }

    let highestHigh = high[i]
    let lowestLow = low[i]
    
    for (let j = i - kPeriod + 1; j <= i; j++) {
      if (high[j] > highestHigh) highestHigh = high[j]
      if (low[j] < lowestLow) lowestLow = low[j]
    }

    const kValue = ((close[i] - lowestLow) / (highestHigh - lowestLow)) * 100
    k.push(kValue)
  }

  // %D is SMA of %K
  const d = calculateSMA(k.filter(v => v !== null) as number[], dPeriod)
  
  const dFull: (number | null)[] = []
  let validIndex = 0
  for (let i = 0; i < k.length; i++) {
    if (k[i] === null) {
      dFull.push(null)
    } else {
      dFull.push(d[validIndex] ?? null)
      validIndex++
    }
  }

  return { k, d: dFull }
}

/**
 * Calculate Fibonacci Retracement Levels
 */
export function calculateFibonacciLevels(
  high: number,
  low: number
): { level: number; price: number }[] {
  const diff = high - low
  return [
    { level: 0, price: low },
    { level: 23.6, price: low + diff * 0.236 },
    { level: 38.2, price: low + diff * 0.382 },
    { level: 50, price: low + diff * 0.5 },
    { level: 61.8, price: low + diff * 0.618 },
    { level: 78.6, price: low + diff * 0.786 },
    { level: 100, price: high }
  ]
}

/**
 * Detect Support and Resistance Levels
 */
export function detectSupportResistance(
  high: number[],
  low: number[],
  close: number[],
  lookback: number = 20,
  threshold: number = 0.002
): { support: number[]; resistance: number[] } {
  const support: number[] = []
  const resistance: number[] = []

  for (let i = lookback; i < high.length - lookback; i++) {
    // Check for local high (resistance)
    let isHigh = true
    for (let j = i - lookback; j <= i + lookback; j++) {
      if (j !== i && high[j] > high[i]) {
        isHigh = false
        break
      }
    }
    if (isHigh) {
      resistance.push(high[i])
    }

    // Check for local low (support)
    let isLow = true
    for (let j = i - lookback; j <= i + lookback; j++) {
      if (j !== i && low[j] < low[i]) {
        isLow = false
        break
      }
    }
    if (isLow) {
      support.push(low[i])
    }
  }

  // Cluster similar levels
  const clusterLevels = (levels: number[]): number[] => {
    if (levels.length === 0) return []
    
    const sorted = [...levels].sort((a, b) => a - b)
    const clustered: number[] = []
    let cluster = [sorted[0]]

    for (let i = 1; i < sorted.length; i++) {
      if (Math.abs(sorted[i] - cluster[cluster.length - 1]) / cluster[cluster.length - 1] < threshold) {
        cluster.push(sorted[i])
      } else {
        clustered.push(cluster.reduce((a, b) => a + b, 0) / cluster.length)
        cluster = [sorted[i]]
      }
    }
    clustered.push(cluster.reduce((a, b) => a + b, 0) / cluster.length)

    return clustered
  }

  return {
    support: clusterLevels(support).slice(-5),
    resistance: clusterLevels(resistance).slice(-5)
  }
}

/**
 * Detect Price Action Patterns
 */
export function detectPriceActionPatterns(
  open: number[],
  high: number[],
  low: number[],
  close: number[]
): { type: string; index: number; direction: 'bullish' | 'bearish' }[] {
  const patterns: { type: string; index: number; direction: 'bullish' | 'bearish' }[] = []

  for (let i = 1; i < close.length; i++) {
    const body = Math.abs(close[i] - open[i])
    const range = high[i] - low[i]
    const upperWick = high[i] - Math.max(open[i], close[i])
    const lowerWick = Math.min(open[i], close[i]) - low[i]
    const prevBody = Math.abs(close[i - 1] - open[i - 1])

    // Pin Bar (long wick on one side, small body)
    if (body < range * 0.3) {
      if (lowerWick > range * 0.6 && upperWick < range * 0.2) {
        patterns.push({ type: 'Pin Bar', index: i, direction: 'bullish' })
      } else if (upperWick > range * 0.6 && lowerWick < range * 0.2) {
        patterns.push({ type: 'Pin Bar', index: i, direction: 'bearish' })
      }
    }

    // Engulfing Pattern
    if (i >= 1) {
      const prevBullish = close[i - 1] > open[i - 1]
      const currBullish = close[i] > open[i]
      
      if (prevBullish && !currBullish) {
        // Bearish engulfing
        if (open[i] > close[i - 1] && close[i] < open[i - 1]) {
          patterns.push({ type: 'Engulfing', index: i, direction: 'bearish' })
        }
      } else if (!prevBullish && currBullish) {
        // Bullish engulfing
        if (open[i] < close[i - 1] && close[i] > open[i - 1]) {
          patterns.push({ type: 'Engulfing', index: i, direction: 'bullish' })
        }
      }
    }

    // Inside Bar
    if (i >= 1) {
      if (high[i] < high[i - 1] && low[i] > low[i - 1]) {
        patterns.push({ 
          type: 'Inside Bar', 
          index: i, 
          direction: close[i] > open[i] ? 'bullish' : 'bearish' 
        })
      }
    }

    // Doji (open ≈ close)
    if (body < range * 0.1) {
      patterns.push({ type: 'Doji', index: i, direction: 'bullish' })
    }

    // Hammer (small body at top, long lower wick)
    if (body < range * 0.35 && lowerWick > body * 2 && upperWick < body) {
      patterns.push({ type: 'Hammer', index: i, direction: 'bullish' })
    }

    // Shooting Star (small body at bottom, long upper wick)
    if (body < range * 0.35 && upperWick > body * 2 && lowerWick < body) {
      patterns.push({ type: 'Shooting Star', index: i, direction: 'bearish' })
    }
  }

  return patterns.slice(-10) // Return last 10 patterns
}

/**
 * Get RSI level interpretation
 */
export function getRSILevel(rsi: number): { level: string; color: string; signal: string } {
  if (rsi >= 70) {
    return { level: 'Overbought', color: '#ef4444', signal: 'Sell Signal' }
  } else if (rsi <= 30) {
    return { level: 'Oversold', color: '#22c55e', signal: 'Buy Signal' }
  } else if (rsi >= 50) {
    return { level: 'Bullish', color: '#3b82f6', signal: 'Neutral-Bullish' }
  } else {
    return { level: 'Bearish', color: '#f97316', signal: 'Neutral-Bearish' }
  }
}

/**
 * Get MACD signal interpretation
 */
export function getMACDSignal(macd: number, signal: number, histogram: number): { trend: string; strength: string } {
  if (histogram > 0) {
    return { 
      trend: macd > signal ? 'Bullish' : 'Turning Bullish', 
      strength: Math.abs(histogram) > 0.001 ? 'Strong' : 'Weak'
    }
  } else {
    return { 
      trend: macd < signal ? 'Bearish' : 'Turning Bearish', 
      strength: Math.abs(histogram) > 0.001 ? 'Strong' : 'Weak'
    }
  }
}

/**
 * Get Stochastic interpretation
 */
export function getStochasticSignal(k: number, d: number): { zone: string; signal: string } {
  if (k > 80 && d > 80) {
    return { zone: 'Overbought', signal: 'Potential Sell' }
  } else if (k < 20 && d < 20) {
    return { zone: 'Oversold', signal: 'Potential Buy' }
  } else if (k > d) {
    return { zone: 'Bullish', signal: 'K above D' }
  } else {
    return { zone: 'Bearish', signal: 'K below D' }
  }
}
