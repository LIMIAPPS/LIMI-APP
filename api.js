// ==========================================================
// Helper pemanggilan API backend (Google Apps Script)
// ==========================================================

async function callApi(action, payload) {
  if (!API_URL || API_URL.includes("PASTE_URL")) {
    showToast("API_URL belum diisi di config.js. Lihat README.md", "error");
    throw new Error("API_URL belum diisi");
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action, ...payload })
  });

  if (!response.ok) {
    throw new Error("Gagal terhubung ke server (status " + response.status + ")");
  }

  return response.json();
}

// Ubah file (dari <input type="file">) menjadi base64 untuk dikirim ke backend
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // hasil reader.result = "data:mime/type;base64,xxxxx" -> ambil bagian base64 saja
      const base64 = reader.result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
