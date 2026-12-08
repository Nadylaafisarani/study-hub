import { state, saveAll } from './storage.js';
import { toast } from './utils.js';
import { openMateriModal, openDeletePopup } from './modal.js'; // Tambahkan openDeletePopup

export function renderMateri() {
  const container = document.getElementById('materiList') || document.getElementById('materiGrid');
  if (!container) return;

  if (state.materiMeta.length === 0) {
    container.innerHTML = `<div class="empty-state">Belum ada materi kuliah. Silakan tambah materi.</div>`;
    return;
  }

  // 1. Kelompokkan berdasarkan Folder
  const grouped = {};
  state.materiMeta.forEach(m => {
    const folderName = m.folder || 'Umum';
    if (!grouped[folderName]) grouped[folderName] = [];
    grouped[folderName].push(m);
  });

  let html = '';
  
  for (const [folder, items] of Object.entries(grouped)) {
    items.sort((a, b) => new Date(b.tanggal || 0) - new Date(a.tanggal || 0));

    html += `
      <div class="folder-group">
        <div class="folder-header">
          <div class="folder-icon"><i class="fas fa-folder-open"></i></div>
          <div>
            <h3>${folder}</h3>
            <span>${items.length} Materi</span>
          </div>
        </div>

        <div class="accordion-list">
    `;

    items.forEach(m => {
      const dateFormatted = m.tanggal 
        ? new Date(m.tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })
        : 'Tanpa Tanggal';

      const hasFile = m.fileName && state.materiBlobCache[m.fileName];

      html += `
        <div class="accordion-item" data-id="${m.id}">
          <div class="accordion-header">
            <div class="acc-title">
              <i class="fas fa-file-alt" style="color: var(--teal);"></i>
              <div>
                <h4>${m.judul}</h4>
                <div class="acc-meta">
                  <i class="far fa-calendar-alt"></i> ${dateFormatted}
                </div>
              </div>
            </div>
            <i class="fas fa-chevron-down acc-icon"></i>
          </div>

          <div class="accordion-body">
            <p>${m.deskripsi || 'Tidak ada deskripsi.'}</p>
            
            ${hasFile 
              ? `<a href="#" class="pdf-link btn-buka-materi" data-file="${m.fileName}">
                  <i class="fas fa-file-pdf"></i> Buka File
                 </a>` 
              : `<span class="pdf-badge" style="background: #f3f4f6; color: #6b7280;">Tanpa File</span>`
            }

            <div class="card-actions" style="margin-top: 15px;">
              <button class="btn-edit-materi" data-id="${m.id}"><i class="fas fa-edit"></i> Edit</button>
              <button class="btn-hapus-materi" data-id="${m.id}"><i class="fas fa-trash"></i> Hapus</button>
            </div>
          </div>
        </div>
      `;
    });

    html += `</div></div>`;
  }

  container.innerHTML = html;
}

export function initMateriEvents() {
  const btnTambah = document.getElementById('btnTambahMateri');
  if (btnTambah) btnTambah.addEventListener('click', () => openMateriModal());

  document.addEventListener('click', (e) => {
    // 1. Buka/Tutup Accordion
    const accHeader = e.target.closest('.accordion-header');
    if (accHeader) {
      accHeader.parentElement.classList.toggle('active');
      return;
    }

    // 2. Edit
    const editBtn = e.target.closest('.btn-edit-materi');
    if (editBtn) {
      openMateriModal(parseInt(editBtn.dataset.id));
      return;
    }

    // 3. Hapus (Memanggil Popup Konfirmasi)
    const deleteBtn = e.target.closest('.btn-hapus-materi');
    if (deleteBtn) {
      const id = parseInt(deleteBtn.dataset.id);
      const materi = state.materiMeta.find(m => m.id === id);
      
      // Memanggil openDeletePopup dari modal.js
      openDeletePopup(id, () => {
        // Ini dijalankan HANYA JIKA user mengklik "Ya, Hapus" di popup
        state.materiMeta = state.materiMeta.filter(m => m.id !== id);
        if (materi && materi.fileName && state.materiBlobCache[materi.fileName]) {
          delete state.materiBlobCache[materi.fileName];
        }
        saveAll();
        renderMateri();
        toast('Materi berhasil dihapus');
      });
      return;
    }

    // 4. Buka File
    const openBtn = e.target.closest('.btn-buka-materi');
    if (openBtn) {
      e.preventDefault();
      const fileData = state.materiBlobCache[openBtn.dataset.file];
      if (!fileData) return toast('File tidak ditemukan', 'warn');

      const newTab = window.open();
      if (newTab) {
        newTab.document.write(`<iframe src="${fileData}" frameborder="0" style="border:0; width:100%; height:100%;" allowfullscreen></iframe>`);
        newTab.document.title = openBtn.dataset.file;
      }
      return;
    }
  });
}