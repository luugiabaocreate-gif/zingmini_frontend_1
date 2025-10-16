// app.js - shared
const API = (function () {
  // If you test locally, replace this with http://localhost:5000
  return "https://zingme-backend-16.onrender.com";
})();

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

// generic request helper
async function request(path, method = "GET", body = undefined, isForm = false) {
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
    const data = text ? JSON.parse(text) : {};
    if (!res.ok) throw new Error(data.message || text || "Error");
    return data;
  } catch (e) {
    // if parse failed, raise with text
    throw new Error(e.message || text || "Request error");
  }
}

// auth helpers
async function loginUser(email, password) {
  const data = await request("/auth/login", "POST", { email, password });
  if (data.token) {
    saveToken(data.token);
    saveUser(data.user || { name: data.name || email });
    return data;
  }
  throw new Error("No token returned");
}

async function registerUser(name, email, password) {
  // backend expects {name,email,password}
  return await request("/auth/register", "POST", { name, email, password });
}
