export function generateId() {
  return Math.floor(Date.now() + Math.random() * 100000);
}

export function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = `toast show ${type}`;
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2600);
}

export function showLoading(title = 'Memproses...', subtitle = 'Mohon tunggu sebentar ✨', duration = 1200) {
  return new Promise((resolve) => {
    const overlay = document.getElementById('loadingOverlay');
    const titleEl = document.getElementById('loadingTitle');
    const subEl = document.getElementById('loadingSubtitle');

    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = subtitle;
    if (overlay) overlay.classList.add('active');

    setTimeout(() => {
      if (overlay) overlay.classList.remove('active');
      resolve();
    }, duration);
  });
}