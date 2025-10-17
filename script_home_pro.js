// ============================
// 🌐 API BACKEND
// ============================
const API_URL = "https://zingme-backend-16.onrender.com";

// ============================
// 🔐 KIỂM TRA ĐĂNG NHẬP
// ============================
const currentUser = JSON.parse(localStorage.getItem("zing_user"));
const token = localStorage.getItem("zing_token");

if (!currentUser || !token) {
  alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!");
  window.location.href = "index.html";
}

// ============================
// 🧠 HIỂN THỊ TÊN NGƯỜI DÙNG
// ============================
document.addEventListener("DOMContentLoaded", () => {
  const nameDisplay = document.getElementById("userNameDisplay");
  if (nameDisplay) {
    // Ưu tiên name, nếu không có thì lấy email
    nameDisplay.textContent =
      currentUser?.name || currentUser?.email || "Ẩn danh";
  }
});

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
  formData.append("content", content);
  if (imageFile) formData.append("image", imageFile);

  try {
    const res = await fetch(`${API_URL}/posts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!res.ok) throw new Error("Không thể đăng bài 😢");

    document.getElementById("postForm").reset();
    await loadPosts();
  } catch (err) {
    alert("❌ Lỗi khi đăng bài: " + err.message);
  }
});

// ============================
// 📰 TẢI DANH SÁCH BÀI VIẾT
// ============================
async function loadPosts() {
  try {
    const res = await fetch(`${API_URL}/posts`);
    const posts = await res.json();

    const feed = document.getElementById("feed");
    feed.innerHTML = "";

    if (!posts || posts.length === 0) {
      feed.innerHTML = `<p>Chưa có bài viết nào 💬</p>`;
      return;
    }

    // ✅ Đảo thứ tự: bài mới lên đầu
    posts.reverse();

    posts.forEach((post) => {
      const postEl = document.createElement("div");
      postEl.className = "post";

      const author =
        post.authorName ||
        post.user?.name ||
        currentUser?.name ||
        currentUser?.email ||
        "Ẩn danh";

      postEl.innerHTML = `
        <div class="post-header">
          <strong>${author}</strong>
          <span class="post-time">${new Date(
            post.createdAt
          ).toLocaleString()}</span>
        </div>
        <p>${post.content || ""}</p>
        ${
          post.image
            ? `<img src="${post.image}" alt="Ảnh bài đăng" class="post-image"/>`
            : ""
        }
      `;

      feed.appendChild(postEl);
    });
  } catch (err) {
    console.error("Lỗi khi tải bài viết:", err);
    document.getElementById("feed").innerHTML =
      "<p>Không tải được bài viết 😢</p>";
  }
}

// ============================
// 🚪 ĐĂNG XUẤT
// ============================
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("zing_user");
  localStorage.removeItem("zing_token");
  window.location.href = "index.html";
});

// ============================
// 🚀 KHỞI CHẠY
// ============================
loadPosts();
