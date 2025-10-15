// ---- CẤU HÌNH ----
const API =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://zingme-backend-3.onrender.com/"; // URL Render của bạn
// backend địa phương
// trạng thái client
let currentUser = null;
let currentChatFriend = null;
let chatPollInterval = null;

// ---- UI SELECTORS ----
const pages = {
  home: document.getElementById("page-home"),
  games: document.getElementById("page-games"),
  friends: document.getElementById("page-friends"),
  chat: document.getElementById("page-chat"),
};
const navButtons = document.querySelectorAll(".nav-btn");
const userGreet = document.getElementById("user-greet");

// login elements
const loginForm = document.getElementById("login-form");
const loginMsg = document.getElementById("login-msg");
const logoutBtn = document.getElementById("logout-btn");

// posts
const postCard = document.getElementById("post-card");
const postText = document.getElementById("post-text");
const postBtn = document.getElementById("post-btn");
const feed = document.getElementById("feed");

// games
const gamesGrid = document.getElementById("games-grid");

// friends
const friendsList = document.getElementById("friends-list");
const chatFriends = document.getElementById("chat-friends");

// chat
const chatHeader = document.getElementById("chat-header");
const messagesBox = document.getElementById("messages");
const chatInput = document.getElementById("chat-input");
const chatSend = document.getElementById("chat-send");

// nav handlers
document.getElementById("nav-home").onclick = () => showPage("home");
document.getElementById("nav-games").onclick = () => {
  showPage("games");
  loadGames();
};
document.getElementById("nav-friends").onclick = () => {
  showPage("friends");
  loadFriends();
};
document.getElementById("nav-chat").onclick = () => {
  showPage("chat");
  loadFriendsForChat();
};

// show page util
function showPage(name) {
  Object.values(pages).forEach((p) => p.classList.add("hidden"));
  pages[name].classList.remove("hidden");
  navButtons.forEach((b) => b.classList.remove("active"));
  document.querySelector(`#nav-${name}`).classList.add("active");
}

// login flow
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginMsg.textContent = "";
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  if (!username || !password) return;
  try {
    const res = await fetch(API + "/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      onLoginSuccess();
    } else {
      loginMsg.textContent = data.message || "Đăng nhập thất bại";
    }
  } catch (err) {
    loginMsg.textContent = "Lỗi kết nối server";
    console.error(err);
  }
});

// on login success
function onLoginSuccess() {
  userGreet.textContent = `Xin chào, ${currentUser.name}`;
  loginMsg.textContent = `Xin chào, ${currentUser.name} 👋`;
  loginMsg.style.color = "green";
  // hide login form
  loginForm.style.display = "none";
  document.getElementById("logout-btn").classList.remove("hidden");
  postCard.classList.remove("hidden");
  loadFeed();
}

// logout
logoutBtn.onclick = () => {
  currentUser = null;
  userGreet.textContent = "";
  loginForm.style.display = "";
  loginMsg.textContent = "";
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  postCard.classList.add("hidden");
  showPage("home");
};

// posts: load feed
async function loadFeed() {
  feed.innerHTML = "<p>Đang tải bài viết...</p>";
  try {
    const res = await fetch(API + "/posts");
    const posts = await res.json();
    feed.innerHTML = posts.map((p) => renderPost(p)).join("");
  } catch (err) {
    feed.innerHTML = "<p>Lỗi tải bài viết</p>";
  }
}
function renderPost(p) {
  const author =
    p.userId === currentUser?.id ? currentUser.name : `User ${p.userId}`;
  return `
    <div class="post-item">
      <div class="avatar"></div>
      <div class="content">
        <div class="meta"><strong>${author}</strong> · <span class="post-time">vừa xong</span></div>
        <div class="text">${escapeHtml(p.content)}</div>
      </div>
    </div>
  `;
}
function escapeHtml(s) {
  return (s || "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        c
      ])
  );
}

// create post
postBtn.onclick = async () => {
  const text = postText.value.trim();
  if (!currentUser) return alert("Bạn cần đăng nhập");
  if (!text) return;
  try {
    const res = await fetch(API + "/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: currentUser.id, content: text, likes: 0 }),
    });
    const newPost = await res.json();
    postText.value = "";
    loadFeed();
  } catch (err) {
    alert("Lỗi gửi bài");
  }
};

// games
async function loadGames() {
  gamesGrid.innerHTML = "<p>Đang tải game...</p>";
  try {
    const res = await fetch(API + "/games");
    const list = await res.json();
    gamesGrid.innerHTML = list
      .map(
        (g) => `
      <div class="game-card">
        <img src="${g.img}" alt="${g.name}" onerror="this.style.opacity=0.6"/>
        <div style="padding-top:8px">${escapeHtml(g.name)}</div>
      </div>
    `
      )
      .join("");
  } catch (e) {
    gamesGrid.innerHTML = "<p>Lỗi tải game</p>";
  }
}

// friends
async function loadFriends() {
  if (!currentUser) {
    friendsList.innerHTML = "<p>Vui lòng đăng nhập</p>";
    return;
  }
  friendsList.innerHTML = "<p>Đang tải...</p>";
  try {
    const res = await fetch(`${API}/friends/${currentUser.id}`);
    const list = await res.json();
    if (!Array.isArray(list) || list.length === 0) {
      friendsList.innerHTML = "<p>Không có bạn bè</p>";
      return;
    }
    friendsList.innerHTML = list
      .map(
        (u) => `
      <div class="friend-card">
        <img src="https://i.imgur.com/LEp6D3L.png" alt="avatar">
        <div><strong>${escapeHtml(u.name)}</strong><div class="muted">@${
          u.username
        }</div></div>
      </div>
    `
      )
      .join("");
  } catch (e) {
    friendsList.innerHTML = "<p>Lỗi tải bạn bè</p>";
  }
}

// chat: list friends for chat
async function loadFriendsForChat() {
  chatFriends.innerHTML = "<p>Đang tải...</p>";
  if (!currentUser) {
    chatFriends.innerHTML = "<p>Đăng nhập để chat</p>";
    return;
  }
  try {
    const res = await fetch(`${API}/friends/${currentUser.id}`);
    const list = await res.json();
    chatFriends.innerHTML = list
      .map(
        (u) => `
      <div class="friend-row" data-id="${u.id}" data-name="${escapeHtml(
          u.name
        )}">
        <img src="https://i.imgur.com/Kn8Qy4p.png" width="42" height="42" style="border-radius:8px">
        <div><strong>${escapeHtml(u.name)}</strong><div class="muted">@${
          u.username
        }</div></div>
      </div>
    `
      )
      .join("");
    // attach click handlers
    document.querySelectorAll(".friend-row").forEach((el) => {
      el.onclick = () => {
        const id = el.dataset.id;
        const name = el.dataset.name;
        openChatWith({ id: Number(id), name });
      };
    });
  } catch (e) {
    chatFriends.innerHTML = "<p>Lỗi tải danh sách</p>";
  }
}

function openChatWith(friend) {
  currentChatFriend = friend;
  chatHeader.textContent = `Chat với ${friend.name}`;
  messagesBox.innerHTML = "<p>Đang tải cuộc trò chuyện...</p>";
  if (chatPollInterval) clearInterval(chatPollInterval);
  fetchAndRenderMessages();
  chatPollInterval = setInterval(fetchAndRenderMessages, 2000);
}

async function fetchAndRenderMessages() {
  if (!currentUser || !currentChatFriend) return;
  try {
    const res = await fetch(
      `${API}/messages/${currentUser.id}/${currentChatFriend.id}`
    );
    const data = await res.json();
    messagesBox.innerHTML = data
      .map(
        (m) => `
      <div class="${
        m.from === currentUser.id ? "bubble-right" : "bubble-left"
      }">${escapeHtml(m.text)}</div>
    `
      )
      .join("");
    messagesBox.scrollTop = messagesBox.scrollHeight;
  } catch (e) {
    messagesBox.innerHTML = "<p>Lỗi tải tin nhắn</p>";
  }
}

chatSend.onclick = async () => {
  const text = chatInput.value.trim();
  if (!text || !currentUser || !currentChatFriend) return;
  const msg = {
    from: currentUser.id,
    to: currentChatFriend.id,
    text,
    time: new Date().toLocaleTimeString(),
  };
  try {
    await fetch(API + "/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(msg),
    });
    chatInput.value = "";
    fetchAndRenderMessages();
  } catch (e) {
    alert("Gửi thất bại");
  }
};

// init: show home
showPage("home");
