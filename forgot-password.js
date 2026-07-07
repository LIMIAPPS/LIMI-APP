const forgotForm = document.getElementById("forgotForm");
const forgotMessage = document.getElementById("forgotMessage");
const resetBtn = document.getElementById("resetBtn");

forgotForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const passwordBaru = document.getElementById("passwordBaru").value;
  const konfirmasiPassword = document.getElementById("konfirmasiPassword").value;

  forgotMessage.textContent = "";
  forgotMessage.className = "message";

  if (passwordBaru !== konfirmasiPassword) {
    forgotMessage.textContent = "Password baru dan konfirmasi tidak sama";
    forgotMessage.classList.add("error");
    return;
  }

  if (API_URL.includes("PASTE_URL")) {
    forgotMessage.textContent = "API_URL belum diisi. Lihat README.md";
    forgotMessage.classList.add("error");
    return;
  }

  resetBtn.disabled = true;
  resetBtn.textContent = "MEMPROSES...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "resetPassword",
        email,
        passwordBaru
      })
    });

    const result = await response.json();

    if (result.success) {
      forgotMessage.textContent = "Password berhasil diubah! Mengalihkan ke login...";
      forgotMessage.classList.add("success");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 1000);
    } else {
      forgotMessage.textContent = result.message || "Email tidak ditemukan";
      forgotMessage.classList.add("error");
    }
  } catch (err) {
    forgotMessage.textContent = "Gagal terhubung ke server. Cek koneksi/API_URL.";
    forgotMessage.classList.add("error");
    console.error(err);
  } finally {
    resetBtn.disabled = false;
    resetBtn.textContent = "RESET PASSWORD";
  }
});
