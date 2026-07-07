let currentKategori = "";
let currentFolder = "";
let currentFolderConfig = null;
let allDocs = [];

function driveDownloadUrl(fileUrl) {
  if (!fileUrl) return "#";
  const match = String(fileUrl).match(/[-\w]{25,}/);
  if (!match) return fileUrl;
  return `https://drive.google.com/uc?export=download&id=${match[0]}`;
}

function renderTable(docs) {
  const thead = document.getElementById("tableHeadRow");
  const tbody = document.getElementById("tableBody");
  const hasStatus = !!currentFolderConfig.statusOptions;

  thead.innerHTML = `
    <th>No. Arsip</th>
    <th>Nama Dokumen</th>
    <th>Tanggal</th>
    ${hasStatus ? "<th>Status</th>" : ""}
    <th>Aksi</th>`;

  if (docs.length === 0) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="${hasStatus ? 5 : 4}">Belum ada dokumen. Klik "+ Tambah" untuk menambahkan.</td></tr>`;
    return;
  }

  tbody.innerHTML = docs
    .map((doc) => {
      const statusCell = hasStatus
        ? `<td><span class="badge ${doc.status === "Selesai" || doc.status === "Terkirim" ? "" : "orange"}">${doc.status || "-"}</span></td>`
        : "";
      const hasFile = !!doc.fileUrl;
      return `
        <tr>
          <td>${doc.noArsip || "-"}</td>
          <td>${doc.namaDokumen || "-"}</td>
          <td>${doc.tanggal || "-"}</td>
          ${statusCell}
          <td>
            <div class="action-icons">
              ${
                hasFile
                  ? `<a href="${doc.fileUrl}" target="_blank" rel="noopener" class="icon-view" title="Lihat file">👁️</a>
                     <a href="${driveDownloadUrl(doc.fileUrl)}" target="_blank" rel="noopener" class="icon-download" title="Download">⬇️</a>`
                  : `<span style="color:#c3cee0;font-size:12px;">Tanpa file</span>`
              }
              <button type="button" class="icon-delete" title="Hapus" data-id="${doc.id}">🗑️</button>
            </div>
          </td>
        </tr>`;
    })
    .join("");

  tbody.querySelectorAll(".icon-delete").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      showConfirm("Hapus dokumen ini? Tindakan tidak dapat dibatalkan.", async () => {
        try {
          const res = await callApi("deleteArsip", { id });
          if (res.success) {
            showToast("Dokumen berhasil dihapus", "success");
            loadDocs();
          } else {
            showToast(res.message || "Gagal menghapus dokumen", "error");
          }
        } catch (err) {
          showToast("Gagal terhubung ke server", "error");
        }
      });
    });
  });
}

async function loadDocs() {
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Memuat data...</td></tr>`;
  try {
    const res = await callApi("listArsip", { kategori: currentKategori, folder: currentFolder });
    if (res.success) {
      allDocs = res.data;
      renderTable(allDocs);
    } else {
      showToast(res.message || "Gagal memuat dokumen", "error");
    }
  } catch (err) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Gagal memuat data. Cek API_URL.</td></tr>`;
  }
}

function setupSearch() {
  document.getElementById("searchInput").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    const filtered = allDocs.filter(
      (d) =>
        String(d.namaDokumen).toLowerCase().includes(q) ||
        String(d.noArsip).toLowerCase().includes(q)
    );
    renderTable(filtered);
  });
}

// ---------- MODAL TAMBAH ARSIP ----------
function openAddModal() {
  const hasStatus = !!currentFolderConfig.statusOptions;
  const statusOptions = currentFolderConfig.statusOptions || [];

  const modalMount = document.getElementById("modalMount");
  modalMount.innerHTML = `
    <div class="modal-overlay" id="addModalOverlay">
      <div class="modal-box">
        <h3 class="modal-title">+ TAMBAH ARSIP - ${currentFolderConfig.label.toUpperCase()}</h3>
        <form id="addArsipForm">
          <div class="field">
            <label>No. Arsip</label>
            <input type="text" id="fNoArsip" placeholder="Contoh: 001" required />
          </div>
          <div class="field">
            <label>Nama Dokumen</label>
            <input type="text" id="fNamaDokumen" placeholder="Masukkan nama dokumen" required />
          </div>
          <div class="field">
            <label>Tanggal</label>
            <input type="date" id="fTanggal" required />
          </div>
          ${
            hasStatus
              ? `<div class="field">
                  <label>Status</label>
                  <select id="fStatus">
                    ${statusOptions.map((s) => `<option value="${s}">${s}</option>`).join("")}
                  </select>
                </div>`
              : ""
          }
          <div class="field">
            <label>Upload File Lampiran (PDF, Word, Excel, gambar, dll)</label>
            <div class="dropzone" id="dropzone">
              <span class="dz-icon">☁️</span>
              <span>Tarik dan lepas file di sini atau <strong>klik untuk memilih</strong></span>
              <div class="dz-filename" id="dzFilename"></div>
            </div>
            <input type="file" id="fFile" style="display:none" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png" />
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" id="cancelAddBtn">Batal</button>
            <button type="submit" class="btn-primary" style="flex:1;margin:0;" id="saveAddBtn">Simpan</button>
          </div>
        </form>
      </div>
    </div>`;

  const overlay = document.getElementById("addModalOverlay");
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("fFile");
  const dzFilename = document.getElementById("dzFilename");
  let selectedFile = null;

  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    if (e.dataTransfer.files[0]) {
      selectedFile = e.dataTransfer.files[0];
      dzFilename.textContent = selectedFile.name;
    }
  });
  fileInput.addEventListener("change", () => {
    if (fileInput.files[0]) {
      selectedFile = fileInput.files[0];
      dzFilename.textContent = selectedFile.name;
    }
  });

  document.getElementById("cancelAddBtn").addEventListener("click", () => overlay.remove());
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.remove();
  });

  document.getElementById("addArsipForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById("saveAddBtn");

    if (selectedFile && selectedFile.size > 15 * 1024 * 1024) {
      showToast("Ukuran file maksimal 15MB", "error");
      return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "MENYIMPAN...";

    try {
      const payload = {
        kategori: currentKategori,
        folder: currentFolder,
        noArsip: document.getElementById("fNoArsip").value.trim(),
        namaDokumen: document.getElementById("fNamaDokumen").value.trim(),
        tanggal: document.getElementById("fTanggal").value,
        status: hasStatus ? document.getElementById("fStatus").value : ""
      };

      if (selectedFile) {
        payload.fileName = selectedFile.name;
        payload.fileMime = selectedFile.type || "application/octet-stream";
        payload.fileBase64 = await fileToBase64(selectedFile);
      }

      const res = await callApi("addArsip", payload);
      if (res.success) {
        overlay.remove();
        showToast("Arsip berhasil ditambahkan", "success");
        loadDocs();
      } else {
        showToast(res.message || "Gagal menyimpan arsip", "error");
        saveBtn.disabled = false;
        saveBtn.textContent = "Simpan";
      }
    } catch (err) {
      showToast("Gagal terhubung ke server", "error");
      saveBtn.disabled = false;
      saveBtn.textContent = "Simpan";
    }
  });
}

async function initPage() {
  const params = new URLSearchParams(window.location.search);
  currentKategori = params.get("kategori") || "";
  currentFolder = params.get("folder") || "";
  currentFolderConfig = getFolderConfig(currentKategori, currentFolder);
  const kategoriConfig = getKategoriConfig(currentKategori);

  const heading = document.getElementById("folderHeading");
  const crumb = document.getElementById("folderHeadingCrumb");
  const backLink = document.getElementById("backLink");

  if (!currentFolderConfig || !kategoriConfig) {
    heading.textContent = "Folder tidak ditemukan";
    document.getElementById("tableBody").innerHTML = `<tr class="empty-row"><td colspan="5">Data tidak ditemukan.</td></tr>`;
    return;
  }

  heading.textContent = currentFolderConfig.label;
  crumb.textContent = kategoriConfig.label + " / " + currentFolderConfig.label;
  backLink.href = `arsip-kategori.html?kategori=${currentKategori}`;
  backLink.textContent = "← " + kategoriConfig.label;

  document.getElementById("openAddModalBtn").addEventListener("click", openAddModal);

  setupSearch();
  await loadDocs();
}

document.addEventListener("DOMContentLoaded", initPage);
