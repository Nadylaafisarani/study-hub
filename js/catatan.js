import { state, saveAll } from './storage.js';
import { toast } from './utils.js';
import { openCatatanModal, openReadCatatanModal, openDeleteCatatanPopup } from './modal.js';

/* ============================================================
   RENDER CATATAN
   ============================================================ */
export function renderCatatan() {
  const container = document.getElementById('catatanList');
  if (!container) return;

  const searchInput = document.getElementById('searchCatatan');
  const keyword = searchInput ? searchInput.value.toLowerCase() : '';

  let filtered = state.catatanList;
  if (keyword) {
    filtered = filtered.filter(c => 
      (c.judul && c.judul.toLowerCase().includes(keyword)) || 
      (c.isi && c.isi.toLowerCase().includes(keyword))
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state" style="grid-column: 1/-1;">Tidak ada catatan ditemukan.</div>`;
    return;
  }

  let html = '';
  
  filtered.forEach((c) => {
    const colors = ['var(--teal)', 'var(--amber)', 'var(--coral)', 'var(--purple)'];
    const color = colors[c.id % colors.length];

    html += `
      <div class="grid-card">
        
        <!-- Garis warna di atas kartu -->
        <div class="card-accent-line" style="background: ${color};"></div>
        
        <!-- Teks Catatan -->
        <h4 style="font-size: 1.1rem; color: var(--text); display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
          <i class="fas fa-sticky-note" style="color: ${color};"></i> ${c.judul}
        </h4>
        
        <p style="font-size: 0.92rem; color: var(--text-light); white-space: pre-wrap; line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
          ${c.isi}
        </p>
        
        <!-- Tombol Aksi: Baca, Edit, Hapus -->
        <div class="card-actions">
          <button class="btn-read-catatan" data-id="${c.id}">
            <i class="fas fa-eye"></i> Baca
          </button>
          <button class="btn-edit-catatan" data-id="${c.id}">
            <i class="fas fa-edit"></i> Edit
          </button>
          <button class="btn-hapus-catatan" data-id="${c.id}">
            <i class="fas fa-trash"></i> Hapus
          </button>
        </div>
        
      </div>
    `;
  });

  container.innerHTML = html;
}

/* ============================================================
   EVENT LISTENER
   ============================================================ */
export function initCatatanEvents() {
  const btnTambah = document.getElementById('btnTambahCatatan');
  const searchInput = document.getElementById('searchCatatan');

  if (btnTambah) btnTambah.addEventListener('click', () => openCatatanModal());
  if (searchInput) searchInput.addEventListener('input', renderCatatan);

  document.addEventListener('click', (e) => {
    // 1. BUKA DETAIL (Baca)
    const readBtn = e.target.closest('.btn-read-catatan');
    if (readBtn) {
      openReadCatatanModal(parseInt(readBtn.dataset.id));
      return;
    }

    // 2. EDIT
    const editBtn = e.target.closest('.btn-edit-catatan');
    if (editBtn) {
      openCatatanModal(parseInt(editBtn.dataset.id));
      return;
    }

    // 3. HAPUS
    const deleteBtn = e.target.closest('.btn-hapus-catatan');
    if (deleteBtn) {
      const id = parseInt(deleteBtn.dataset.id);
      openDeleteCatatanPopup(id, () => {
        state.catatanList = state.catatanList.filter(c => c.id !== id);
        saveAll();
        renderCatatan();
        toast('Catatan berhasil dihapus');
      });
      return;
    }
  });
}