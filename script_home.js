const main = document.getElementById("mainContent");
const menuItems = document.querySelectorAll("#menu li");

menuItems.forEach((item) => {
  item.addEventListener("click", () => {
    // Gỡ active cũ
    menuItems.forEach((i) => i.classList.remove("active"));
    item.classList.add("active");

    // Lấy tab
    const tab = item.dataset.tab;
    loadTab(tab);
  });
});

// ===== Nội dung từng tab =====
function loadTab(tab) {
  switch (tab) {
    case "feed":
      main.innerHTML = `
        <h2>Bảng tin</h2>
        <div class="post"><strong>Lê Minh</strong>: Hôm nay trời đẹp quá 🌤️</div>
        <div class="post"><strong>Ngọc Anh</strong>: Đi cà phê với bạn nè ☕</div>
        <div class="post"><strong>Tuấn</strong>: Xem phim mới siêu hay 🎬</div>
      `;
      break;

    case "friends":
      main.innerHTML = `
        <h2>Bạn bè</h2>
        <ul class="friend-list">
          <li>👩‍💼 Ngọc Mai — Online</li>
          <li>👨‍💻 Trung Nguyễn — Offline</li>
          <li>🧑‍🎓 Phạm Linh — Online</li>
        </ul>
      `;
      break;

    case "games":
      main.innerHTML = `
        <h2>Game mini 🎮</h2>
        <div class="games">
          <div>🎯 Zing Shooting</div>
          <div>🧩 Puzzle Me</div>
          <div>🏎️ Speed Race</div>
        </div>
      `;
      break;

    case "memories":
      main.innerHTML = `
        <h2>Kỷ niệm</h2>
        <p>Hôm nay 1 năm trước: bạn đã đăng "ZingMini ra mắt rồi!" 🎉</p>
      `;
      break;

    case "market":
      main.innerHTML = `
        <h2>Marketplace 🛍️</h2>
        <div class="market">
          <div>📱 iPhone 13 - 14.000.000đ</div>
          <div>🎧 Tai nghe ZingSound - 299.000đ</div>
          <div>💻 Laptop mini - 7.900.000đ</div>
        </div>
      `;
      break;

    case "settings":
      main.innerHTML = `
        <h2>Cài đặt tài khoản ⚙️</h2>
        <p>Tên: ZingUser</p>
        <p>Email: zinguser@example.com</p>
        <button onclick="alert('Đăng xuất thành công!'); window.location='index.html';">Đăng xuất</button>
      `;
      break;
  }
}

// Mặc định hiển thị feed
loadTab("feed");
