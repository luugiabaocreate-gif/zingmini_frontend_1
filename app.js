// 🌐 ZingMini Frontend Config
const API = (function () {
  if (location.hostname.includes("localhost")) return "http://localhost:5000";
  return "https://zing-mini.onrender.com";
})();

// 🔐 Auth management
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

// 🧭 Redirect if logged in
if (getToken() && location.pathname.endsWith("index.html")) {
  location.href = "home.html";
}

// 📦 Fetch wrapper
async function request(path, method = "GET", body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// 🧠 Login
async function loginUser(email, password) {
  const data = await request("/auth/login", "POST", { email, password });
  saveToken(data.token);
  location.href = "home.html";
}

// 🧠 Register
async function registerUser(name, email, password) {
  await request("/auth/register", "POST", { name, email, password });
  alert("Đăng ký thành công! Hãy đăng nhập nhé 💙");
  location.href = "index.html";
}
