/* script_home_pro.js
   Requires app.js present and request(), getToken(), logout() available.
*/

(function () {
  // -----------------------
  // Simple sample data for stories & games
  // -----------------------
  const STORIES = [
    { name: "Mai", img: "assets/img/avatar1.jpg", link: "#" },
    { name: "Tuấn", img: "assets/img/avatar2.jpg", link: "#" },
    { name: "Phương", img: "assets/img/avatar3.jpg", link: "#" },
    { name: "Trâm", img: "assets/img/avatar4.jpg", link: "#" },
  ];

  const GAMES = [
    {
      title: "Mini Race",
      img: "assets/img/avatar1.jpg",
      url: "https://example.com/game1",
    },
    {
      title: "Puzzle Land",
      img: "assets/img/avatar2.jpg",
      url: "https://example.com/game2",
    },
  ];

  // -----------------------
  // init UI
  // -----------------------
  function initUI() {
    // stories
    const storiesRow = document.getElementById("storiesRow");
    STORIES.forEach((s) => {
      const el = document.createElement("div");
      el.className = "story";
      el.innerHTML = `
        <a href="${s.link}" target="_blank">
          <div class="avatar"><img src="${s.img}" alt="${s.name}" style="width:100%;height:100%;object-fit:cover"></div>
        </a>
        <div class="name">${s.name}</div>
      `;
      storiesRow.appendChild(el);
    });

    // games
    const gameList = document.getElementById("gameList");
    GAMES.forEach((g) => {
      const gm = document.createElement("div");
      gm.className = "game-item";
      gm.innerHTML = `
        <img src="${g.img}" alt="${g.title}">
        <div class="gcol">
          <div style="font-weight:700">${g.title}</div>
          <div style="font-size:13px;color:#6b7890">Vui chơi cùng bạn bè</div>
        </div>
        <div><a class="play-btn" href="${g.url}" target="_blank">Chơi ngay</a></div>
      `;
      gameList.appendChild(gm);
    });

    // bind logout
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn)
      logoutBtn.addEventListener("click", () => {
        if (typeof logout === "function") logout();
        else {
          localStorage.removeItem("zing_token");
          localStorage.removeItem("zing_user");
          location.href = "index.html";
        }
      });

    // post form submit
    const postForm = document.getElementById("postForm");
    postForm.addEventListener("submit", createPost);
    document.getElementById("submitPost").addEventListener("click", (e) => {
      e.preventDefault();
      createPost();
    });
  }

  // -----------------------
  // Load posts from backend
  // -----------------------
  async function loadPosts() {
    const container = document.getElementById("posts");
    if (!container) return;
    container.innerHTML = `<p style="color:#6b7890">Đang tải bài viết...</p>`;

    try {
      // request() comes from your app.js
      const posts = await request("/posts", "GET");
      if (!Array.isArray(posts) || posts.length === 0) {
        container.innerHTML = `<div class="card" style="text-align:center;color:#6b7890">Chưa có bài viết nào 💬</div>`;
        return;
      }
      // newest first
      posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      container.innerHTML = posts.map(renderPost).join("");
    } catch (err) {
      console.error("Load posts error:", err);
      container.innerHTML = `<div class="card" style="text-align:center;color:#d44949">Không tải được bài viết</div>`;
    }
  }

  function renderPost(p) {
    const user = p.user || "Ẩn danh";
    const time = p.createdAt ? new Date(p.createdAt).toLocaleString() : "";
    const content = p.content ? escapeHtml(p.content) : "";
    const image = p.image
      ? `<img class="post-img" src="${p.image}" alt="Post image">`
      : "";
    return `
      <div class="post card">
        <div class="post-header">
          <div><strong>${escapeHtml(user)}</strong></div>
          <div style="color:#7a8597;font-size:13px">${time}</div>
        </div>
        <div style="color:#1b2330">${content}</div>
        ${image}
      </div>
    `;
  }

  // -----------------------
  // Create post
  // -----------------------
  async function createPost(e) {
    if (e && e.preventDefault) e.preventDefault();

    const contentEl = document.getElementById("postContent");
    const imageEl = document.getElementById("postImage");
    const note = document.getElementById("postNote");
    const content = contentEl.value.trim();
    const file = imageEl.files && imageEl.files[0];

    if (!content && !file) {
      alert("Bạn cần viết gì đó hoặc chọn ảnh để đăng 😅");
      return;
    }

    note.textContent = "Đang đăng...";
    try {
      const form = new FormData();
      const userObj = JSON.parse(localStorage.getItem("zing_user") || "null");
      form.append("user", userObj?.name || userObj?.email || "Ẩn danh");
      form.append("content", content);
      if (file) form.append("image", file);

      // request with isForm = true (app.js request supports isForm param)
      await request("/posts", "POST", form, true);

      contentEl.value = "";
      imageEl.value = "";
      note.textContent = "Đã đăng!";
      setTimeout(() => (note.textContent = ""), 1600);
      loadPosts();
    } catch (err) {
      console.error("Create post err:", err);
      alert("Không thể đăng bài: " + (err.message || err));
      note.textContent = "";
    }
  }

  // -----------------------
  // Helpers
  // -----------------------
  function escapeHtml(s) {
    if (!s) return "";
    return s.replace(/[&<>"']/g, function (m) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[m];
    });
  }

  // init
  initUI();
  // wait a tiny bit for app.js to be ready, then load posts
  setTimeout(loadPosts, 250);
})();
