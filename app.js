// app.js - Kết nối backend ZingMini
const API = (function () {
  if (location.hostname.includes("localhost")) return "http://localhost:5000";
  return "https://zing-mini.onrender.com"; // backend thật của bạn
})();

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

async function request(path, method = "GET", body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  const res = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Login / Register
async function loginUser(email, password) {
  const data = await request("/auth/login", "POST", { email, password });
  if (data.token) {
    saveToken(data.token);
    location.href = "home.html";
  }
}

async function registerUser(name, email, password) {
  await request("/auth/register", "POST", { name, email, password });
  alert("Đăng ký thành công! Hãy đăng nhập nhé 💜");
  location.href = "index.html";
}
