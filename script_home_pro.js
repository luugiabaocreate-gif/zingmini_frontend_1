// ============================
// ✅ API Backend
// ============================
const API_URL = "https://zingme-backend-16.onrender.com";

// ============================
// ✅ Kiểm tra đăng nhập
// ============================
const userData = localStorage.getItem("zing_user");
if (!userData) {
  alert("Bạn cần đăng nhập để vào trang này!");
  location.href = "index.html";
}
const currentUser = JSON.parse(userData);

// ============================
// ✅ LOAD BÀI VIẾT
// ============================
async function loadPosts() {
  const feed = document.getElementById("feed");
  feed.innerHTML = "<p>⏳ Đang tải bài viết...</p>";
  try {
    const res = await fetch(`${API_URL}/posts`);
    const posts = await res.json();

    if (!posts.length) {
      feed.innerHTML = "<p>Chưa có bài viết nào 💬</p>";
      return;
    }

    feed.innerHTML = posts
      .reverse()
      .map(
        (p) => `
        <div class="post">
          <div class="post-header">
            <strong>${p.user || "Ẩn danh"}</strong>
            <span class="time">${new Date(p.createdAt).toLocaleString()}</span>
          </div>
          <p>${p.content || ""}</p>
          ${
            p.image
              ? `<img src="${p.image}" alt="Ảnh bài viết" class="post-image"/>`
              : ""
          }
        </div>`
      )
      .join("");
  } catch (err) {
    console.error("❌ Lỗi tải bài viết:", err);
    feed.innerHTML = "<p>Không thể tải bài viết 😢</p>";
  }
}

// ============================
// ✅ ĐĂNG BÀI MỚI
// ============================
document.getElementById("postForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const content = document.getElementById("content").value.trim();
  const imageFile = document.getElementById("image").files[0];

  if (!content && !imageFile) {
    alert("Hãy viết gì đó hoặc chọn ảnh 😅");
    return;
  }

  const formData = new FormData();
  formData.append("user", currentUser.name);
  formData.append("content", content);
  if (imageFile) formData.append("image", imageFile);

  try {
    const res = await fetch(`${API_URL}/posts`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Không thể đăng bài");
    document.getElementById("postForm").reset();
    await loadPosts();
  } catch (err) {
    alert("❌ Lỗi khi đăng bài: " + err.message);
  }
});

// ============================
// ✅ POPUP (Stories / Bạn bè / Game)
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

document.getElementById("storiesBtn").onclick = () =>
  showPopup("📸 Stories hôm nay", "<p>Mai 🌸 — đi cà phê sáng ☕</p>");

document.getElementById("friendsBtn").onclick = () =>
  showPopup(
    "👥 Danh sách bạn bè",
    "<ul><li>Mai — Online</li><li>Tuấn — Offline</li><li>Phương — Online</li></ul>"
  );

document.getElementById("gamesBtn").onclick = () =>
  showPopup(
    "🎮 Game hot trên ZingMini",
    "<p>Mini Race 🚗 — Đua xe cực vui<br>Puzzle Land 🧩 — Trí tuệ cực hay</p>"
  );

// ============================
// ✅ ĐĂNG XUẤT
// ============================
document.getElementById("logoutBtn").onclick = () => {
  localStorage.removeItem("zing_token");
  localStorage.removeItem("zing_user");
  location.href = "index.html";
};

// ============================
// ✅ KHỞI CHẠY
// ============================
loadPosts();
