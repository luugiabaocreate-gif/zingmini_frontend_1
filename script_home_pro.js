// ============================
// ✅ API Backend
// ============================
const API_URL = location.hostname.includes("localhost")
  ? "http://localhost:5000"
  : "https://zingme-backend-16.onrender.com";

// ============================
// ✅ Kiểm tra đăng nhập
// ============================
const userData = localStorage.getItem("zing_user");
if (!userData) {
  alert("Bạn cần đăng nhập để vào trang này!");
  location.href = "index.html";
}
const currentUser = JSON.parse(userData);
document.getElementById("userName")?.textContent = currentUser.name || "Người dùng";

// ============================
// ✅ LOAD BÀI VIẾT
// ============================
async function loadPosts() {
  try {
    const res = await fetch(`${API_URL}/posts`);
    const posts = await res.json();

    const feed = document.getElementById("feed");
    if (!feed) return;

    if (!posts.length) {
      feed.innerHTML = "<p>Chưa có bài viết nào 💬</p>";
      return;
    }

    feed.innerHTML = posts
      .map(
        (p) => `
        <div class="post">
          <div class="post-header">
            <img src="./assets/img/avatar${Math.floor(Math.random() * 4) + 1}.jpg" alt="avatar"/>
            <strong>${p.user || "Ẩn danh"}</strong>
          </div>
          <p class="post-content">${p.content}</p>
          ${
            p.image
              ? `<img src="${p.image}" alt="Ảnh bài viết" class="post-image"/>`
              : ""
          }
          <span class="time">${new Date(p.createdAt).toLocaleString()}</span>
        </div>`
      )
      .join("");
  } catch (err) {
    console.error("❌ Lỗi tải bài viết:", err);
    document.getElementById("feed").innerHTML =
      "<p>Không thể tải bài viết 😢</p>";
  }
}

// ============================
// ✅ ĐĂNG BÀI MỚI
// ============================
document.getElementById("postForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const user = currentUser.name;
  const content = document.getElementById("content").value.trim();
  const imageFile = document.getElementById("image").files[0];

  if (!content && !imageFile) {
    alert("Hãy viết gì đó hoặc chọn ảnh 😅");
    return;
  }

  const formData = new FormData();
  formData.append("user", user);
  formData.append("content", content);
  if (imageFile) formData.append("image", imageFile);

  try {
    const res = await fetch(`${API_URL}/posts`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Không thể đăng bài");

    document.getElementById("postForm").reset();
    loadPosts();
  } catch (err) {
    alert("❌ Lỗi khi đăng bài: " + err.message);
  }
});

// ============================
// ✅ ĐĂNG XUẤT
// ============================
document.getElementById("logoutBtn")?.addEventListener("click", () => {
  localStorage.removeItem("zing_token");
  localStorage.removeItem("zing_user");
  location.href = "index.html";
});

// ============================
// ✅ POPUP (BẠN BÈ / GAME / STORIES)
// ============================
const popup = document.getElementById("popup");
const popupTitle = document.getElementById("popupTitle");
const popupBody = document.getElementById("popupBody");
const closePopup = document.getElementById("closePopup");

function showPopup(title, html) {
  popupTitle.textContent = title;
  popupBody.innerHTML = html;
  popup.classList.remove("hidden");
}
closePopup.onclick = () => popup.classList.add("hidden");

// ====== Nút “Bạn bè” ======
document.getElementById("friendsBtn")?.addEventListener("click", () => {
  showPopup(
    "👥 Danh sách bạn bè",
    `
    <ul class="friends-list">
      <li><img src="./assets/img/avatar1.jpg"/> Mai - Online</li>
      <li><img src="./assets/img/avatar2.jpg"/> Tuấn - Offline</li>
      <li><img src="./assets/img/avatar3.jpg"/> Phương - Online</li>
      <li><img src="./assets/img/avatar4.jpg"/> Trâm - Online</li>
    </ul>`
  );
});

// ====== Nút “Game” ======
document.getElementById("gamesBtn")?.addEventListener("click", () => {
  showPopup(
    "🎮 Game hot trên ZingMini",
    `
    <div class="game-item"><img src="./assets/img/game1.jpg"/><p><strong>Mini Race</strong> - Đua xe cực vui 🚗</p></div>
    <div class="game-item"><img src="./assets/img/game2.jpg"/><p><strong>Puzzle Land</strong> - Trí tuệ cực hay 🧩</p></div>`
  );
});

// ====== Nút “Stories” ======
document.getElementById("storiesBtn")?.addEventListener("click", () => {
  showPopup(
    "📸 Stories hôm nay",
    `
    <div class="story-item"><img src="./assets/img/story1.jpg"/><p>Mai vừa thêm story mới 🌸</p></div>
    <div class="story-item"><img src="./assets/img/story2.jpg"/><p>Tuấn check-in cà phê ☕</p></div>`
  );
});

// ============================
// ✅ DARK/LIGHT MODE
// ============================
document.getElementById("themeToggle")?.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  document.getElementById("themeToggle").textContent = document.body.classList.contains("dark")
    ? "☀️"
    : "🌙";
});

// ============================
// ✅ Khởi chạy khi vào trang
// ============================
loadPosts();
