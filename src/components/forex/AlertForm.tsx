'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { BellPlus, Loader2 } from 'lucide-react'
import { useForexStore, PriceData } from '@/lib/forex-store'
import { useToast } from '@/hooks/use-toast'

// All supported symbols
const SYMBOLS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'GBP/JPY', 'XAU/USD', 'BTC/USD', 'GBP/CHF', 'AUD/USD']

// Symbol groups for organized dropdown
const SYMBOL_GROUPS = {
  'Major Pairs': ['EUR/USD', 'GBP/USD', 'USD/JPY'],
  'Cross Pairs': ['GBP/JPY', 'GBP/CHF', 'AUD/USD'],
  'Commodities': ['XAU/USD'],
  'Crypto': ['BTC/USD']
}

// Helper function to get decimal places for a symbol
function getDecimalPlaces(symbol: string): number {
  if (symbol === 'XAU/USD' || symbol === 'BTC/USD') {
    return 2
  } else if (symbol === 'USD/JPY' || symbol === 'GBP/JPY') {
    return 3
  }
  return 5
}

// Helper function to format price
function formatPrice(price: number, symbol: string): string {
  return price.toFixed(getDecimalPlaces(symbol))
}

// Get example price for placeholder
function getExamplePrice(symbol: string): string {
  const examples: Record<string, string> = {
    'EUR/USD': '1.08500',
    'GBP/USD': '1.26500',
    'USD/JPY': '149.500',
    'GBP/JPY': '189.200',
    'XAU/USD': '2340.00',
    'BTC/USD': '67500.00',
    'GBP/CHF': '1.11200',
    'AUD/USD': '0.65400'
  }
  return examples[symbol] || '1.00000'
}

interface AlertFormProps {
  prices: Record<string, PriceData>
}

export function AlertForm({ prices }: AlertFormProps) {
  const { selectedPair, addAlert } = useForexStore()
  const { toast } = useToast()
  const [symbol, setSymbol] = useState(selectedPair)
  const [targetPrice, setTargetPrice] = useState('')
  const [condition, setCondition] = useState<'above' | 'below'>('above')
  const [notes, setNotes] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Update symbol when selectedPair changes
  useEffect(() => {
    setSymbol(selectedPair)
  }, [selectedPair])

  const currentPrice = prices[symbol]?.bid
  const decimals = getDecimalPlaces(symbol)
  const step = symbol === 'BTC/USD' ? '1' : symbol === 'XAU/USD' ? '0.01' : symbol === 'USD/JPY' || symbol === 'GBP/JPY' ? '0.001' : '0.00001'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!targetPrice || isNaN(parseFloat(targetPrice))) {
      toast({
        title: 'Invalid Price',
        description: 'Please enter a valid target price.',
        variant: 'destructive'
      })
      return
    }

    const price = parseFloat(targetPrice)
    
    // Validate price makes sense
    if (currentPrice && condition === 'above' && price <= currentPrice) {
      toast({
        title: 'Invalid Alert',
        description: `Target price must be above current price (${formatPrice(currentPrice, symbol)})`,
        variant: 'destructive'
      })
      return
    }

    if (currentPrice && condition === 'below' && price >= currentPrice) {
      toast({
        title: 'Invalid Alert',
        description: `Target price must be below current price (${formatPrice(currentPrice, symbol)})`,
        variant: 'destructive'
      })
      return
    }

    setIsLoading(true)
    
    // Simulate small delay for UX
    await new Promise(resolve => setTimeout(resolve, 500))
    
    addAlert({
      symbol,
      targetPrice: price,
      condition,
      notes: notes || undefined
    })

    toast({
      title: 'Alert Created! 🔔',
      description: `You'll be notified when ${symbol} goes ${condition} ${formatPrice(price, symbol)}`,
    })

    // Reset form
    setTargetPrice('')
    setNotes('')
    setIsLoading(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <BellPlus className="w-5 h-5" />
          Create Price Alert
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Symbol Selection */}
          <div className="space-y-2">
            <Label htmlFor="symbol">Currency Pair</Label>
            <Select value={symbol} onValueChange={setSymbol}>
              <SelectTrigger id="symbol">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SYMBOL_GROUPS).map(([group, symbols]) => (
                  <div key={group}>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                      {group}
                    </div>
                    {symbols.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </div>
                ))}
              </SelectContent>
            </Select>
            {currentPrice && (
              <p className="text-xs text-muted-foreground">
                Current: {formatPrice(currentPrice, symbol)}
              </p>
            )}
          </div>

          {/* Condition */}
          <div className="space-y-2">
            <Label htmlFor="condition">Condition</Label>
            <Select 
              value={condition} 
              onValueChange={(v) => setCondition(v as 'above' | 'below')}
            >
              <SelectTrigger id="condition">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="above">
                  <span className="flex items-center gap-2">
                    <span className="text-green-500">↑</span>
                    Price goes above
                  </span>
                </SelectItem>
                <SelectItem value="below">
                  <span className="flex items-center gap-2">
                    <span className="text-red-500">↓</span>
                    Price goes below
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Target Price */}
          <div className="space-y-2">
            <Label htmlFor="targetPrice">Target Price</Label>
            <Input
              id="targetPrice"
              type="number"
              step={step}
              placeholder={`Enter price (e.g., ${getExamplePrice(symbol)})`}
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className="font-mono"
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any notes about this alert..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <BellPlus className="w-4 h-4 mr-2" />
                Create Alert
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
