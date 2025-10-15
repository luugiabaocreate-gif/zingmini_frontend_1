const main = document.getElementById("mainContent");
const menu = document.querySelectorAll("#menu li");
const toggle = document.getElementById("toggleTheme");
const modal = document.getElementById("postModal");
const postBtn = document.getElementById("postBtn");
const closeModal = document.getElementById("closeModal");
const postText = document.getElementById("postText");

let darkMode = false;

toggle.addEventListener("click", () => {
  darkMode = !darkMode;
  document.body.classList.toggle("dark", darkMode);
  toggle.textContent = darkMode ? "☀️" : "🌙";
});

menu.forEach((item) => {
  item.addEventListener("click", () => {
    menu.forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
    loadTab(item.dataset.tab);
  });
});

// Nội dung tab
function loadTab(tab) {
  main.classList.remove("fade");
  void main.offsetWidth;
  main.classList.add("fade");

  switch (tab) {
    case "feed":
      main.innerHTML = `
        <h2>Bảng tin</h2>
        <button class="create-post-btn" onclick="openPostModal()">✏️ Viết bài</button>
        <div class="post">
          <div class="author">Ngọc Mai • 10 phút</div>
          <p>Trưa nay ăn món bún chả siêu ngon 😋</p>
          <img src="https://i.imgur.com/r4AdLge.jpg" />
          <div class="actions">
            <button onclick="likePost(this)">👍 Thích</button>
            <button onclick="commentPost(this)">💬 Bình luận</button>
          </div>
        </div>
        <div class="post">
          <div class="author">Lê Minh • 2 giờ</div>
          <p>Check-in cà phê sáng ☕</p>
          <img src="https://i.imgur.com/y8WNCnK.jpg" />
          <div class="actions">
            <button onclick="likePost(this)">👍 Thích</button>
            <button onclick="commentPost(this)">💬 Bình luận</button>
          </div>
        </div>`;
      break;

    case "friends":
      main.innerHTML = `
        <h2>Bạn bè</h2>
        <ul>
          <li>👩‍💼 Ngọc Mai — Online</li>
          <li>🧑‍💻 Trung Nguyễn — Online</li>
          <li>👨‍🎓 Tuấn Lê — Offline</li>
        </ul>`;
      break;

    case "games":
      main.innerHTML = `
        <h2>Game 🎮</h2>
        <div class="games">
          <div><img src="https://i.imgur.com/dPdb5Br.png"/><p>Zing Shooting</p></div>
          <div><img src="https://i.imgur.com/P5wIu8V.png"/><p>Speed Race</p></div>
          <div><img src="https://i.imgur.com/HFPIzXz.png"/><p>Puzzle Me</p></div>
        </div>`;
      break;

    case "market":
      main.innerHTML = `
        <h2>Marketplace 🛒</h2>
        <div class="market">
          <div>📱 iPhone 14 - 17.000.000đ</div>
          <div>🎧 AirPods - 2.900.000đ</div>
          <div>💻 MacBook Air M2 - 25.000.000đ</div>
        </div>`;
      break;

    case "settings":
      main.innerHTML = `
        <h2>Cài đặt ⚙️</h2>
        <p>Tài khoản: <b>ZingUser</b></p>
        <p>Email: zinguser@example.com</p>
        <button onclick="logout()">🚪 Đăng xuất</button>`;
      break;
  }
}
loadTab("feed");

// Chức năng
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

// Modal
function openPostModal() {
  modal.classList.remove("hidden");
}
closeModal.addEventListener("click", () => modal.classList.add("hidden"));
postBtn.addEventListener("click", () => {
  if (postText.value.trim() === "") return alert("Viết gì đó đi bạn ơi!");
  alert("📝 Bài viết đã đăng: " + postText.value);
  postText.value = "";
  modal.classList.add("hidden");
});
