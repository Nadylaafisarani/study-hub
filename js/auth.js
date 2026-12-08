import { getUsers, saveUsers, getCurrentSession, setCurrentSession, state } from './storage.js';
import { toast, showLoading } from './utils.js';

export function initAuth(onAuthSuccess) {
  const authWrapper = document.getElementById('authWrapper');
  const appContainer = document.getElementById('appContainer');

  const tabLoginBtn = document.getElementById('tabLoginBtn');
  const tabRegisterBtn = document.getElementById('tabRegisterBtn');
  const goToRegister = document.getElementById('goToRegister');
  const goToLogin = document.getElementById('goToLogin');

  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginPasswordInput = document.getElementById('loginPassword');
  const regPasswordInput = document.getElementById('regPassword');
  const loginPasswordWarning = document.getElementById('loginPasswordWarning');
  const regPasswordWarning = document.getElementById('regPasswordWarning');

  const DEFAULT_PW_HINT =
    'Minimal 6 karakter, kombinasi huruf kecil, huruf besar, angka, dan simbol.';

  function validatePassword(password) {
    const missing = [];
    if (password.length < 6) missing.push('minimal 6 karakter');
    if (!/[a-z]/.test(password)) missing.push('huruf kecil');
    if (!/[A-Z]/.test(password)) missing.push('huruf besar');
    if (!/[0-9]/.test(password)) missing.push('angka');
    if (!/[^A-Za-z0-9\s]/.test(password)) missing.push('simbol');
    return { valid: missing.length === 0, missing };
  }

  function updatePasswordWarning(inputEl, warningEl, forceShow = false) {
    if (!inputEl || !warningEl) return { valid: true, missing: [] };
    const value = inputEl.value;

    if (!value && !forceShow) {
      warningEl.textContent = DEFAULT_PW_HINT;
      warningEl.classList.remove('invalid', 'valid');
      return { valid: false, missing: [] };
    }

    const result = validatePassword(value);
    if (result.valid) {
      warningEl.textContent = '✓ Kata sandi memenuhi syarat keamanan.';
      warningEl.classList.remove('invalid');
      warningEl.classList.add('valid');
    } else {
      warningEl.textContent = `⚠ Kata sandi belum sesuai: wajib ${result.missing.join(', ')}.`;
      warningEl.classList.remove('valid');
      warningEl.classList.add('invalid');
    }
    return result;
  }

  if (loginPasswordInput && loginPasswordWarning) {
    loginPasswordInput.addEventListener('input', () =>
      updatePasswordWarning(loginPasswordInput, loginPasswordWarning)
    );
  }
  if (regPasswordInput && regPasswordWarning) {
    regPasswordInput.addEventListener('input', () =>
      updatePasswordWarning(regPasswordInput, regPasswordWarning)
    );
  }

  const logoutBtn = document.getElementById('logoutBtn');
  const logoutPopup = document.getElementById('logoutPopup');
  const cancelLogoutBtn = document.getElementById('cancelLogoutBtn');
  const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');

  function switchAuthTab(mode) {
    const isLogin = mode === 'login';
    tabLoginBtn.classList.toggle('active', isLogin);
    tabRegisterBtn.classList.toggle('active', !isLogin);
    loginForm.classList.toggle('active', isLogin);
    registerForm.classList.toggle('active', !isLogin);
  }

  tabLoginBtn.addEventListener('click', () => switchAuthTab('login'));
  tabRegisterBtn.addEventListener('click', () => switchAuthTab('register'));
  goToRegister.addEventListener('click', (e) => {
    e.preventDefault();
    switchAuthTab('register');
  });
  goToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    switchAuthTab('login');
  });

  document.querySelectorAll('.toggle-pw').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      const icon = btn.querySelector('i');
      if (!input) return;
      if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'far fa-eye-slash';
      } else {
        input.type = 'password';
        icon.className = 'far fa-eye';
      }
    });
  });

  function updateProfileUI(user) {
    const name = user.name || user.username || 'Mahasiswa';
    const initial = name.trim().charAt(0).toUpperCase() || 'M';
    const avatarEl = document.getElementById('userAvatar');
    const sidebarNameEl = document.getElementById('sidebarUserName');
    const greetingNameEl = document.getElementById('greetingUserName');

    if (avatarEl) avatarEl.textContent = initial;
    if (sidebarNameEl) sidebarNameEl.textContent = name;
    if (greetingNameEl) greetingNameEl.textContent = name;
  }

  // ============================================================
  // FUNGSI POPUP PERINGATAN DEADLINE (MERAH & ANIMASI)
  // ============================================================
  function showDeadlineWarning(tugasList) {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    
    // Jika elemen modal tidak ada, batalkan
    if (!modal || !modalBody) return;

    // Buat list HTML untuk tugas-tugas yang mepet
    const tugasHTML = tugasList.map(t => {
      const dateFormatted = new Date(t.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      return `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px dashed #fca5a5;">
          <span style="font-weight: 600; color: #7f1d1d;">${t.judul}</span>
          <span style="font-size: 0.8rem; background: #fecaca; color: #991b1b; padding: 4px 10px; border-radius: 20px; font-weight: 700;">${dateFormatted}</span>
        </div>
      `;
    }).join('');

    const html = `
      <div style="text-align: center; padding: 10px;">
        <div style="width: 70px; height: 70px; border-radius: 50%; background: #fee2e2; color: #ef4444; display: flex; align-items: center; justify-content: center; font-size: 2rem; margin: 0 auto 16px; animation: pulseRed 1.5s infinite;">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <h3 style="color: #991b1b; font-size: 1.4rem; margin-bottom: 8px;">Peringatan Deadline!</h3>
        <p style="color: #7f1d1d; font-size: 0.9rem; margin-bottom: 20px;">
          Kamu memiliki <strong>${tugasList.length} tugas</strong> yang harus segera diselesaikan (≤ 2 hari lagi).
        </p>
        
        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 0 16px; margin-bottom: 24px; text-align: left;">
          ${tugasHTML}
        </div>

        <button type="button" class="btn-confirm-logout" style="width: 100%; border-radius: 12px; padding: 12px; font-size: 0.95rem;" onclick="document.querySelector('.close-modal').click()">
          Oke, Saya Mengerti
        </button>
      </div>
    `;

    // Tampilkan popup menggunakan modal yang sudah ada
    modalBody.innerHTML = html;
    modal.classList.add('active');
  }

  // Cek deadline setelah login
  function cekDeadlineLogin() {
    if (!state.tugasList || state.tugasList.length === 0) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tugasMepet = state.tugasList.filter((t) => {
      if (t.status === 'Selesai') return false;
      const d = new Date(t.deadline);
      d.setHours(0, 0, 0, 0);
      const diff = Math.round((d - today) / 86400000);
      return diff >= 0 && diff <= 2;
    });

    if (tugasMepet.length > 0) {
      showDeadlineWarning(tugasMepet);
    }
  }

  function enterApp(user) {
    if (!user) return;

    updateProfileUI(user);
    authWrapper.style.display = 'none';
    appContainer.style.display = 'flex';

    if (typeof onAuthSuccess === 'function') onAuthSuccess();

    // Tampilkan popup setelah jeda sebentar agar transisi aplikasi selesai
    setTimeout(() => {
      cekDeadlineLogin();
    }, 1200); 
  }

  // ============================================================
  // CEK SESI AKTIF SAAT HALAMAN DIMUAT (REFRESH)
  // ============================================================
  const existingSession = getCurrentSession();
  if (existingSession && existingSession.username) {
    const users = getUsers();
    const validUser = users.find((u) => u.username === existingSession.username);

    if (validUser) {
      enterApp(existingSession);
    } else {
      setCurrentSession(null);
      authWrapper.style.display = 'flex';
      appContainer.style.display = 'none';
      switchAuthTab('login');
    }
  } else {
    authWrapper.style.display = 'flex';
    appContainer.style.display = 'none';
    switchAuthTab('login');
  }

  // ============================================================
  // PROSES REGISTER
  // ============================================================
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const username = document.getElementById('regUsername').value.trim().toLowerCase();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const password = document.getElementById('regPassword').value;

    if (!name || !username || !email || !password) {
      toast('Lengkapi semua kolom pendaftaran', 'warn');
      return;
    }

    const pwCheck = updatePasswordWarning(regPasswordInput, regPasswordWarning, true);
    if (!pwCheck.valid) {
      toast(`Kata sandi wajib ${pwCheck.missing.join(', ')}!`, 'warn');
      if (regPasswordInput) regPasswordInput.focus();
      return;
    }

    const users = getUsers();
    if (users.some((u) => u.username === username)) {
      toast('Username sudah digunakan!', 'warn');
      return;
    }
    if (users.some((u) => u.email === email)) {
      toast('Email sudah terdaftar!', 'warn');
      return;
    }

    const newUser = { name, username, email, password };
    users.push(newUser);
    saveUsers(users);

    setCurrentSession(null);

    await showLoading('Membuat Akun Baru...', 'Menyiapkan ruang belajar StudyHub milikmu 🌸', 1400);

    registerForm.reset();
    updatePasswordWarning(regPasswordInput, regPasswordWarning);
    switchAuthTab('login');

    const loginIdentifier = document.getElementById('loginIdentifier');
    if (loginIdentifier) loginIdentifier.value = username;

    const loginPassword = document.getElementById('loginPassword');
    if (loginPassword) loginPassword.focus();

    toast(`Akun berhasil dibuat! Silakan masuk, ${name} ✨`, 'success');
  });

  // ============================================================
  // PROSES LOGIN
  // ============================================================
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const identifier = document.getElementById('loginIdentifier').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;

    const pwCheck = updatePasswordWarning(loginPasswordInput, loginPasswordWarning, true);
    if (!pwCheck.valid) {
      toast(`Kata sandi wajib ${pwCheck.missing.join(', ')}!`, 'warn');
      if (loginPasswordInput) loginPasswordInput.focus();
      return;
    }

    const users = getUsers();
    const found = users.find(
      (u) => (u.email === identifier || u.username === identifier) && u.password === password
    );

    if (!found) {
      toast('Email/Username atau kata sandi salah!', 'warn');
      return;
    }

    const sessionUser = { name: found.name, username: found.username, email: found.email };
    setCurrentSession(sessionUser);

    await showLoading('Masuk ke Akun...', `Halo kembali, ${found.name}! Memuat data kuliahmu ✨`, 1300);

    loginForm.reset();
    updatePasswordWarning(loginPasswordInput, loginPasswordWarning);
    enterApp(sessionUser);
    toast(`Berhasil masuk sebagai ${found.name} ✓`);
  });

  // ============================================================
  // LOGOUT
  // ============================================================
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => logoutPopup.classList.add('active'));
  }

  if (cancelLogoutBtn) {
    cancelLogoutBtn.addEventListener('click', () => logoutPopup.classList.remove('active'));
  }

  if (logoutPopup) {
    logoutPopup.addEventListener('click', (e) => {
      if (e.target === logoutPopup) logoutPopup.classList.remove('active');
    });
  }

  if (confirmLogoutBtn) {
    confirmLogoutBtn.addEventListener('click', async () => {
      logoutPopup.classList.remove('active');

      await showLoading('Keluar dari Akun...', 'Menyimpan sesi dan menutup ruang belajar 🌸', 1200);

      setCurrentSession(null);
      appContainer.style.display = 'none';
      authWrapper.style.display = 'flex';
      switchAuthTab('login');
      toast('Berhasil keluar dari akun');
    });
  }
}