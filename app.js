// app.js - Kết nối backend ZingMini (phiên bản kết nối thực)
const API = (function () {
  if (location.hostname.includes("localhost")) return "http://localhost:5000";
  // Đổi sang backend thật của bạn
  return "https://zing-4nex.onrender.com";
})();

// === TOKEN ===
function saveToken(token) {
  localStorage.setItem("zing_token", token);
}
function getToken() {
  return localStorage.getItem("zing_token");
}
function logout() {
  localStorage.removeItem("zing_token");
  location.href = "index.html";
}

// === REQUEST WRAPPER ===
async function request(path, method = "GET", body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    console.error("API Error:", res.status, res.statusText);
    throw new Error(await res.text());
  }

  return res.json();
}

// === AUTH ===
async function loginUser(email, password) {
  try {
    const data = await request("/auth/login", "POST", { email, password });
    if (data.token) {
      saveToken(data.token);
      location.href = "home.html";
    } else {
      alert("Sai thông tin đăng nhập!");
    }
  } catch (err) {
    console.error(err);
    alert("Không thể đăng nhập. Kiểm tra kết nối hoặc tài khoản.");
  }
}

async function registerUser(name, email, password) {
  try {
    await request("/auth/register", "POST", { name, email, password });
    alert("Đăng ký thành công! Hãy đăng nhập nhé 💜");
    location.href = "index.html";
  } catch (err) {
    console.error(err);
    alert("Lỗi khi đăng ký: " + err.message);
  }
}
