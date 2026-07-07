let allSiswa = [];

function renderSiswaTable(rows) {
  const tbody = document.getElementById("tableBody");
  if (rows.length === 0) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Belum ada data siswa. Klik "+ Tambah" untuk menambahkan.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td>${r.nisn}</td>
        <td>${r.nama}</td>
        <td>${r.kelas || "-"}</td>
        <td>${r.jurusan || "-"}</td>
        <td>
          <div class="action-icons">
            <button type="button" class="icon-delete" title="Hapus" data-nisn="${r.nisn}">🗑️</button>
          </div>
        </td>
      </tr>`
    )
    .join("");

  tbody.querySelectorAll(".icon-delete").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nisn = btn.dataset.nisn;
      showConfirm("Hapus data siswa ini?", async () => {
        try {
          const res = await callApi("deleteSiswa", { nisn });
          if (res.success) {
            showToast("Data siswa berhasil dihapus", "success");
            loadSiswa();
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

async function loadSiswa() {
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Memuat data...</td></tr>`;
  try {
    const res = await callApi("listSiswa", {});
    if (res.success) {
      allSiswa = res.data;
      renderSiswaTable(allSiswa);
    } else {
      showToast(res.message || "Gagal memuat data siswa", "error");
    }
  } catch (err) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Gagal memuat data. Cek API_URL.</td></tr>`;
  }
}

function setupSearch() {
  document.getElementById("searchInput").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    const filtered = allSiswa.filter(
      (r) => String(r.nama).toLowerCase().includes(q) || String(r.nisn).toLowerCase().includes(q)
    );
    renderSiswaTable(filtered);
  });
}

function openAddModal() {
  const modalMount = document.getElementById("modalMount");
  modalMount.innerHTML = `
    <div class="modal-overlay" id="addModalOverlay">
      <div class="modal-box">
        <h3 class="modal-title">+ TAMBAH DATA SISWA</h3>
        <form id="addSiswaForm">
          <div class="field">
            <label>NISN</label>
            <input type="text" id="fNisn" required />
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
          <div class="form-row-2">
            <div class="field">
              <label>Kelas</label>
              <input type="text" id="fKelas" placeholder="Contoh: 12" />
            </div>
            <div class="field">
              <label>Jurusan</label>
              <select id="fJurusan">
                <option value="IPA">IPA</option>
                <option value="IPS">IPS</option>
                <option value="Bahasa">Bahasa</option>
              </select>
            </div>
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

  document.getElementById("addSiswaForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById("saveAddBtn");
    saveBtn.disabled = true;
    saveBtn.textContent = "MENYIMPAN...";

    try {
      const res = await callApi("addSiswa", {
        nisn: document.getElementById("fNisn").value.trim(),
        nama: document.getElementById("fNama").value.trim(),
        tempatLahir: document.getElementById("fTempatLahir").value.trim(),
        tanggalLahir: document.getElementById("fTanggalLahir").value,
        kelas: document.getElementById("fKelas").value.trim(),
        jurusan: document.getElementById("fJurusan").value,
        alamat: document.getElementById("fAlamat").value.trim()
      });

      if (res.success) {
        overlay.remove();
        showToast("Data siswa berhasil ditambahkan", "success");
        loadSiswa();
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
  loadSiswa();
});
