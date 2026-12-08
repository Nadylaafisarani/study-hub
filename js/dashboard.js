import { state } from './storage.js';
import { toast } from './utils.js';

/* ============================================================
   HELPER: Hitung selisih hari yang akurat (tanpa pengaruh jam)
   ============================================================ */
function getDaysDiff(deadlineStr) {
  if (!deadlineStr) return null;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set ke awal hari ini

  const deadlineDate = new Date(deadlineStr);
  deadlineDate.setHours(0, 0, 0, 0); // Set ke awal hari deadline

  // Selisih dalam milidetik dibagi 1 hari
  const diffMs = deadlineDate.getTime() - today.getTime();
  return Math.round(diffMs / 86400000); 
}

/* ============================================================
   RENDER JADWAL HARI INI
   ============================================================ */
export function renderDashboardJadwal() {
  const dayName = new Date().toLocaleDateString('id-ID', { weekday: 'long' });
  const list = state.jadwalKuliah[dayName] || [];
  const el = document.getElementById('jadwalHariIniList');
  
  if (!el) return;
  
  el.innerHTML = !list.length
    ? `<li class="empty-state" style="border:none;padding:20px 0;">Tidak ada jadwal hari ini</li>`
    : list
        .slice()
        .sort((a, b) => a.jam.localeCompare(b.jam))
        .map((j) => `<li><span class="jam">${j.jam}</span> ${j.matkul}</li>`)
        .join('');
}

/* ============================================================
   RENDER DEADLINE TERDEKAT
   ============================================================ */
export function renderDashboardDeadline() {
  const sorted = state.tugasList
    .filter((t) => t.status !== 'Selesai')
    .map((t) => ({ ...t, diff: getDaysDiff(t.deadline) }))
    .filter((t) => t.diff !== null)
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 3);
    
  const el = document.getElementById('deadlineTerdekatList');
  if (!el) return;
  
  el.innerHTML = !sorted.length
    ? `<li class="empty-state" style="border:none;padding:20px 0;">Tidak ada deadline</li>`
    : sorted
        .map((t) => {
          let lbl = 'Hari ini';
          if (t.diff < 0) lbl = 'Terlambat';
          else if (t.diff === 0) lbl = 'Hari ini';
          else if (t.diff === 1) lbl = 'Besok';
          else lbl = `${t.diff} hari lagi`;
          
          return `<li><span class="badge-tugas">Tugas</span> ${t.judul} <span class="deadline-date">${lbl}</span></li>`;
        })
        .join('');
}

/* ============================================================
   UPDATE STATISTIK DASHBOARD
   ============================================================ */
export function updateDashboardStats() {
  const aktif = state.tugasList.filter((t) => t.status !== 'Selesai').length;
  
  // Hitung deadline dekat (0 - 7 hari ke depan)
  const dekat = state.tugasList.filter((t) => {
    if (t.status === 'Selesai') return false;
    const diff = getDaysDiff(t.deadline);
    return diff !== null && diff >= 0 && diff <= 7;
  }).length;
  
  let mk = 0;
  Object.values(state.jadwalKuliah).forEach((a) => (mk += a.length));
  
  const set = (id, v) => {
    const e = document.getElementById(id);
    if (e) e.textContent = v;
  };
  
  set('statMatkul', mk);
  set('totalTugas', aktif);
  set('totalDeadline', dekat);
}

/* ============================================================
   CEK REMINDER & NOTIFIKASI (≤ 2 Hari)
   ============================================================ */
let notifShownThisSession = false; // Pengaman agar tidak spam notifikasi

export function checkReminders() {
  const near = state.tugasList.filter((t) => {
    if (t.status === 'Selesai') return false;
    const diff = getDaysDiff(t.deadline);
    return diff !== null && diff >= 0 && diff <= 2;
  });

  const banner = document.getElementById('reminderBanner');
  const text = document.getElementById('reminderText');
  
  if (!banner || !text) return;

  if (near.length) {
    const names = near
      .map((t) => `"${t.judul}"`)
      .slice(0, 2)
      .join(', ');
      
    text.textContent = `⚠️ ${near.length} tugas mendekati deadline (≤2 hari): ${names}${
      near.length > 2 ? ' dan lainnya' : ''
    }`;
    banner.style.display = 'flex';
  } else {
    banner.style.display = 'none';
  }

  // Notifikasi Browser
  if (!notifShownThisSession && 'Notification' in window && Notification.permission === 'granted' && near.length) {
    const body = near.map((t) => `• ${t.judul} (${t.deadline})`).join('\n');
    new Notification('StudyHub · Deadline ≤2 hari', { body, tag: 'studyhub-deadline' });
    notifShownThisSession = true; // Kunci agar tidak muncul lagi di sesi ini
  }
}

/* ============================================================
   EVENT LISTENER UNTUK REMINDER & NOTIFIKASI
   ============================================================ */
export function initReminderEvents() {
  const dismissBtn = document.getElementById('dismissReminder');
  const notifBtn = document.getElementById('notifBtn');

  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      const banner = document.getElementById('reminderBanner');
      if (banner) banner.style.display = 'none';
    });
  }

  if (notifBtn) {
    notifBtn.addEventListener('click', async () => {
      if (!('Notification' in window)) {
        toast('Browser tidak mendukung notifikasi', 'warn');
        return;
      }
      if (Notification.permission === 'granted') {
        toast('Notifikasi sudah aktif ✓');
        return;
      }
      const p = await Notification.requestPermission();
      if (p === 'granted') {
        toast('Notifikasi diaktifkan ✓');
        notifBtn.classList.add('active');
        
        // Reset status agar saat diizinkan, notifikasi bisa langsung muncul
        notifShownThisSession = false; 
        checkReminders(); 
      } else {
        toast('Notifikasi ditolak', 'warn');
      }
    });

    if ('Notification' in window && Notification.permission === 'granted') {
      notifBtn.classList.add('active');
    }
  }
}