import { initStateForUser, getCurrentSession } from './storage.js';
import { initNavigation, showPage } from './navigation.js';
import { initModalEvents } from './modal.js';
import {
  renderDashboardJadwal,
  renderDashboardDeadline,
  updateDashboardStats,
  checkReminders,
  initReminderEvents,
} from './dashboard.js';
import { renderJadwal, initJadwalEvents } from './jadwal.js';
import { renderMateri, initMateriEvents } from './materi.js';
import { renderTugas, initTugasEvents } from './tugas.js';
import { renderCatatan, initCatatanEvents } from './catatan.js';
import { initAuth } from './auth.js';

/* ============ RENDER APLIKASI UTAMA SETELAH LOGIN ============ */
function renderAppForActiveUser() {
  const session = getCurrentSession();
  if (!session) return;

  initStateForUser();
  showPage('dashboard');
  renderJadwal();
  renderMateri();
  renderTugas();
  renderCatatan();
  renderDashboardJadwal();
  renderDashboardDeadline();
  updateDashboardStats();
  
  // 🌟 Panggil pengecekan notifikasi tepat setelah aplikasi dimuat
  checkReminders(); 
}

/* ============ INISIALISASI SELURUH MODUL ============ */
function bootstrap() {
  initNavigation();
  initModalEvents();
  initReminderEvents(); // Mengatur tombol lonceng notifikasi
  initJadwalEvents();
  initMateriEvents();
  initTugasEvents();
  initCatatanEvents();
  initAuth(renderAppForActiveUser);
}

bootstrap();