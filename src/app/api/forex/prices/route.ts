import { NextRequest, NextResponse } from 'next/server'

// Realistic price ranges for forex pairs and crypto (for simulation)
const PRICE_CONFIG = {
  'EUR/USD': { base: 1.0850, spread: 0.0001, volatility: 0.0005, decimals: 5 },
  'GBP/USD': { base: 1.2650, spread: 0.0002, volatility: 0.0008, decimals: 5 },
  'USD/JPY': { base: 149.50, spread: 0.02, volatility: 0.12, decimals: 3 },
  'GBP/JPY': { base: 189.20, spread: 0.03, volatility: 0.18, decimals: 3 },
  'XAU/USD': { base: 2340.00, spread: 0.30, volatility: 4.0, decimals: 2 },
  'BTC/USD': { base: 67500.00, spread: 50.0, volatility: 200.0, decimals: 2 },
  'GBP/CHF': { base: 1.1120, spread: 0.0002, volatility: 0.0006, decimals: 5 },
  'AUD/USD': { base: 0.6540, spread: 0.0001, volatility: 0.0004, decimals: 5 }
}

// Store price history for each symbol
let priceHistory: Record<string, { 
  prices: number[], 
  open: number, 
  high: number, 
  low: number,
  timestamps: string[]
}> = {}

// Initialize with historical data
function initializeHistory(symbol: string) {
  if (priceHistory[symbol]) return
  
  const config = PRICE_CONFIG[symbol as keyof typeof PRICE_CONFIG]
  if (!config) return
  
  const prices: number[] = []
  const timestamps: string[] = []
  
  let currentPrice = config.base
  const trend = (Math.random() - 0.5) * 0.002
  
  for (let i = 0; i < 300; i++) {
    const noise = (Math.random() - 0.5) * 2 * config.volatility
    currentPrice = currentPrice + noise + (trend * currentPrice * 0.0001)
    prices.push(parseFloat(currentPrice.toFixed(config.decimals)))
    
    const time = new Date(Date.now() - (300 - i) * 2000)
    timestamps.push(time.toISOString())
  }
  
  priceHistory[symbol] = {
    prices,
    open: prices[0],
    high: Math.max(...prices),
    low: Math.min(...prices),
    timestamps
  }
}

// Generate new price
function generatePrice(symbol: string): {
  bid: number
  ask: number
  change: number
  changePercent: number
  high: number
  low: number
} {
  const config = PRICE_CONFIG[symbol as keyof typeof PRICE_CONFIG]
  if (!config) {
    return {
      bid: 0,
      ask: 0,
      change: 0,
      changePercent: 0,
      high: 0,
      low: 0
    }
  }
  
  const history = priceHistory[symbol]
  
  if (!history || history.prices.length === 0) {
    initializeHistory(symbol)
  }
  
  const lastPrice = priceHistory[symbol].prices[priceHistory[symbol].prices.length - 1]
  
  const momentum = priceHistory[symbol].prices.length > 1 
    ? (lastPrice - priceHistory[symbol].prices[priceHistory[symbol].prices.length - 2]) * 0.3 
    : 0
  
  const noise = (Math.random() - 0.5) * 2 * config.volatility
  const newPrice = lastPrice + noise + momentum
  
  const roundedPrice = parseFloat(newPrice.toFixed(config.decimals))
  
  priceHistory[symbol].prices.push(roundedPrice)
  priceHistory[symbol].timestamps.push(new Date().toISOString())
  
  if (priceHistory[symbol].prices.length > 500) {
    priceHistory[symbol].prices = priceHistory[symbol].prices.slice(-500)
    priceHistory[symbol].timestamps = priceHistory[symbol].timestamps.slice(-500)
  }
  
  if (roundedPrice > priceHistory[symbol].high) {
    priceHistory[symbol].high = roundedPrice
  }
  if (roundedPrice < priceHistory[symbol].low) {
    priceHistory[symbol].low = roundedPrice
  }
  
  const bid = roundedPrice - config.spread / 2
  const ask = roundedPrice + config.spread / 2
  const change = roundedPrice - priceHistory[symbol].open
  const changePercent = (change / priceHistory[symbol].open) * 100
  
  return {
    bid: parseFloat(bid.toFixed(config.decimals)),
    ask: parseFloat(ask.toFixed(config.decimals)),
    change: parseFloat(change.toFixed(config.decimals)),
    changePercent: parseFloat(changePercent.toFixed(3)),
    high: parseFloat(priceHistory[symbol].high.toFixed(config.decimals)),
    low: parseFloat(priceHistory[symbol].low.toFixed(config.decimals))
  }
}

// Get Asian session box data
function getAsianSessionBox(symbol: string): {
  high: number
  low: number
  open: number
  close: number
  startTime: string
  endTime: string
} | null {
  const history = priceHistory[symbol]
  if (!history || history.prices.length < 50) return null
  
  const sessionPrices = history.prices.slice(-50)
  
  const high = Math.max(...sessionPrices)
  const low = Math.min(...sessionPrices)
  
  return {
    high,
    low,
    open: sessionPrices[0],
    close: sessionPrices[sessionPrices.length - 1],
    startTime: history.timestamps[history.timestamps.length - 50] || new Date().toISOString(),
    endTime: new Date().toISOString()
  }
}

const SYMBOLS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'GBP/JPY', 'XAU/USD', 'BTC/USD', 'GBP/CHF', 'AUD/USD']

// Symbol mappings for different providers
const TRADERMADE_SYMBOLS: Record<string, string> = {
  'EUR/USD': 'EURUSD',
  'GBP/USD': 'GBPUSD',
  'USD/JPY': 'USDJPY',
  'GBP/JPY': 'GBPJPY',
  'XAU/USD': 'XAUUSD',
  'BTC/USD': 'BTCUSD',
  'GBP/CHF': 'GBPCHF',
  'AUD/USD': 'AUDUSD'
}

const ALPHAVANTAGE_SYMBOLS: Record<string, { from: string; to: string }> = {
  'EUR/USD': { from: 'EUR', to: 'USD' },
  'GBP/USD': { from: 'GBP', to: 'USD' },
  'USD/JPY': { from: 'USD', to: 'JPY' },
  'GBP/JPY': { from: 'GBP', to: 'JPY' },
  'XAU/USD': { from: 'XAU', to: 'USD' },
  'GBP/CHF': { from: 'GBP', to: 'CHF' },
  'AUD/USD': { from: 'AUD', to: 'USD' }
}

const TWELVEDATA_SYMBOLS: Record<string, string> = {
  'EUR/USD': 'EUR/USD',
  'GBP/USD': 'GBP/USD',
  'USD/JPY': 'USD/JPY',
  'GBP/JPY': 'GBP/JPY',
  'XAU/USD': 'XAU/USD',
  'BTC/USD': 'BTC/USD',
  'GBP/CHF': 'GBP/CHF',
  'AUD/USD': 'AUD/USD'
}

// Fetch from Alpha Vantage
async function fetchFromAlphaVantage(apiKey: string) {
  try {
    const prices: Record<string, any> = {}
    
    // Alpha Vantage has rate limits, so we fetch a few pairs at a time
    // For production, you'd want to cache these and stagger requests
    const pairsToFetch = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'GBP/JPY']
    
    for (const symbol of pairsToFetch) {
      const pair = ALPHAVANTAGE_SYMBOLS[symbol]
      if (!pair) continue
      
      try {
        const response = await fetch(
          `https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency=${pair.from}&to_currency=${pair.to}&apikey=${apiKey}`,
          { headers: { 'Accept': 'application/json' } }
        )
        
        if (!response.ok) continue
        
        const data = await response.json()
        
        if (data['Realtime Currency Exchange Rate']) {
          const rate = data['Realtime Currency Exchange Rate']
          const bid = parseFloat(rate['8. Bid Price'] || rate['5. Exchange Rate'])
          const ask = parseFloat(rate['9. Ask Price'] || rate['5. Exchange Rate'])
          const mid = (bid + ask) / 2
          
          prices[symbol] = {
            symbol,
            bid,
            ask,
            change: 0,
            changePercent: 0,
            high: mid * 1.001,
            low: mid * 0.999,
            lastUpdate: new Date().toISOString(),
            source: 'alphavantage'
          }
        }
        
        // Small delay to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 200))
      } catch (e) {
        console.error(`Alpha Vantage fetch error for ${symbol}:`, e)
      }
    }
    
    // Fill in missing pairs with simulated data
    for (const symbol of SYMBOLS) {
      if (!prices[symbol]) {
        const config = PRICE_CONFIG[symbol as keyof typeof PRICE_CONFIG]
        if (config) {
          initializeHistory(symbol)
          const hist = priceHistory[symbol]
          const lastPrice = hist.prices[hist.prices.length - 1]
          prices[symbol] = {
            symbol,
            bid: lastPrice - config.spread / 2,
            ask: lastPrice + config.spread / 2,
            change: 0,
            changePercent: 0,
            high: hist.high,
            low: hist.low,
            lastUpdate: new Date().toISOString(),
            source: 'simulated'
          }
        }
      }
    }
    
    return { prices, source: 'alphavantage' }
  } catch (error: any) {
    console.error('Alpha Vantage fetch error:', error)
    throw error
  }
}

// Fetch from Twelve Data
async function fetchFromTwelveData(apiKey: string) {
  try {
    const prices: Record<string, any> = {}
    
    // Twelve Data allows multiple symbols in one request
    const symbols = Object.values(TWELVEDATA_SYMBOLS).join(',')
    
    const response = await fetch(
      `https://api.twelvedata.com/quote?symbol=${symbols}&apikey=${apiKey}`,
      { headers: { 'Accept': 'application/json' } }
    )
    
    if (!response.ok) {
      throw new Error(`Twelve Data API error: ${response.status}`)
    }
    
    const data = await response.json()
    
    // Twelve Data returns array or single object depending on request
    const quotes = Array.isArray(data) ? data : [data]
    
    for (const quote of quotes) {
      // Find the symbol from our mapping
      const symbol = Object.entries(TWELVEDATA_SYMBOLS).find(([k, v]) => v === quote.symbol)?.[0]
      
      if (symbol && quote.close) {
        const bid = parseFloat(quote.bid || quote.close)
        const ask = parseFloat(quote.ask || quote.close)
        
        prices[symbol] = {
          symbol,
          bid,
          ask,
          change: parseFloat(quote.change || 0),
          changePercent: parseFloat(quote.percent_change || 0),
          high: parseFloat(quote.high || quote.close),
          low: parseFloat(quote.low || quote.close),
          lastUpdate: new Date().toISOString(),
          source: 'twelvedata'
        }
      }
    }
    
    // Fill in missing pairs with simulated data
    for (const symbol of SYMBOLS) {
      if (!prices[symbol]) {
        const config = PRICE_CONFIG[symbol as keyof typeof PRICE_CONFIG]
        if (config) {
          initializeHistory(symbol)
          const hist = priceHistory[symbol]
          const lastPrice = hist.prices[hist.prices.length - 1]
          prices[symbol] = {
            symbol,
            bid: lastPrice - config.spread / 2,
            ask: lastPrice + config.spread / 2,
            change: 0,
            changePercent: 0,
            high: hist.high,
            low: hist.low,
            lastUpdate: new Date().toISOString(),
            source: 'simulated'
          }
        }
      }
    }
    
    return { prices, source: 'twelvedata' }
  } catch (error: any) {
    console.error('Twelve Data fetch error:', error)
    throw error
  }
}

// Fetch from TraderMade
async function fetchFromTraderMade(apiKey: string) {
  try {
    const symbols = Object.values(TRADERMADE_SYMBOLS).join(',')
    const response = await fetch(
      `https://marketdata.tradermade.com/api/v1/live?currency=${symbols}&api_key=${apiKey}`,
      { headers: { 'Accept': 'application/json' } }
    )

    if (!response.ok) {
      throw new Error(`TraderMade API error: ${response.status}`)
    }

    const data = await response.json()
    const prices: Record<string, any> = {}
    
    if (data.quotes && Array.isArray(data.quotes)) {
      for (const quote of data.quotes) {
        const symbol = Object.entries(TRADERMADE_SYMBOLS).find(([k, v]) => v === quote.instrument)?.[0]
        if (symbol) {
          const mid = quote.mid || (quote.bid + quote.ask) / 2
          prices[symbol] = {
            symbol,
            bid: quote.bid,
            ask: quote.ask,
            change: 0,
            changePercent: 0,
            high: mid * 1.001,
            low: mid * 0.999,
            lastUpdate: new Date().toISOString(),
            source: 'tradermade'
          }
        }
      }
    }

    return { prices, source: 'tradermade' }
  } catch (error: any) {
    console.error('TraderMade fetch error:', error)
    throw error
  }
}

// Fetch from MetaTrader (via our API)
async function fetchFromMetaTrader(metaApiToken: string, accountId: string, provider: 'mt4' | 'mt5') {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || ''}/api/forex/metatrader`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'prices',
        provider,
        metaApiToken,
        accountId,
        symbols: SYMBOLS
      })
    })

    const data = await response.json()
    
    if (!data.success) {
      throw new Error(data.error || 'MetaTrader fetch failed')
    }

    return { prices: data.data, source: provider }
  } catch (error: any) {
    console.error('MetaTrader fetch error:', error)
    throw error
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const dataSource = searchParams.get('source') || 'simulated'
  const apiKey = searchParams.get('apiKey')
  const metaApiToken = searchParams.get('metaApiToken')
  const accountId = searchParams.get('accountId')

  // Try to fetch from live data source first
  if (dataSource === 'alphavantage' && apiKey) {
    try {
      const result = await fetchFromAlphaVantage(apiKey)
      
      const historyData: Record<string, any> = {}
      const asianBox: Record<string, any> = {}
      
      for (const symbol of SYMBOLS) {
        initializeHistory(symbol)
        historyData[symbol] = {
          prices: priceHistory[symbol].prices.slice(-200),
          timestamps: priceHistory[symbol].timestamps.slice(-200)
        }
        asianBox[symbol] = getAsianSessionBox(symbol)
      }
      
      return NextResponse.json({
        success: true,
        data: result.prices,
        history: historyData,
        asianBox,
        source: 'alphavantage',
        timestamp: new Date().toISOString()
      })
    } catch (error: any) {
      console.error('Falling back to simulated data:', error.message)
      // Fall through to simulated
    }
  }

  if (dataSource === 'twelvedata' && apiKey) {
    try {
      const result = await fetchFromTwelveData(apiKey)
      
      const historyData: Record<string, any> = {}
      const asianBox: Record<string, any> = {}
      
      for (const symbol of SYMBOLS) {
        initializeHistory(symbol)
        historyData[symbol] = {
          prices: priceHistory[symbol].prices.slice(-200),
          timestamps: priceHistory[symbol].timestamps.slice(-200)
        }
        asianBox[symbol] = getAsianSessionBox(symbol)
      }
      
      return NextResponse.json({
        success: true,
        data: result.prices,
        history: historyData,
        asianBox,
        source: 'twelvedata',
        timestamp: new Date().toISOString()
      })
    } catch (error: any) {
      console.error('Falling back to simulated data:', error.message)
      // Fall through to simulated
    }
  }

  if (dataSource === 'tradermade' && apiKey) {
    try {
      const result = await fetchFromTraderMade(apiKey)
      
      // For history, use simulated for now (TraderMade historical requires separate call)
      const historyData: Record<string, any> = {}
      const asianBox: Record<string, any> = {}
      
      for (const symbol of SYMBOLS) {
        initializeHistory(symbol)
        historyData[symbol] = {
          prices: priceHistory[symbol].prices.slice(-200),
          timestamps: priceHistory[symbol].timestamps.slice(-200)
        }
        asianBox[symbol] = getAsianSessionBox(symbol)
      }
      
      return NextResponse.json({
        success: true,
        data: result.prices,
        history: historyData,
        asianBox,
        source: 'tradermade',
        timestamp: new Date().toISOString()
      })
    } catch (error: any) {
      console.error('Falling back to simulated data:', error.message)
      // Fall through to simulated
    }
  }

  if ((dataSource === 'mt4' || dataSource === 'mt5') && metaApiToken && accountId) {
    try {
      const result = await fetchFromMetaTrader(metaApiToken, accountId, dataSource)
      
      const historyData: Record<string, any> = {}
      const asianBox: Record<string, any> = {}
      
      for (const symbol of SYMBOLS) {
        initializeHistory(symbol)
        historyData[symbol] = {
          prices: priceHistory[symbol].prices.slice(-200),
          timestamps: priceHistory[symbol].timestamps.slice(-200)
        }
        asianBox[symbol] = getAsianSessionBox(symbol)
      }
      
      return NextResponse.json({
        success: true,
        data: result.prices,
        history: historyData,
        asianBox,
        source: dataSource,
        timestamp: new Date().toISOString()
      })
    } catch (error: any) {
      console.error('Falling back to simulated data:', error.message)
      // Fall through to simulated
    }
  }

  // Simulated data (default)
  for (const symbol of SYMBOLS) {
    initializeHistory(symbol)
  }
  
  const prices: Record<string, any> = {}
  const historyData: Record<string, any> = {}
  const asianBox: Record<string, any> = {}
  
  for (const symbol of SYMBOLS) {
    const priceData = generatePrice(symbol)
    prices[symbol] = {
      symbol,
      ...priceData,
      lastUpdate: new Date().toISOString()
    }
    
    historyData[symbol] = {
      prices: priceHistory[symbol].prices.slice(-200),
      timestamps: priceHistory[symbol].timestamps.slice(-200)
    }
    
    asianBox[symbol] = getAsianSessionBox(symbol)
  }
  
  return NextResponse.json({
    success: true,
    data: prices,
    history: historyData,
    asianBox,
    source: dataSource === 'alphavantage' || dataSource === 'twelvedata' || dataSource === 'tradermade' || dataSource === 'mt4' || dataSource === 'mt5' ? 'simulated' : dataSource,
    timestamp: new Date().toISOString()
  })
}
