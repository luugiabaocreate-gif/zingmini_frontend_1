// app.js - ZingMini frontend API helper + auth utilities
// Backend chính của bạn
const API_BASE = "https://zingme-backend-16.onrender.com";

// === Token & User LocalStorage ===
function saveToken(token) {
  localStorage.setItem("zing_token", token);
}
function getToken() {
  return localStorage.getItem("zing_token");
}
function saveUser(user) {
  localStorage.setItem("zing_user", JSON.stringify(user));
}
function getUser() {
  try {
    return JSON.parse(localStorage.getItem("zing_user"));
  } catch {
    return null;
  }
}
function logout() {
  localStorage.removeItem("zing_token");
  localStorage.removeItem("zing_user");
  location.href = "index.html";
}

// === Generic request ===
async function request(path, method = "GET", body = null, isForm = false) {
  const headers = {};
  if (!isForm) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const text = await res.text();

  try {
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const msg = data?.message || data?.error || text || "Server error";
      throw new Error(msg);
    }
    return data;
  } catch (err) {
    if (!res.ok) throw new Error(text || "Server error");
    return text;
  }
}

// === Auth ===
async function loginUser(email, password) {
  if (!email || !password) throw new Error("Vui lòng nhập email và mật khẩu");
  return await request("/auth/login", "POST", { email, password });
}
async function registerUser(name, email, password) {
  if (!name || !email || !password)
    throw new Error("Vui lòng nhập tên, email và mật khẩu");
  return await request("/auth/register", "POST", { name, email, password });
}
