import { state, saveAll } from './storage.js';
import { toast } from './utils.js';

const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const closeModalBtn = document.querySelector('.close-modal');

export function openModal(html) {
  if (!modal || !modalBody) return;
  modalBody.innerHTML = html;
  modal.classList.add('active');
}

export function closeModal() {
  if (!modal || !modalBody) return;
  modal.classList.remove('active');
  modalBody.innerHTML = '';
}

/* ==========================================
   FUNGSI MEMBUKA FORM MATERI (TAMBAH / EDIT)
   ========================================== */
export function openMateriModal(materiId = null) {
  const isEdit = materiId !== null;
  const materi = isEdit ? state.materiMeta.find(m => m.id === materiId) : null;
  
  // 🌟 FITUR BARU: Ambil nama mata kuliah dari Jadwal Kuliah
  const matkulDariJadwal = [];
  if (state.jadwalKuliah) {
    Object.values(state.jadwalKuliah).forEach(listMatkul => {
      listMatkul.forEach(mk => {
        if (mk.matkul && !matkulDariJadwal.includes(mk.matkul)) {
          matkulDariJadwal.push(mk.matkul);
        }
      });
    });
  }

  // Gabungkan dengan folder yang sudah ada di materi (jika ada yang manual)
  const existingFolders = [...new Set(state.materiMeta.map(m => m.folder).filter(Boolean))];
  const allFolders = [...new Set([...matkulDariJadwal, ...existingFolders])];
  const folderSuggestions = allFolders.map(f => `<option value="${f}">`).join('');

  const html = `
    <h3>${isEdit ? 'Edit Materi' : 'Tambah Materi Baru'}</h3>
    <form id="formMateri" class="modal-form">
      <label>Judul Materi</label>
      <input type="text" id="materiJudul" value="${isEdit ? materi.judul : ''}" required placeholder="Contoh: Modul 1 HTML">

      <label>Nama Folder / Mata Kuliah</label>
      <!-- Datalist otomatis mengambil dari Jadwal Kuliah -->
      <input type="text" id="materiFolder" list="folderList" value="${isEdit ? (materi.folder || '') : ''}" required placeholder="Pilih atau ketik mata kuliah...">
      <datalist id="folderList">${folderSuggestions}</datalist>
      <small style="font-size: 0.75rem; color: var(--text-light); margin-top: -8px; display: block;">*Pilihan di atas otomatis diambil dari Jadwal Kuliah Anda.</small>

      <label>Tanggal Materi</label>
      <input type="date" id="materiTanggal" value="${isEdit ? (materi.tanggal || '') : new Date().toISOString().split('T')[0]}" required>

      <label>Deskripsi Singkat</label>
      <textarea id="materiDeskripsi" placeholder="Opsional...">${isEdit ? (materi.deskripsi || '') : ''}</textarea>

      <label>File Materi (Opsional)</label>
      <label for="materiFile" class="file-input-wrapper" id="fileWrapper" style="cursor: pointer;">
        <i class="fas fa-cloud-upload-alt"></i>
        <p id="fileNameDisplay">${isEdit && materi.fileName ? materi.fileName : 'Klik di sini untuk pilih file'}</p>
        <input type="file" id="materiFile" accept=".pdf,image/*,.doc,.docx,.ppt,.pptx,.xls,.xlsx" style="display: none;">
      </label>

      <div class="modal-actions">
        <button type="button" class="btn-cancel" onclick="document.querySelector('.close-modal').click()">Batal</button>
        <button type="submit" class="btn-primary">${isEdit ? 'Simpan Perubahan' : 'Tambah Materi'}</button>
      </div>
    </form>
  `;

  openModal(html);

  const fileInput = document.getElementById('materiFile');
  const fileNameDisplay = document.getElementById('fileNameDisplay');
  const fileWrapper = document.getElementById('fileWrapper');

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        fileNameDisplay.textContent = file.name;
        fileNameDisplay.style.color = 'var(--teal-dark)';
        fileNameDisplay.style.fontWeight = 'bold';
        fileWrapper.style.borderColor = 'var(--teal)';
        fileWrapper.style.background = 'var(--teal-light)';
      }
    });
  }

  const form = document.getElementById('formMateri');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const judul = document.getElementById('materiJudul').value.trim();
    const folder = document.getElementById('materiFolder').value.trim();
    const tanggal = document.getElementById('materiTanggal').value;
    const deskripsi = document.getElementById('materiDeskripsi').value.trim();
    
    let finalFileName = isEdit ? materi.fileName : null;
    let oldFileNameToDelete = null;

    if (fileInput.files.length > 0) {
      const newFile = fileInput.files[0];
      finalFileName = newFile.name;
      if (isEdit && materi.fileName) oldFileNameToDelete = materi.fileName;

      const reader = new FileReader();
      reader.onload = (event) => {
        state.materiBlobCache[finalFileName] = event.target.result;
        if (oldFileNameToDelete) delete state.materiBlobCache[oldFileNameToDelete];
        saveMateriData(isEdit, materi, judul, folder, tanggal, deskripsi, finalFileName);
      };
      reader.readAsDataURL(newFile); 
      return; 
    }

    saveMateriData(isEdit, materi, judul, folder, tanggal, deskripsi, finalFileName);
  });

  function saveMateriData(isEdit, materi, judul, folder, tanggal, deskripsi, fileName) {
    if (isEdit) {
      materi.judul = judul;
      materi.folder = folder;
      materi.tanggal = tanggal;
      materi.deskripsi = deskripsi;
      materi.fileName = fileName;
      toast('Materi berhasil diperbarui');
    } else {
      state.materiMeta.push({
        id: Date.now(),
        judul, folder, tanggal, deskripsi, fileName
      });
      toast('Materi baru berhasil ditambahkan');
    }
    
    saveAll();
    closeModal();
    import('./materi.js').then(module => module.renderMateri());
  }
}

/* ==========================================
   POPUP KONFIRMASI HAPUS (BARU)
   ========================================== */
export function openDeletePopup(materiId, onConfirm) {
  const html = `
    <div class="logout-popup-card" style="padding: 10px;">
      <div class="logout-popup-icon" style="background: var(--coral-light); color: var(--coral-dark);">
        <i class="fas fa-trash-alt"></i>
      </div>
      <h3>Hapus Materi?</h3>
      <p>Materi beserta file yang di-upload akan dihapus secara permanen. Anda yakin?</p>
      <div class="logout-popup-actions">
        <button type="button" class="btn-cancel-logout" id="btnCancelDelete">Batal</button>
        <button type="button" class="btn-confirm-logout" id="btnConfirmDelete">Ya, Hapus</button>
      </div>
    </div>
  `;
  
  openModal(html);

  document.getElementById('btnCancelDelete').addEventListener('click', closeModal);
  document.getElementById('btnConfirmDelete').addEventListener('click', () => {
    closeModal();
    onConfirm(); // Jalankan fungsi hapus asli dari materi.js
  });
}
/* ==========================================
   FUNGSI MEMBUKA FORM CATATAN (TAMBAH / EDIT)
   ========================================== */
export function openCatatanModal(catatanId = null) {
  const isEdit = catatanId !== null;
  const catatan = isEdit ? state.catatanList.find(c => c.id === catatanId) : null;

  const html = `
    <h3>${isEdit ? 'Edit Catatan' : 'Tambah Catatan Baru'}</h3>
    <form id="formCatatan" class="modal-form">
      <label>Judul Catatan</label>
      <input type="text" id="catatanJudul" value="${isEdit ? catatan.judul : ''}" required placeholder="Contoh: Rumus Kalkulus">

      <label>Isi Catatan</label>
      <textarea id="catatanIsi" required placeholder="Tulis catatanmu di sini..." style="min-height: 150px;">${isEdit ? catatan.isi : ''}</textarea>

      <div class="modal-actions">
        <button type="button" class="btn-cancel" onclick="document.querySelector('.close-modal').click()">Batal</button>
        <button type="submit" class="btn-primary">${isEdit ? 'Simpan Perubahan' : 'Simpan Catatan'}</button>
      </div>
    </form>
  `;

  openModal(html);

  const form = document.getElementById('formCatatan');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const judul = document.getElementById('catatanJudul').value.trim();
    const isi = document.getElementById('catatanIsi').value.trim();

    if (isEdit) {
      catatan.judul = judul;
      catatan.isi = isi;
      toast('Catatan diperbarui');
    } else {
      state.catatanList.push({
        id: Date.now(),
        judul,
        isi
      });
      toast('Catatan baru ditambahkan');
    }

    saveAll();
    closeModal();
    
    // Render ulang catatan
    import('./catatan.js').then(module => module.renderCatatan());
  });
}

/* ==========================================
   POPUP BACA CATATAN (MEDIA PEMBELAJARAN)
   ========================================== */
export function openReadCatatanModal(catatanId) {
  const catatan = state.catatanList.find(c => c.id === catatanId);
  if (!catatan) return;

  const colors = ['var(--teal)', 'var(--amber)', 'var(--coral)', 'var(--purple)'];
  const color = colors[catatan.id % colors.length];

  const html = `
    <div style="padding: 10px 0;">
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px; border-bottom: 2px dashed var(--border); padding-bottom: 16px;">
        <div style="background: ${color}20; color: ${color}; width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
          <i class="fas fa-book-open"></i>
        </div>
        <div>
          <h3 style="margin: 0; font-size: 1.3rem; color: var(--text);">${catatan.judul}</h3>
          <span style="font-size: 0.8rem; color: var(--text-light);">Catatan Pembelajaran</span>
        </div>
      </div>
      
      <div style="font-size: 0.95rem; color: var(--text); line-height: 1.8; white-space: pre-wrap; max-height: 50vh; overflow-y: auto; padding-right: 8px;">
        ${catatan.isi}
      </div>

      <div class="modal-actions" style="margin-top: 24px;">
        <button type="button" class="btn-primary" style="width: 100%; justify-content: center;" onclick="document.querySelector('.close-modal').click()">
          <i class="fas fa-check"></i> Tutup Catatan
        </button>
      </div>
    </div>
  `;

  openModal(html);
}

/* ==========================================
   POPUP KONFIRMASI HAPUS CATATAN
   ========================================== */
export function openDeleteCatatanPopup(catatanId, onConfirm) {
  const html = `
    <div class="logout-popup-card" style="padding: 10px;">
      <div class="logout-popup-icon" style="background: var(--coral-light); color: var(--coral-dark);">
        <i class="fas fa-trash-alt"></i>
      </div>
      <h3>Hapus Catatan?</h3>
      <p>Catatan ini akan dihapus secara permanen. Anda yakin?</p>
      <div class="logout-popup-actions">
        <button type="button" class="btn-cancel-logout" id="btnCancelDelete">Batal</button>
        <button type="button" class="btn-confirm-logout" id="btnConfirmDelete">Ya, Hapus</button>
      </div>
    </div>
  `;
  
  openModal(html);

  document.getElementById('btnCancelDelete').addEventListener('click', closeModal);
  document.getElementById('btnConfirmDelete').addEventListener('click', () => {
    closeModal();
    onConfirm(); 
  });
}
export function initModalEvents() {
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}