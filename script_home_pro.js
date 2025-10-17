// script_home_pro.js — ZingMini Home Full Realtime Version 💙

const API_URL = "https://zingme-backend-16.onrender.com";
const socket = io(API_URL, { transports: ["websocket"] });

const token = localStorage.getItem("zing_token");
const currentUser = JSON.parse(localStorage.getItem("zing_user"));

if (!token || !currentUser) {
  window.location.href = "index.html";
}

// Hiển thị tên người dùng
const userNameDisplay = document.getElementById("userNameDisplay");
userNameDisplay.textContent = currentUser.name || "Ẩn danh";

// Đăng ký người dùng với server qua socket
socket.emit("register_user", { name: currentUser.name });

// Gửi tin nhắn
const chatText = document.getElementById("chatText");
const sendChat = document.getElementById("sendChat");
const chatBody = document.getElementById("chatBody");

sendChat.addEventListener("click", () => {
  const msg = chatText.value.trim();
  if (!msg) return;
  socket.emit("send_message", { text: msg, user: currentUser.name });
  chatText.value = "";
});

// Nhận tin nhắn từ server
socket.on("receive_message", (data) => {
  const msgEl = document.createElement("div");
  msgEl.classList.add("msg");
  if (data.user === currentUser.name) msgEl.classList.add("self");
  msgEl.innerHTML = `<b>${data.user}</b>: ${data.text} <span class="time">${data.time}</span>`;
  chatBody.appendChild(msgEl);
  chatBody.scrollTop = chatBody.scrollHeight;
});

// Cập nhật danh sách bạn bè online
socket.on("online_users", (list) => {
  const friendsList = document.getElementById("friendsList");
  friendsList.innerHTML = "";
  list.forEach((name) => {
    const li = document.createElement("li");
    li.classList.add("online");
    li.innerHTML = `<span class="dot"></span> ${name}`;
    friendsList.appendChild(li);
  });
});

// Xử lý đăng bài
const postForm = document.getElementById("postForm");
const feed = document.getElementById("feed");

postForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const content = document.getElementById("content").value.trim();
  const image = document.getElementById("image").files[0];

  const formData = new FormData();
  formData.append("content", content);
  if (image) formData.append("image", image);

  try {
    const res = await fetch(`${API_URL}/posts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message || "Lỗi khi đăng bài");

    document.getElementById("content").value = "";
    document.getElementById("image").value = "";

    renderPost(data, true);
  } catch (err) {
    console.error(err);
    alert("Không thể đăng bài.");
  }
});

// Lấy danh sách bài viết (mới nhất lên đầu)
async function loadPosts() {
  try {
    const res = await fetch(`${API_URL}/posts`);
    const posts = await res.json();
    feed.innerHTML = "";
    posts.forEach((post) => renderPost(post, false));
  } catch (err) {
    console.error(err);
  }
}

// Hiển thị bài viết
function renderPost(post, prepend = false) {
  const postEl = document.createElement("div");
  postEl.classList.add("post");
  const imageHTML = post.image
    ? `<div class="post-img-wrap"><img src="${API_URL}${post.image}" alt="ảnh bài viết"/></div>`
    : "";
  postEl.innerHTML = `
    <div class="post-header"><b>${
      post.user?.name || "Ẩn danh"
    }</b> <span class="muted">${new Date(
    post.createdAt
  ).toLocaleString()}</span></div>
    <div class="post-content">${post.content || ""}</div>
    ${imageHTML}
  `;
  if (prepend) {
    feed.insertBefore(postEl, feed.firstChild);
  } else {
    feed.appendChild(postEl);
  }
}

// Load Story + Game mẫu (hiệu ứng mượt)
function loadStoriesAndGames() {
  const stories = document.getElementById("stories");
  const gamesList = document.getElementById("gamesList");

  const demoStories = [
    { name: "Mai Linh", img: "https://i.pravatar.cc/150?img=5" },
    { name: "Huy", img: "https://i.pravatar.cc/150?img=11" },
    { name: "Phương", img: "https://i.pravatar.cc/150?img=22" },
    { name: "Quân", img: "https://i.pravatar.cc/150?img=25" },
  ];
  stories.innerHTML = demoStories
    .map(
      (s) => `
    <div class="story">
      <img src="${s.img}" alt="${s.name}" />
      <div>${s.name}</div>
    </div>`
    )
    .join("");

  const demoGames = [
    { title: "Zing Speed Mini", img: "https://i.imgur.com/ovE9a8s.png" },
    { title: "Avatar Life", img: "https://i.imgur.com/DqYFi6Z.png" },
    { title: "Farm Dream", img: "https://i.imgur.com/1Rx1Z1U.png" },
  ];
  gamesList.innerHTML = demoGames
    .map(
      (g) => `
      <div class="game-item">
        <img src="${g.img}" alt="${g.title}" class="game-thumb" />
        <div>${g.title}</div>
      </div>`
    )
    .join("");
}

// Đăng xuất
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("zing_token");
  localStorage.removeItem("zing_user");
  window.location.href = "index.html";
});

// Khởi động
loadPosts();
loadStoriesAndGames();

console.log("[ZingMini] Home loaded successfully ✨");
