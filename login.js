const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginBtn = document.getElementById("loginBtn");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  loginMessage.textContent = "";
  loginMessage.className = "message";

  if (API_URL.includes("PASTE_URL")) {
    loginMessage.textContent = "API_URL belum diisi. Lihat README.md";
    loginMessage.classList.add("error");
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = "MEMPROSES...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "login",
        username: username,
        password: password
      })
    });

    const result = await response.json();

    if (result.success) {
      loginMessage.textContent = result.message || "Login berhasil!";
      loginMessage.classList.add("success");

      localStorage.setItem("limi_logged_in", "true");
      localStorage.setItem("limi_nama", result.nama || username);
      localStorage.setItem("limi_username", result.username || username);
      localStorage.setItem("limi_email", result.email || "");

      setTimeout(() => {
        window.location.href = "beranda.html";
      }, 700);
    } else {
      loginMessage.textContent = result.message || "Username atau password salah";
      loginMessage.classList.add("error");
    }
  } catch (err) {
    loginMessage.textContent = "Gagal terhubung ke server. Cek koneksi/API_URL.";
    loginMessage.classList.add("error");
    console.error(err);
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "LOGIN";
  }
});
