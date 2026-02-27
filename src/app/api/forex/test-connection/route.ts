import { NextRequest, NextResponse } from 'next/server'

interface TestConnectionRequest {
  type: 'simulated' | 'alphavantage' | 'twelvedata' | 'tradermade' | 'mt4' | 'mt5'
  apiKey?: string
  accountId?: string
  password?: string
  server?: string
}

export async function POST(request: NextRequest) {
  const body: TestConnectionRequest = await request.json()
  const { type, apiKey, accountId, password, server } = body

  try {
    switch (type) {
      case 'simulated':
        return NextResponse.json({
          success: true,
          message: 'Demo mode is always connected',
          source: 'simulated'
        })

      case 'alphavantage':
        return await testAlphaVantage(apiKey)

      case 'twelvedata':
        return await testTwelveData(apiKey)

      case 'tradermade':
        return await testTraderMade(apiKey)

      case 'mt4':
      case 'mt5':
        return await testMetaTrader(type, apiKey, accountId, password, server)

      default:
        return NextResponse.json({
          success: false,
          error: 'Unknown data source type'
        }, { status: 400 })
    }
  } catch (error: any) {
    console.error('Connection test error:', error)
    return NextResponse.json({
      success: false,
      error: error.message || 'Connection test failed'
    }, { status: 500 })
  }
}

async function testAlphaVantage(apiKey?: string) {
  if (!apiKey) {
    return NextResponse.json({
      success: false,
      error: 'Alpha Vantage API key is required',
      hint: 'Get a free API key at https://www.alphavantage.co/support/#api-key'
    }, { status: 400 })
  }

  try {
    // Test connection with a simple EUR/USD query
    const response = await fetch(
      `https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency=EUR&to_currency=USD&apikey=${apiKey}`,
      {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      }
    )

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: `Alpha Vantage API error: ${response.status}`
      }, { status: response.status })
    }

    const data = await response.json()

    // Check for API limit error
    if (data['Error Message']) {
      return NextResponse.json({
        success: false,
        error: 'Invalid API key or API error',
        details: data['Error Message']
      }, { status: 401 })
    }

    // Check for rate limit
    if (data['Note'] || data['Information']) {
      return NextResponse.json({
        success: true,
        message: 'API key is valid (rate limited)',
        source: 'alphavantage',
        warning: data['Note'] || data['Information']
      })
    }

    if (data['Realtime Currency Exchange Rate']) {
      const rate = data['Realtime Currency Exchange Rate']
      return NextResponse.json({
        success: true,
        message: 'Successfully connected to Alpha Vantage',
        source: 'alphavantage',
        samplePrice: {
          symbol: 'EUR/USD',
          rate: rate['5. Exchange Rate'],
          bid: rate['8. Bid Price'],
          ask: rate['9. Ask Price'],
          time: rate['6. Last Refreshed']
        },
        limits: {
          daily: '25 requests/day (free tier)',
          rateLimit: '5 requests/minute'
        }
      })
    }

    return NextResponse.json({
      success: false,
      error: 'No data received from Alpha Vantage',
      hint: 'Check your API key is valid'
    })

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: `Connection failed: ${error.message}`
    }, { status: 500 })
  }
}

async function testTwelveData(apiKey?: string) {
  if (!apiKey) {
    return NextResponse.json({
      success: false,
      error: 'Twelve Data API key is required',
      hint: 'Get a free API key at https://twelvedata.com/pricing'
    }, { status: 400 })
  }

  try {
    // Test connection with a simple EUR/USD quote
    const response = await fetch(
      `https://api.twelvedata.com/quote?symbol=EUR/USD&apikey=${apiKey}`,
      {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      }
    )

    if (!response.ok) {
      if (response.status === 401) {
        return NextResponse.json({
          success: false,
          error: 'Invalid API key'
        }, { status: 401 })
      }

      return NextResponse.json({
        success: false,
        error: `Twelve Data API error: ${response.status}`
      }, { status: response.status })
    }

    const data = await response.json()

    // Check for error response
    if (data.status === 'error') {
      return NextResponse.json({
        success: false,
        error: data.message || 'API error',
        hint: 'Check your API key is valid'
      }, { status: 400 })
    }

    if (data.symbol && data.close) {
      return NextResponse.json({
        success: true,
        message: 'Successfully connected to Twelve Data',
        source: 'twelvedata',
        samplePrice: {
          symbol: 'EUR/USD',
          bid: data.bid,
          ask: data.ask,
          close: data.close,
          change: data.change,
          changePercent: data.percent_change
        },
        limits: {
          daily: '800 credits/day (free tier)',
          websocket: 'Available for real-time streaming'
        }
      })
    }

    return NextResponse.json({
      success: false,
      error: 'No data received from Twelve Data'
    })

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: `Connection failed: ${error.message}`
    }, { status: 500 })
  }
}

async function testTraderMade(apiKey?: string) {
  if (!apiKey) {
    return NextResponse.json({
      success: false,
      error: 'TraderMade API key is required',
      hint: 'Get a free API key at tradermade.com'
    }, { status: 400 })
  }

  try {
    // Test connection with a simple API call
    const response = await fetch(
      `https://marketdata.tradermade.com/api/v1/live?currency=EURUSD&api_key=${apiKey}`,
      {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      }
    )

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return NextResponse.json({
          success: false,
          error: 'Invalid API key'
        }, { status: 401 })
      }

      return NextResponse.json({
        success: false,
        error: `TraderMade API error: ${response.status}`
      }, { status: response.status })
    }

    const data = await response.json()

    if (data.quotes && data.quotes.length > 0) {
      return NextResponse.json({
        success: true,
        message: 'Successfully connected to TraderMade',
        source: 'tradermade',
        samplePrice: {
          symbol: 'EUR/USD',
          bid: data.quotes[0].bid,
          ask: data.quotes[0].ask
        }
      })
    }

    return NextResponse.json({
      success: false,
      error: 'No data received from TraderMade'
    })

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: `Connection failed: ${error.message}`
    }, { status: 500 })
  }
}

async function testMetaTrader(
  provider: 'mt4' | 'mt5',
  apiKey?: string,
  accountId?: string,
  password?: string,
  server?: string
) {
  // Option 1: MetaApi.cloud (API key = MetaApi token)
  if (apiKey && !password) {
    try {
      // Validate MetaApi token
      const response = await fetch('https://metaapi.cloud/api/v2/users/current', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        return NextResponse.json({
          success: false,
          error: 'Invalid MetaApi token',
          hint: 'Get your token from metaapi.cloud dashboard'
        }, { status: 401 })
      }

      const userData = await response.json()

      return NextResponse.json({
        success: true,
        message: `Connected to ${provider.toUpperCase()} via MetaApi.cloud`,
        source: provider,
        method: 'metaapi',
        account: {
          name: userData.name || 'Unknown',
          email: userData.email
        }
      })

    } catch (error: any) {
      return NextResponse.json({
        success: false,
        error: `MetaApi connection failed: ${error.message}`,
        hint: 'Check your token and network connection'
      }, { status: 500 })
    }
  }

  // Option 2: Direct connection (requires bridge software)
  if (accountId && password && server) {
    // In production, this would connect to a bridge service
    return NextResponse.json({
      success: false,
      error: 'Direct MT4/MT5 connection requires bridge software',
      hint: 'Use MetaApi.cloud for easier integration, or install local bridge software',
      alternatives: [
        {
          name: 'MetaApi.cloud',
          url: 'https://metaapi.cloud',
          description: 'Cloud-based MT4/MT5 API (Recommended)'
        },
        {
          name: 'FXBlue Personal Trade Copier',
          url: 'https://www.fxblue.com',
          description: 'Free local bridge for MT4/MT5'
        }
      ]
    })
  }

  return NextResponse.json({
    success: false,
    error: 'Missing connection parameters',
    hint: 'Provide either MetaApi token, or account credentials with bridge software'
  }, { status: 400 })
}
