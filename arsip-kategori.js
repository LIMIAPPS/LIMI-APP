async function loadKategoriPage() {
  const params = new URLSearchParams(window.location.search);
  const kategori = params.get("kategori") || "";
  const kategoriConfig = getKategoriConfig(kategori);

  const heading = document.getElementById("kategoriHeading");
  const grid = document.getElementById("folderGrid");

  if (!kategoriConfig) {
    heading.textContent = "Kategori tidak ditemukan";
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🚫</div>Kategori arsip tidak dikenali.</div>`;
    return;
  }

  heading.innerHTML = `<span>${kategoriConfig.icon}</span> ${kategoriConfig.label}`;

  const folderKeys = Object.keys(kategoriConfig.folders);
  grid.innerHTML = folderKeys
    .map((key) => {
      const f = kategoriConfig.folders[key];
      return `
        <a href="arsip-dokumen.html?kategori=${kategori}&folder=${key}" class="folder-card" id="folder-${key}">
          <div class="folder-icon">📁</div>
          <div class="folder-name">${f.label}</div>
          <div class="folder-count" id="count-${key}">Memuat...</div>
        </a>`;
    })
    .join("");

  try {
    const res = await callApi("getFolderCounts", { kategori });
    if (res.success) {
      folderKeys.forEach((key) => {
        const el = document.getElementById(`count-${key}`);
        if (el) {
          const count = res.counts[key] || 0;
          el.textContent = `${count} item`;
        }
      });
    }
  } catch (err) {
    folderKeys.forEach((key) => {
      const el = document.getElementById(`count-${key}`);
      if (el) el.textContent = "- item";
    });
  }
}

document.addEventListener("DOMContentLoaded", loadKategoriPage);
