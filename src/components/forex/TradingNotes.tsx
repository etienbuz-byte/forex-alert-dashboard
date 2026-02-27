'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Notebook, Plus, Trash2, Clock, TrendingUp, TrendingDown } from 'lucide-react'
import { useForexStore } from '@/lib/forex-store'
import { useToast } from '@/hooks/use-toast'

interface TradingNote {
  id: string
  symbol: string
  content: string
  direction: 'long' | 'short' | 'neutral'
  createdAt: string
}

// We'll use local state for notes since it's a simple feature
const STORAGE_KEY = 'forex-trading-notes'

function getNotes(): TradingNote[] {
  if (typeof window === 'undefined') return []
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? JSON.parse(stored) : []
}

function saveNotes(notes: TradingNote[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
}

export function TradingNotes() {
  const { selectedPair, prices } = useForexStore()
  const { toast } = useToast()
  const [notes, setNotes] = useState<TradingNote[]>(() => getNotes())
  const [newNote, setNewNote] = useState('')
  const [direction, setDirection] = useState<'long' | 'short' | 'neutral'>('neutral')

  const currentPrice = prices[selectedPair]?.bid

  const addNote = () => {
    if (!newNote.trim()) {
      toast({
        title: 'Empty Note',
        description: 'Please enter a note',
        variant: 'destructive'
      })
      return
    }

    const note: TradingNote = {
      id: crypto.randomUUID(),
      symbol: selectedPair,
      content: newNote.trim(),
      direction,
      createdAt: new Date().toISOString()
    }

    const updatedNotes = [note, ...notes]
    setNotes(updatedNotes)
    saveNotes(updatedNotes)
    setNewNote('')
    
    toast({
      title: 'Note Saved',
      description: `Added note for ${selectedPair}`
    })
  }

  const deleteNote = (id: string) => {
    const updatedNotes = notes.filter(n => n.id !== id)
    setNotes(updatedNotes)
    saveNotes(updatedNotes)
  }

  const pairNotes = notes.filter(n => n.symbol === selectedPair).slice(0, 5)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatPrice = (price: number) => {
    if (selectedPair === 'BTC/USD') return price.toFixed(0)
    if (selectedPair === 'XAU/USD') return price.toFixed(2)
    if (selectedPair === 'USD/JPY' || selectedPair === 'GBP/JPY') return price.toFixed(3)
    return price.toFixed(5)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Notebook className="w-4 h-4" />
          Trading Notes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Note */}
        <div className="space-y-2">
          <div className="flex gap-1">
            <Button 
              size="sm" 
              variant={direction === 'long' ? 'default' : 'outline'}
              onClick={() => setDirection('long')}
              className="flex-1"
            >
              <TrendingUp className="w-3 h-3 mr-1" />
              Long
            </Button>
            <Button 
              size="sm" 
              variant={direction === 'short' ? 'destructive' : 'outline'}
              onClick={() => setDirection('short')}
              className="flex-1"
            >
              <TrendingDown className="w-3 h-3 mr-1" />
              Short
            </Button>
            <Button 
              size="sm" 
              variant={direction === 'neutral' ? 'secondary' : 'outline'}
              onClick={() => setDirection('neutral')}
              className="flex-1"
            >
              Note
            </Button>
          </div>
          
          <Textarea
            placeholder={`Add analysis for ${selectedPair}...`}
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            rows={2}
          />
          
          <div className="flex justify-between items-center text-xs text-muted-foreground">
            <span>Price: {currentPrice ? formatPrice(currentPrice) : '-'}</span>
            <Button size="sm" onClick={addNote} disabled={!newNote.trim()}>
              <Plus className="w-3 h-3 mr-1" />
              Add
            </Button>
          </div>
        </div>

        {/* Notes List */}
        {pairNotes.length > 0 ? (
          <div className="space-y-2 pt-2 border-t">
            {pairNotes.map((note) => (
              <div 
                key={note.id}
                className="p-2 rounded-lg bg-muted/50 text-sm"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1">
                    {note.direction === 'long' && (
                      <TrendingUp className="w-3 h-3 text-green-500" />
                    )}
                    {note.direction === 'short' && (
                      <TrendingDown className="w-3 h-3 text-red-500" />
                    )}
                    <Badge variant="outline" className="text-[10px]">
                      {note.direction}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {formatDate(note.createdAt)}
                  </div>
                </div>
                <p className="text-xs">{note.content}</p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="mt-1 h-6 px-2 text-xs text-muted-foreground">
                      <Trash2 className="w-3 h-3 mr-1" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Note</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this note?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => deleteNote(note.id)}
                        className="bg-destructive text-destructive-foreground"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-center text-muted-foreground py-4">
            No notes for {selectedPair} yet
          </p>
        )}
      </CardContent>
    </Card>
  )
}
