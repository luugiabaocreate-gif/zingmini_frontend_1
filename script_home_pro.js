// 💙 ZingMini Classic Script - Realtime + Hiệu ứng sáng chat + Bóng Zing cũ
const backendURL = "https://zingme-backend-16.onrender.com";

// Lấy token + user từ localStorage
// 🔧 Fix lỗi ẩn danh: kiểm tra cả localStorage và sessionStorage
const token =
  localStorage.getItem("token") ||
  sessionStorage.getItem("token") ||
  JSON.parse(localStorage.getItem("localUser") || "{}").token ||
  "";
const localUser =
  JSON.parse(localStorage.getItem("user") || "{}") ||
  JSON.parse(localStorage.getItem("localUser") || "{}");

// Kiểm tra đăng nhập
if (!token) {
  alert("Vui lòng đăng nhập trước!");
  window.location.href = "index.html";
}

// Hiển thị thông tin user
async function loadProfile() {
  try {
    const res = await fetch(`${backendURL}/api/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    document.getElementById("profileName").textContent =
      data.name || "Zing User";
    document.getElementById("profileAvatar").src =
      data.avatar || "https://i.ibb.co/5r1XkYP/default-avatar.png";
  } catch (err) {
    console.error("Lỗi lấy profile:", err);
  }
}

// Đăng bài
async function createPost() {
  const content = document.getElementById("statusInput").value.trim();
  const imageFile = document.getElementById("imageInput").files[0];
  if (!content && !imageFile) return alert("Hãy nhập nội dung hoặc chọn ảnh!");

  const formData = new FormData();
  formData.append("content", content);
  if (imageFile) formData.append("image", imageFile);

  try {
    const res = await fetch(`${backendURL}/api/posts`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const post = await res.json();
    document.getElementById("statusInput").value = "";
    document.getElementById("imageInput").value = "";
    addPostToFeed(post, true);
  } catch (err) {
    console.error("Lỗi khi đăng bài:", err);
  }
}

// Hiển thị bài viết
function addPostToFeed(post, isNew = false) {
  const feed = document.getElementById("feed");
  const div = document.createElement("div");
  div.className = "post";
  div.innerHTML = `
    <div class="post-header">
      <img src="${
        post.user?.avatar || "https://i.ibb.co/5r1XkYP/default-avatar.png"
      }" />
      <div>${post.user?.name || "Ẩn danh"}</div>
    </div>
    <div class="post-content">${post.content || ""}</div>
    ${
      post.image
        ? `<div class="post-img-wrap"><img src="${post.image}" /></div>`
        : ""
    }
  `;
  if (isNew) feed.prepend(div);
  else feed.appendChild(div);
}

// Load bài viết
async function loadPosts() {
  try {
    const res = await fetch(`${backendURL}/api/posts`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const posts = await res.json();
    const feed = document.getElementById("feed");
    feed.innerHTML = "";
    posts.reverse().forEach((post) => addPostToFeed(post));
  } catch (err) {
    console.error("Lỗi tải bài:", err);
  }
}

// ---------- Story (Fake hiển thị demo) ----------
function loadStories() {
  const stories = [
    { name: "Zing Team", img: "https://i.ibb.co/NF3ZcHv/story1.jpg" },
    { name: "Sunny", img: "https://i.ibb.co/pKq8R7Z/story2.jpg" },
    { name: "Music", img: "https://i.ibb.co/9q7R7Xw/story3.jpg" },
  ];
  const box = document.getElementById("storyBox");
  box.innerHTML = stories
    .map(
      (s) => `
      <div class="story">
        <img src="${s.img}" alt="">
        <div>${s.name}</div>
      </div>
    `
    )
    .join("");
}

// ---------- Friends (Fake online) ----------
function loadFriends() {
  const friends = [
    { name: "Miu Miu", avatar: "https://i.ibb.co/0nCqxnX/ava1.jpg" },
    { name: "An An", avatar: "https://i.ibb.co/sy2jV7r/ava2.jpg" },
    { name: "Ken", avatar: "https://i.ibb.co/ZJ3K9mP/ava3.jpg" },
  ];
  const ul = document.getElementById("friendsList");
  ul.innerHTML = friends
    .map(
      (f) => `
      <li><span class="dot"></span><img src="${f.avatar}" width="28" height="28" style="border-radius:50%"> ${f.name}</li>
    `
    )
    .join("");
}

// ---------- Friend suggestions ----------
function loadSuggestions() {
  const suggests = [
    { name: "Minh Tâm", img: "https://i.ibb.co/SsYQwXH/ava4.jpg" },
    { name: "Hà My", img: "https://i.ibb.co/sCKs2rS/ava5.jpg" },
    { name: "Tú Anh", img: "https://i.ibb.co/G5ScvLZ/ava6.jpg" },
  ];
  const box = document.getElementById("suggestBox");
  box.innerHTML = suggests
    .map(
      (s) => `
      <div class="suggest-item">
        <div class="suggest-info">
          <img src="${s.img}" />
          <div>${s.name}</div>
        </div>
        <button class="add-friend">Kết bạn</button>
      </div>
    `
    )
    .join("");
}

// ---------- Games ----------
function loadGames() {
  const games = [
    { name: "Gunny Classic", thumb: "https://i.ibb.co/k0FbD3S/gunny.jpg" },
    { name: "Boom Online", thumb: "https://i.ibb.co/X5FrQmq/boom.jpg" },
    { name: "Zing Speed", thumb: "https://i.ibb.co/X2y6v5r/zingspeed.jpg" },
  ];
  const box = document.getElementById("gameList");
  box.innerHTML = games
    .map(
      (g) => `
      <div class="game-item">
        <img class="game-thumb" src="${g.thumb}">
        <div>${g.name}</div>
      </div>
    `
    )
    .join("");
}

// ---------- Chat ----------
let socket;
function initChat() {
  socket = io(backendURL, { transports: ["websocket"] });

  const chatBody = document.getElementById("chatBody");
  const chatInput = document.getElementById("chatInput");
  const sendBtn = document.getElementById("sendBtn");

  socket.on("connect", () => console.log("✅ Đã kết nối socket"));

  socket.on("receiveMessage", (msg) => {
    showMessage(msg, false);
    flashChat();
  });

  sendBtn.addEventListener("click", () => {
    const text = chatInput.value.trim();
    if (!text) return;
    const msg = { user: localUser.name, text };
    showMessage(msg, true);
    socket.emit("sendMessage", msg);
    chatInput.value = "";
  });
}

function showMessage(msg, isSelf) {
  const chatBody = document.getElementById("chatBody");
  const div = document.createElement("div");
  div.className = "msg" + (isSelf ? " self" : "");
  div.innerHTML = `${
    msg.text
  }<div class="time">${new Date().toLocaleTimeString()}</div>`;
  chatBody.appendChild(div);
  chatBody.scrollTop = chatBody.scrollHeight;
}

// Hiệu ứng sáng khi có tin nhắn mới
function flashChat() {
  const chatHeader = document.querySelector(".chat-header");
  chatHeader.style.boxShadow = "0 0 20px #46b2ff";
  setTimeout(() => (chatHeader.style.boxShadow = "none"), 1000);
}

// ---------- Khởi tạo ----------
window.addEventListener("DOMContentLoaded", () => {
  loadProfile();
  loadStories();
  loadFriends();
  loadSuggestions();
  loadGames();
  loadPosts();
  initChat();
});
