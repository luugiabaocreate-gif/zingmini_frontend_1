const API = location.hostname.includes("localhost")
  ? "http://localhost:5000"
  : "https://zingme-backend-14.onrender.com"; // ✅ backend chính thức
// const API = "http://localhost:5000"; // ✅ backend local

async function request(path, method = "GET", body) {
  const headers = { "Content-Type": "application/json" };
  const res = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

async function loginUser() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  if (!email || !password) return alert("Vui lòng nhập đầy đủ thông tin!");

  try {
    const data = await request("/auth/login", "POST", { email, password });
    alert("🎉 Đăng nhập thành công!");
    localStorage.setItem("zing_token", data.token);
    localStorage.setItem("zing_user", JSON.stringify(data.user));
    location.href = "home.html";
  } catch (err) {
    alert("❌ Lỗi đăng nhập: " + err.message);
  }
}

async function registerUser() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  if (!name || !email || !password)
    return alert("Vui lòng nhập đầy đủ thông tin!");

  try {
    await request("/auth/register", "POST", { name, email, password });
    alert("✅ Đăng ký thành công! Bạn có thể đăng nhập ngay.");
  } catch (err) {
    alert("❌ Lỗi đăng ký: " + err.message);
  }
}
// ========================
// Trang Home: Load bài viết
// ========================
async function loadPosts() {
  try {
    const posts = await request("/posts", "GET");
    const container = document.getElementById("posts");
    if (!container) return;
    if (!posts.length) {
      container.innerHTML = "<p>Chưa có bài viết nào 💬</p>";
      return;
    }

    container.innerHTML = posts
      .reverse()
      .map(
        (p) => `
        <div class="post">
          <div class="post-header">
            <span>${p.user}</span>
            <small>${new Date(p.createdAt).toLocaleString()}</small>
          </div>
          <p>${p.content}</p>
          ${
            p.image
              ? `<img src="${p.image}" alt="Ảnh bài viết" class="post-img" />`
              : ""
          }
        </div>`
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
  if (!content && !imageFile) return alert("Hãy viết gì đó hoặc chọn ảnh 😅");

  const formData = new FormData();
  formData.append("user", user);
  formData.append("content", content);
  if (imageFile) formData.append("image", imageFile);

  try {
    await fetch(`${API}/posts`, {
      method: "POST",
      body: formData,
    });
    document.getElementById("postForm").reset();
    loadPosts();
  } catch (err) {
    alert("Không thể đăng bài 😢 " + err.message);
  }
}

// ========================
// Logout
// ========================
function logout() {
  localStorage.removeItem("zing_token");
  localStorage.removeItem("zing_user");
  location.href = "index.html";
}

// Tự load bài viết nếu đang ở home
if (location.pathname.includes("home.html")) loadPosts();
