// 🌈 Load posts
async function loadFeed() {
  const feed = document.getElementById("feed");
  feed.innerHTML = `<p class='loading'>Đang tải bài viết...</p>`;
  try {
    const posts = await request("/posts");
    feed.innerHTML = posts
      .map(
        (p) => `
      <div class="post">
        <div class="post-header">
          <img src="assets/img/avatar1.jpg" alt="">
          <div>
            <h4>${p.author || "Người dùng"}</h4>
            <small>${new Date(p.createdAt).toLocaleString()}</small>
          </div>
        </div>
        <p>${p.content}</p>
        ${
          p.image
            ? `<img class="post-image" src="${p.image}" alt="post" />`
            : ""
        }
      </div>`
      )
      .join("");
  } catch (err) {
    feed.innerHTML = `<p class='error'>Không thể tải bài viết 😢</p>`;
  }
}

document.addEventListener("DOMContentLoaded", loadFeed);
