const API =
  window.location.protocol === "http:" || window.location.protocol === "https:"
    ? window.location.origin
    : "http://127.0.0.1:8000";
let token = localStorage.getItem("token");

const messageEl = document.getElementById("message");

function showMessage(text, type = "success") {
  if (!messageEl) return;
  messageEl.innerText = text;
  messageEl.className = type;
}

function parseError(data, fallback) {
  if (!data) return fallback;
  if (typeof data.detail === "string") return data.detail;
  return fallback;
}

// ---------- REGISTER ----------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const registerUsername = document.getElementById("registerUsername");
    const registerPassword = document.getElementById("registerPassword");
    const confirmPassword = document.getElementById("confirmPassword");

    if (confirmPassword && registerPassword.value !== confirmPassword.value) {
      showMessage("Passwords do not match.", "error");
      return;
    }

    try {
      const res = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: registerUsername.value.trim(),
          password: registerPassword.value,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showMessage(parseError(data, "Registration failed."), "error");
        return;
      }

      showMessage("Registered successfully! Redirecting to login...");
      registerForm.reset();
      setTimeout(() => {
        window.location.href = "index.html";
      }, 800);
    } catch {
      showMessage("Unable to connect to server.", "error");
    }
  });
}

// ---------- LOGIN ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const loginUsername = document.getElementById("loginUsername");
    const loginPassword = document.getElementById("loginPassword");

    try {
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: loginUsername.value.trim(),
          password: loginPassword.value,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showMessage(parseError(data, "Login failed."), "error");
        return;
      }

      localStorage.setItem("token", data.access_token);
      window.location.href = "dashboard.html";
    } catch {
      showMessage("Unable to connect to server.", "error");
    }
  });
}

// ---------- DASHBOARD ----------
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskList = document.getElementById("taskList");

if (taskForm) {
  if (!token) {
    window.location.href = "index.html";
  } else {
    loadTasks();
  }

  taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!taskTitle.value.trim()) {
      showMessage("Task title is required.", "error");
      return;
    }

    try {
      const res = await fetch(`${API}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: taskTitle.value.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        showMessage(parseError(data, "Failed to create task."), "error");
        return;
      }

      taskTitle.value = "";
      showMessage("Task created.");
      loadTasks();
    } catch {
      showMessage("Unable to connect to server.", "error");
    }
  });
}

// ---------- LOAD TASKS ----------
async function loadTasks() {
  const res = await fetch(`${API}/tasks`, {
    headers: { "Authorization": "Bearer " + token }
  });

  const data = await res.json();

  taskList.innerHTML = "";

  data.forEach(t => {
    const div = document.createElement("div");
    div.className = "task-card";

    div.innerHTML = `
      <div class="task-title ${t.completed ? "completed" : ""}">
        ${t.title}
      </div>

      <div class="task-actions">
        <button onclick="completeTask(${t.id})">Done</button>
        <button class="delete-btn" onclick="deleteTask(${t.id})">Delete</button>
      </div>
    `;

    taskList.appendChild(div);
  });
}

// ---------- COMPLETE ----------
async function completeTask(id) {
  try {
    const res = await fetch(`${API}/tasks/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({ completed: true }),
    });

    if (!res.ok) {
      const data = await res.json();
      showMessage(parseError(data, "Failed to update task."), "error");
      return;
    }

    loadTasks();
  } catch {
    showMessage("Unable to connect to server.", "error");
  }
}

// ---------- DELETE ----------
async function deleteTask(id) {
  try {
    const res = await fetch(`${API}/tasks/${id}`, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token },
    });

    if (!res.ok) {
      const data = await res.json();
      showMessage(parseError(data, "Failed to delete task."), "error");
      return;
    }

    loadTasks();
  } catch {
    showMessage("Unable to connect to server.", "error");
  }
}

// ---------- LOGOUT ----------
function logout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}

// Expose functions for inline onclick handlers.
window.completeTask = completeTask;
window.deleteTask = deleteTask;
window.logout = logout;

