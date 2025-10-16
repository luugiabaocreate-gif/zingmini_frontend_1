// home.js (for home.html)
(function () {
  const user = getUser();
  if (!user || !getToken()) {
    // not logged => back to login
    if (location.pathname.indexOf("home.html") !== -1)
      location.href = "index.html";
  }

  // logout
  document.getElementById("logoutBtn").addEventListener("click", logout);

  // mock friends + stories
  const friends = [
    { name: "Mai", avatar: "assets/img/avatar1.jpg" },
    { name: "Tuấn", avatar: "assets/img/avatar2.jpg" },
    { name: "Phương", avatar: "assets/img/avatar3.jpg" },
    { name: "Trâm", avatar: "assets/img/avatar4.jpg" },
  ];

  // render friends & stories
  const friendList = document.getElementById("friendList");
  friends.forEach((f) => {
    const li = document.createElement("li");
    li.textContent = f.name;
    friendList.appendChild(li);
  });

  const storiesRow = document.getElementById("storiesRow");
  friends.forEach((f) => {
    const el = document.createElement("div");
    el.className = "story";
    el.innerHTML = `
      <a href="#" onclick="return false;">
        <div class="avatar"><img src="${f.avatar}" alt="${f.name}"></div>
        <div class="story-name">${f.name}</div>
      </a>`;
    storiesRow.appendChild(el);
  });

  // Post preview
  const postImage = document.getElementById("postImage");
  const previewBox = document.getElementById("previewBox");
  const previewImg = document.getElementById("previewImg");
  const clearPreview = document.getElementById("clearPreview");

  postImage.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) {
      previewBox.style.display = "none";
      return;
    }
    const url = URL.createObjectURL(file);
    previewImg.src = url;
    previewBox.style.display = "flex";
  });
  clearPreview.addEventListener("click", () => {
    postImage.value = "";
    previewImg.src = "";
    previewBox.style.display = "none";
  });

  // load feed
  async function loadPosts() {
    try {
      const posts = await request("/posts", "GET");
      const feed = document.getElementById("feed");
      feed.innerHTML = "";
      (posts || [])
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .forEach((p) => {
          const node = document.createElement("div");
          node.className = "feed-item";
          node.innerHTML = `
          <div class="meta"><div><strong>${
            p.user || "Ẩn danh"
          }</strong></div><div>${new Date(
            p.createdAt
          ).toLocaleString()}</div></div>
          <div class="content">${escapeHtml(p.content || "")}</div>
          ${
            p.image
              ? `<img class="post-img" src="${p.image}" alt="post image"/>`
              : ""
          }
        `;
          feed.appendChild(node);
        });
      if ((posts || []).length === 0) {
        feed.innerHTML =
          '<div class="card" style="padding:18px;color:var(--muted)">Chưa có bài viết nào 💬</div>';
      }
    } catch (err) {
      console.error("Load posts error", err);
      document.getElementById("feed").innerHTML =
        '<div class="card">Không tải được bảng tin.</div>';
    }
  }

  // escape for safety
  function escapeHtml(str) {
    return String(str || "").replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }[m])
    );
  }

  // create post
  document.getElementById("postBtn").addEventListener("click", async () => {
    const content = document.getElementById("postContent").value.trim();
    const file = document.getElementById("postImage").files[0];
    if (!content && !file) return alert("Bạn cần viết gì đó hoặc chọn ảnh 😅");

    const form = new FormData();
    form.append("user", (user && user.name) || "Ẩn danh");
    form.append("content", content);
    if (file) form.append("image", file);

    try {
      await request("/posts", "POST", form, true);
      document.getElementById("postContent").value = "";
      document.getElementById("postImage").value = "";
      previewImg.src = "";
      previewBox.style.display = "none";
      loadPosts();
    } catch (err) {
      alert("Không đăng được bài: " + err.message);
    }
  });

  // initial
  loadPosts();
  window.loadPosts = loadPosts; // for debug
})();
