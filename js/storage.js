const BASE_STORAGE_KEY = 'studyhub_v2';
const USERS_KEY = 'studyhub_users_v1';
const SESSION_KEY = 'studyhub_session_v1';

export const DEFAULT_JADWAL = {
  Senin: [
    { id: 1, matkul: 'Pemrograman Web', jam: '08:00 - 09:40', ruang: 'Lab 3' },
    { id: 2, matkul: 'Basis Data', jam: '10:00 - 11:40', ruang: 'R. 201' },
  ],
  Selasa: [{ id: 3, matkul: 'Jaringan Komputer', jam: '13:00 - 14:40', ruang: 'Lab 1' }],
  Rabu: [{ id: 4, matkul: 'Algoritma', jam: '08:00 - 09:40', ruang: 'R. 105' }],
};

export const DEFAULT_MATERI = [
  { 
    id: 1, 
    judul: 'Modul 1 - HTML & CSS', 
    deskripsi: 'Dasar-dasar styling', 
    folder: 'Pemrograman Web',
    tanggal: '2026-11-16',
    fileName: null 
  },
  { 
    id: 2, 
    judul: 'Normalisasi Database', 
    deskripsi: '1NF, 2NF, 3NF', 
    folder: 'Basis Data',
    tanggal: '2026-11-15',
    fileName: null 
  },
];

export const DEFAULT_TUGAS = [
  { id: 1, judul: 'Laporan Basis Data', matkul: 'Basis Data', deadline: '2026-11-04', status: 'Belum' },
  { id: 2, judul: 'Web Portofolio', matkul: 'Pemrograman Web', deadline: '2026-11-06', status: 'Belum' },
  { id: 3, judul: 'Tugas Jaringan', matkul: 'Jaringan Komputer', deadline: '2026-11-03', status: 'Selesai' },
];

export const DEFAULT_CATATAN = [
  { id: 1, judul: 'Rumus Basis Data', isi: 'Relasi, join, normalisasi' },
  { id: 2, judul: 'Catatan Jaringan', isi: 'IP address, subnetting' },
];

export const state = {
  jadwalKuliah: {},
  materiMeta: [],
  tugasList: [],
  catatanList: [],
  materiBlobCache: {}, // Menyimpan file Base64
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function safeJSONParse(raw, fallback = null) {
  if (!raw || raw === 'null' || raw === 'undefined') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/* ============ AUTH STORAGE ============ */
export function getUsers() {
  try {
    const parsed = safeJSONParse(localStorage.getItem(USERS_KEY), []);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (e) {
    console.warn('Gagal simpan user:', e);
  }
}

export function getCurrentSession() {
  try {
    const parsed = safeJSONParse(localStorage.getItem(SESSION_KEY), null);
    if (!parsed || typeof parsed !== 'object' || !parsed.username) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setCurrentSession(user) {
  try {
    if (user && user.username) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch (e) {
    console.warn('Gagal simpan sesi:', e);
  }
}

/* ============ APP DATA STORAGE ============ */
function getActiveStorageKey() {
  const user = getCurrentSession();
  return user && user.username ? `${BASE_STORAGE_KEY}_${user.username}` : BASE_STORAGE_KEY;
}

export function saveAll() {
  try {
    const key = getActiveStorageKey();
    localStorage.setItem(
      key,
      JSON.stringify({
        jadwalKuliah: state.jadwalKuliah,
        materiMeta: state.materiMeta,
        tugasList: state.tugasList,
        catatanList: state.catatanList,
        materiBlobCache: state.materiBlobCache,
      })
    );
  } catch (e) {
    console.warn('Gagal simpan:', e);
  }
}

export function loadAll() {
  try {
    const key = getActiveStorageKey();
    let raw = localStorage.getItem(key);
    if (!raw && key !== BASE_STORAGE_KEY) {
      raw = localStorage.getItem(BASE_STORAGE_KEY);
    }
    return safeJSONParse(raw, null);
  } catch {
    return null;
  }
}

export function initStateForUser() {
  const saved = loadAll();
  if (saved) {
    state.jadwalKuliah = saved.jadwalKuliah || clone(DEFAULT_JADWAL);
    state.materiMeta = saved.materiMeta || clone(DEFAULT_MATERI);
    state.tugasList = saved.tugasList || clone(DEFAULT_TUGAS);
    state.catatanList = saved.catatanList || clone(DEFAULT_CATATAN);
    state.materiBlobCache = saved.materiBlobCache || {};
  } else {
    state.jadwalKuliah = clone(DEFAULT_JADWAL);
    state.materiMeta = clone(DEFAULT_MATERI);
    state.tugasList = clone(DEFAULT_TUGAS);
    state.catatanList = clone(DEFAULT_CATATAN);
    state.materiBlobCache = {};
    saveAll();
  }
}