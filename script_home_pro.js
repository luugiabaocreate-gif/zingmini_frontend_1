// Hiển thị bài viết mẫu
const posts = [
  {
    author: "Mai",
    content: "Ngày đẹp trời để viết vài dòng 😄",
    img: "assets/img/avatar1.jpg",
  },
  {
    author: "Tuấn",
    content: "Vừa hoàn thành project! 💪",
    img: "assets/img/avatar2.jpg",
  },
  {
    author: "Phương",
    content: "Đi chơi cùng bạn bè cuối tuần ❤️",
    img: "assets/img/avatar3.jpg",
  },
  {
    author: "Trâm",
    content: "ZingMini thật tuyệt!",
    img: "assets/img/avatar4.jpg",
  },
];

function renderFeed() {
  const feed = document.getElementById("feed");
  feed.innerHTML = posts
    .map(
      (p) => `
    <div class="post">
      <div class="post-header">
        <img src="${p.img}" alt="${p.author}" />
        <div>
          <h4>${p.author}</h4>
          <small>${new Date().toLocaleString()}</small>
        </div>
      </div>
      <p>${p.content}</p>
      <img class="post-image" src="${p.img}" alt="Post image" />
    </div>
  `
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderFeed();

  const btn = document.getElementById("themeToggle");
  btn.onclick = () => {
    document.body.classList.toggle("dark");
    btn.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
  };
});
