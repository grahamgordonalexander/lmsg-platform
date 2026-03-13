#!/bin/bash
# =============================================================================
# deploy.sh — Run this on your Hostinger VPS (72.61.75.234) to deploy
# the Last Minute Guide frontend.
#
# Usage: bash deploy.sh
# =============================================================================
set -e

REPO="https://github.com/grahamgordonalexander/lmsg-platform.git"
APP_DIR="/var/www/lmsg-platform"
RAILWAY_BACKEND_URL="${RAILWAY_BACKEND_URL:-https://lmsg-backend.up.railway.app}"

echo "▶ Last Minute Guide — VPS Deploy Script"
echo "==========================================="

# 1. Install system dependencies (first run only)
if ! command -v node &> /dev/null; then
  echo "→ Installing Node.js 20..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

if ! command -v pm2 &> /dev/null; then
  echo "→ Installing PM2..."
  sudo npm install -g pm2
fi

if ! command -v nginx &> /dev/null; then
  echo "→ Installing Nginx..."
  sudo apt-get install -y nginx
fi

# 2. Pull latest code
if [ -d "$APP_DIR" ]; then
  echo "→ Pulling latest code..."
  cd "$APP_DIR" && git pull origin main
else
  echo "→ Cloning repository..."
  sudo mkdir -p "$APP_DIR"
  sudo chown "$USER:$USER" "$APP_DIR"
  git clone "$REPO" "$APP_DIR"
fi

# 3. Build the frontend
echo "→ Installing npm dependencies..."
cd "$APP_DIR/frontend"

# Write production env
cat > .env.local << EOF
NEXT_PUBLIC_API_URL=${RAILWAY_BACKEND_URL}
NEXT_PUBLIC_WS_URL=${RAILWAY_BACKEND_URL/https:/wss:}
EOF

npm ci --prefer-offline
echo "→ Building Next.js..."
npm run build

# 4. Start / reload with PM2
echo "→ Starting PM2 process..."
if pm2 list | grep -q "lmsg-frontend"; then
  pm2 reload ecosystem.config.js --update-env
else
  pm2 start ecosystem.config.js
  pm2 save
  pm2 startup | tail -1 | bash || true
fi

# 5. Configure Nginx
echo "→ Configuring Nginx..."
sudo cp "$APP_DIR/frontend/nginx/lmsg.conf" /etc/nginx/sites-available/lmsg
sudo ln -sf /etc/nginx/sites-available/lmsg /etc/nginx/sites-enabled/lmsg
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

echo ""
echo "✅ Deploy complete!"
echo "   Frontend: http://72.61.75.234"
echo "   Backend:  ${RAILWAY_BACKEND_URL}"
echo ""
echo "Next: Point lastminutesexyguide.com DNS A record → 72.61.75.234"
echo "Then: sudo certbot --nginx -d lastminutesexyguide.com -d www.lastminutesexyguide.com"
