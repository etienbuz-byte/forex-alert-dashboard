'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  Database, Check, X, Loader2, ExternalLink, Info,
  Server, Key, User, Lock, Globe
} from 'lucide-react'
import { useDataSourceStore, DataSourceType } from '@/lib/datasource-store'
import { useToast } from '@/hooks/use-toast'

const DATA_SOURCES = [
  {
    id: 'simulated' as const,
    name: 'Demo Mode',
    description: 'Simulated prices for testing',
    icon: '📊',
    free: true,
    features: ['No setup required', 'Simulated data', 'Always available']
  },
  {
    id: 'alphavantage' as const,
    name: 'Alpha Vantage',
    description: 'Free forex & crypto data',
    icon: '🅰️',
    free: true,
    features: ['Free tier: 25 calls/day', 'Forex & crypto', 'Historical data'],
    url: 'https://www.alphavantage.co/support/#api-key'
  },
  {
    id: 'twelvedata' as const,
    name: 'Twelve Data',
    description: 'Real-time market data',
    icon: '🔢',
    free: true,
    features: ['Free tier: 800 credits/day', 'Real-time forex', 'WebSocket support'],
    url: 'https://twelvedata.com/pricing'
  },
  {
    id: 'tradermade' as const,
    name: 'TraderMade',
    description: 'Real-time forex data API',
    icon: '💱',
    free: true,
    features: ['Free tier available', '1000+ currency pairs', 'Real-time & historical'],
    url: 'https://tradermade.com'
  },
  {
    id: 'mt4' as const,
    name: 'MetaTrader 4',
    description: 'Connect to your MT4 account',
    icon: '📈',
    free: false,
    features: ['Live trading prices', 'Your broker spreads', 'Requires MetaApi or bridge'],
    url: 'https://metaapi.cloud'
  },
  {
    id: 'mt5' as const,
    name: 'MetaTrader 5',
    description: 'Connect to your MT5 account',
    icon: '📉',
    free: false,
    features: ['Live trading prices', 'Multi-asset support', 'Requires MetaApi or bridge'],
    url: 'https://metaapi.cloud'
  }
]

export function DataSourceSettings() {
  const { 
    activeSource, setActiveSource,
    traderMadeConfig, setTraderMadeConfig,
    alphaVantageConfig, setAlphaVantageConfig,
    twelveDataConfig, setTwelveDataConfig,
    mt4Config, setMT4Config, mt4Status, setMT4Status,
    mt5Config, setMT5Config, mt5Status, setMT5Status,
    isConnecting, setIsConnecting, setConnectionError
  } = useDataSourceStore()
  
  const { toast } = useToast()
  const [testing, setTesting] = useState(false)
  
  // Form states for Alpha Vantage
  const [alphaVantageKey, setAlphaVantageKey] = useState(alphaVantageConfig.apiKey || '')
  
  // Form states for Twelve Data
  const [twelveDataKey, setTwelveDataKey] = useState(twelveDataConfig.apiKey || '')
  
  // Form states for TraderMade
  const [traderMadeKey, setTraderMadeKey] = useState(traderMadeConfig.apiKey || '')
  
  // Form states for MT4
  const [mt4Login, setMt4Login] = useState(mt4Config.login || '')
  const [mt4Password, setMt4Password] = useState(mt4Config.password || '')
  const [mt4Server, setMt4Server] = useState(mt4Config.serverAddress || '')
  
  // Form states for MT5
  const [mt5Login, setMt5Login] = useState(mt5Config.login || '')
  const [mt5Password, setMt5Password] = useState(mt5Config.password || '')
  const [mt5Server, setMt5Server] = useState(mt5Config.serverAddress || '')

  const handleSelectSource = (type: DataSourceType) => {
    setActiveSource(type)
  }

  const handleTestConnection = async () => {
    setTesting(true)
    setIsConnecting(true)
    
    try {
      // Save config first
      if (activeSource === 'alphavantage') {
        setAlphaVantageConfig({ apiKey: alphaVantageKey })
      } else if (activeSource === 'twelvedata') {
        setTwelveDataConfig({ apiKey: twelveDataKey })
      } else if (activeSource === 'tradermade') {
        setTraderMadeConfig({ apiKey: traderMadeKey })
      } else if (activeSource === 'mt4') {
        setMT4Config({ 
          login: mt4Login, 
          password: mt4Password, 
          serverAddress: mt4Server 
        })
      } else if (activeSource === 'mt5') {
        setMT5Config({ 
          login: mt5Login, 
          password: mt5Password, 
          serverAddress: mt5Server 
        })
      }

      // Test connection
      const response = await fetch('/api/forex/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: activeSource,
          apiKey: activeSource === 'alphavantage' ? alphaVantageKey :
                  activeSource === 'twelvedata' ? twelveDataKey :
                  activeSource === 'tradermade' ? traderMadeKey : 
                  activeSource === 'mt4' ? mt4Login : 
                  activeSource === 'mt5' ? mt5Login : undefined,
          accountId: activeSource === 'mt4' ? mt4Login : 
                     activeSource === 'mt5' ? mt5Login : undefined,
          password: activeSource === 'mt4' ? mt4Password : 
                    activeSource === 'mt5' ? mt5Password : undefined,
          server: activeSource === 'mt4' ? mt4Server : 
                  activeSource === 'mt5' ? mt5Server : undefined
        })
      })

      const result = await response.json()

      if (result.success) {
        if (activeSource === 'mt4') {
          setMT4Status({ connected: true, lastPing: new Date().toISOString() })
        } else if (activeSource === 'mt5') {
          setMT5Status({ connected: true, lastPing: new Date().toISOString() })
        }
        
        toast({
          title: '✅ Connection Successful!',
          description: `Connected to ${DATA_SOURCES.find(s => s.id === activeSource)?.name}`
        })
      } else {
        setConnectionError(result.error || 'Connection failed')
        toast({
          title: '❌ Connection Failed',
          description: result.error || 'Please check your credentials',
          variant: 'destructive'
        })
      }
    } catch (error: any) {
      setConnectionError(error.message)
      toast({
        title: '❌ Connection Failed',
        description: error.message,
        variant: 'destructive'
      })
    } finally {
      setTesting(false)
      setIsConnecting(false)
    }
  }

  const getConnectionStatus = () => {
    if (activeSource === 'simulated') {
      return <Badge className="bg-green-500"><Check className="w-3 h-3 mr-1" />Connected</Badge>
    }
    if (activeSource === 'alphavantage') {
      if (alphaVantageConfig.apiKey) return <Badge className="bg-green-500"><Check className="w-3 h-3 mr-1" />Configured</Badge>
      return <Badge variant="outline">Not Configured</Badge>
    }
    if (activeSource === 'twelvedata') {
      if (twelveDataConfig.apiKey) return <Badge className="bg-green-500"><Check className="w-3 h-3 mr-1" />Configured</Badge>
      return <Badge variant="outline">Not Configured</Badge>
    }
    if (activeSource === 'mt4') {
      if (isConnecting) return <Badge variant="secondary"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Connecting...</Badge>
      if (mt4Status.connected) return <Badge className="bg-green-500"><Check className="w-3 h-3 mr-1" />Connected</Badge>
      return <Badge variant="outline">Disconnected</Badge>
    }
    if (activeSource === 'mt5') {
      if (isConnecting) return <Badge variant="secondary"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Connecting...</Badge>
      if (mt5Status.connected) return <Badge className="bg-green-500"><Check className="w-3 h-3 mr-1" />Connected</Badge>
      return <Badge variant="outline">Disconnected</Badge>
    }
    if (activeSource === 'tradermade') {
      if (traderMadeConfig.apiKey) return <Badge className="bg-green-500"><Check className="w-3 h-3 mr-1" />Configured</Badge>
      return <Badge variant="outline">Not Configured</Badge>
    }
    return <Badge variant="outline">Disconnected</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Data Source
          </CardTitle>
          {getConnectionStatus()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Data Source Selection */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {DATA_SOURCES.map((source) => (
            <button
              key={source.id}
              onClick={() => handleSelectSource(source.id)}
              className={`p-3 rounded-lg border-2 text-left transition-all ${
                activeSource === source.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg">{source.icon}</span>
                {source.free && (
                  <Badge variant="outline" className="text-xs text-green-600 border-green-600">
                    Free
                  </Badge>
                )}
              </div>
              <p className="font-medium text-sm">{source.name}</p>
              <p className="text-xs text-muted-foreground line-clamp-1">{source.description}</p>
            </button>
          ))}
        </div>

        {/* Alpha Vantage Configuration */}
        {activeSource === 'alphavantage' && (
          <div className="space-y-3 p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Alpha Vantage Configuration</p>
              <a 
                href="https://www.alphavantage.co/support/#api-key" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-primary flex items-center gap-1"
              >
                Get Free API Key <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="space-y-2">
              <Label htmlFor="alphavantage-key" className="text-xs">API Key</Label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="alphavantage-key"
                  type="password"
                  placeholder="Enter your Alpha Vantage API key"
                  value={alphaVantageKey}
                  onChange={(e) => setAlphaVantageKey(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="text-xs text-muted-foreground p-2 bg-background rounded">
              <Info className="w-3 h-3 inline mr-1" />
              Free tier: 25 API calls/day. Supports forex, crypto, and stocks. Rate limit: 5 calls/minute.
            </div>
            <Button 
              onClick={handleTestConnection} 
              disabled={testing || !alphaVantageKey}
              className="w-full"
            >
              {testing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Save & Test Connection
                </>
              )}
            </Button>
          </div>
        )}

        {/* Twelve Data Configuration */}
        {activeSource === 'twelvedata' && (
          <div className="space-y-3 p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Twelve Data Configuration</p>
              <a 
                href="https://twelvedata.com/pricing" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-primary flex items-center gap-1"
              >
                Get Free API Key <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="space-y-2">
              <Label htmlFor="twelvedata-key" className="text-xs">API Key</Label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="twelvedata-key"
                  type="password"
                  placeholder="Enter your Twelve Data API key"
                  value={twelveDataKey}
                  onChange={(e) => setTwelveDataKey(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="text-xs text-muted-foreground p-2 bg-background rounded">
              <Info className="w-3 h-3 inline mr-1" />
              Free tier: 800 credits/day. Real-time forex, stocks, crypto. WebSocket streaming available.
            </div>
            <Button 
              onClick={handleTestConnection} 
              disabled={testing || !twelveDataKey}
              className="w-full"
            >
              {testing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Save & Test Connection
                </>
              )}
            </Button>
          </div>
        )}

        {/* TraderMade Configuration */}
        {activeSource === 'tradermade' && (
          <div className="space-y-3 p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">TraderMade Configuration</p>
              <a 
                href="https://tradermade.com/pricing" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-primary flex items-center gap-1"
              >
                Get API Key <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tradermade-key" className="text-xs">API Key</Label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="tradermade-key"
                  type="password"
                  placeholder="Enter your TraderMade API key"
                  value={traderMadeKey}
                  onChange={(e) => setTraderMadeKey(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="text-xs text-muted-foreground p-2 bg-background rounded">
              <Info className="w-3 h-3 inline mr-1" />
              Free tier: 1000 requests/month. Real-time forex, metals, and CFD data.
            </div>
            <Button 
              onClick={handleTestConnection} 
              disabled={testing || !traderMadeKey}
              className="w-full"
            >
              {testing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Save & Test Connection
                </>
              )}
            </Button>
          </div>
        )}

        {activeSource === 'mt4' && (
          <div className="space-y-3 p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">MetaTrader 4 Configuration</p>
              <a 
                href="https://metaapi.cloud" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-primary flex items-center gap-1"
              >
                MetaApi.cloud <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* MetaApi Token Option */}
            <div className="space-y-2">
              <Label className="text-xs flex items-center gap-1">
                <Globe className="w-3 h-3" />
                MetaApi Token (Recommended)
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Enter your MetaApi token"
                  value={mt4Login}
                  onChange={(e) => setMt4Login(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-muted px-2 text-muted-foreground">Or direct connection</span>
              </div>
            </div>

            {/* Direct Connection Option */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="mt4-account" className="text-xs flex items-center gap-1">
                  <User className="w-3 h-3" />
                  Account ID
                </Label>
                <Input
                  id="mt4-account"
                  placeholder="MT4 Account"
                  value={mt4Login}
                  onChange={(e) => setMt4Login(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mt4-password" className="text-xs flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Password
                </Label>
                <Input
                  id="mt4-password"
                  type="password"
                  placeholder="MT4 Password"
                  value={mt4Password}
                  onChange={(e) => setMt4Password(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mt4-server" className="text-xs flex items-center gap-1">
                <Server className="w-3 h-3" />
                Server
              </Label>
              <Input
                id="mt4-server"
                placeholder="e.g., MetaQuotes-Demo"
                value={mt4Server}
                onChange={(e) => setMt4Server(e.target.value)}
              />
            </div>
            
            <div className="text-xs text-amber-600 dark:text-amber-400 p-2 bg-amber-50 dark:bg-amber-900/20 rounded">
              <Info className="w-3 h-3 inline mr-1" />
              Direct connection requires bridge software. Use MetaApi.cloud for easier setup.
            </div>
            
            <Button 
              onClick={handleTestConnection} 
              disabled={testing || !mt4Login}
              className="w-full"
            >
              {testing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Save & Test Connection
                </>
              )}
            </Button>
          </div>
        )}

        {activeSource === 'mt5' && (
          <div className="space-y-3 p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">MetaTrader 5 Configuration</p>
              <a 
                href="https://metaapi.cloud" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-primary flex items-center gap-1"
              >
                MetaApi.cloud <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* MetaApi Token Option */}
            <div className="space-y-2">
              <Label className="text-xs flex items-center gap-1">
                <Globe className="w-3 h-3" />
                MetaApi Token (Recommended)
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Enter your MetaApi token"
                  value={mt5Login}
                  onChange={(e) => setMt5Login(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-muted px-2 text-muted-foreground">Or direct connection</span>
              </div>
            </div>

            {/* Direct Connection Option */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="mt5-account" className="text-xs flex items-center gap-1">
                  <User className="w-3 h-3" />
                  Account ID
                </Label>
                <Input
                  id="mt5-account"
                  placeholder="MT5 Account"
                  value={mt5Login}
                  onChange={(e) => setMt5Login(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mt5-password" className="text-xs flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Password
                </Label>
                <Input
                  id="mt5-password"
                  type="password"
                  placeholder="MT5 Password"
                  value={mt5Password}
                  onChange={(e) => setMt5Password(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mt5-server" className="text-xs flex items-center gap-1">
                <Server className="w-3 h-3" />
                Server
              </Label>
              <Input
                id="mt5-server"
                placeholder="e.g., MetaQuotes-Demo"
                value={mt5Server}
                onChange={(e) => setMt5Server(e.target.value)}
              />
            </div>
            
            <div className="text-xs text-amber-600 dark:text-amber-400 p-2 bg-amber-50 dark:bg-amber-900/20 rounded">
              <Info className="w-3 h-3 inline mr-1" />
              Direct connection requires bridge software. Use MetaApi.cloud for easier setup.
            </div>
            
            <Button 
              onClick={handleTestConnection} 
              disabled={testing || !mt5Login}
              className="w-full"
            >
              {testing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Save & Test Connection
                </>
              )}
            </Button>
          </div>
        )}

        {/* Features List */}
        <div className="text-xs text-muted-foreground">
          <p className="font-medium mb-1">
            {DATA_SOURCES.find(s => s.id === activeSource)?.name} Features:
          </p>
          <ul className="space-y-1">
            {DATA_SOURCES.find(s => s.id === activeSource)?.features.map((feature, i) => (
              <li key={i} className="flex items-center gap-1">
                <span className="w-1 h-1 bg-primary rounded-full" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
