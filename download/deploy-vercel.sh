#!/bin/bash
# Deploy Forex Dashboard to Vercel

echo "🚀 Deploying Forex Dashboard to Vercel..."
echo ""

cd /home/z/my-project

# Check if logged in
if ! vercel whoami &>/dev/null; then
    echo "⚠️  You need to login to Vercel first"
    echo ""
    echo "Run: vercel login"
    echo ""
    echo "This will open a browser where you can:"
    echo "  - Sign up for free at vercel.com"
    echo "  - Or login with GitHub, GitLab, or Bitbucket"
    echo ""
    exit 1
fi

# Deploy
echo "Deploying..."
vercel --prod

echo ""
echo "✅ Deployment complete!"
