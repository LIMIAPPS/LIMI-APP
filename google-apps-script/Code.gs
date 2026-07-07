/**
 * LIMI - Backend menggunakan Google Sheets (data) + Google Drive (file arsip).
 * Panduan lengkap ada di README.md
 *
 * ==== WAJIB DIISI SEBELUM DEPLOY ====
 * Isi DRIVE_FOLDER_ID di bawah dengan ID folder Google Drive tempat
 * menyimpan file-file arsip (PDF, Word, dll). Cara mendapatkan ID:
 * 1. Buat folder baru di Google Drive, misal "LIMI Arsip"
 * 2. Buka folder itu, lihat URL-nya:
 *    https://drive.google.com/drive/folders/XXXXXXXXXXXXXXXXXXXX
 * 3. Copy bagian XXXXXXXXXXXXXXXXXXXX itu ke bawah ini
 */
const DRIVE_FOLDER_ID = "1XfdRMjFyPa-bLgcw3lVwZeQn0rIcC8GZ";

// ================== ROUTER ==================
function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonResponse({ success: false, message: "Data tidak valid" });
  }

  const action = data.action;

  try {
    switch (action) {
      case "register": return handleRegister(data);
      case "login": return handleLogin(data);
      case "resetPassword": return handleResetPassword(data);
      case "getProfile": return handleGetProfile(data);

      case "getStats": return handleGetStats();
      case "getFolderCounts": return handleGetFolderCounts(data);

      case "listArsip": return handleListArsip(data);
      case "addArsip": return handleAddArsip(data);
      case "deleteArsip": return handleDeleteArsip(data);

      case "listPegawai": return handleListPegawai();
      case "addPegawai": return handleAddPegawai(data);
      case "deletePegawai": return handleDeletePegawai(data);

      case "listSiswa": return handleListSiswa();
      case "addSiswa": return handleAddSiswa(data);
      case "deleteSiswa": return handleDeleteSiswa(data);

      case "getSettings": return handleGetSettings();
      case "saveSettings": return handleSaveSettings(data);

      default: return jsonResponse({ success: false, message: "Action tidak dikenali" });
    }
  } catch (err) {
    return jsonResponse({ success: false, message: "Terjadi error: " + err.message });
  }
}

function doGet(e) {
  return jsonResponse({ success: true, message: "LIMI API aktif" });
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ================== HELPER SHEET ==================
function getOrCreateSheet(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
  }
  return sheet;
}

function sheetToObjects(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0];
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const obj = {};
    headers.forEach((h, idx) => (obj[h] = values[i][idx]));
    obj._row = i + 1; // nomor baris asli di sheet (untuk update/hapus)
    rows.push(obj);
  }
  return rows;
}

function formatDate(value) {
  if (!value) return "";
  if (Object.prototype.toString.call(value) === "[object Date]") {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), "yyyy-MM-dd");
  }
  return String(value);
}

// ================== AUTH ==================
function handleRegister(data) {
  const sheet = getOrCreateSheet("Users", ["NamaLengkap", "Email", "Username", "Password"]);
  const namaLengkap = (data.namaLengkap || "").trim();
  const email = (data.email || "").trim().toLowerCase();
  const username = (data.username || "").trim();
  const password = data.password || "";

  if (!namaLengkap || !email || !username || !password) {
    return jsonResponse({ success: false, message: "Semua kolom wajib diisi" });
  }

  const rows = sheetToObjects(sheet);
  for (const r of rows) {
    if (String(r.Username).toLowerCase() === username.toLowerCase()) {
      return jsonResponse({ success: false, message: "Username sudah digunakan" });
    }
    if (String(r.Email).toLowerCase() === email) {
      return jsonResponse({ success: false, message: "Email sudah terdaftar" });
    }
  }

  sheet.appendRow([namaLengkap, email, username, password]);
  return jsonResponse({ success: true, message: "Registrasi berhasil" });
}

function handleLogin(data) {
  const sheet = getOrCreateSheet("Users", ["NamaLengkap", "Email", "Username", "Password"]);
  const username = (data.username || "").trim();
  const password = data.password || "";

  const rows = sheetToObjects(sheet);
  for (const r of rows) {
    if (String(r.Username) === username && String(r.Password) === password) {
      return jsonResponse({
        success: true,
        message: "Login berhasil",
        nama: r.NamaLengkap,
        email: r.Email,
        username: r.Username
      });
    }
  }
  return jsonResponse({ success: false, message: "Username atau password salah" });
}

function handleResetPassword(data) {
  const sheet = getOrCreateSheet("Users", ["NamaLengkap", "Email", "Username", "Password"]);
  const email = (data.email || "").trim().toLowerCase();
  const passwordBaru = data.passwordBaru || "";

  if (!email || !passwordBaru) {
    return jsonResponse({ success: false, message: "Email dan password baru wajib diisi" });
  }

  const rows = sheetToObjects(sheet);
  for (const r of rows) {
    if (String(r.Email).toLowerCase() === email) {
      sheet.getRange(r._row, 4).setValue(passwordBaru);
      return jsonResponse({ success: true, message: "Password berhasil direset" });
    }
  }
  return jsonResponse({ success: false, message: "Email tidak ditemukan" });
}

function handleGetProfile(data) {
  const sheet = getOrCreateSheet("Users", ["NamaLengkap", "Email", "Username", "Password"]);
  const username = (data.username || "").trim();
  const rows = sheetToObjects(sheet);
  for (const r of rows) {
    if (String(r.Username) === username) {
      return jsonResponse({
        success: true,
        nama: r.NamaLengkap,
        email: r.Email,
        username: r.Username
      });
    }
  }
  return jsonResponse({ success: false, message: "User tidak ditemukan" });
}

// ================== DASHBOARD / STATISTIK ==================
function handleGetStats() {
  const arsipSheet = getOrCreateSheet("Arsip", ["ID","Kategori","Folder","NoArsip","NamaDokumen","Tanggal","Status","FileName","FileUrl","CreatedAt"]);
  const pegawaiSheet = getOrCreateSheet("Pegawai", ["NIP","Nama","TempatLahir","TanggalLahir","Jabatan","Alamat"]);
  const siswaSheet = getOrCreateSheet("Siswa", ["NISN","Nama","TempatLahir","TanggalLahir","Kelas","Jurusan","Alamat"]);

  const arsipRows = sheetToObjects(arsipSheet);
  const pegawaiRows = sheetToObjects(pegawaiSheet);
  const siswaRows = sheetToObjects(siswaSheet);

  const perKategori = { aktif: 0, inaktif: 0, vital: 0, dinamis: 0, statis: 0 };
  arsipRows.forEach((r) => {
    const k = String(r.Kategori || "").toLowerCase();
    if (perKategori.hasOwnProperty(k)) perKategori[k]++;
  });

  return jsonResponse({
    success: true,
    totalArsip: arsipRows.length,
    totalPegawai: pegawaiRows.length,
    totalSiswa: siswaRows.length,
    totalPersonil: pegawaiRows.length + siswaRows.length,
    perKategori: perKategori
  });
}

function handleGetFolderCounts(data) {
  const sheet = getOrCreateSheet("Arsip", ["ID","Kategori","Folder","NoArsip","NamaDokumen","Tanggal","Status","FileName","FileUrl","CreatedAt"]);
  const kategori = (data.kategori || "").toLowerCase();
  const rows = sheetToObjects(sheet).filter((r) => String(r.Kategori).toLowerCase() === kategori);

  const counts = {};
  rows.forEach((r) => {
    const f = String(r.Folder).toLowerCase();
    counts[f] = (counts[f] || 0) + 1;
  });

  return jsonResponse({ success: true, counts: counts });
}

// ================== ARSIP ==================
function handleListArsip(data) {
  const sheet = getOrCreateSheet("Arsip", ["ID","Kategori","Folder","NoArsip","NamaDokumen","Tanggal","Status","FileName","FileUrl","CreatedAt"]);
  const kategori = (data.kategori || "").toLowerCase();
  const folder = (data.folder || "").toLowerCase();

  const rows = sheetToObjects(sheet).filter(
    (r) => String(r.Kategori).toLowerCase() === kategori && String(r.Folder).toLowerCase() === folder
  );

  const result = rows.map((r) => ({
    id: r.ID,
    noArsip: r.NoArsip,
    namaDokumen: r.NamaDokumen,
    tanggal: formatDate(r.Tanggal),
    status: r.Status,
    fileName: r.FileName,
    fileUrl: r.FileUrl
  }));

  return jsonResponse({ success: true, data: result });
}

function handleAddArsip(data) {
  const sheet = getOrCreateSheet("Arsip", ["ID","Kategori","Folder","NoArsip","NamaDokumen","Tanggal","Status","FileName","FileUrl","CreatedAt"]);

  let fileUrl = "";
  let fileName = data.fileName || "";

  if (data.fileBase64 && data.fileName) {
    const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    const bytes = Utilities.base64Decode(data.fileBase64);
    const blob = Utilities.newBlob(bytes, data.fileMime || "application/octet-stream", data.fileName);
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    fileUrl = file.getUrl();
  }

  const id = new Date().getTime() + "-" + Math.floor(Math.random() * 1000);

  sheet.appendRow([
    id,
    data.kategori || "",
    data.folder || "",
    data.noArsip || "",
    data.namaDokumen || "",
    data.tanggal || "",
    data.status || "",
    fileName,
    fileUrl,
    new Date()
  ]);

  return jsonResponse({
    success: true,
    message: "Arsip berhasil ditambahkan",
    data: { id, fileUrl, fileName }
  });
}

function handleDeleteArsip(data) {
  const sheet = getOrCreateSheet("Arsip", ["ID","Kategori","Folder","NoArsip","NamaDokumen","Tanggal","Status","FileName","FileUrl","CreatedAt"]);
  const rows = sheetToObjects(sheet);
  const target = rows.find((r) => String(r.ID) === String(data.id));

  if (!target) {
    return jsonResponse({ success: false, message: "Data tidak ditemukan" });
  }

  // Coba hapus file di Drive juga (kalau ada)
  if (target.FileUrl) {
    try {
      const match = String(target.FileUrl).match(/[-\w]{25,}/);
      if (match) DriveApp.getFileById(match[0]).setTrashed(true);
    } catch (e) {
      // abaikan kalau gagal hapus file, data tetap dihapus dari sheet
    }
  }

  sheet.deleteRow(target._row);
  return jsonResponse({ success: true, message: "Arsip berhasil dihapus" });
}

// ================== PEGAWAI ==================
function handleListPegawai() {
  const sheet = getOrCreateSheet("Pegawai", ["NIP","Nama","TempatLahir","TanggalLahir","Jabatan","Alamat"]);
  const rows = sheetToObjects(sheet).map((r) => ({
    nip: r.NIP,
    nama: r.Nama,
    tempatLahir: r.TempatLahir,
    tanggalLahir: formatDate(r.TanggalLahir),
    jabatan: r.Jabatan,
    alamat: r.Alamat
  }));
  return jsonResponse({ success: true, data: rows });
}

function handleAddPegawai(data) {
  const sheet = getOrCreateSheet("Pegawai", ["NIP","Nama","TempatLahir","TanggalLahir","Jabatan","Alamat"]);
  const nip = (data.nip || "").trim();

  if (!nip || !data.nama) {
    return jsonResponse({ success: false, message: "NIP dan Nama wajib diisi" });
  }

  const rows = sheetToObjects(sheet);
  if (rows.some((r) => String(r.NIP) === nip)) {
    return jsonResponse({ success: false, message: "NIP sudah terdaftar" });
  }

  sheet.appendRow([nip, data.nama || "", data.tempatLahir || "", data.tanggalLahir || "", data.jabatan || "", data.alamat || ""]);
  return jsonResponse({ success: true, message: "Data pegawai berhasil ditambahkan" });
}

function handleDeletePegawai(data) {
  const sheet = getOrCreateSheet("Pegawai", ["NIP","Nama","TempatLahir","TanggalLahir","Jabatan","Alamat"]);
  const rows = sheetToObjects(sheet);
  const target = rows.find((r) => String(r.NIP) === String(data.nip));
  if (!target) return jsonResponse({ success: false, message: "Data tidak ditemukan" });
  sheet.deleteRow(target._row);
  return jsonResponse({ success: true, message: "Data pegawai berhasil dihapus" });
}

// ================== SISWA ==================
function handleListSiswa() {
  const sheet = getOrCreateSheet("Siswa", ["NISN","Nama","TempatLahir","TanggalLahir","Kelas","Jurusan","Alamat"]);
  const rows = sheetToObjects(sheet).map((r) => ({
    nisn: r.NISN,
    nama: r.Nama,
    tempatLahir: r.TempatLahir,
    tanggalLahir: formatDate(r.TanggalLahir),
    kelas: r.Kelas,
    jurusan: r.Jurusan,
    alamat: r.Alamat
  }));
  return jsonResponse({ success: true, data: rows });
}

function handleAddSiswa(data) {
  const sheet = getOrCreateSheet("Siswa", ["NISN","Nama","TempatLahir","TanggalLahir","Kelas","Jurusan","Alamat"]);
  const nisn = (data.nisn || "").trim();

  if (!nisn || !data.nama) {
    return jsonResponse({ success: false, message: "NISN dan Nama wajib diisi" });
  }

  const rows = sheetToObjects(sheet);
  if (rows.some((r) => String(r.NISN) === nisn)) {
    return jsonResponse({ success: false, message: "NISN sudah terdaftar" });
  }

  sheet.appendRow([nisn, data.nama || "", data.tempatLahir || "", data.tanggalLahir || "", data.kelas || "", data.jurusan || "", data.alamat || ""]);
  return jsonResponse({ success: true, message: "Data siswa berhasil ditambahkan" });
}

function handleDeleteSiswa(data) {
  const sheet = getOrCreateSheet("Siswa", ["NISN","Nama","TempatLahir","TanggalLahir","Kelas","Jurusan","Alamat"]);
  const rows = sheetToObjects(sheet);
  const target = rows.find((r) => String(r.NISN) === String(data.nisn));
  if (!target) return jsonResponse({ success: false, message: "Data tidak ditemukan" });
  sheet.deleteRow(target._row);
  return jsonResponse({ success: true, message: "Data siswa berhasil dihapus" });
}

// ================== PENGATURAN ==================
function handleGetSettings() {
  const sheet = getOrCreateSheet("Settings", ["NamaSekolah", "Bahasa"]);
  const rows = sheetToObjects(sheet);
  if (rows.length === 0) {
    sheet.appendRow(["YAPIDH", "Bahasa Indonesia"]);
    return jsonResponse({ success: true, namaSekolah: "YAPIDH", bahasa: "Bahasa Indonesia" });
  }
  return jsonResponse({ success: true, namaSekolah: rows[0].NamaSekolah, bahasa: rows[0].Bahasa });
}

function handleSaveSettings(data) {
  const sheet = getOrCreateSheet("Settings", ["NamaSekolah", "Bahasa"]);
  const rows = sheetToObjects(sheet);
  if (rows.length === 0) {
    sheet.appendRow([data.namaSekolah || "YAPIDH", data.bahasa || "Bahasa Indonesia"]);
  } else {
    sheet.getRange(rows[0]._row, 1).setValue(data.namaSekolah || "YAPIDH");
    sheet.getRange(rows[0]._row, 2).setValue(data.bahasa || "Bahasa Indonesia");
  }
  return jsonResponse({ success: true, message: "Pengaturan berhasil disimpan" });
}
