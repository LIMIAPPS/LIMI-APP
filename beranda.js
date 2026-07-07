const KATEGORI_LABELS = {
  aktif: "Aktif",
  inaktif: "Inaktif",
  vital: "Vital",
  dinamis: "Dinamis",
  statis: "Statis"
};

async function loadStats() {
  const statGrid = document.getElementById("statGrid");
  const barChart = document.getElementById("barChart");

  statGrid.innerHTML = `<div class="stat-card"><span>Memuat data...</span></div>`;

  try {
    const res = await callApi("getStats", {});
    if (!res.success) {
      showToast(res.message || "Gagal memuat statistik", "error");
      return;
    }

    statGrid.innerHTML = `
      <div class="stat-card">
        <div class="stat-icon">🗃️</div>
        <div>
          <div class="stat-value">${res.totalArsip}</div>
          <div class="stat-label">Total Arsip</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💼</div>
        <div>
          <div class="stat-value">${res.totalPegawai}</div>
          <div class="stat-label">Pegawai Aktif</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🎓</div>
        <div>
          <div class="stat-value">${res.totalSiswa}</div>
          <div class="stat-label">Total Siswa</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div>
          <div class="stat-value">${res.totalPersonil}</div>
          <div class="stat-label">Total Personil</div>
        </div>
      </div>`;

    const maxVal = Math.max(1, ...Object.values(res.perKategori));
    barChart.innerHTML = Object.entries(res.perKategori)
      .map(([kategori, count]) => {
        const pct = Math.round((count / maxVal) * 100);
        return `
          <div class="bar-row">
            <div class="bar-label">${KATEGORI_LABELS[kategori] || kategori}</div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
            <div class="bar-count">${count}</div>
          </div>`;
      })
      .join("");
  } catch (err) {
    statGrid.innerHTML = `<div class="stat-card"><span>Gagal memuat data. Cek API_URL.</span></div>`;
    console.error(err);
  }
}

document.addEventListener("DOMContentLoaded", loadStats);
