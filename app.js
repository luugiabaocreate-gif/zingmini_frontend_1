// ✅ app.js - ZingMini kết nối backend thật

// Đổi URL backend của bạn ở đây 👇
const API = location.hostname.includes("localhost")
  ? "http://localhost:5000"
  : "https://zing-4nex.onrender.com"; // backend thật trên Render

// ========================
// Các hàm tiện ích
// ========================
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
    if (!res.ok) throw new Error(json.message || "Lỗi");
    return json;
  } catch {
    throw new Error(text);
  }
}

// ========================
// Đăng nhập / Đăng ký
// ========================
async function loginUser() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    alert("Vui lòng nhập đầy đủ thông tin 😢");
    return;
  }

  try {
    const data = await request("/auth/login", "POST", { email, password });
    saveToken(data.token);
    localStorage.setItem("zing_user", JSON.stringify(data.user));
    location.href = "home.html";
  } catch (err) {
    alert("Lỗi khi đăng nhập: " + err.message);
  }
}

async function registerUser() {
  const name = prompt("💜 Nhập tên hiển thị:");
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!name || !email || !password) {
    alert("Vui lòng nhập đầy đủ thông tin 😢");
    return;
  }

  try {
    const data = await request("/auth/register", "POST", {
      name,
      email,
      password,
    });
    alert("Đăng ký thành công! Giờ bạn có thể đăng nhập 💫");
  } catch (err) {
    alert("Lỗi khi đăng ký: " + err.message);
  }
}

// ========================
// Load bài viết (ở home.html)
// ========================
async function loadPosts() {
  try {
    const posts = await request("/posts", "GET");
    const container = document.getElementById("posts");
    if (!container) return;

    container.innerHTML = posts
      .map(
        (p) => `
      <div class="post">
        <div class="post-header">
          <strong>${p.user}</strong> 
          <span>${new Date(p.createdAt).toLocaleString()}</span>
        </div>
        <p>${p.content}</p>
        ${
          p.image
            ? `<img src="${p.image}" alt="Post image" class="post-img"/>`
            : ""
        }
      </div>
    `
      )
      .join("");
  } catch (err) {
    console.error(err);
  }
}

// ========================
// Đăng bài viết mới
// ========================
async function createPost(event) {
  event.preventDefault();
  const user = JSON.parse(localStorage.getItem("zing_user"))?.name || "Ẩn danh";
  const content = document.getElementById("postContent").value.trim();
  const imageFile = document.getElementById("postImage").files[0];

  if (!content && !imageFile) {
    alert("Bạn cần viết gì đó hoặc chọn ảnh 😅");
    return;
  }

  const formData = new FormData();
  formData.append("user", user);
  formData.append("content", content);
  if (imageFile) formData.append("image", imageFile);

  try {
    await request("/posts", "POST", formData, true);
    document.getElementById("postContent").value = "";
    document.getElementById("postImage").value = "";
    loadPosts();
  } catch (err) {
    alert("Không đăng được bài: " + err.message);
  }
}
