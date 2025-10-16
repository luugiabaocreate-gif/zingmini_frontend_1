// ============================
// 🌐 API BACKEND
// ============================
const API_URL = "https://zingme-backend-16.onrender.com";

// ============================
// 🧠 ĐĂNG NHẬP
// ============================
document.getElementById("loginBtn").addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    alert("Vui lòng nhập đủ thông tin!");
    return;
  }

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Lỗi đăng nhập");

    // ✅ Lưu user & token
    localStorage.setItem("zing_token", data.token);
    localStorage.setItem("zing_user", JSON.stringify(data.user));

    alert("Đăng nhập thành công 🎉");
    location.href = "home.html";
  } catch (err) {
    alert("❌ " + err.message);
  }
});

// ============================
// ✨ ĐĂNG KÝ
// ============================
document.getElementById("registerBtn").addEventListener("click", async () => {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!name || !email || !password) {
    alert("Vui lòng nhập đủ thông tin!");
    return;
  }

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Lỗi đăng ký");

    alert("🎉 Đăng ký thành công! Hãy đăng nhập ngay nhé.");
  } catch (err) {
    alert("❌ " + err.message);
  }
});
