import { state, saveAll } from './storage.js';
import { generateId, toast } from './utils.js';
import { openModal, closeModal } from './modal.js';
import { renderDashboardJadwal, updateDashboardStats } from './dashboard.js';

export const HARI_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export function renderJadwal() {
  const c = document.getElementById('jadwalGrouped');
  if (!c) return;
  const ada = HARI_ORDER.filter((h) => (state.jadwalKuliah[h] || []).length > 0);
  if (!ada.length) {
    c.innerHTML = `<div class="empty-state card">Belum ada jadwal kuliah.</div>`;
    return;
  }
  c.innerHTML = ada
    .map((hari) => {
      const items = state.jadwalKuliah[hari].slice().sort((a, b) => a.jam.localeCompare(b.jam));
      return `<div class="hari-card">
      <div class="hari-header ${hari.toLowerCase()}"><span>${hari}</span><span class="count-badge">${items.length} MK</span></div>
      <div class="hari-body">${items
        .map(
          (m) => `
        <div class="matkul-item">
          <div class="matkul-dot"></div>
          <div class="matkul-info"><strong>${m.matkul}</strong><small>${m.jam} · ${m.ruang}</small></div>
          <button class="hapus-matkul" data-hari="${hari}" data-id="${m.id}"><i class="fas fa-times"></i></button>
        </div>`
        )
        .join('')}
      </div></div>`;
    })
    .join('');

  c.querySelectorAll('.hapus-matkul').forEach((b) =>
    b.addEventListener('click', () => {
      const h = b.dataset.hari;
      const id = Number(b.dataset.id);
      state.jadwalKuliah[h] = state.jadwalKuliah[h].filter((m) => m.id !== id);
      if (!state.jadwalKuliah[h].length) delete state.jadwalKuliah[h];
      saveAll();
      renderJadwal();
      renderDashboardJadwal();
      updateDashboardStats();
      toast('Jadwal dihapus');
    })
  );
}

export function initJadwalEvents() {
  const btn = document.getElementById('tambahJadwalBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    openModal(`
      <h3>Tambah Jadwal</h3>
      <form class="modal-form" id="formJadwal">
        <label>Hari</label>
        <select id="formHari" required>
          <option value="">Pilih Hari</option>
          ${HARI_ORDER.map((h) => `<option>${h}</option>`).join('')}
        </select>
        <label>Mata Kuliah</label>
        <input type="text" id="formMatkul" placeholder="cth: Pemrograman Web" required>
        <label>Jam</label>
        <input type="text" id="formJam" placeholder="cth: 08:00 - 09:40" required>
        <label>Ruang</label>
        <input type="text" id="formRuang" placeholder="cth: Lab 3" required>
        <button type="submit" class="btn-primary" style="margin-top:8px;">Simpan</button>
      </form>`);

    document.getElementById('formJadwal').addEventListener('submit', (e) => {
      e.preventDefault();
      const hari = document.getElementById('formHari').value;
      const matkul = document.getElementById('formMatkul').value.trim();
      const jam = document.getElementById('formJam').value.trim();
      const ruang = document.getElementById('formRuang').value.trim();
      if (!hari || !matkul || !jam || !ruang) return;
      if (!state.jadwalKuliah[hari]) state.jadwalKuliah[hari] = [];
      state.jadwalKuliah[hari].push({ id: generateId(), matkul, jam, ruang });
      saveAll();
      renderJadwal();
      renderDashboardJadwal();
      updateDashboardStats();
      closeModal();
      toast('Jadwal ditambahkan ✓');
    });
  });
}