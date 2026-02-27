'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { BookOpen, Plus, TrendingUp, TrendingDown, Trash2, Eye, DollarSign, Calendar } from 'lucide-react'
import { useForexStore, TradeJournalEntry } from '@/lib/forex-store'
import { useToast } from '@/hooks/use-toast'

const SYMBOLS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'GBP/JPY', 'XAU/USD', 'BTC/USD', 'GBP/CHF', 'AUD/USD']

function formatPrice(price: number, symbol: string): string {
  if (symbol === 'BTC/USD') return price.toFixed(0)
  if (symbol === 'XAU/USD') return price.toFixed(2)
  if (symbol === 'USD/JPY' || symbol === 'GBP/JPY') return price.toFixed(3)
  return price.toFixed(5)
}

export function TradingJournal() {
  const { tradeJournal, addTrade, closeTrade, deleteTrade } = useForexStore()
  const { toast } = useToast()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<TradeJournalEntry | null>(null)
  
  // Form state
  const [symbol, setSymbol] = useState('EUR/USD')
  const [type, setType] = useState<'buy' | 'sell'>('buy')
  const [entryPrice, setEntryPrice] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [stopLoss, setStopLoss] = useState('')
  const [takeProfit, setTakeProfit] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!entryPrice || isNaN(parseFloat(entryPrice))) {
      toast({ title: 'Invalid Entry Price', variant: 'destructive' })
      return
    }

    addTrade({
      symbol,
      type,
      entryPrice: parseFloat(entryPrice),
      quantity: parseFloat(quantity) || 1,
      stopLoss: stopLoss ? parseFloat(stopLoss) : undefined,
      takeProfit: takeProfit ? parseFloat(takeProfit) : undefined,
      notes
    })

    toast({ title: 'Trade Added! 📝', description: `${type.toUpperCase()} ${quantity} ${symbol} @ ${entryPrice}` })
    
    // Reset form
    setEntryPrice('')
    setStopLoss('')
    setTakeProfit('')
    setNotes('')
    setIsAddOpen(false)
  }

  const handleCloseTrade = (id: string, exitPrice: number) => {
    closeTrade(id, exitPrice)
    toast({ title: 'Trade Closed! 💰', description: `Exit at ${exitPrice}` })
    setSelectedTrade(null)
  }

  // Stats
  const openTrades = tradeJournal.filter(t => t.status === 'open')
  const closedTrades = tradeJournal.filter(t => t.status === 'closed')
  const totalPnL = closedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0)
  const winRate = closedTrades.length > 0 
    ? (closedTrades.filter(t => (t.pnl || 0) > 0).length / closedTrades.length) * 100 
    : 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Trading Journal
          </CardTitle>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Trade
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>New Trade Entry</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Symbol</Label>
                    <Select value={symbol} onValueChange={setSymbol}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {SYMBOLS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={type} onValueChange={(v) => setType(v as 'buy' | 'sell')}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="buy">BUY</SelectItem>
                        <SelectItem value="sell">SELL</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Entry Price</Label>
                    <Input type="number" step="any" value={entryPrice} onChange={e => setEntryPrice(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Quantity</Label>
                    <Input type="number" step="any" value={quantity} onChange={e => setQuantity(e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Stop Loss (optional)</Label>
                    <Input type="number" step="any" value={stopLoss} onChange={e => setStopLoss(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Take Profit (optional)</Label>
                    <Input type="number" step="any" value={takeProfit} onChange={e => setTakeProfit(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Trade setup, reason, etc." />
                </div>

                <Button type="submit" className="w-full">Add Trade</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="text-center p-2 rounded-lg bg-muted">
            <p className="text-xs text-muted-foreground">Open</p>
            <p className="text-lg font-bold">{openTrades.length}</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-muted">
            <p className="text-xs text-muted-foreground">Closed</p>
            <p className="text-lg font-bold">{closedTrades.length}</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-muted">
            <p className="text-xs text-muted-foreground">Win Rate</p>
            <p className="text-lg font-bold">{winRate.toFixed(0)}%</p>
          </div>
          <div className={`text-center p-2 rounded-lg ${totalPnL >= 0 ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
            <p className="text-xs text-muted-foreground">Total P&L</p>
            <p className={`text-lg font-bold ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalPnL >= 0 ? '+' : ''}{totalPnL.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Trade List */}
        <ScrollArea className="h-[200px]">
          {tradeJournal.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No trades yet</p>
              <p className="text-xs">Start logging your trades</p>
            </div>
          ) : (
            <div className="space-y-2">
              {tradeJournal.slice(0, 10).map((trade) => (
                <div 
                  key={trade.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    trade.status === 'open' ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200' : 
                    (trade.pnl || 0) >= 0 ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {trade.type === 'buy' 
                      ? <TrendingUp className="w-4 h-4 text-green-500" />
                      : <TrendingDown className="w-4 h-4 text-red-500" />
                    }
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{trade.symbol}</span>
                        <Badge variant="outline" className="text-xs">{trade.type.toUpperCase()}</Badge>
                        {trade.status === 'open' && <Badge className="text-xs bg-blue-500">Open</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Entry: {formatPrice(trade.entryPrice, trade.symbol)}
                        {trade.exitPrice && ` → Exit: ${formatPrice(trade.exitPrice, trade.symbol)}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {trade.status === 'closed' && trade.pnl !== undefined && (
                      <span className={`font-mono font-bold ${trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(2)}
                      </span>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => setSelectedTrade(trade)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => deleteTrade(trade.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Trade Detail Dialog */}
        <Dialog open={!!selectedTrade} onOpenChange={() => setSelectedTrade(null)}>
          <DialogContent className="max-w-md">
            {selectedTrade && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    {selectedTrade.type === 'buy' 
                      ? <TrendingUp className="w-5 h-5 text-green-500" />
                      : <TrendingDown className="w-5 h-5 text-red-500" />
                    }
                    {selectedTrade.symbol} - {selectedTrade.type.toUpperCase()}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Entry Price</p>
                      <p className="font-mono font-bold">{formatPrice(selectedTrade.entryPrice, selectedTrade.symbol)}</p>
                    </div>
                    {selectedTrade.exitPrice && (
                      <div>
                        <p className="text-xs text-muted-foreground">Exit Price</p>
                        <p className="font-mono font-bold">{formatPrice(selectedTrade.exitPrice, selectedTrade.symbol)}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-muted-foreground">Quantity</p>
                      <p className="font-bold">{selectedTrade.quantity}</p>
                    </div>
                    {selectedTrade.pnl !== undefined && (
                      <div>
                        <p className="text-xs text-muted-foreground">P&L</p>
                        <p className={`font-bold ${selectedTrade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {selectedTrade.pnl >= 0 ? '+' : ''}{selectedTrade.pnl.toFixed(2)}
                        </p>
                      </div>
                    )}
                    {selectedTrade.stopLoss && (
                      <div>
                        <p className="text-xs text-muted-foreground">Stop Loss</p>
                        <p className="font-mono text-red-600">{formatPrice(selectedTrade.stopLoss, selectedTrade.symbol)}</p>
                      </div>
                    )}
                    {selectedTrade.takeProfit && (
                      <div>
                        <p className="text-xs text-muted-foreground">Take Profit</p>
                        <p className="font-mono text-green-600">{formatPrice(selectedTrade.takeProfit, selectedTrade.symbol)}</p>
                      </div>
                    )}
                  </div>
                  {selectedTrade.notes && (
                    <div>
                      <p className="text-xs text-muted-foreground">Notes</p>
                      <p className="text-sm bg-muted p-2 rounded">{selectedTrade.notes}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    {new Date(selectedTrade.openTime).toLocaleString()}
                  </div>
                  {selectedTrade.status === 'open' && (
                    <Button 
                      className="w-full" 
                      onClick={() => {
                        const exit = prompt('Enter exit price:')
                        if (exit && !isNaN(parseFloat(exit))) {
                          handleCloseTrade(selectedTrade.id, parseFloat(exit))
                        }
                      }}
                    >
                      Close Trade
                    </Button>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
