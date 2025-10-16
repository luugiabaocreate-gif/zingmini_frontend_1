/* app.js - Frontend logic for ZingMini (feed + stories + chat bubble + socket) */

/* ====== CONFIG ====== */
/* set your backend URL here */
const API = (function () {
  // auto detect on Render or local
  if (location.hostname.includes("localhost")) return "http://localhost:5000";
  // CHANGE this to your real backend domain if needed
  return "https://zingme-backend-3.onrender.com";
})();

/* If you deploy backend on different domain, set API above */

/* ====== SIMPLE AUTH (fake or real) ====== */
function fakeLogin(username, password) {
  // sample user
  const sample = {
    _id: "u1",
    name: "ZingUser",
    username: "zinguser",
    avatar: "https://randomuser.me/api/portraits/men/11.jpg",
  };
  if ((username === "zinguser" && password === "123456") || username) {
    // store user (in real case get from server & token)
    localStorage.setItem("user", JSON.stringify(sample));
    localStorage.setItem("token", "fake-token");
    return sample;
  }
  return null;
}

/* LOGIN PAGE */
if (document.getElementById("loginForm")) {
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    // try real login API first
    try {
      const res = await fetch(API + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        location.href = "home.html";
        return;
      }
    } catch (err) {}
    // fallback to fake login
    const u = fakeLogin(username, password);
    if (u) location.href = "home.html";
    else alert("Đăng nhập thất bại (xem console)");
  });
}

/* HOME PAGE LOGIC */
if (document.getElementById("feedContainer")) {
  /* ========== INIT ========== */
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token") || null;

  // theme toggle
  const themeBtn = document.getElementById("themeBtn");
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeBtn.textContent = document.body.classList.contains("dark")
      ? "☀️"
      : "🌙";
  });

  // menu tabs
  document.querySelectorAll("#menu li").forEach((li) => {
    li.addEventListener("click", () => {
      document
        .querySelectorAll("#menu li")
        .forEach((x) => x.classList.remove("active"));
      li.classList.add("active");
      loadTab(li.dataset.tab);
    });
  });

  // Socket.IO setup (if backend supports)
  let socket = null;
  function connectSocket() {
    try {
      socket = io(API, { autoConnect: false });
      // if token use auth
      if (token) socket.auth = { token };
      socket.connect();
      // identify (if backend expects userId)
      if (user && socket.connected) socket.emit("identify", user._id);
      socket.on("connect", () => console.log("socket connected", socket.id));
      socket.on("new_post", (post) => addPostToFeed(post, true));
      socket.on("new_message", (m) => onIncomingMessage(m));
    } catch (e) {
      console.warn("Socket not connected:", e);
    }
  }
  connectSocket();

  /* ======= DATA (fake initial) ======= */
  const fakeStories = [
    {
      id: "s1",
      name: "Trung",
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      img: "https://picsum.photos/300/500?random=11",
    },
    {
      id: "s2",
      name: "Mai",
      avatar: "https://randomuser.me/api/portraits/women/45.jpg",
      img: "https://picsum.photos/300/500?random=12",
    },
    {
      id: "s3",
      name: "Tuấn",
      avatar: "https://randomuser.me/api/portraits/men/11.jpg",
      img: "https://picsum.photos/300/500?random=13",
    },
    {
      id: "s4",
      name: "Hạnh",
      avatar: "https://randomuser.me/api/portraits/women/50.jpg",
      img: "https://picsum.photos/300/500?random=14",
    },
    {
      id: "s5",
      name: "Phong",
      avatar: "https://randomuser.me/api/portraits/men/5.jpg",
      img: "https://picsum.photos/300/500?random=15",
    },
  ];

  const fakeContacts = [
    {
      id: "u2",
      name: "Trung Nguyễn",
      avatar: "https://randomuser.me/api/portraits/men/10.jpg",
      online: true,
    },
    {
      id: "u3",
      name: "Ngọc Mai",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      online: true,
    },
    {
      id: "u4",
      name: "Tuấn Lê",
      avatar: "https://randomuser.me/api/portraits/men/31.jpg",
      online: false,
    },
  ];

  const fakePosts = [
    {
      id: "p1",
      user: {
        name: "Ngọc Mai",
        avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      },
      content: "Trưa nay ăn bún chả ngon quá!",
      image: "https://picsum.photos/900/400?random=21",
      likes: 12,
      comments: [],
    },
    {
      id: "p2",
      user: {
        name: "Lê Minh",
        avatar: "https://randomuser.me/api/portraits/men/22.jpg",
      },
      content: "Check-in cà phê sáng ☕",
      image: "https://picsum.photos/900/400?random=22",
      likes: 34,
      comments: [],
    },
  ];

  /* ====== RENDER STORIES ====== */
  function renderStories() {
    const cont = document.getElementById("stories");
    cont.innerHTML = "";
    // add "create story" card
    const createCard = document.createElement("div");
    createCard.className = "story";
    createCard.innerHTML = `
      <div class="avatar-wrap" style="position:absolute;top:12px;left:50%;transform:translateX(-50%);width:56px;height:56px;border-radius:50%;background:linear-gradient(45deg,#ffd1e6,#fff);padding:3px;">
        <img src="${
          user?.avatar || "https://randomuser.me/api/portraits/men/11.jpg"
        }" style="width:100%;height:100%;border-radius:50%;object-fit:cover" />
      </div>
      <div style="position:absolute;left:12px;bottom:12px;color:#333;font-weight:700">Tạo tin</div>
    `;
    createCard.addEventListener("click", () => openPostModal());
    cont.appendChild(createCard);

    fakeStories.forEach((s) => {
      const el = document.createElement("div");
      el.className = "story";
      el.innerHTML = `
        <img class="s-bg" src="${s.img}" alt="">
        <div class="avatar-wrap"><img src="${s.avatar}" alt=""></div>
        <div class="label">${s.name}</div>
      `;
      el.addEventListener("click", () => openStoryPopup(s));
      cont.appendChild(el);
    });
  }
  renderStories();

  /* ====== RENDER CONTACTS ====== */
  function renderContacts() {
    const ul = document.getElementById("contactsList");
    ul.innerHTML = "";
    fakeContacts.forEach((c) => {
      const li = document.createElement("li");
      li.innerHTML = `<img src="${c.avatar}"/> ${
        c.name
      } <span style="margin-left:auto;color:${
        c.online ? "#22c55e" : "#9aa0a6"
      }">●</span>`;
      li.addEventListener("click", () => openChat(c));
      ul.appendChild(li);
    });
  }
  renderContacts();

  /* ====== FEED ====== */
  function renderFeed() {
    const feed = document.getElementById("feedContainer");
    feed.innerHTML = "";

    // composer
    const composer = document.createElement("div");
    composer.className = "composer";
    composer.innerHTML = `<img src="${
      user?.avatar || "https://randomuser.me/api/portraits/men/11.jpg"
    }" />
      <div style="flex:1">
        <textarea id="composerText" placeholder="Bạn đang nghĩ gì?"></textarea>
        <div class="compose-actions">
          <button class="btn secondary" id="openPostBtn">Thêm ảnh</button>
          <button class="btn primary" id="openPostModalBtn">Đăng</button>
        </div>
      </div>`;
    feed.appendChild(composer);

    document
      .getElementById("openPostModalBtn")
      .addEventListener("click", () => openPostModal());
    document.getElementById("openPostBtn").addEventListener("click", () => {
      alert("Chức năng upload ảnh: cần backend hoặc Cloudinary. Sẽ mở modal.");
      openPostModal();
    });

    // posts
    fakePosts.forEach((p) => {
      addPostToFeed(p, false);
    });
  }
  renderFeed();

  /* add single post to feed */
  function addPostToFeed(post, prepend = true) {
    const feed = document.getElementById("feedContainer");
    const el = document.createElement("div");
    el.className = "post";
    el.innerHTML = `
      <div class="meta">
        <img src="${post.user.avatar}" />
        <div>
          <div style="font-weight:700">${post.user.name}</div>
          <div style="font-size:12px;color:var(--muted)">vừa xong</div>
        </div>
      </div>
      <div class="content">${post.content || ""}</div>
      ${post.image ? `<img class="post-image" src="${post.image}" />` : ""}
      <div class="actions">
        <button class="btn" onclick="window.likePost(this)">👍 ${
          post.likes || 0
        }</button>
        <button class="btn" onclick="window.commentPost(this)">💬 Bình luận</button>
      </div>
    `;
    if (prepend) feed.insertBefore(el, feed.children[1] || feed.firstChild);
    else feed.appendChild(el);
  }

  // expose like/comment for buttons
  window.likePost = function (btn) {
    btn.textContent = "❤️ Đã thích";
    btn.disabled = true;
  };
  window.commentPost = function (btn) {
    const c = prompt("Viết bình luận:");
    if (c) alert("Gửi bình luận: " + c);
  };

  /* ====== CHAT UI ====== */
  const chatContainer = document.getElementById("chatContainer");
  const openChats = {}; // keyed by user id

  function openChat(userObj) {
    if (openChats[userObj.id]) {
      return; // already open
    }
    const win = document.createElement("div");
    win.className = "chat-window";
    win.innerHTML = `
      <div class="chat-header"><img src="${userObj.avatar}" style="width:36px;height:36px;border-radius:50%"/> <div class="title">${userObj.name}</div></div>
      <div class="chat-body" id="chat-body-${userObj.id}"></div>
      <div class="chat-input"><input id="chat-input-${userObj.id}" placeholder="Gửi tin nhắn..." /><button class="btn primary" id="chat-send-${userObj.id}">Gửi</button></div>
    `;
    chatContainer.appendChild(win);
    openChats[userObj.id] = true;

    document
      .getElementById(`chat-send-${userObj.id}`)
      .addEventListener("click", () => {
        const val = document
          .getElementById(`chat-input-${userObj.id}`)
          .value.trim();
        if (!val) return;
        appendMessageToChat(userObj.id, { from: "me", text: val });
        // send via socket + api (if available)
        if (socket && socket.connected) {
          socket.emit("send_message", {
            from: JSON.parse(localStorage.getItem("user"))._id,
            to: userObj.id,
            text: val,
          });
        } else {
          // fallback: call REST
          fetch(API + "/messages", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + (localStorage.getItem("token") || ""),
            },
            body: JSON.stringify({ to: userObj.id, text: val }),
          }).catch(() => {});
        }
        document.getElementById(`chat-input-${userObj.id}`).value = "";
      });
  }

  function appendMessageToChat(userId, msg) {
    const body = document.getElementById(`chat-body-${userId}`);
    if (!body) return;
    const el = document.createElement("div");
    el.style.padding = "6px";
    el.style.borderRadius = "8px";
    el.style.background =
      msg.from === "me" ? "linear-gradient(90deg,#4a90e2,#8a3ab9)" : "#f1f3f5";
    el.style.color = msg.from === "me" ? "#fff" : "#000";
    el.style.alignSelf = msg.from === "me" ? "flex-end" : "flex-start";
    el.textContent = msg.text;
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
  }

  function onIncomingMessage(msg) {
    // msg: {from, to, text, ...}
    const from = msg.from ? msg.from._id || msg.from : msg.fromId || "uX";
    // if chat open, append; else show notification (for now: alert)
    if (openChats[from]) {
      appendMessageToChat(from, { from: "them", text: msg.text || msg });
    } else {
      // create small chat window automatically
      // find contact info
      const contact = fakeContacts.find((c) => c.id === from) || {
        id: from,
        name: msg.from?.name || "Người lạ",
        avatar: "https://randomuser.me/api/portraits/lego/1.jpg",
      };
      openChat(contact);
      appendMessageToChat(contact.id, { from: "them", text: msg.text });
    }
  }

  /* ====== POST MODAL ====== */
  const postModal = document.getElementById("postModal");
  document
    .getElementById("postCancel")
    .addEventListener("click", () => postModal.classList.add("hidden"));
  document.getElementById("postSubmit").addEventListener("click", async () => {
    const text = document.getElementById("postText").value.trim();
    const file = document.getElementById("postImage").files[0];
    if (!text && !file) {
      alert("Nhập nội dung hoặc chọn ảnh");
      return;
    }

    // if backend supports multipart /posts -> send
    if (navigator.onLine && API.includes("http")) {
      try {
        const form = new FormData();
        form.append("content", text);
        if (file) form.append("images", file);
        const res = await fetch(API + "/posts", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + (localStorage.getItem("token") || ""),
          },
          body: form,
        });
        if (res.ok) {
          const newPost = await res.json();
          addPostToFeed(
            {
              user: newPost.user || {
                name: (JSON.parse(localStorage.getItem("user")) || {}).name,
                avatar: (JSON.parse(localStorage.getItem("user")) || {}).avatar,
              },
              content: newPost.content,
              image: newPost.images && newPost.images[0],
              likes: 0,
            },
            true
          );
        } else {
          throw new Error("API error");
        }
      } catch (err) {
        // fallback: local add
        addPostToFeed(
          {
            user: JSON.parse(localStorage.getItem("user")) || {
              name: "Bạn",
              avatar: "",
            },
            content: text,
            image: file ? URL.createObjectURL(file) : null,
            likes: 0,
          },
          true
        );
      }
    } else {
      addPostToFeed(
        {
          user: JSON.parse(localStorage.getItem("user")) || {
            name: "Bạn",
            avatar: "",
          },
          content: text,
          image: file ? URL.createObjectURL(file) : null,
          likes: 0,
        },
        true
      );
    }

    document.getElementById("postText").value = "";
    document.getElementById("postImage").value = "";
    postModal.classList.add("hidden");
  });

  function openPostModal() {
    postModal.classList.remove("hidden");
  }

  /* ====== UTILS: open story viewer (simple) ====== */
  function openStoryPopup(story) {
    alert(story.name + " — story demo");
  }

  /* ====== TAB LOADER (feed/friends/games...) ====== */
  function loadTab(tab) {
    // feed tab already default; else replace main feed content
    const feed = document.getElementById("feedContainer");
    if (tab === "feed") {
      // show feed
      renderFeed();
    } else if (tab === "friends") {
      feed.innerHTML = `<h3>Danh sách bạn bè</h3><ul>${fakeContacts
        .map(
          (c) =>
            `<li style="padding:8px 0"><img src="${c.avatar}" style="width:36px;height:36px;border-radius:50%;margin-right:8px"/>${c.name} <button style="margin-left:8px" onclick="window.openChatFromGlobal('${c.id}')">Nhắn</button></li>`
        )
        .join("")}</ul>`;
      // expose global open chat
      window.openChatFromGlobal = function (id) {
        const c = fakeContacts.find((x) => x.id === id);
        if (c) openChat(c);
      };
    } else if (tab === "games") {
      feed.innerHTML = `<h3>Game</h3><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">${[
        "Gunny",
        "Boom",
        "Audition",
        "Puzzle Me",
        "Speed Race",
      ]
        .map(
          (g) =>
            `<div class="post"><img src="https://picsum.photos/400/200?random=${
              Math.random() * 100
            }" style="width:100%;height:120px;object-fit:cover;border-radius:8px"/><div style="padding:8px 0;font-weight:700">${g}</div><button class="btn primary" onclick="alert('Mở game ${g} (demo)')">Chơi</button></div>`
        )
        .join("")}</div>`;
    } else if (tab === "market") {
      feed.innerHTML = `<h3>Marketplace</h3><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px">${[
        1, 2, 3, 4,
      ]
        .map(
          (i) =>
            `<div class="post"><img src="https://picsum.photos/400/200?random=${
              30 + i
            }" style="width:100%;height:140px;object-fit:cover;border-radius:8px"/><div style="padding:8px 0;font-weight:700">Sản phẩm ${i}</div><div>Giá: ${
              i * 2
            }00.000đ</div></div>`
        )
        .join("")}</div>`;
    } else if (tab === "settings") {
      feed.innerHTML = `<h3>Cài đặt</h3><p>Tên: ${
        (JSON.parse(localStorage.getItem("user")) || {}).name || "ZingUser"
      }</p><button class="btn secondary" onclick="localStorage.clear();location.href='index.html'">Đăng xuất</button>`;
    }
  }

  /* load default */
  loadTab("feed");

  // auto scroll stories every 3.5s
  const sc = document.querySelector(".stories");
  let sp = 0;
  setInterval(() => {
    if (!sc) return;
    sp += 140;
    if (sp > sc.scrollWidth) sp = 0;
    sc.scrollTo({ left: sp, behavior: "smooth" });
  }, 3500);
}
