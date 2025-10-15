// Fake dữ liệu bài viết
const posts = [
  {
    author: "Lê Minh",
    time: "12 phút",
    text: "Hôm qua mình chạy đi đón bạn, vui phết 😄",
  },
  { author: "Ngọc Anh", time: "1 giờ", text: "Cuối tuần chill nhẹ thôi ☕" },
];

const postsContainer = document.getElementById("postsContainer");
const statusInput = document.getElementById("status");

// Hiển thị bài viết
function renderPosts() {
  postsContainer.innerHTML = "";
  posts.forEach((post) => {
    const div = document.createElement("div");
    div.className = "post";
    div.innerHTML = `
      <div class="author">${post.author} • ${post.time}</div>
      <p>${post.text}</p>
    `;
    postsContainer.appendChild(div);
  });
}
renderPosts();

// Gửi bài viết mới
document.getElementById("addPost").addEventListener("click", () => {
  if (statusInput.value.trim() === "") return alert("Viết gì đó đi bạn ơi!");
  posts.unshift({ author: "Bạn", time: "vừa xong", text: statusInput.value });
  statusInput.value = "";
  renderPosts();
});
