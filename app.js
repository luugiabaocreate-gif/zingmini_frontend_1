// ✅ app.js - ZingMini frontend fix đăng ký + đăng nhập

const API = location.hostname.includes("localhost")
  ? "http://localhost:5000"
  : "https://zing-4nex.onrender.com";

// ----------------------
// Tiện ích
// ----------------------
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

// ----------------------
// Request helper
// ----------------------
async function request(path, method = "GET", body, isForm = false) {
  const headers = isForm ? {} : { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  const res = await fetch(API + path, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  try {
    const json = JSON.parse(text);
    if (!res.ok) throw new Error(json.message || "Lỗi máy chủ");
    return json;
  } catch {
    throw new Error(text);
  }
}

// ----------------------
// Đăng nhập
// ----------------------
async function loginUser() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) return alert("Vui lòng nhập email và mật khẩu!");

  try {
    const data = await request("/auth/login", "POST", { email, password });
    saveToken(data.token);
    localStorage.setItem("zing_user", JSON.stringify(data.user));
    location.href = "home.html";
  } catch (err) {
    alert("❌ Lỗi đăng nhập: " + err.message);
  }
}

// ----------------------
// Đăng ký
// ----------------------
async function registerUser() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!name || !email || !password)
    return alert("Vui lòng nhập đầy đủ thông tin 😢");

  try {
    const data = await request("/auth/register", "POST", {
      name,
      email,
      password,
    });
    alert("🎉 Đăng ký thành công! Giờ bạn có thể đăng nhập 💜");
  } catch (err) {
    alert("❌ Lỗi khi đăng ký: " + err.message);
  }
}
