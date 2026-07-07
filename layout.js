// ==========================================================
// LAYOUT BERSAMA: sidebar, topbar, modal konfirmasi, toast,
// dropdown akun. Dipakai di semua halaman setelah login.
// Setiap halaman cukup punya:
//   <div id="sidebar-mount"></div>
//   <div class="app-main">
//     <div id="topbar-mount"></div>
//     <div class="app-content">...isi halaman...</div>
//   </div>
// dan set: <body data-page="beranda" data-topbar="dashboard">
// ==========================================================

// ---------- 1. PROTEKSI LOGIN ----------
(function authGuard() {
  if (!localStorage.getItem("limi_logged_in")) {
    window.location.href = "index.html";
  }
})();

// ---------- 2. DATA MENU SIDEBAR ----------
const SIDEBAR_MENU = [
  { page: "beranda", icon: "🏠", label: "Beranda", href: "beranda.html" },
  {
    page: "arsip",
    icon: "🗃️",
    label: "Arsip",
    submenu: [
      { kategori: "aktif", icon: "📌", label: "Aktif" },
      { kategori: "inaktif", icon: "🗄️", label: "Inaktif" },
      { kategori: "vital", icon: "🔒", label: "Vital" },
      { kategori: "dinamis", icon: "📄", label: "Dinamis" },
      { kategori: "statis", icon: "🗂️", label: "Statis" }
    ]
  },
  { page: "pegawai", icon: "💼", label: "Data Pegawai", href: "pegawai.html" },
  { page: "siswa", icon: "🎓", label: "Data Siswa", href: "siswa.html" },
  { page: "pengaturan", icon: "⚙️", label: "Pengaturan", href: "pengaturan.html" }
];

// ---------- 3. RENDER SIDEBAR ----------
function renderSidebar(activePage, activeKategori) {
  const namaSekolah = localStorage.getItem("limi_nama_sekolah") || "YAPIDH";

  let menuHtml = "";
  SIDEBAR_MENU.forEach((item) => {
    if (item.submenu) {
      const isOpen = activePage === "arsip";
      menuHtml += `
        <div class="nav-group ${isOpen ? "open" : ""}">
          <button class="nav-item nav-parent" type="button" data-toggle="arsip">
            <span class="nav-icon">${item.icon}</span>
            <span>${item.label}</span>
            <span class="nav-caret">${isOpen ? "&#9662;" : "&#9656;"}</span>
          </button>
          <div class="nav-submenu" style="display:${isOpen ? "block" : "none"}">
            ${item.submenu
              .map(
                (sub) => `
              <a href="arsip-kategori.html?kategori=${sub.kategori}"
                 class="nav-subitem ${activeKategori === sub.kategori ? "active" : ""}">
                <span class="nav-icon">${sub.icon}</span>${sub.label}
              </a>`
              )
              .join("")}
          </div>
        </div>`;
    } else {
      menuHtml += `
        <a href="${item.href}" class="nav-item ${activePage === item.page ? "active" : ""}">
          <span class="nav-icon">${item.icon}</span>
          <span>${item.label}</span>
        </a>`;
    }
  });

  return `
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="logo-box small">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 7l2-4h14l2 4" />
            <path d="M3 7h18v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z" />
            <path d="M8 11h8" />
          </svg>
        </div>
        <div>
          <div class="sidebar-title" id="sidebarSchoolName">${namaSekolah}</div>
          <div class="sidebar-subtitle">Digital Archives</div>
        </div>
      </div>

      <nav class="sidebar-nav">${menuHtml}</nav>

      <div class="sidebar-footer">
        <button type="button" class="nav-item nav-logout" id="logoutBtn">
          <span class="nav-icon">↩️</span>
          <span>Keluar</span>
        </button>
      </div>
    </aside>`;
}

// ---------- 4. RENDER TOPBAR ----------
function renderTopbar(topbarTitle) {
  const nama = localStorage.getItem("limi_nama") || "Administrator";
  const inisial = nama.trim().charAt(0).toUpperCase() || "A";

  return `
    <header class="topbar">
      <div class="topbar-title">${topbarTitle}</div>
      <div class="topbar-account" id="accountToggle">
        <span class="account-name">${nama}</span>
        <div class="account-avatar">${inisial}</div>

        <div class="account-dropdown" id="accountDropdown">
          <div class="account-dropdown-header">
            <div class="account-avatar large">${inisial}</div>
            <div>
              <div class="account-dropdown-name">${nama}</div>
              <div class="account-dropdown-username">@${localStorage.getItem("limi_username") || "-"}</div>
            </div>
          </div>
          <div class="account-dropdown-row">
            <span>Email</span>
            <span>${localStorage.getItem("limi_email") || "-"}</span>
          </div>
          <div class="account-dropdown-row">
            <span>Role</span>
            <span>Administrator</span>
          </div>
          <button type="button" class="account-dropdown-logout" id="dropdownLogoutBtn">Keluar</button>
        </div>
      </div>
    </header>`;
}

// ---------- 5. MOUNT LAYOUT ----------
function mountLayout() {
  const page = document.body.dataset.page || "";
  const kategori = document.body.dataset.kategori || "";
  const topbarTitle = document.body.dataset.topbar || "dashboard";

  const sidebarMount = document.getElementById("sidebar-mount");
  const topbarMount = document.getElementById("topbar-mount");

  if (sidebarMount) sidebarMount.innerHTML = renderSidebar(page, kategori);
  if (topbarMount) topbarMount.innerHTML = renderTopbar(topbarTitle);

  // toggle submenu arsip
  const toggleBtn = document.querySelector('[data-toggle="arsip"]');
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const group = toggleBtn.closest(".nav-group");
      const submenu = group.querySelector(".nav-submenu");
      const caret = toggleBtn.querySelector(".nav-caret");
      const isOpen = submenu.style.display === "block";
      submenu.style.display = isOpen ? "none" : "block";
      caret.innerHTML = isOpen ? "&#9656;" : "&#9662;";
    });
  }

  // dropdown akun
  const accountToggle = document.getElementById("accountToggle");
  const accountDropdown = document.getElementById("accountDropdown");
  if (accountToggle && accountDropdown) {
    accountToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      accountDropdown.classList.toggle("show");
    });
    document.addEventListener("click", () => accountDropdown.classList.remove("show"));
    accountDropdown.addEventListener("click", (e) => e.stopPropagation());
  }

  // logout (sidebar + dropdown)
  const doLogout = () => {
    showConfirm("Apakah kamu yakin ingin keluar dari LIMI?", () => {
      localStorage.removeItem("limi_logged_in");
      localStorage.removeItem("limi_nama");
      localStorage.removeItem("limi_username");
      localStorage.removeItem("limi_email");
      window.location.href = "index.html";
    });
  };
  const logoutBtn = document.getElementById("logoutBtn");
  const dropdownLogoutBtn = document.getElementById("dropdownLogoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", doLogout);
  if (dropdownLogoutBtn) dropdownLogoutBtn.addEventListener("click", doLogout);
}

document.addEventListener("DOMContentLoaded", mountLayout);

// ---------- 6. MODAL KONFIRMASI (dipakai untuk logout & hapus data) ----------
function showConfirm(message, onConfirm) {
  const existing = document.getElementById("confirmModalOverlay");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "confirmModalOverlay";
  overlay.innerHTML = `
    <div class="modal-box modal-confirm">
      <p class="modal-confirm-text">${message}</p>
      <div class="modal-actions">
        <button type="button" class="btn-secondary" id="confirmCancelBtn">Batal</button>
        <button type="button" class="btn-danger" id="confirmOkBtn">Ya, Lanjutkan</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  document.getElementById("confirmCancelBtn").addEventListener("click", () => overlay.remove());
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.remove();
  });
  document.getElementById("confirmOkBtn").addEventListener("click", () => {
    overlay.remove();
    onConfirm();
  });
}

// ---------- 7. TOAST NOTIFIKASI ----------
function showToast(message, type) {
  type = type || "success";
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const icons = { success: "✅", error: "⚠️", info: "ℹ️" };
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span>${message}</span>`;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("show"));

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
