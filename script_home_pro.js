// ============================
// ✅ ĐĂNG BÀI MỚI
// ============================
document.getElementById("postForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const content = document.getElementById("content").value.trim();
  const imageFile = document.getElementById("image").files[0];

  if (!content && !imageFile) {
    alert("Hãy viết gì đó hoặc chọn ảnh 😅");
    return;
  }

  const token = localStorage.getItem("zing_token");
  if (!token) {
    alert("Bạn cần đăng nhập lại!");
    location.href = "index.html";
    return;
  }

  const formData = new FormData();
  formData.append("content", content);
  if (imageFile) formData.append("image", imageFile);

  try {
    const res = await fetch(`${API_URL}/posts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!res.ok) throw new Error("Không thể đăng bài 😢");

    document.getElementById("postForm").reset();
    await loadPosts();
  } catch (err) {
    alert("❌ Lỗi khi đăng bài: " + err.message);
  }
});
