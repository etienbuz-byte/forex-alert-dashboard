import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type DataSourceType = 'simulated' | 'tradermade' | 'alphavantage' | 'twelvedata' | 'mt4' | 'mt5'

export interface TraderMadeConfig {
  apiKey: string
  websocketEnabled: boolean
  symbols: string[]
}

export interface AlphaVantageConfig {
  apiKey: string
}

export interface TwelveDataConfig {
  apiKey: string
  websocketEnabled: boolean
}

export interface MetaTraderConfig {
  serverAddress: string
  port: number
  login: string
  password: string
  accountType: 'demo' | 'live'
}

export interface MTConnectionStatus {
  connected: boolean
  lastPing: string | null
  error: string | null
  serverTime: string | null
  accountBalance: number | null
  accountEquity: number | null
}

interface DataSourceStore {
  // Active data source
  activeSource: DataSourceType
  setActiveSource: (source: DataSourceType) => void

  // TraderMade config
  traderMadeConfig: TraderMadeConfig
  setTraderMadeConfig: (config: Partial<TraderMadeConfig>) => void

  // Alpha Vantage config
  alphaVantageConfig: AlphaVantageConfig
  setAlphaVantageConfig: (config: Partial<AlphaVantageConfig>) => void

  // Twelve Data config
  twelveDataConfig: TwelveDataConfig
  setTwelveDataConfig: (config: Partial<TwelveDataConfig>) => void

  // MetaTrader 4 config
  mt4Config: MetaTraderConfig
  setMT4Config: (config: Partial<MetaTraderConfig>) => void
  mt4Status: MTConnectionStatus
  setMT4Status: (status: Partial<MTConnectionStatus>) => void

  // MetaTrader 5 config
  mt5Config: MetaTraderConfig
  setMT5Config: (config: Partial<MetaTraderConfig>) => void
  mt5Status: MTConnectionStatus
  setMT5Status: (status: Partial<MTConnectionStatus>) => void

  // Connection status
  isConnecting: boolean
  setIsConnecting: (connecting: boolean) => void
  connectionError: string | null
  setConnectionError: (error: string | null) => void

  // Symbol mapping for different providers
  symbolMapping: Record<string, Record<string, string>>
  setSymbolMapping: (provider: string, mapping: Record<string, string>) => void
}

// Default symbol mappings for different providers
const DEFAULT_SYMBOL_MAPPINGS = {
  tradermade: {
    'EUR/USD': 'EURUSD',
    'GBP/USD': 'GBPUSD',
    'USD/JPY': 'USDJPY',
    'GBP/JPY': 'GBPJPY',
    'XAU/USD': 'XAUUSD',
    'BTC/USD': 'BTCUSD',
    'GBP/CHF': 'GBPCHF',
    'AUD/USD': 'AUDUSD'
  },
  alphavantage: {
    'EUR/USD': 'EUR/USD',
    'GBP/USD': 'GBP/USD',
    'USD/JPY': 'USD/JPY',
    'GBP/JPY': 'GBP/JPY',
    'XAU/USD': 'XAU',  // Alpha Vantage uses different format for gold
    'BTC/USD': 'BTC',  // Crypto
    'GBP/CHF': 'GBP/CHF',
    'AUD/USD': 'AUD/USD'
  },
  twelvedata: {
    'EUR/USD': 'EUR/USD',
    'GBP/USD': 'GBP/USD',
    'USD/JPY': 'USD/JPY',
    'GBP/JPY': 'GBP/JPY',
    'XAU/USD': 'XAU/USD',
    'BTC/USD': 'BTC/USD',
    'GBP/CHF': 'GBP/CHF',
    'AUD/USD': 'AUD/USD'
  },
  mt4: {
    'EUR/USD': 'EURUSD',
    'GBP/USD': 'GBPUSD',
    'USD/JPY': 'USDJPY',
    'GBP/JPY': 'GBPJPY',
    'XAU/USD': 'XAUUSD',
    'BTC/USD': 'BTCUSD',
    'GBP/CHF': 'GBPCHF',
    'AUD/USD': 'AUDUSD'
  },
  mt5: {
    'EUR/USD': 'EURUSD',
    'GBP/USD': 'GBPUSD',
    'USD/JPY': 'USDJPY',
    'GBP/JPY': 'GBPJPY',
    'XAU/USD': 'XAUUSD',
    'BTC/USD': 'BTCUSD',
    'GBP/CHF': 'GBPCHF',
    'AUD/USD': 'AUDUSD'
  }
}

export const useDataSourceStore = create<DataSourceStore>()(
  persist(
    (set) => ({
      // Active source
      activeSource: 'simulated',
      setActiveSource: (source) => set({ activeSource: source, connectionError: null }),

      // TraderMade
      traderMadeConfig: {
        apiKey: '',
        websocketEnabled: true,
        symbols: ['EURUSD', 'GBPUSD', 'USDJPY', 'GBPJPY', 'XAUUSD', 'BTCUSD', 'GBPCHF', 'AUDUSD']
      },
      setTraderMadeConfig: (config) =>
        set((state) => ({
          traderMadeConfig: { ...state.traderMadeConfig, ...config }
        })),

      // Alpha Vantage
      alphaVantageConfig: {
        apiKey: ''
      },
      setAlphaVantageConfig: (config) =>
        set((state) => ({
          alphaVantageConfig: { ...state.alphaVantageConfig, ...config }
        })),

      // Twelve Data
      twelveDataConfig: {
        apiKey: '',
        websocketEnabled: true
      },
      setTwelveDataConfig: (config) =>
        set((state) => ({
          twelveDataConfig: { ...state.twelveDataConfig, ...config }
        })),

      // MT4
      mt4Config: {
        serverAddress: '',
        port: 443,
        login: '',
        password: '',
        accountType: 'demo'
      },
      setMT4Config: (config) =>
        set((state) => ({
          mt4Config: { ...state.mt4Config, ...config }
        })),
      mt4Status: {
        connected: false,
        lastPing: null,
        error: null,
        serverTime: null,
        accountBalance: null,
        accountEquity: null
      },
      setMT4Status: (status) =>
        set((state) => ({
          mt4Status: { ...state.mt4Status, ...status }
        })),

      // MT5
      mt5Config: {
        serverAddress: '',
        port: 443,
        login: '',
        password: '',
        accountType: 'demo'
      },
      setMT5Config: (config) =>
        set((state) => ({
          mt5Config: { ...state.mt5Config, ...config }
        })),
      mt5Status: {
        connected: false,
        lastPing: null,
        error: null,
        serverTime: null,
        accountBalance: null,
        accountEquity: null
      },
      setMT5Status: (status) =>
        set((state) => ({
          mt5Status: { ...state.mt5Status, ...status }
        })),

      // Connection
      isConnecting: false,
      setIsConnecting: (connecting) => set({ isConnecting: connecting }),
      connectionError: null,
      setConnectionError: (error) => set({ connectionError: error }),

      // Symbol mapping
      symbolMapping: DEFAULT_SYMBOL_MAPPINGS,
      setSymbolMapping: (provider, mapping) =>
        set((state) => ({
          symbolMapping: { ...state.symbolMapping, [provider]: mapping }
        }))
    }),
    {
      name: 'forex-datasource-storage',
      partialize: (state) => ({
        activeSource: state.activeSource,
        traderMadeConfig: state.traderMadeConfig,
        alphaVantageConfig: state.alphaVantageConfig,
        twelveDataConfig: state.twelveDataConfig,
        mt4Config: state.mt4Config,
        mt5Config: state.mt5Config,
        symbolMapping: state.symbolMapping
      })
    }
  )
)
