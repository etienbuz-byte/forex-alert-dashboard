import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface PriceData {
  symbol: string
  bid: number
  ask: number
  change: number
  changePercent: number
  high: number
  low: number
  lastUpdate: string
}

export interface CandleData {
  open: number
  high: number
  low: number
  close: number
  time: string
}

export interface PriceHistory {
  prices: number[]
  timestamps: string[]
  candles?: CandleData[]
}

export interface AsianSessionBox {
  high: number
  low: number
  open: number
  close: number
  startTime: string
  endTime: string
}

export interface PriceAlert {
  id: string
  symbol: string
  targetPrice: number
  condition: 'above' | 'below'
  status: 'active' | 'triggered' | 'cancelled'
  createdAt: string
  triggeredAt?: string
  notes?: string
}

export interface BoxBreakoutAlert {
  id: string
  symbol: string
  boxHigh: number
  boxLow: number
  breakoutType: 'above' | 'below'
  status: 'active' | 'triggered'
  createdAt: string
  triggeredAt?: string
}

export interface TriggeredAlert extends PriceAlert {
  triggeredPrice: number
  triggeredAt: string
}

export interface TradeJournalEntry {
  id: string
  symbol: string
  type: 'buy' | 'sell'
  entryPrice: number
  exitPrice?: number
  quantity: number
  stopLoss?: number
  takeProfit?: number
  notes: string
  screenshot?: string
  openTime: string
  closeTime?: string
  status: 'open' | 'closed'
  pnl?: number
  pnlPercent?: number
}

export interface EconomicEvent {
  id: string
  title: string
  currency: string
  impact: 'high' | 'medium' | 'low'
  forecast?: string
  previous?: string
  actual?: string
  date: string
  time: string
}

export interface PricePattern {
  type: string
  index: number
  direction: 'bullish' | 'bearish'
  time: string
}

export interface SupportResistance {
  support: number[]
  resistance: number[]
}

type Timeframe = '1m' | '5m' | '15m' | '1h' | '4h' | '1d'
type ChartType = 'line' | 'candlestick'
type Theme = 'light' | 'dark' | 'system'
type DataSource = 'demo' | 'tradermade' | 'mt4' | 'mt5'

export interface DataSourceConfig {
  type: DataSource
  apiKey?: string
  accountId?: string
  password?: string
  server?: string
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error'
  lastSync?: string
  errorMessage?: string
}

interface ForexStore {
  // Prices
  prices: Record<string, PriceData>
  setPrices: (prices: Record<string, PriceData>) => void
  updatePrice: (symbol: string, data: PriceData) => void

  // Price History
  priceHistory: Record<string, PriceHistory>
  setPriceHistory: (history: Record<string, PriceHistory>) => void

  // Asian Session Box
  asianBox: Record<string, AsianSessionBox>
  setAsianBox: (box: Record<string, AsianSessionBox>) => void

  // Support & Resistance
  supportResistance: Record<string, SupportResistance>
  setSupportResistance: (sr: Record<string, SupportResistance>) => void

  // Price Patterns
  pricePatterns: Record<string, PricePattern[]>
  setPricePatterns: (patterns: Record<string, PricePattern[]>) => void

  // Alerts
  alerts: PriceAlert[]
  addAlert: (alert: Omit<PriceAlert, 'id' | 'createdAt' | 'status'>) => void
  removeAlert: (id: string) => void
  updateAlert: (id: string, updates: Partial<PriceAlert>) => void
  triggerAlert: (id: string, triggeredPrice: number) => void

  // Box Breakout Alerts
  boxBreakoutAlerts: BoxBreakoutAlert[]
  addBoxBreakoutAlert: (alert: Omit<BoxBreakoutAlert, 'id' | 'createdAt' | 'status'>) => void
  removeBoxBreakoutAlert: (id: string) => void
  triggerBoxBreakoutAlert: (id: string) => void

  // Triggered alerts history
  triggeredAlerts: TriggeredAlert[]
  addTriggeredAlert: (alert: TriggeredAlert) => void
  clearTriggeredAlerts: () => void

  // Trade Journal
  tradeJournal: TradeJournalEntry[]
  addTrade: (trade: Omit<TradeJournalEntry, 'id' | 'openTime' | 'status'>) => void
  updateTrade: (id: string, updates: Partial<TradeJournalEntry>) => void
  closeTrade: (id: string, exitPrice: number) => void
  deleteTrade: (id: string) => void

  // Economic Calendar
  economicEvents: EconomicEvent[]
  setEconomicEvents: (events: EconomicEvent[]) => void

  // UI State
  selectedPair: string
  setSelectedPair: (pair: string) => void
  timeframe: Timeframe
  setTimeframe: (tf: Timeframe) => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
  error: string | null
  setError: (error: string | null) => void

  // Theme
  theme: Theme
  setTheme: (theme: Theme) => void

  // Notifications
  notificationsEnabled: boolean
  setNotificationsEnabled: (enabled: boolean) => void
  pushToken: string | null
  setPushToken: (token: string | null) => void

  // Chart Settings
  showEMA: boolean
  setShowEMA: (show: boolean) => void
  showRSI: boolean
  setShowRSI: (show: boolean) => void
  showMACD: boolean
  setShowMACD: (show: boolean) => void
  showBollinger: boolean
  setShowBollinger: (show: boolean) => void
  showStochastic: boolean
  setShowStochastic: (show: boolean) => void
  showAsianBox: boolean
  setShowAsianBox: (show: boolean) => void
  showSupportResistance: boolean
  setShowSupportResistance: (show: boolean) => void
  showPatterns: boolean
  setShowPatterns: (show: boolean) => void
  showFibonacci: boolean
  setShowFibonacci: (show: boolean) => void

  // Chart Type
  chartType: ChartType
  setChartType: (type: ChartType) => void

  // Data Source
  dataSource: DataSourceConfig
  setDataSource: (config: Partial<DataSourceConfig>) => void
  testConnection: () => Promise<boolean>
}

export const useForexStore = create<ForexStore>()(
  persist(
    (set, get) => ({
      // Initial prices
      prices: {},
      setPrices: (prices) => set({ prices }),
      updatePrice: (symbol, data) =>
        set((state) => ({
          prices: { ...state.prices, [symbol]: data }
        })),

      // Price History
      priceHistory: {},
      setPriceHistory: (history) => set({ priceHistory: history }),

      // Asian Session Box
      asianBox: {},
      setAsianBox: (box) => set({ asianBox: box }),

      // Support & Resistance
      supportResistance: {},
      setSupportResistance: (sr) => set({ supportResistance: sr }),

      // Price Patterns
      pricePatterns: {},
      setPricePatterns: (patterns) => set({ pricePatterns: patterns }),

      // Alerts
      alerts: [],
      addAlert: (alertData) => {
        const alert: PriceAlert = {
          ...alertData,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          status: 'active'
        }
        set((state) => ({ alerts: [...state.alerts, alert] }))
      },
      removeAlert: (id) =>
        set((state) => ({
          alerts: state.alerts.filter((a) => a.id !== id)
        })),
      updateAlert: (id, updates) =>
        set((state) => ({
          alerts: state.alerts.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          )
        })),
      triggerAlert: (id, triggeredPrice) => {
        const state = get()
        const alert = state.alerts.find((a) => a.id === id)
        if (alert) {
          const triggeredAlert: TriggeredAlert = {
            ...alert,
            status: 'triggered',
            triggeredPrice,
            triggeredAt: new Date().toISOString()
          }
          set((state) => ({
            alerts: state.alerts.map((a) =>
              a.id === id ? { ...a, status: 'triggered', triggeredAt: triggeredAlert.triggeredAt } : a
            ),
            triggeredAlerts: [triggeredAlert, ...state.triggeredAlerts]
          }))
        }
      },

      // Box Breakout Alerts
      boxBreakoutAlerts: [],
      addBoxBreakoutAlert: (alertData) => {
        const alert: BoxBreakoutAlert = {
          ...alertData,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          status: 'active'
        }
        set((state) => ({ boxBreakoutAlerts: [...state.boxBreakoutAlerts, alert] }))
      },
      removeBoxBreakoutAlert: (id) =>
        set((state) => ({
          boxBreakoutAlerts: state.boxBreakoutAlerts.filter((a) => a.id !== id)
        })),
      triggerBoxBreakoutAlert: (id) => {
        set((state) => ({
          boxBreakoutAlerts: state.boxBreakoutAlerts.map((a) =>
            a.id === id ? { ...a, status: 'triggered', triggeredAt: new Date().toISOString() } : a
          )
        }))
      },

      // Triggered alerts history
      triggeredAlerts: [],
      addTriggeredAlert: (alert) =>
        set((state) => ({
          triggeredAlerts: [alert, ...state.triggeredAlerts]
        })),
      clearTriggeredAlerts: () => set({ triggeredAlerts: [] }),

      // Trade Journal
      tradeJournal: [],
      addTrade: (tradeData) => {
        const trade: TradeJournalEntry = {
          ...tradeData,
          id: crypto.randomUUID(),
          openTime: new Date().toISOString(),
          status: 'open'
        }
        set((state) => ({ tradeJournal: [trade, ...state.tradeJournal] }))
      },
      updateTrade: (id, updates) =>
        set((state) => ({
          tradeJournal: state.tradeJournal.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          )
        })),
      closeTrade: (id, exitPrice) =>
        set((state) => ({
          tradeJournal: state.tradeJournal.map((t) => {
            if (t.id !== id) return t
            const pnl = t.type === 'buy' 
              ? (exitPrice - t.entryPrice) * t.quantity
              : (t.entryPrice - exitPrice) * t.quantity
            const pnlPercent = t.type === 'buy'
              ? ((exitPrice - t.entryPrice) / t.entryPrice) * 100
              : ((t.entryPrice - exitPrice) / t.entryPrice) * 100
            return {
              ...t,
              exitPrice,
              closeTime: new Date().toISOString(),
              status: 'closed' as const,
              pnl,
              pnlPercent
            }
          })
        })),
      deleteTrade: (id) =>
        set((state) => ({
          tradeJournal: state.tradeJournal.filter((t) => t.id !== id)
        })),

      // Economic Calendar
      economicEvents: [],
      setEconomicEvents: (events) => set({ economicEvents: events }),

      // UI State
      selectedPair: 'GBP/USD',
      setSelectedPair: (pair) => set({ selectedPair: pair }),
      timeframe: '5m',
      setTimeframe: (timeframe) => set({ timeframe }),
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),
      error: null,
      setError: (error) => set({ error }),

      // Theme
      theme: 'system',
      setTheme: (theme) => set({ theme }),

      // Notifications
      notificationsEnabled: false,
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
      pushToken: null,
      setPushToken: (token) => set({ pushToken: token }),

      // Chart Settings
      showEMA: true,
      setShowEMA: (show) => set({ showEMA: show }),
      showRSI: true,
      setShowRSI: (show) => set({ showRSI: show }),
      showMACD: false,
      setShowMACD: (show) => set({ showMACD: show }),
      showBollinger: false,
      setShowBollinger: (show) => set({ showBollinger: show }),
      showStochastic: false,
      setShowStochastic: (show) => set({ showStochastic: show }),
      showAsianBox: true,
      setShowAsianBox: (show) => set({ showAsianBox: show }),
      showSupportResistance: true,
      setShowSupportResistance: (show) => set({ showSupportResistance: show }),
      showPatterns: true,
      setShowPatterns: (show) => set({ showPatterns: show }),
      showFibonacci: false,
      setShowFibonacci: (show) => set({ showFibonacci: show }),

      // Chart Type
      chartType: 'candlestick',
      setChartType: (type) => set({ chartType: type }),

      // Data Source
      dataSource: {
        type: 'demo',
        connectionStatus: 'connected'
      },
      setDataSource: (config) =>
        set((state) => ({
          dataSource: { ...state.dataSource, ...config }
        })),
      testConnection: async () => {
        const state = get()
        const { dataSource } = state

        set({ dataSource: { ...dataSource, connectionStatus: 'connecting' } })

        try {
          const response = await fetch('/api/forex/test-connection', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataSource)
          })

          const result = await response.json()

          if (result.success) {
            set({
              dataSource: {
                ...dataSource,
                connectionStatus: 'connected',
                lastSync: new Date().toISOString(),
                errorMessage: undefined
              }
            })
            return true
          } else {
            set({
              dataSource: {
                ...dataSource,
                connectionStatus: 'error',
                errorMessage: result.error || 'Connection failed'
              }
            })
            return false
          }
        } catch (error) {
          set({
            dataSource: {
              ...dataSource,
              connectionStatus: 'error',
              errorMessage: error instanceof Error ? error.message : 'Connection failed'
            }
          })
          return false
        }
      }
    }),
    {
      name: 'forex-alert-storage',
      partialize: (state) => ({
        alerts: state.alerts,
        boxBreakoutAlerts: state.boxBreakoutAlerts,
        triggeredAlerts: state.triggeredAlerts,
        tradeJournal: state.tradeJournal,
        notificationsEnabled: state.notificationsEnabled,
        pushToken: state.pushToken,
        theme: state.theme,
        timeframe: state.timeframe,
        showEMA: state.showEMA,
        showRSI: state.showRSI,
        showMACD: state.showMACD,
        showBollinger: state.showBollinger,
        showStochastic: state.showStochastic,
        showAsianBox: state.showAsianBox,
        showSupportResistance: state.showSupportResistance,
        showPatterns: state.showPatterns,
        showFibonacci: state.showFibonacci,
        chartType: state.chartType,
        dataSource: state.dataSource
      })
    }
  )
)
