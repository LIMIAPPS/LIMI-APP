let allPegawai = [];

function renderPegawaiTable(rows) {
  const tbody = document.getElementById("tableBody");
  if (rows.length === 0) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Belum ada data pegawai. Klik "+ Tambah" untuk menambahkan.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td>${r.nip}</td>
        <td>${r.nama}</td>
        <td>${r.tempatLahir ? r.tempatLahir + ", " : ""}${r.tanggalLahir || "-"}</td>
        <td>${r.jabatan || "-"}</td>
        <td>
          <div class="action-icons">
            <button type="button" class="icon-delete" title="Hapus" data-nip="${r.nip}">🗑️</button>
          </div>
        </td>
      </tr>`
    )
    .join("");

  tbody.querySelectorAll(".icon-delete").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nip = btn.dataset.nip;
      showConfirm("Hapus data pegawai ini?", async () => {
        try {
          const res = await callApi("deletePegawai", { nip });
          if (res.success) {
            showToast("Data pegawai berhasil dihapus", "success");
            loadPegawai();
          } else {
            showToast(res.message || "Gagal menghapus data", "error");
          }
        } catch (err) {
          showToast("Gagal terhubung ke server", "error");
        }
      });
    });
  });
}

async function loadPegawai() {
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Memuat data...</td></tr>`;
  try {
    const res = await callApi("listPegawai", {});
    if (res.success) {
      allPegawai = res.data;
      renderPegawaiTable(allPegawai);
    } else {
      showToast(res.message || "Gagal memuat data pegawai", "error");
    }
  } catch (err) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Gagal memuat data. Cek API_URL.</td></tr>`;
  }
}

function setupSearch() {
  document.getElementById("searchInput").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    const filtered = allPegawai.filter(
      (r) => String(r.nama).toLowerCase().includes(q) || String(r.nip).toLowerCase().includes(q)
    );
    renderPegawaiTable(filtered);
  });
}

function openAddModal() {
  const modalMount = document.getElementById("modalMount");
  modalMount.innerHTML = `
    <div class="modal-overlay" id="addModalOverlay">
      <div class="modal-box">
        <h3 class="modal-title">+ TAMBAH DATA PEGAWAI</h3>
        <form id="addPegawaiForm">
          <div class="field">
            <label>NIP</label>
            <input type="text" id="fNip" required />
          </div>
          <div class="field">
            <label>Nama</label>
            <input type="text" id="fNama" required />
          </div>
          <div class="form-row-2">
            <div class="field">
              <label>Tempat Lahir</label>
              <input type="text" id="fTempatLahir" />
            </div>
            <div class="field">
              <label>Tanggal Lahir</label>
              <input type="date" id="fTanggalLahir" />
            </div>
          </div>
          <div class="field">
            <label>Jabatan</label>
            <input type="text" id="fJabatan" />
          </div>
          <div class="field">
            <label>Alamat</label>
            <textarea id="fAlamat"></textarea>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" id="cancelAddBtn">Batal</button>
            <button type="submit" class="btn-primary" style="flex:1;margin:0;" id="saveAddBtn">Simpan</button>
          </div>
        </form>
      </div>
    </div>`;

  const overlay = document.getElementById("addModalOverlay");
  document.getElementById("cancelAddBtn").addEventListener("click", () => overlay.remove());
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.remove();
  });

  document.getElementById("addPegawaiForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById("saveAddBtn");
    saveBtn.disabled = true;
    saveBtn.textContent = "MENYIMPAN...";

    try {
      const res = await callApi("addPegawai", {
        nip: document.getElementById("fNip").value.trim(),
        nama: document.getElementById("fNama").value.trim(),
        tempatLahir: document.getElementById("fTempatLahir").value.trim(),
        tanggalLahir: document.getElementById("fTanggalLahir").value,
        jabatan: document.getElementById("fJabatan").value.trim(),
        alamat: document.getElementById("fAlamat").value.trim()
      });

      if (res.success) {
        overlay.remove();
        showToast("Data pegawai berhasil ditambahkan", "success");
        loadPegawai();
      } else {
        showToast(res.message || "Gagal menyimpan data", "error");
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

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("openAddModalBtn").addEventListener("click", openAddModal);
  setupSearch();
  loadPegawai();
});
