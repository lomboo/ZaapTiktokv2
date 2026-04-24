// ============================
//  VidZap — server.js (Node.js + Express)
// ============================
// Install: npm install express cors ytdl-core @distube/ytdl-core
// Untuk TikTok/IG/FB gunakan library:
//   - TikTok: npm install tiktok-scraper  (atau @tobyg74/tiktok-api-dl)
//   - Instagram: npm install instagram-url-direct
//   - Facebook: npm install fb-video-downloader
// Atau gunakan RapidAPI: Social Media Video Downloader

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---- HELPER: Detect Platform ----
function detectPlatform(url) {
  if (/tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com/.test(url)) return 'tiktok';
  if (/instagram\.com/.test(url)) return 'instagram';
  if (/facebook\.com|fb\.watch/.test(url)) return 'facebook';
  return null;
}

// ---- ROUTE: Download API ----
// POST /api/download
// Body: { url, format, platform }
app.post('/api/download', async (req, res) => {
  const { url, format = 'mp4' } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL tidak boleh kosong.' });
  }

  const platform = detectPlatform(url);
  if (!platform) {
    return res.status(400).json({ error: 'Platform tidak didukung. Gunakan TikTok, Instagram, atau Facebook.' });
  }

  try {
    let result;

    if (platform === 'tiktok') {
      result = await downloadTikTok(url, format);
    } else if (platform === 'instagram') {
      result = await downloadInstagram(url, format);
    } else if (platform === 'facebook') {
      result = await downloadFacebook(url, format);
    }

    return res.json(result);
  } catch (err) {
    console.error('[Download Error]', err.message);
    return res.status(500).json({ error: err.message || 'Gagal memproses video.' });
  }
});

// ---- TikTok Downloader ----
// Menggunakan API pihak ketiga. Contoh menggunakan tikwm.com API (gratis)
async function downloadTikTok(url, format) {
  const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;
  const resp = await fetch(apiUrl);
  const data = await resp.json();

  if (!data || data.code !== 0) {
    throw new Error('Gagal mengambil data TikTok. Pastikan link valid dan video bersifat publik.');
  }

  const d = data.data;

  if (format === 'mp3') {
    return {
      platform: 'TikTok',
      title: d.title || 'TikTok Audio',
      thumbnail: d.cover,
      download_url: d.music,
      filename: 'vidzap-audio.mp3',
      format: 'mp3',
    };
  }

  if (format === 'photo' && d.images && d.images.length > 0) {
    // Slideshow: return first image or zip endpoint
    return {
      platform: 'TikTok',
      title: d.title || 'TikTok Slideshow',
      thumbnail: d.images[0],
      download_url: d.images[0], // simplified; production: generate ZIP
      filename: 'vidzap-photo.jpg',
      format: 'photo',
      images: d.images,
    };
  }

  return {
    platform: 'TikTok',
    title: d.title || 'TikTok Video',
    thumbnail: d.cover,
    download_url: d.hdplay || d.play,
    filename: 'vidzap-tiktok.mp4',
    format: 'mp4',
    size: d.size ? `${(d.size / 1e6).toFixed(1)} MB` : null,
  };
}

// ---- Instagram Downloader ----
// Menggunakan instagram-url-direct atau API pihak ketiga
async function downloadInstagram(url, format) {
  // Opsi 1: pakai library instagram-url-direct
  // const { getURLVideoID } = require('instagram-url-direct');
  // const result = await getURLVideoID(url);

  // Opsi 2: RapidAPI (Social Media Video Downloader)
  const options = {
    method: 'GET',
    headers: {
      'X-RapidAPI-Key': process.env.RAPIDAPI_KEY || 'YOUR_RAPIDAPI_KEY',
      'X-RapidAPI-Host': 'social-media-video-downloader.p.rapidapi.com'
    }
  };

  const apiUrl = `https://social-media-video-downloader.p.rapidapi.com/smvd/get/all?url=${encodeURIComponent(url)}`;
  const resp = await fetch(apiUrl, options);
  const data = await resp.json();

  if (!data || !data.links || data.links.length === 0) {
    throw new Error('Gagal mengambil data Instagram. Pastikan link valid dan akun bersifat publik.');
  }

  const best = data.links.find(l => l.quality === 'hd') || data.links[0];
  return {
    platform: 'Instagram',
    title: data.title || 'Instagram Video',
    thumbnail: data.thumbnail || null,
    download_url: best.link,
    filename: 'vidzap-instagram.mp4',
    format: 'mp4',
  };
}

// ---- Facebook Downloader ----
async function downloadFacebook(url, format) {
  const options = {
    method: 'GET',
    headers: {
      'X-RapidAPI-Key': process.env.RAPIDAPI_KEY || 'YOUR_RAPIDAPI_KEY',
      'X-RapidAPI-Host': 'social-media-video-downloader.p.rapidapi.com'
    }
  };

  const apiUrl = `https://social-media-video-downloader.p.rapidapi.com/smvd/get/all?url=${encodeURIComponent(url)}`;
  const resp = await fetch(apiUrl, options);
  const data = await resp.json();

  if (!data || !data.links || data.links.length === 0) {
    throw new Error('Gagal mengambil data Facebook. Pastikan video bersifat publik.');
  }

  const best = data.links.find(l => l.quality === 'hd') || data.links[0];
  return {
    platform: 'Facebook',
    title: data.title || 'Facebook Video',
    thumbnail: data.thumbnail || null,
    download_url: best.link,
    filename: 'vidzap-facebook.mp4',
    format: 'mp4',
  };
}

// Catch-all: serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✅ VidZap server running at http://localhost:${PORT}`);
});
