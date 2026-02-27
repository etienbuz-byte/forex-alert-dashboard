# 🚀 Forex Dashboard - Hosting Guide

## Current Temporary Tunnel
**URL:** `https://implied-sol-suggest-operator.trycloudflare.com`

⚠️ This tunnel expires after a few hours. For permanent access, use one of the options below.

---

## 🌐 Permanent Hosting Options

### Option 1: Vercel (Recommended - Free & Easy)

**Pros:**
- Free tier with generous limits
- Automatic HTTPS
- Easy deployment from Git
- Perfect for Next.js apps

**Steps:**
```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy from project directory
cd /home/z/my-project
vercel

# 4. Follow prompts, your app will be live at:
# https://your-app-name.vercel.app
```

**Or deploy via GitHub:**
1. Push code to GitHub
2. Go to vercel.com
3. Import your repository
4. Deploy with one click

---

### Option 2: Netlify (Free Alternative)

**Steps:**
```bash
# 1. Install Netlify CLI
npm i -g netlify-cli

# 2. Login
netlify login

# 3. Deploy
cd /home/z/my-project
netlify deploy --prod
```

---

### Option 3: Cloudflare Pages (Free with Custom Domain)

**Steps:**
1. Push code to GitHub
2. Go to pages.cloudflare.com
3. Connect your repository
4. Set build command: `npm run build`
5. Set output directory: `.next`
6. Deploy

---

### Option 4: Self-Hosted VPS (DigitalOcean, Linode, etc.)

**Requirements:**
- VPS with at least 1GB RAM
- Domain name (optional)

**Steps:**
```bash
# On your VPS:

# 1. Install Node.js & PM2
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2

# 2. Clone your app
git clone your-repo-url
cd your-app

# 3. Install dependencies
npm install

# 4. Build and start
npm run build
pm2 start npm --name "forex-dashboard" -- start

# 5. Setup nginx reverse proxy
sudo apt install nginx
sudo nano /etc/nginx/sites-available/forex-dashboard
```

**Nginx config:**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable and restart
sudo ln -s /etc/nginx/sites-available/forex-dashboard /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Setup SSL with Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## 📱 PWA Installation on Android

Once your app is hosted permanently:

1. Open the URL in Chrome
2. Tap the menu (3 dots)
3. Tap "Add to Home Screen" or "Install App"
4. The app icon will appear on your home screen

---

## 🔄 Auto-Deploy Setup (Recommended)

Connect your GitHub repository to Vercel/Netlify for automatic deployments:

1. Push code to GitHub
2. Connect repo to hosting platform
3. Every push to main branch triggers auto-deploy

---

## 📋 Quick Deploy Commands

### Vercel (Fastest)
```bash
cd /home/z/my-project && npx vercel --prod
```

### Netlify
```bash
cd /home/z/my-project && npx netlify deploy --prod
```

### Cloudflare Tunnel (Permanent with Account)
```bash
# Create free Cloudflare account
# Then create a named tunnel:
cloudflared tunnel login
cloudflared tunnel create forex-dashboard
cloudflared tunnel route dns forex-dashboard forex.yourdomain.com
cloudflared tunnel run forex-dashboard
```

---

## 💡 Recommendation

For your Forex Dashboard PWA, I recommend **Vercel** because:
- ✅ Free forever for personal use
- ✅ Automatic HTTPS (required for PWA)
- ✅ Fast global CDN
- ✅ Easy custom domain setup
- ✅ Perfect for Next.js
- ✅ Automatic deployments from Git

---

## 🔗 Your App URLs

| Type | URL |
|------|-----|
| Temporary Tunnel | https://implied-sol-suggest-operator.trycloudflare.com |
| Vercel (after deploy) | https://your-app.vercel.app |
| Custom Domain | https://forex.yourdomain.com |
