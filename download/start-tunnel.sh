#!/bin/bash
# Forex Dashboard Tunnel Script
# Run this to create a public URL for your app

echo "🚀 Starting Cloudflare Tunnel for Forex Dashboard..."
echo ""

# Kill any existing tunnels
pkill -f cloudflared 2>/dev/null
sleep 2

# Start new tunnel
echo "Creating public URL..."
nohup /tmp/cloudflared tunnel --url http://localhost:3000 > /tmp/tunnel.log 2>&1 &

sleep 5

# Show the URL
echo ""
echo "✅ Tunnel started!"
echo ""
echo "📱 Your Forex Dashboard is now accessible at:"
echo ""
grep -oE "https://[a-zA-Z0-9-]+\.trycloudflare\.com" /tmp/tunnel.log | head -1
echo ""
echo "⚠️  This URL expires after a few hours"
echo "   Re-run this script to get a new URL"
echo ""
echo "📚 For permanent hosting, see: HOSTING_GUIDE.md"
