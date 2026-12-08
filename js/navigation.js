/* ============ NAVIGASI & HEADER ============ */
const navItems = document.querySelectorAll('.nav-item');
const sections = {
  dashboard: document.getElementById('dashboard'),
  jadwal: document.getElementById('jadwal'),
  materi: document.getElementById('materi'),
  tugas: document.getElementById('tugas'),
  catatan: document.getElementById('catatan'),
};

export function showPage(id) {
  Object.values(sections).forEach((s) => s && s.classList.remove('active'));
  if (sections[id]) sections[id].classList.add('active');
  navItems.forEach((b) => b.classList.toggle('active', b.dataset.page === id));
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) sidebar.classList.remove('open');
}

export function initNavigation() {
  navItems.forEach((b) => {
    b.addEventListener('click', () => showPage(b.dataset.page));
  });

  const menuToggle = document.getElementById('menuToggle');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const sidebar = document.querySelector('.sidebar');
      if (sidebar) sidebar.classList.toggle('open');
    });
  }

  const currentDateEl = document.getElementById('currentDate');
  if (currentDateEl) {
    currentDateEl.textContent = new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
}