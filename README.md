# ⚡ VidZap — Download Video TikTok, Instagram & Facebook Tanpa Watermark

Website downloader video gratis seperti ZapTik. Download MP4, MP3, dan Foto dari TikTok, Instagram, dan Facebook tanpa watermark.

---

## 📁 Struktur File

```
vidzap/
├── index.html        ← Halaman utama (frontend)
├── style.css         ← Semua styling
├── app.js            ← JavaScript frontend (interaksi UI + panggil API)
├── server.js         ← Backend Node.js + Express (API /api/download)
├── package.json      ← Dependencies
├── .env.example      ← Template environment variables
├── vercel.json       ← Konfigurasi deploy ke Vercel
├── Dockerfile        ← Untuk deploy ke VPS/Railway/Fly.io
└── README.md         ← Dokumentasi ini
```

---

## 🚀 Cara Jalankan Lokal

### 1. Install Node.js
Download dari https://nodejs.org (versi 18 atau lebih baru)

### 2. Install dependencies
```bash
npm install
```

### 3. Siapkan environment variables
```bash
cp .env.example .env
# Edit .env dan isi RAPIDAPI_KEY
```

### 4. Dapatkan API Key (GRATIS)
1. Buka https://rapidapi.com/
2. Daftar akun gratis
3. Cari **"Social Media Video Downloader"**
4. Subscribe ke plan Free (500 request/bulan gratis)
5. Copy API Key ke `.env`

### 5. Pindahkan frontend ke folder public/
```bash
mkdir public
cp index.html style.css app.js public/
```

### 6. Jalankan server
```bash
npm start
# atau untuk development:
npm run dev
```

Buka browser: **http://localhost:3000**

---

## 🌐 Cara Deploy

### Option A: Vercel (Gratis, Paling Mudah)

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Login:
   ```bash
   vercel login
   ```

3. Tambahkan environment variable di Vercel Dashboard:
   - Buka https://vercel.com/dashboard
   - Settings → Environment Variables
   - Tambah: `RAPIDAPI_KEY` = (isi key kamu)

4. Deploy:
   ```bash
   vercel --prod
   ```

✅ Website langsung live di `https://vidzap-xxx.vercel.app`

---

### Option B: Railway (Gratis $5/bulan kredit)

1. Buka https://railway.app
2. New Project → Deploy from GitHub Repo
3. Tambahkan env var `RAPIDAPI_KEY` di Settings
4. Railway otomatis detect Node.js dan deploy

---

### Option C: Render (Gratis)

1. Buka https://render.com
2. New → Web Service → Connect GitHub
3. Build Command: `npm install && mkdir -p public && cp index.html style.css app.js public/`
4. Start Command: `node server.js`
5. Tambahkan env var `RAPIDAPI_KEY`

---

### Option D: VPS (DigitalOcean / Contabo / IDCloudHost)

```bash
# Di server Ubuntu/Debian:
git clone https://github.com/kamu/vidzap.git
cd vidzap
npm install
mkdir public
cp index.html style.css app.js public/

# Install PM2 (process manager)
npm install -g pm2

# Jalankan
pm2 start server.js --name vidzap
pm2 save
pm2 startup

# Install Nginx sebagai reverse proxy
sudo apt install nginx
sudo nano /etc/nginx/sites-available/vidzap
```

Isi konfigurasi Nginx:
```nginx
server {
    listen 80;
    server_name domainmu.com www.domainmu.com;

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
sudo ln -s /etc/nginx/sites-available/vidzap /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# SSL gratis dengan Certbot
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d domainmu.com
```

---

### Option E: Docker

```bash
# Build image
docker build -t vidzap .

# Jalankan
docker run -p 3000:3000 -e RAPIDAPI_KEY=your_key vidzap
```

---

## 🔧 Kustomisasi

### Ganti Nama & Branding
Edit `index.html`:
- Cari `VidZap` → ganti dengan nama brandmu
- Ganti meta description, og:title, dll

### Ganti Warna Utama
Edit `style.css`, cari:
```css
--accent: #00e5a0;
```
Ganti dengan warna pilihanmu.

### Tambah Platform Baru
Di `server.js`, tambahkan fungsi baru dan registrasi di route `/api/download`.

---

## 📦 API yang Digunakan

| Platform  | API                          | Harga          |
|-----------|------------------------------|----------------|
| TikTok    | tikwm.com (gratis)           | Free           |
| Instagram | RapidAPI Social Media DL     | Free 500 req   |
| Facebook  | RapidAPI Social Media DL     | Free 500 req   |

---

## ⚠️ Disclaimer

Tool ini hanya untuk penggunaan pribadi. Pastikan kamu memiliki hak untuk mendownload konten yang bersangkutan. Hormati hak cipta kreator konten.

---

## 📄 Lisensi

MIT License — bebas digunakan dan dimodifikasi.
