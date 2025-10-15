const API =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://zingme-backend-3.onrender.com";

// ========== ĐĂNG NHẬP ==========
if (document.getElementById("loginForm")) {
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (data.success) {
        alert(`Xin chào ${data.user.name} 🎉`);
        localStorage.setItem("user", JSON.stringify(data.user));
        window.location.href = "home.html";
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert("Không thể kết nối server 🥲");
    }
  });
}

// ========== HOME PAGE ==========
const user = JSON.parse(localStorage.getItem("user"));
if (document.getElementById("userName")) {
  if (!user) {
    window.location.href = "index.html";
  } else {
    document.getElementById("userName").textContent = user.name;
  }

  // Load bài viết
  fetch(`${API}/posts`)
    .then((res) => res.json())
    .then((posts) => {
      const postList = document.getElementById("posts");
      postList.innerHTML = posts
        .map(
          (p) => `
        <div class="post">
          <strong>${
            p.userId === 1 ? "ZingUser" : "Bảo đẹp trai 😎"
          }</strong>: ${p.content}
          <p>❤️ ${p.likes} lượt thích</p>
        </div>
      `
        )
        .join("");
    });

  // Đăng bài mới
  const postForm = document.getElementById("postForm");
  postForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const content = document.getElementById("postContent").value;
    if (!content.trim()) return alert("Nhập nội dung trước khi đăng nhé!");

    await fetch(`${API}/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, content, likes: 0 }),
    });

    location.reload();
  });

  // Game
  fetch(`${API}/games`)
    .then((res) => res.json())
    .then((games) => {
      document.getElementById("games").innerHTML = games
        .map((g) => `<li>🎮 ${g.name}</li>`)
        .join("");
    });

  // Bạn bè
  fetch(`${API}/friends/${user.id}`)
    .then((res) => res.json())
    .then((friends) => {
      document.getElementById("friends").innerHTML = friends
        .map((f) => `<li>👤 ${f.name}</li>`)
        .join("");
    });

  // Đăng xuất
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.href = "index.html";
  });
}
