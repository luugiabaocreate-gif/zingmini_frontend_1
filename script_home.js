const main = document.getElementById("mainContent");
const menuItems = document.querySelectorAll("#menu li");
const toggle = document.getElementById("toggleTheme");

let darkMode = false;
toggle.addEventListener("click", () => {
  darkMode = !darkMode;
  document.body.classList.toggle("dark", darkMode);
  toggle.textContent = darkMode ? "☀️" : "🌙";
});

// Menu chuyển tab
menuItems.forEach(item => {
  item.addEventListener("click", () => {
    menuItems.forEach(i => i.classList.remove("active"));
    item.classList.add("active");
    loadTab(item.dataset.tab);
  });
});

// ===== Nội dung từng tab =====
function loadTab(tab) {
  main.classList.remove("fade");
  void main.offsetWidth; // reset animation
  main.classList.add("fade");

  switch (tab) {
    case "feed":
      main.innerHTML = `
        <h2>Bảng tin</h2>
        <div class="post">
          <div class="author">Lê Minh • 12 phút trước</div>
          <p>Hôm nay trời đẹp quá 🌤️</p>
          <img src="https://i.imgur.com/EkzVXvx.jpg" alt="post" />
          <div class="actions">
            <button onclick="likePost(this)">👍 Thích</button>
            <button onclick="commentPost(this)">💬 Bình luận</button>
          </div>
        </div>
        <div class="post">
          <div class="author">Ngọc Anh • 1 giờ trước</div>
          <p>Cuối tuần chill nhẹ ☕</p>
          <img src="https://i.imgur.com/xOaykzA.jpg" alt="post" />
          <div class="actions">
            <button onclick="likePost(this)">👍 Thích</button>
            <button onclick="commentPost(this)">💬 Bình luận</button>
          </div>
        </div>
      `;
      break;

    case "friends":
      main.innerHTML = `
        <h2>Danh sách bạn bè</h2>
        <ul class="friend-list">
          <li>👩‍💼 Ngọc Mai — Online</li>
          <li>👨‍💻 Trung Nguyễn — Offline</li>
          <li>🧑‍🎓 Phạm Linh — Online</li>
          <li>👨‍🎤 Tuấn Lê — Online</li>
        </ul>
      `;
      break;

    case "games":
      main.innerHTML = `
        <h2>Game mini 🎮</h2>
        <div class="games">
          <div class="game-card"><img src="https://i.imgur.com/G2vESRJ.png"/><p>Zing Shooting</p></div>
          <div class="game-card"><img src="https://i.imgur.com/2tn4weu.png"/><p>Puzzle Me</p></div>
          <div class="game-card"><img src="https://i.imgur.com/N2z12J1.png"/><p>Speed Race</p></div>
        </div>
      `;
      break;

    case "memories":
      main.innerHTML = `
        <h2>Kỷ niệm 🕰️</h2>
        <p>Hôm nay 1 năm trước, bạn đăng: “ZingMini ra mắt rồi!” 🎉</p>
        <img src="https://i.imgur.com/dJgMZ8F.jpg" width="100%" />
      `;
      break;

    case "market":
      main.innerHTML = `
        <h2>Marketplace 🛒</h2>
        <div class="market">
          <div>📱 iPhone 13 - 14.000.000đ</div>
          <div>🎧 Tai nghe ZingSound - 299.000đ</div>
          <div>💻 Laptop mini - 7.900.000đ</div>
        </div>
      `;
      break;

    case "settings":
      main.innerHTML = `
        <h2>Cài đặt ⚙️</h2>
        <p>Tên: ZingUser</p>
        <p>Email: zinguser@example.com</p>
        <button onclick="logout()">🚪 Đăng xuất</button>
      `;
      break;
  }
}
loadTab("feed");

// ===== Các hành động =====
function likePost(btn) {
  btn.textContent = "❤️ Đã thích";
  btn.disabled = true;
}
function commentPost(btn) {
  const cmt = prompt("💬 Viết bình luận:");
  if (cmt) alert("Bình luận: " + cmt);
}
function logout() {
  alert("Đăng xuất thành công!");
  window.location.href = "index.html";
}
