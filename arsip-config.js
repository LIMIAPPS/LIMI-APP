// ==========================================================
// Konfigurasi seluruh struktur Arsip.
// Kalau suatu saat ingin menambah/mengubah folder atau field,
// cukup ubah di sini — semua halaman arsip akan otomatis mengikuti.
// ==========================================================

const ARSIP_CONFIG = {
  aktif: {
    label: "Arsip Aktif",
    icon: "📌",
    folders: {
      nilai: { label: "Nilai", statusOptions: ["Aktif", "Selesai"] },
      absensi: { label: "Absensi", statusOptions: ["Aktif", "Selesai"] },
      "soal-ulangan": { label: "Soal Ulangan", statusOptions: ["Aktif", "Selesai"] }
    }
  },
  inaktif: {
    label: "Arsip Inaktif",
    icon: "🗄️",
    folders: {
      "dokumen-siswa-alumni": { label: "Dokumen Siswa Alumni", statusOptions: null },
      "laporan-akademik": { label: "Laporan Akademik", statusOptions: null }
    }
  },
  vital: {
    label: "Arsip Vital",
    icon: "🔒",
    folders: {
      "data-induk-siswa": { label: "Data Induk Siswa", statusOptions: null },
      ijazah: { label: "Ijazah", statusOptions: null },
      "dokumen-legal-sekolah": { label: "Dokumen Legal Sekolah", statusOptions: null }
    }
  },
  dinamis: {
    label: "Arsip Dinamis",
    icon: "📄",
    folders: {
      "surat-masuk": { label: "Surat Masuk", statusOptions: ["Diproses", "Selesai"] },
      "surat-keluar": { label: "Surat Keluar", statusOptions: ["Draft", "Terkirim"] },
      "laporan-kegiatan": { label: "Laporan Kegiatan", statusOptions: ["Berlangsung", "Selesai"] }
    }
  },
  statis: {
    label: "Arsip Statis",
    icon: "🗂️",
    folders: {
      "dokumentasi-kegiatan": { label: "Dokumentasi Kegiatan", statusOptions: null }
    }
  }
};

function getKategoriConfig(kategori) {
  return ARSIP_CONFIG[kategori] || null;
}

function getFolderConfig(kategori, folder) {
  const kat = ARSIP_CONFIG[kategori];
  if (!kat) return null;
  return kat.folders[folder] || null;
}
