// script.js — Smart Study Planner

// Element selectors
const form = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const timeline = document.getElementById("timeline");
const totalEl = document.getElementById("totalTasks");
const completedEl = document.getElementById("completedTasks");
const upcomingEl = document.getElementById("upcomingTasks");
const progressBar = document.getElementById("progressBar");
const search = document.getElementById("search");
const filter = document.getElementById("filter");
const resetBtn = document.getElementById("resetBtn");
const clearAllBtn = document.getElementById("clearAll");

let tasks = [];

// Generate unique ID
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

// Save & Load from localStorage
const saveTasks = () => localStorage.setItem("planner_tasks", JSON.stringify(tasks));
const loadTasks = () => (tasks = JSON.parse(localStorage.getItem("planner_tasks") || "[]"));

// -------- Update Stats --------
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const upcoming = tasks.filter(t => !t.completed).length;

  totalEl.textContent = total;
  completedEl.textContent = completed;
  upcomingEl.textContent = upcoming;

  const percent = total === 0 ? 0 : (completed / total) * 100;
  progressBar.style.width = percent + "%";
}

// -------- Render Tasks --------
function renderTasks() {
  taskList.innerHTML = "";

  let filtered = [...tasks];

  // Search
  if (search.value.trim()) {
    filtered = filtered.filter(t =>
      t.title.toLowerCase().includes(search.value.toLowerCase())
    );
  }

  // Filter
  if (filter.value === "completed") {
    filtered = filtered.filter(t => t.completed);
  } else if (filter.value === "pending") {
    filtered = filtered.filter(t => !t.completed);
  }

  if (filtered.length === 0) {
    taskList.innerHTML = `<div class="empty">No tasks found</div>`;
    return;
  }

  filtered.forEach(task => {
    const div = document.createElement("div");
    div.className = "item";

    div.innerHTML = `
      <span class="badge ${task.priority}">${task.priority}</span>
      <h3>${task.title}</h3>
      <div class="meta">${task.date || ""} ${task.time || ""}</div>
      <p>${task.description || ""}</p>
      <div class="actions">
        <button class="btn secondary" onclick="toggleTask('${task.id}')">
          ${task.completed ? "Undo" : "Done"}
        </button>
        <button class="btn danger" onclick="deleteTask('${task.id}')">
          Delete
        </button>
      </div>
    `;

    if (task.completed) div.style.opacity = "0.6";

    taskList.appendChild(div);
  });
}

// -------- Timeline --------
function renderTimeline() {
  timeline.innerHTML = "";

  const sorted = [...tasks].sort((a, b) => new Date(a.date) - new Date(b.date));

  sorted.forEach(task => {
    const div = document.createElement("div");
    div.className = "item";

    div.innerHTML = `
      <h3>${task.title}</h3>
      <div class="meta">${task.date}</div>
    `;

    timeline.appendChild(div);
  });
}

// -------- Add Task --------
form.addEventListener("submit", e => {
  e.preventDefault();

  const newTask = {
    id: uid(),
    title: form.title.value,
    description: form.description.value,
    date: form.date.value,
    time: form.time.value,
    priority: form.priority.value,
    completed: false
  };

  tasks.push(newTask);
  saveTasks();
  renderAll();
  form.reset();
});

// -------- Toggle Task --------
function toggleTask(id) {
  tasks = tasks.map(t =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );
  saveTasks();
  renderAll();
}

// -------- Delete Task --------
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderAll();
}

// -------- Clear All --------
clearAllBtn.addEventListener("click", () => {
  if (confirm("Delete all tasks?")) {
    tasks = [];
    saveTasks();
    renderAll();
  }
});

// -------- Reset Filters --------
resetBtn.addEventListener("click", () => {
  search.value = "";
  filter.value = "all";
  renderTasks();
});

// -------- Search + Filter Events --------
search.addEventListener("input", renderTasks);
filter.addEventListener("change", renderTasks);

// -------- Render All --------
function renderAll() {
  renderTasks();
  renderTimeline();
  updateStats();
}

// -------- Init --------
loadTasks();
renderAll();