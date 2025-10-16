const API_URL = "https://zingme-backend-16.onrender.com";

// ===== LOAD POSTS =====
async function loadPosts() {
  try {
    const res = await fetch(`${API_URL}/posts`);
    const posts = await res.json();

    const feed = document.getElementById("feed");
    feed.innerHTML = posts
      .map(
        (p) => `
      <div class="post">
        <div class="post-header">
          <img src="./assets/img/avatar${
            Math.floor(Math.random() * 4) + 1
          }.jpg"/>
          <strong>${p.user}</strong>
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
    console.error(err);
  }
}

// ===== ĐĂNG BÀI =====
document.getElementById("postForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData();
  formData.append("user", document.getElementById("user").value);
  formData.append("content", document.getElementById("content").value);
  if (document.getElementById("image").files[0]) {
    formData.append("image", document.getElementById("image").files[0]);
  }

  const res = await fetch(`${API_URL}/posts`, {
    method: "POST",
    body: formData,
  });
  if (res.ok) {
    document.getElementById("postForm").reset();
    loadPosts();
  } else {
    alert("Lỗi khi đăng bài 😢");
  }
});

// ===== POPUP =====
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

document.getElementById("friendsBtn").onclick = () => {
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
};

document.getElementById("gamesBtn").onclick = () => {
  showPopup(
    "🎮 Game hot trên ZingMini",
    `
    <div class="game-item"><img src="./assets/img/game1.jpg"/><p><strong>ZingRun</strong> - Đua xe cực vui 🚗</p></div>
    <div class="game-item"><img src="./assets/img/game2.jpg"/><p><strong>MiniFarm</strong> - Trồng cây, nuôi thú 🪴</p></div>`
  );
};

// ===== DARK / LIGHT MODE =====
document.getElementById("themeToggle").onclick = () => {
  document.body.classList.toggle("dark");
  document.getElementById("themeToggle").textContent =
    document.body.classList.contains("dark") ? "☀️" : "🌙";
};

loadPosts();
