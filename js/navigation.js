/* ============ NAVIGASI & HEADER ============ */
const navItems = document.querySelectorAll('.nav-item');
const sections = {
  dashboard: document.getElementById('dashboard'),
  jadwal: document.getElementById('jadwal'),
  materi: document.getElementById('materi'),
  tugas: document.getElementById('tugas'),
  catatan: document.getElementById('catatan'),
};

function setSidebarOpen(isOpen) {
  const sidebar = document.querySelector('.sidebar');
  const menuIcon = document.querySelector('#menuToggle i');
  if (sidebar) sidebar.classList.toggle('open', isOpen);
  if (menuIcon) {
    menuIcon.className = isOpen ? 'fas fa-times' : 'fas fa-bars';
  }
}

export function showPage(id) {
  Object.values(sections).forEach((s) => s && s.classList.remove('active'));
  if (sections[id]) sections[id].classList.add('active');
  navItems.forEach((b) => b.classList.toggle('active', b.dataset.page === id));
  setSidebarOpen(false);
}

export function initNavigation() {
  navItems.forEach((b) => {
    b.addEventListener('click', () => showPage(b.dataset.page));
  });

  const menuToggle = document.getElementById('menuToggle');
  const sidebarClose = document.getElementById('sidebarClose');
  const sidebar = document.querySelector('.sidebar');

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = sidebar ? !sidebar.classList.contains('open') : false;
      setSidebarOpen(isOpen);
    });
  }

  if (sidebarClose) {
    sidebarClose.addEventListener('click', () => setSidebarOpen(false));
  }

  document.addEventListener('click', (e) => {
    if (
      sidebar &&
      sidebar.classList.contains('open') &&
      !sidebar.contains(e.target) &&
      menuToggle &&
      !menuToggle.contains(e.target)
    ) {
      setSidebarOpen(false);
    }
  });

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