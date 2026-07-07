const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");
const registerBtn = document.getElementById("registerBtn");

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const namaLengkap = document.getElementById("namaLengkap").value.trim();
  const email = document.getElementById("email").value.trim();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  registerMessage.textContent = "";
  registerMessage.className = "message";

  if (API_URL.includes("PASTE_URL")) {
    registerMessage.textContent = "API_URL belum diisi. Lihat README.md";
    registerMessage.classList.add("error");
    return;
  }

  registerBtn.disabled = true;
  registerBtn.textContent = "MEMPROSES...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "register",
        namaLengkap,
        email,
        username,
        password
      })
    });

    const result = await response.json();

    if (result.success) {
      registerMessage.textContent = "Registrasi berhasil! Mengalihkan ke login...";
      registerMessage.classList.add("success");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 1000);
    } else {
      registerMessage.textContent = result.message || "Registrasi gagal";
      registerMessage.classList.add("error");
    }
  } catch (err) {
    registerMessage.textContent = "Gagal terhubung ke server. Cek koneksi/API_URL.";
    registerMessage.classList.add("error");
    console.error(err);
  } finally {
    registerBtn.disabled = false;
    registerBtn.textContent = "DAFTAR";
  }
});
