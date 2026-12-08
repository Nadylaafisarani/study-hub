import { state, saveAll } from './storage.js';
import { generateId, toast } from './utils.js';
import { openModal, closeModal } from './modal.js';
import { updateDashboardStats, renderDashboardDeadline, checkReminders } from './dashboard.js';

export function renderTugas() {
  const c = document.getElementById('tugasList');
  if (!c) return;
  if (!state.tugasList.length) {
    c.innerHTML = `<div class="empty-state card">Belum ada tugas.</div>`;
    return;
  }
  c.innerHTML = state.tugasList
    .map((t) => {
      const d = new Date(t.deadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const diff = Math.ceil((d - today) / 86400000);
      let lbl = t.deadline;
      if (diff === 0) lbl = 'Hari ini';
      else if (diff === 1) lbl = 'Besok';
      else if (diff > 1 && diff <= 7) lbl = `${diff} hari lagi`;
      else if (diff < 0) lbl = 'Terlambat';
      const done = t.status === 'Selesai';
      return `<div class="task-item ${done ? 'selesai' : ''}">
      <div class="task-info">
        <h4 class="${done ? 'selesai' : ''}">${t.judul}</h4>
        <div class="task-meta">
          <span><i class="fas fa-book"></i> ${t.matkul}</span>
          <span><i class="far fa-calendar-alt"></i> ${lbl}</span>
          <span class="${done ? 'status-selesai' : 'status-belum'}"><i class="fas fa-circle" style="font-size:0.5rem"></i> ${t.status}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="toggle-status" data-id="${t.id}"><i class="fas fa-check-circle"></i></button>
        <button class="hapus-tugas" data-id="${t.id}"><i class="fas fa-trash-alt"></i></button>
      </div>
    </div>`;
    })
    .join('');

  c.querySelectorAll('.toggle-status').forEach((b) =>
    b.addEventListener('click', () => {
      const t = state.tugasList.find((x) => x.id === Number(b.dataset.id));
      if (t) t.status = t.status === 'Selesai' ? 'Belum' : 'Selesai';
      saveAll();
      renderTugas();
      updateDashboardStats();
      renderDashboardDeadline();
      checkReminders();
    })
  );

  c.querySelectorAll('.hapus-tugas').forEach((b) =>
    b.addEventListener('click', () => {
      state.tugasList = state.tugasList.filter((x) => x.id !== Number(b.dataset.id));
      saveAll();
      renderTugas();
      updateDashboardStats();
      renderDashboardDeadline();
      checkReminders();
      toast('Tugas dihapus');
    })
  );
}

export function initTugasEvents() {
  const btn = document.getElementById('tambahTugasBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    openModal(`
      <h3>Tambah Tugas</h3>
      <form class="modal-form" id="formTugas">
        <label>Judul Tugas</label>
        <input type="text" id="formJudulTugas" placeholder="cth: Laporan Basis Data" required>
        <label>Mata Kuliah</label>
        <input type="text" id="formMatkulTugas" placeholder="cth: Basis Data" required>
        <label>Deadline</label>
        <input type="date" id="formDeadlineTugas" required>
        <button type="submit" class="btn-primary" style="margin-top:8px;">Simpan</button>
      </form>`);

    document.getElementById('formTugas').addEventListener('submit', (e) => {
      e.preventDefault();
      const judul = document.getElementById('formJudulTugas').value.trim();
      const matkul = document.getElementById('formMatkulTugas').value.trim();
      const deadline = document.getElementById('formDeadlineTugas').value;
      if (!judul || !matkul || !deadline) return;
      state.tugasList.push({ id: generateId(), judul, matkul, deadline, status: 'Belum' });
      saveAll();
      renderTugas();
      updateDashboardStats();
      renderDashboardDeadline();
      checkReminders();
      closeModal();
      toast('Tugas ditambahkan ✓');
    });
  });
}