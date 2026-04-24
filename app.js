// ============================
//  VidZap — app.js
//  Single + Bulk Download Mode
// ============================

// ── STATE ──────────────────────────────────────────────
let isBulkMode = false;
let bulkRunning = false;

// ── PLATFORM TABS ──────────────────────────────────────
const tabs = document.querySelectorAll('.tab');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    if (!isBulkMode) {
      const p = tab.dataset.platform;
      document.getElementById('url-input').placeholder =
        p === 'tiktok'    ? 'Paste link TikTok di sini...' :
        p === 'instagram' ? 'Paste link Instagram di sini...' :
                            'Paste link Facebook di sini...';
    }
  });
});

// ── FORMAT RADIO (single) ──────────────────────────────
document.querySelectorAll('#single-format-row .format-option').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('#single-format-row .format-option').forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
  });
});

// ── FORMAT RADIO (bulk) ───────────────────────────────
document.querySelectorAll('#bulk-format-row .format-option').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('#bulk-format-row .format-option').forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
  });
});

// ── MODE TOGGLE ────────────────────────────────────────
document.getElementById('mode-toggle').addEventListener('click', () => {
  isBulkMode = !isBulkMode;
  const btn = document.getElementById('mode-toggle');
  const label = document.getElementById('mode-label');
  const singleEl = document.getElementById('single-mode');
  const bulkEl = document.getElementById('bulk-mode');

  if (isBulkMode) {
    singleEl.style.display = 'none';
    bulkEl.style.display = 'block';
    btn.classList.add('active');
    label.innerHTML = '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg> Single Mode';
    tabs.forEach(t => t.classList.remove('active'));
  } else {
    singleEl.style.display = 'block';
    bulkEl.style.display = 'none';
    btn.classList.remove('active');
    label.innerHTML = '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg> Bulk Mode';
    tabs[0].classList.add('active');
  }
});

// ── PASTE (single) ────────────────────────────────────
document.getElementById('paste-btn').addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    document.getElementById('url-input').value = text;
  } catch {
    document.getElementById('url-input').focus();
  }
});

// ── PASTE (bulk) ──────────────────────────────────────
document.getElementById('bulk-paste-btn').addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    const ta = document.getElementById('bulk-textarea');
    const existing = ta.value.trim();
    ta.value = existing ? existing + '\n' + text : text;
    ta.dispatchEvent(new Event('input'));
  } catch {
    document.getElementById('bulk-textarea').focus();
  }
});

// ── CLEAR (bulk) ──────────────────────────────────────
document.getElementById('bulk-clear-btn').addEventListener('click', () => {
  if (bulkRunning) return;
  document.getElementById('bulk-textarea').value = '';
  document.getElementById('bulk-queue').innerHTML = '';
  document.getElementById('bulk-progress-wrap').style.display = 'none';
  updateBulkCounter([]);
});

// ── TEXTAREA INPUT parse links ──────────────────────
document.getElementById('bulk-textarea').addEventListener('input', () => {
  const links = parseBulkLinks();
  updateBulkCounter(links);
  const btn = document.getElementById('bulk-download-btn');
  btn.disabled = links.length === 0 || bulkRunning;
});

function parseBulkLinks() {
  const ta = document.getElementById('bulk-textarea');
  return ta.value
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && isValidUrl(l));
}

function updateBulkCounter(links) {
  const el = document.getElementById('bulk-counter');
  el.textContent = links.length === 0 ? '0 link terdeteksi' : links.length + ' link terdeteksi';
  el.className = 'bulk-counter' + (links.length > 0 ? ' has-links' : '');
}

// ── SINGLE DOWNLOAD ───────────────────────────────────
document.getElementById('download-btn').addEventListener('click', handleSingleDownload);
document.getElementById('url-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleSingleDownload();
});

async function handleSingleDownload() {
  const input = document.getElementById('url-input');
  const url = input.value.trim();
  const resultArea = document.getElementById('result-area');
  const btn = document.getElementById('download-btn');

  if (!url) { showError('Masukkan link video terlebih dahulu.'); input.focus(); return; }
  if (!isValidUrl(url)) {
    showError('Link tidak valid. Masukkan URL dari TikTok, Instagram, atau Facebook.');
    return;
  }

  btn.classList.add('loading');
  btn.innerHTML = '<span class="spin-icon">⟳</span> Memproses...';
  resultArea.style.display = 'none';

  try {
    const format = document.querySelector('#single-format-row input[name="format"]:checked')?.value || 'mp4';
    const platform = document.querySelector('.tab.active')?.dataset.platform || 'tiktok';
    const data = await callDownloadAPI(url, format, platform);
    showSingleResult(data);
  } catch (err) {
    showError(err.message || 'Terjadi kesalahan. Silakan coba lagi.');
  } finally {
    btn.classList.remove('loading');
    btn.innerHTML = '<span class="btn-text">Download</span><span class="btn-icon">↓</span>';
  }
}

function showSingleResult(data) {
  const resultArea = document.getElementById('result-area');
  resultArea.style.display = 'block';
  const ext = data.format === 'mp3' ? 'MP3 Audio' : data.format === 'photo' ? 'ZIP Foto' : 'MP4 Video';
  const size = data.size ? ' · ' + data.size : '';
  resultArea.innerHTML =
    '<div class="result-box">' +
    (data.thumbnail ? '<img class="result-thumb" src="' + esc(data.thumbnail) + '" alt="thumb" onerror="this.style.display=\'none\'" />' : '') +
    '<div class="result-info">' +
    '<div class="result-title">' + esc(data.title || 'Video siap didownload') + '</div>' +
    '<div class="result-meta">' + esc(data.platform || '') + ' · ' + esc(ext) + esc(size) + '</div>' +
    '</div>' +
    '<a class="result-dl-btn" href="' + esc(data.download_url) + '" download="' + esc(data.filename || 'vidzap-video') + '" target="_blank" rel="noopener">⬇ Unduh</a>' +
    '</div>';
  resultArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showError(msg) {
  const resultArea = document.getElementById('result-area');
  resultArea.style.display = 'block';
  resultArea.innerHTML = '<div class="error-box">⚠️ ' + esc(msg) + '</div>';
}

// ── BULK DOWNLOAD ──────────────────────────────────────
document.getElementById('bulk-download-btn').addEventListener('click', handleBulkDownload);

async function handleBulkDownload() {
  if (bulkRunning) return;
  const links = parseBulkLinks();
  if (links.length === 0) return;

  const format = document.querySelector('#bulk-format-row input[name="bulk-format"]:checked')?.value || 'mp4';
  bulkRunning = true;

  document.getElementById('bulk-download-btn').disabled = true;
  document.getElementById('bulk-textarea').disabled = true;

  // Build queue UI
  const queueEl = document.getElementById('bulk-queue');
  queueEl.innerHTML = '';
  const items = links.map((url, i) => {
    const el = buildQueueItem(url, i);
    queueEl.appendChild(el);
    return { url, el };
  });

  // Show progress
  const progressWrap = document.getElementById('bulk-progress-wrap');
  const progressBar = document.getElementById('bulk-progress-bar');
  const progressText = document.getElementById('bulk-progress-text');
  progressWrap.style.display = 'flex';
  progressBar.style.width = '0%';
  progressText.textContent = '0 / ' + links.length;

  let done = 0;

  await runWithConcurrency(items, 2, async function(item) {
    setQueueStatus(item.el, 'processing', '');
    try {
      const data = await callDownloadAPI(item.url, format);
      setQueueStatus(item.el, 'done', '✓ Selesai', data);
    } catch (err) {
      setQueueStatus(item.el, 'error', '✕ Gagal', null, err.message);
    }
    done++;
    const pct = Math.round((done / links.length) * 100);
    progressBar.style.width = pct + '%';
    progressText.textContent = done + ' / ' + links.length;
  });

  bulkRunning = false;
  document.getElementById('bulk-textarea').disabled = false;
  document.getElementById('bulk-download-btn').disabled = false;
  progressText.textContent = '✅ Selesai — ' + done + ' / ' + links.length;
}

async function runWithConcurrency(items, limit, fn) {
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const i = index++;
      await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

function buildQueueItem(url) {
  const el = document.createElement('div');
  el.className = 'queue-item status-waiting';
  const shortUrl = url.length > 52 ? url.slice(0, 50) + '…' : url;
  const platform = detectPlatformClient(url);
  const icon = platform === 'tiktok' ? '🎵' : platform === 'instagram' ? '📸' : '📘';
  el.innerHTML =
    '<span class="queue-icon">' + icon + '</span>' +
    '<span class="queue-url" title="' + esc(url) + '">' + esc(shortUrl) + '</span>' +
    '<span class="queue-status">Menunggu</span>';
  return el;
}

function setQueueStatus(el, status, label, data, errorMsg) {
  el.className = 'queue-item status-' + status;
  const statusEl = el.querySelector('.queue-status');

  const oldBtn = el.querySelector('.queue-dl-btn');
  if (oldBtn) oldBtn.remove();

  if (status === 'processing') {
    statusEl.innerHTML = '<span class="spin-icon">⟳</span> Memproses';
  } else {
    statusEl.textContent = label;
  }

  if (status === 'done' && data) {
    const a = document.createElement('a');
    a.href = data.download_url;
    a.download = data.filename || 'vidzap-video';
    a.target = '_blank';
    a.rel = 'noopener';
    a.className = 'queue-dl-btn';
    a.textContent = '⬇ Unduh';
    el.appendChild(a);
  }

  if (status === 'error' && errorMsg) {
    el.title = errorMsg;
  }
}

// ── API CALL ───────────────────────────────────────────
async function callDownloadAPI(url, format, platform) {
  platform = platform || detectPlatformClient(url);
  const response = await fetch('/api/download', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, format, platform })
  });
  const data = await response.json();
  if (!response.ok || data.error) throw new Error(data.error || 'Gagal memproses video.');
  return data;
}

// ── HELPERS ────────────────────────────────────────────
function detectPlatformClient(url) {
  if (/tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com/.test(url)) return 'tiktok';
  if (/instagram\.com/.test(url)) return 'instagram';
  if (/facebook\.com|fb\.watch/.test(url)) return 'facebook';
  return 'tiktok';
}

function isValidUrl(str) {
  try {
    const u = new URL(str);
    return ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com',
            'instagram.com', 'www.instagram.com',
            'facebook.com', 'www.facebook.com', 'fb.watch',
            'm.facebook.com'].some(d => u.hostname.includes(d));
  } catch { return false; }
}

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

// ── FAQ ACCORDION ──────────────────────────────────────
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// ── SCROLL REVEAL ──────────────────────────────────────
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.tool-card, .why-card, .step, .faq-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity .5s ease, transform .5s ease';
  observer.observe(el);
});
