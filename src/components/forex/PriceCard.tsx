'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Activity, Bitcoin, Coins, DollarSign } from 'lucide-react'
import { PriceData } from '@/lib/forex-store'

interface PriceCardProps {
  symbol: string
  data: PriceData | undefined
  isSelected: boolean
  onClick: () => void
}

const SYMBOL_INFO: Record<string, { name: string; color: string; description: string; type: string }> = {
  'EUR/USD': { 
    name: 'Euro', 
    color: 'from-blue-500 to-blue-600',
    description: 'Euro / US Dollar',
    type: 'Major'
  },
  'GBP/USD': { 
    name: 'Cable', 
    color: 'from-blue-600 to-blue-700',
    description: 'British Pound / US Dollar',
    type: 'Major'
  },
  'USD/JPY': { 
    name: 'Gopher', 
    color: 'from-red-500 to-red-600',
    description: 'US Dollar / Japanese Yen',
    type: 'Major'
  },
  'GBP/JPY': { 
    name: 'Guppy', 
    color: 'from-purple-500 to-purple-600',
    description: 'British Pound / Japanese Yen',
    type: 'Cross'
  },
  'XAU/USD': { 
    name: 'Gold', 
    color: 'from-yellow-500 to-amber-600',
    description: 'Gold Spot / US Dollar',
    type: 'Commodity'
  },
  'BTC/USD': { 
    name: 'Bitcoin', 
    color: 'from-orange-500 to-orange-600',
    description: 'Bitcoin / US Dollar',
    type: 'Crypto'
  },
  'GBP/CHF': { 
    name: 'Swissy', 
    color: 'from-red-600 to-red-700',
    description: 'British Pound / Swiss Franc',
    type: 'Cross'
  },
  'AUD/USD': { 
    name: 'Aussie', 
    color: 'from-green-500 to-green-600',
    description: 'Australian Dollar / US Dollar',
    type: 'Cross'
  }
}

// Helper function to format price based on symbol
function formatPrice(price: number, symbol: string): string {
  if (symbol === 'XAU/USD' || symbol === 'BTC/USD') {
    return price.toFixed(2)
  } else if (symbol === 'USD/JPY' || symbol === 'GBP/JPY') {
    return price.toFixed(3)
  }
  return price.toFixed(5)
}

function getDecimalPlaces(symbol: string): number {
  if (symbol === 'XAU/USD' || symbol === 'BTC/USD') {
    return 2
  } else if (symbol === 'USD/JPY' || symbol === 'GBP/JPY') {
    return 3
  }
  return 5
}

export function PriceCard({ symbol, data, isSelected, onClick }: PriceCardProps) {
  const info = SYMBOL_INFO[symbol] || { name: symbol, color: 'from-gray-500 to-gray-600', description: '', type: 'Unknown' }
  const isPositive = data ? data.change >= 0 : false
  const ChangeIcon = isPositive ? TrendingUp : TrendingDown
  const decimals = getDecimalPlaces(symbol)

  // Get icon based on type
  const getTypeIcon = () => {
    if (symbol === 'BTC/USD') return <Bitcoin className="w-4 h-4 text-white" />
    if (symbol === 'XAU/USD') return <Coins className="w-4 h-4 text-white" />
    return <DollarSign className="w-4 h-4 text-white" />
  }

  return (
    <Card 
      className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${
        isSelected 
          ? 'ring-2 ring-primary shadow-lg scale-[1.02]' 
          : 'hover:scale-[1.01]'
      }`}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${info.color} flex items-center justify-center`}>
              {getTypeIcon()}
            </div>
            <div>
              <CardTitle className="text-lg font-bold">{symbol}</CardTitle>
              <p className="text-xs text-muted-foreground">{info.description}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant={info.type === 'Crypto' ? 'default' : info.type === 'Commodity' ? 'secondary' : 'outline'} 
                   className={`text-xs ${info.type === 'Crypto' ? 'bg-orange-500' : ''}`}>
              {info.type}
            </Badge>
            {isSelected && (
              <Badge variant="default" className="text-xs">
                <Activity className="w-3 h-3 mr-1" />
                Active
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {data ? (
          <div className="space-y-3">
            {/* Main Price */}
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight font-mono">
                {formatPrice(data.bid, symbol)}
              </span>
              <span className="text-sm text-muted-foreground">/</span>
              <span className="text-lg text-muted-foreground font-mono">
                {formatPrice(data.ask, symbol)}
              </span>
            </div>

            {/* Change */}
            <div className="flex items-center gap-2">
              <div className={`flex items-center gap-1 px-2 py-1 rounded-md ${
                isPositive 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                <ChangeIcon className="w-4 h-4" />
                <span className="font-medium">
                  {isPositive ? '+' : ''}{data.change.toFixed(decimals)}
                </span>
                <span className="text-sm">
                  ({isPositive ? '+' : ''}{data.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>

            {/* High/Low/Spread */}
            <div className="flex justify-between text-sm pt-2 border-t">
              <div className="text-center">
                <p className="text-muted-foreground text-xs">High</p>
                <p className="font-semibold text-green-600 dark:text-green-400 font-mono">
                  {formatPrice(data.high, symbol)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground text-xs">Low</p>
                <p className="font-semibold text-red-600 dark:text-red-400 font-mono">
                  {formatPrice(data.low, symbol)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground text-xs">Spread</p>
                <p className="font-semibold font-mono">
                  {(data.ask - data.bid).toFixed(decimals)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-24">
            <div className="animate-pulse text-muted-foreground">Loading...</div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
