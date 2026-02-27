import { NextRequest, NextResponse } from 'next/server'

// TraderMade API configuration
const TRADERMADE_BASE_URL = 'https://marketdata.tradermade.com/api/v1'

// Symbol mapping
const SYMBOL_MAP: Record<string, string> = {
  'EUR/USD': 'EURUSD',
  'GBP/USD': 'GBPUSD',
  'USD/JPY': 'USDJPY',
  'GBP/JPY': 'GBPJPY',
  'XAU/USD': 'XAUUSD',
  'BTC/USD': 'BTCUSD',
  'GBP/CHF': 'GBPCHF',
  'AUD/USD': 'AUDUSD'
}

const REVERSE_SYMBOL_MAP = Object.fromEntries(
  Object.entries(SYMBOL_MAP).map(([k, v]) => [v, k])
)

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const apiKey = searchParams.get('apiKey')
  const symbols = searchParams.get('symbols') || 'EURUSD,GBPUSD,USDJPY,GBPJPY,XAUUSD,BTCUSD,GBPCHF,AUDUSD'

  if (!apiKey) {
    return NextResponse.json({
      success: false,
      error: 'API key is required'
    }, { status: 400 })
  }

  try {
    // Fetch live rates from TraderMade
    const response = await fetch(
      `${TRADERMADE_BASE_URL}/live?currency=${symbols}&api_key=${apiKey}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('TraderMade API error:', errorText)
      
      return NextResponse.json({
        success: false,
        error: `TraderMade API error: ${response.status}`,
        details: errorText
      }, { status: response.status })
    }

    const data = await response.json()
    
    // Parse TraderMade response
    const prices: Record<string, any> = {}
    
    if (data.quotes && Array.isArray(data.quotes)) {
      for (const quote of data.quotes) {
        const symbol = REVERSE_SYMBOL_MAP[quote.instrument] || quote.instrument
        const mid = quote.mid || (quote.bid + quote.ask) / 2
        
        prices[symbol] = {
          symbol,
          bid: quote.bid,
          ask: quote.ask,
          mid: mid,
          spread: quote.ask - quote.bid,
          change: 0,
          changePercent: 0,
          high: mid * 1.001,
          low: mid * 0.999,
          lastUpdate: new Date().toISOString(),
          source: 'tradermade'
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: prices,
      source: 'tradermade',
      timestamp: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('TraderMade fetch error:', error)
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch from TraderMade'
    }, { status: 500 })
  }
}

// Historical data endpoint
export async function POST(request: NextRequest) {
  const body = await request.json()
  const { apiKey, symbol, startDate, endDate, interval = 'minutes' } = body

  if (!apiKey || !symbol) {
    return NextResponse.json({
      success: false,
      error: 'API key and symbol are required'
    }, { status: 400 })
  }

  try {
    const tradermadeSymbol = SYMBOL_MAP[symbol] || symbol
    
    const start = startDate || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const end = endDate || new Date().toISOString().split('T')[0]

    const response = await fetch(
      `${TRADERMADE_BASE_URL}/timeseries?currency=${tradermadeSymbol}&api_key=${apiKey}&start_date=${start}&end_date=${end}&interval=${interval}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json({
        success: false,
        error: `TraderMade API error: ${response.status}`
      }, { status: response.status })
    }

    const data = await response.json()
    
    const prices: number[] = []
    const timestamps: string[] = []
    
    if (data.quotes && Array.isArray(data.quotes)) {
      for (const quote of data.quotes) {
        prices.push(quote.mid || quote.close)
        timestamps.push(quote.date)
      }
    }

    return NextResponse.json({
      success: true,
      history: {
        prices,
        timestamps
      },
      source: 'tradermade'
    })

  } catch (error: any) {
    console.error('TraderMade historical fetch error:', error)
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch historical data'
    }, { status: 500 })
  }
}
