// ✅ app.js - ZingMini frontend connected to backend (Render live)

// Backend URL (đã update sang bản sống)
const API = location.hostname.includes("localhost")
  ? "http://localhost:5000"
  : "https://zingme-backend-11.onrender.com";

// ========================
// Helpers
// ========================
function saveToken(token) {
  localStorage.setItem("zing_token", token);
}
function getToken() {
  return localStorage.getItem("zing_token");
}
function logout() {
  localStorage.removeItem("zing_token");
  localStorage.removeItem("zing_user");
  location.href = "index.html";
}

async function request(path, method = "GET", body, isForm = false) {
  const headers = isForm ? {} : { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  const res = await fetch(API + path, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  try {
    const json = JSON.parse(text);
    if (!res.ok) throw new Error(json.message || "Error");
    return json;
  } catch {
    throw new Error(text);
  }
}

// ========================
// Login / Register
// ========================
async function loginUser() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    alert("Please fill in all fields 😢");
    return;
  }

  try {
    const data = await request("/auth/login", "POST", { email, password });
    saveToken(data.token);
    localStorage.setItem("zing_user", JSON.stringify(data.user));
    location.href = "home.html";
  } catch (err) {
    alert("Login failed: " + err.message);
  }
}

async function registerUser() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!name || !email || !password) {
    alert("Please fill in all fields 😢");
    return;
  }

  try {
    const data = await request("/auth/register", "POST", {
      name,
      email,
      password,
    });
    alert("🎉 Registration successful! Please log in now.");
  } catch (err) {
    alert("Registration failed: " + err.message);
  }
}

// ========================
// Home (load posts)
// ========================
async function loadPosts() {
  try {
    const posts = await request("/posts", "GET");
    const container = document.getElementById("posts");
    if (!container) return;

    container.innerHTML = posts
      .map(
        (p) => `
      <div class="post">
        <div class="post-header">
          <strong>${p.user}</strong>
          <span>${new Date(p.createdAt).toLocaleString()}</span>
        </div>
        <p>${p.content}</p>
        ${
          p.image
            ? `<img src="${p.image}" alt="Post image" class="post-img"/>`
            : ""
        }
      </div>
    `
      )
      .join("");
  } catch (err) {
    console.error(err);
  }
}

// ========================
// Create post
// ========================
async function createPost(event) {
  event.preventDefault();
  const user =
    JSON.parse(localStorage.getItem("zing_user"))?.name || "Anonymous";
  const content = document.getElementById("postContent").value.trim();
  const imageFile = document.getElementById("postImage").files[0];

  if (!content && !imageFile) {
    alert("Write something or add an image 😅");
    return;
  }

  const formData = new FormData();
  formData.append("user", user);
  formData.append("content", content);
  if (imageFile) formData.append("image", imageFile);

  try {
    await request("/posts", "POST", formData, true);
    document.getElementById("postContent").value = "";
    document.getElementById("postImage").value = "";
    loadPosts();
  } catch (err) {
    alert("Couldn't post: " + err.message);
  }
}
