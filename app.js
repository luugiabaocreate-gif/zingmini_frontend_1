// app.js - ZingMini frontend API helper + auth utilities
// Nếu backend khác, đổi ở dòng API_BASE
const API_BASE = "https://zingme-backend-16.onrender.com";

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

  // if no content
  if (res.status === 204) return null;

  const text = await res.text();
  try {
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      // try common error formats
      const msg = data?.message || data?.error || text || "Server error";
      throw new Error(msg);
    }
    return data;
  } catch (err) {
    // if parse failed
    if (!res.ok) throw new Error(text || "Server error");
    return text;
  }
}

/* Auth functions used by login/register pages */
async function loginUser(email, password) {
  if (!email || !password) throw new Error("Vui lòng nhập email và mật khẩu");
  return await request("/auth/login", "POST", { email, password });
}
async function registerUser(name, email, password) {
  if (!name || !email || !password)
    throw new Error("Vui lòng nhập tên, email và mật khẩu");
  return await request("/auth/register", "POST", { name, email, password });
}
