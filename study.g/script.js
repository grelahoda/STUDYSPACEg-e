// STUDYSPACE - JavaScript interactions

// Slider
let currentSlide = 0;
function changeSlide(direction) {
  const slides = document.querySelectorAll(".slide");
  if (!slides.length) return;
  slides[currentSlide].classList.remove("active-slide");
  currentSlide = (currentSlide + direction + slides.length) % slides.length;
  slides[currentSlide].classList.add("active-slide");
}

// Pomodoro timer
let timeLeft = 25 * 60;
let timerInterval = null;
function updateTimer() {
  const timer = document.getElementById("timer");
  if (!timer) return;
  timer.textContent = String(Math.floor(timeLeft / 60)).padStart(2, "0") + ":" +
    String(timeLeft % 60).padStart(2, "0");
}
function startTimer() {
  if (timerInterval !== null) return;
  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimer();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      alert("Great job! Your focus session is complete!");
    }
  }, 1000);
}
function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timeLeft = 25 * 60;
  updateTimer();
}
updateTimer();

// Show / hide password
function togglePassword(id, button) {
  const password = document.getElementById(id);
  if (!password) return;
  const visible = password.type === "password";
  password.type = visible ? "text" : "password";
  button.textContent = visible ? "Hide" : "Show";
}

// Storage helpers
function readStorage(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch (error) { return []; }
}
function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Study plan
const studyForm = document.getElementById("studyForm");
if (studyForm) {
  studyForm.addEventListener("submit", event => {
    event.preventDefault();
    const sessions = readStorage("studySessions");
    sessions.push({
      subject: document.getElementById("subject").value.trim(),
      day: document.getElementById("studyDay").value,
      time: document.getElementById("studyTime").value,
      duration: document.getElementById("duration").value
    });
    writeStorage("studySessions", sessions);
    displaySessions();
    studyForm.reset();
  });
}
function displaySessions() {
  const list = document.getElementById("studyList");
  if (!list) return;
  const sessions = readStorage("studySessions");
  list.replaceChildren();
  if (!sessions.length) {
    list.textContent = "No additional sessions yet.";
    return;
  }
  sessions.forEach((session, index) => {
    const item = document.createElement("div");
    item.className = "task-item";
    const info = document.createElement("span");
    info.textContent = `${session.day} | ${session.subject} | ${session.time} | ${session.duration}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      const current = readStorage("studySessions");
      current.splice(index, 1);
      writeStorage("studySessions", current);
      displaySessions();
    });
    item.append(info, remove);
    list.appendChild(item);
  });
}
displaySessions();

// Tasks
const taskForm = document.getElementById("taskForm");
if (taskForm) {
  taskForm.addEventListener("submit", event => {
    event.preventDefault();
    const tasks = readStorage("studyTasks");
    tasks.push({
      name: document.getElementById("taskName").value.trim(),
      priority: document.getElementById("taskPriority").value,
      date: document.getElementById("taskDate").value,
      completed: false
    });
    writeStorage("studyTasks", tasks);
    displayTasks();
    taskForm.reset();
  });
}
function displayTasks(filter = "all") {
  const list = document.getElementById("taskList");
  if (!list) return;
  const tasks = readStorage("studyTasks");
  list.replaceChildren();
  const filtered = tasks.map((task, index) => ({task, index})).filter(({task}) =>
    filter === "pending" ? !task.completed :
    filter === "completed" ? task.completed : true
  );
  if (!filtered.length) {
    list.textContent = "No tasks found.";
    return;
  }
  filtered.forEach(({task, index}) => {
    const item = document.createElement("div");
    item.className = "task-item" + (task.completed ? " completed" : "");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => {
      const current = readStorage("studyTasks");
      current[index].completed = checkbox.checked;
      writeStorage("studyTasks", current);
      displayTasks(filter);
      updateProgress();
    });
    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;
    label.append(checkbox, name);
    const details = document.createElement("span");
    details.className = "priority";
    details.textContent = task.priority + (task.date ? " · " + task.date : "");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      const current = readStorage("studyTasks");
      current.splice(index, 1);
      writeStorage("studyTasks", current);
      displayTasks(filter);
      updateProgress();
    });
    item.append(label, details, remove);
    list.appendChild(item);
  });
}
function filterTasks(filter, button) {
  document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
  if (button) button.classList.add("active");
  displayTasks(filter);
}
displayTasks();

// Exam date
const examForm = document.getElementById("examForm");
if (examForm) {
  const savedDate = localStorage.getItem("studyExamDate");
  if (savedDate) document.getElementById("examDate").value = savedDate;
  examForm.addEventListener("submit", event => {
    event.preventDefault();
    localStorage.setItem("studyExamDate", document.getElementById("examDate").value);
    updateExamCountdown();
  });
}
function updateExamCountdown() {
  const result = document.getElementById("examResult");
  const home = document.getElementById("homeCountdown");
  const dateValue = localStorage.getItem("studyExamDate");
  if (!dateValue) {
    if (home) home.textContent = "—";
    return;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exam = new Date(dateValue + "T00:00:00");
  const days = Math.ceil((exam - today) / 86400000);
  let message = days > 0 ? `${days} days left until your exam!` :
    days === 0 ? "Your exam is today! Good luck!" : "This exam date has already passed.";
  if (result) result.textContent = message;
  if (home) home.textContent = days >= 0 ? days : "0";
}
updateExamCountdown();

// Progress and home preview
function updateProgress() {
  const tasks = readStorage("studyTasks");
  const sessions = readStorage("studySessions");
  const completed = tasks.filter(task => task.completed).length;
  const total = tasks.length;
  const percent = total ? Math.round(completed / total * 100) : 0;
  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };
  setText("completedCount", completed);
  setText("totalCount", total);
  setText("progressPercent", percent + "%");
  setText("progressCompleted", completed);
  setText("progressTotal", total);
  setText("progressSessions", sessions.length);
  setText("sessionCount", sessions.length);
  setText("progressLabel", percent + "% Completed");
  const fill = document.getElementById("progressFill");
  if (fill) fill.style.width = percent + "%";
  const preview = document.getElementById("homeTaskPreview");
  if (preview) {
    preview.replaceChildren();
    if (!tasks.length) {
      preview.textContent = "No tasks added yet.";
    } else {
      tasks.slice(0, 4).forEach(task => {
        const p = document.createElement("p");
        p.textContent = `${task.completed ? "☑" : "☐"} ${task.name}`;
        preview.appendChild(p);
      });
    }
  }
}
updateProgress();

// Demo-only form feedback. There is no server-side account system.
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", event => {
    event.preventDefault();
    alert("Demo only: login authentication is not connected to a server.");
  });
}
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", event => {
    event.preventDefault();
    alert("Demo only: registration is not connected to a server.");
    registerForm.reset();
  });
}