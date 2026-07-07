async function loadSettings() {
  try {
    const res = await callApi("getSettings", {});
    if (res.success) {
      document.getElementById("fNamaSekolah").value = res.namaSekolah || "";
      document.getElementById("fBahasa").value = res.bahasa || "Bahasa Indonesia";
      localStorage.setItem("limi_nama_sekolah", res.namaSekolah || "YAPIDH");
      const sidebarTitle = document.getElementById("sidebarSchoolName");
      if (sidebarTitle) sidebarTitle.textContent = res.namaSekolah || "YAPIDH";
    }
  } catch (err) {
    showToast("Gagal memuat pengaturan", "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadSettings();

  document.getElementById("settingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("saveSettingsBtn");
    btn.disabled = true;
    btn.textContent = "MENYIMPAN...";

    try {
      const namaSekolah = document.getElementById("fNamaSekolah").value.trim();
      const bahasa = document.getElementById("fBahasa").value;

      const res = await callApi("saveSettings", { namaSekolah, bahasa });
      if (res.success) {
        localStorage.setItem("limi_nama_sekolah", namaSekolah);
        showToast("Pengaturan berhasil disimpan", "success");
      } else {
        showToast(res.message || "Gagal menyimpan pengaturan", "error");
      }
    } catch (err) {
      showToast("Gagal terhubung ke server", "error");
    } finally {
      btn.disabled = false;
      btn.textContent = "SIMPAN";
    }
  });
});
