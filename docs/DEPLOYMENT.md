# iDigiCampus Production VPS Deployment Guide

This guide covers deploying iDigiCampus on an Ubuntu 22.04 / 24.04 VPS using **MongoDB**, **Node.js 20+**, **PM2**, **Nginx**, and **Let's Encrypt SSL**.

---

## 1. Provision Server Dependencies

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx git ufw
sudo npm install -g pm2
```

Install MongoDB Community Edition (or configure a managed MongoDB Atlas cluster URI).

---

## 2. Clone & Configure Environment

```bash
git clone <your-repo-url> /var/www/idigicampus
cd /var/www/idigicampus
```

Create `/var/www/idigicampus/server/.env`:
```env
NODE_ENV=production
PORT=5000
CLIENT_URL=https://yourdomain.com
SITE_URL=https://yourdomain.com
MONGODB_URI=mongodb://127.0.0.1:27017/idigicampus
USE_IN_MEMORY_DB=false
JWT_SECRET=<generate-64-char-random-hex-secret>
JWT_EXPIRES_IN=7d
SEED_ADMIN_EMAIL=admin@yourdomain.com
SEED_ADMIN_PASSWORD=<strong-unique-password>
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=<smtp-user>
SMTP_PASS=<smtp-password>
SMTP_FROM="iDigiCampus <no-reply@yourdomain.com>"
ADMIN_NOTIFICATION_EMAIL=enquiries@yourdomain.com
STORAGE_PROVIDER=local
UPLOAD_DIR=/var/www/idigicampus/server/uploads
```

Create `/var/www/idigicampus/client/.env`:
```env
VITE_API_URL=/api/v1
VITE_SITE_URL=https://yourdomain.com
```

---

## 3. Install, Seed, Build & Pre-Render

```bash
cd /var/www/idigicampus/server
npm ci --omit=dev
npm run seed

cd /var/www/idigicampus/client
npm ci
npm run build
npm run prerender
```

`npm run build && npm run prerender` produces:
- Pre-rendered SEO HTML pages under `client/dist/client/*/index.html`
- SSR fallback bundle under `client/dist/server/entry-server.js`

---

## 4. Run Backend + SSR with PM2

```bash
cd /var/www/idigicampus/server
pm2 start src/server.js --name idigicampus-api
pm2 save
pm2 startup
```

---

## 5. Configure Nginx Reverse Proxy

Create `/etc/nginx/sites-available/idigicampus`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    client_max_body_size 260M;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site and install SSL:

```bash
sudo ln -s /etc/nginx/sites-available/idigicampus /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 6. Post-Deployment Security Checklist

1. Sign in to `https://yourdomain.com/admin/login` and immediately change the seeded admin password.
2. Verify `/sitemap.xml` and `/robots.txt` return `https://yourdomain.com` URLs.
3. Configure Google Analytics Measurement ID and Google Search Console code in **Admin > Website & Home CMS**.
4. Ensure `server/uploads/installers/` is never directly exposed via Nginx; all installer downloads must route through `/api/v1/downloads/releases/:id/file`.
