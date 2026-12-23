"use strict";
const STORAGE_KEYS = { theme: "student-dashboard:theme", name: "student-dashboard:name", tasks: "student-dashboard:tasks" };
const FILTERS = ["all", "pending", "done"];

function loadJSON(key, fallback) {
  try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); }
  catch (error) { console.warn(`Could not read ${key}.`, error); return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (error) { console.warn(`Could not save ${key}.`, error); return false; }
}
function loadText(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; }
  catch (error) { console.warn(`Could not read ${key}.`, error); return fallback; }
}
function saveText(key, value) {
  try { localStorage.setItem(key, value); return true; }
  catch (error) { console.warn(`Could not save ${key}.`, error); return false; }
}

const themeButton = document.querySelector("#theme-button");
const nameInput = document.querySelector("#name-input");
const saveNameButton = document.querySelector("#save-name");
const forgetNameButton = document.querySelector("#forget-name");
const greeting = document.querySelector("#greeting");
const profileName = document.querySelector("#profile-name");
const profileInitials = document.querySelector("#profile-initials");
const nameFeedback = document.querySelector("#name-feedback");
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const taskEmpty = document.querySelector("#task-empty");
const taskFeedback = document.querySelector("#task-feedback");
const taskCount = document.querySelector("#task-count");
const filterButtons = document.querySelectorAll("[data-filter]");
const liveClock = document.querySelector("#live-clock");
const offlineBanner = document.querySelector("#offline-banner");

function applyTheme(theme) {
  const selected = theme === "light" ? "light" : "dark";
  document.body.classList.toggle("light-theme", selected === "light");
  if (themeButton) {
    themeButton.textContent = selected === "light" ? "Switch to dark" : "Switch to light";
    themeButton.setAttribute("aria-pressed", String(selected === "dark"));
  }
}
const savedTheme = loadText(STORAGE_KEYS.theme, "");
const initialTheme = ["light", "dark"].includes(savedTheme) ? savedTheme : (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
applyTheme(initialTheme);
if (themeButton) themeButton.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("light-theme") ? "dark" : "light";
  applyTheme(nextTheme); saveText(STORAGE_KEYS.theme, nextTheme);
});

function renderName() {
  const name = loadText(STORAGE_KEYS.name, "").trim();
  if (greeting) greeting.textContent = name ? `Welcome back, ${name}!` : "Welcome, student!";
  if (profileName) profileName.textContent = name || "CryptoVault User";
  if (profileInitials) profileInitials.textContent = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "CV";
  if (nameInput && name) nameInput.value = name;
}
renderName();
if (saveNameButton && nameInput) saveNameButton.addEventListener("click", () => {
  const name = nameInput.value.trim();
  if (!name) { if (nameFeedback) nameFeedback.textContent = "Please enter your name."; return; }
  if (saveText(STORAGE_KEYS.name, name)) { renderName(); if (nameFeedback) nameFeedback.textContent = "Your name has been saved."; }
  else if (nameFeedback) nameFeedback.textContent = "Could not save your name on this device.";
});
if (forgetNameButton) forgetNameButton.addEventListener("click", () => {
  if (!window.confirm("Forget your saved name?")) return;
  try { localStorage.removeItem(STORAGE_KEYS.name); if (nameInput) nameInput.value = ""; renderName(); if (nameFeedback) nameFeedback.textContent = "Your saved name was removed."; }
  catch (error) { console.warn("Could not remove the saved name.", error); }
});

const savedTasks = loadJSON(STORAGE_KEYS.tasks, []);
let tasks = Array.isArray(savedTasks) ? savedTasks.filter((task) => task && typeof task.id === "number" && typeof task.text === "string" && typeof task.done === "boolean") : [];
let filter = new URLSearchParams(window.location.search).get("filter") ?? "all";
if (!FILTERS.includes(filter)) filter = "all";
function persistTasks() { saveJSON(STORAGE_KEYS.tasks, tasks); }
function updateFilterURL(nextFilter) {
  const params = new URLSearchParams(window.location.search);
  params.set("filter", nextFilter);
  const query = params.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
}
function renderTasks() {
  if (!taskList) return;
  taskList.replaceChildren();
  const visible = tasks.filter((task) => filter === "pending" ? !task.done : filter === "done" ? task.done : true);
  visible.forEach((task) => {
    const item = document.createElement("li"); item.className = "task-item";
    const label = document.createElement("label"); label.className = "task-label";
    const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.done ? "pending" : "done"}`);
    checkbox.addEventListener("change", () => { tasks = tasks.map((entry) => entry.id === task.id ? { ...entry, done: checkbox.checked } : entry); persistTasks(); renderTasks(); });
    const text = document.createElement("span"); text.className = task.done ? "task-text completed" : "task-text"; text.textContent = task.text;
    label.append(checkbox, text);
    const deleteButton = document.createElement("button"); deleteButton.type = "button"; deleteButton.className = "delete-task"; deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => { tasks = tasks.filter((entry) => entry.id !== task.id); persistTasks(); renderTasks(); });
    item.append(label, deleteButton); taskList.append(item);
  });
  if (taskEmpty) { taskEmpty.hidden = visible.length > 0; taskEmpty.textContent = tasks.length === 0 ? "No tasks yet." : "No tasks in this view."; }
  if (taskCount) taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;
  filterButtons.forEach((button) => { const active = button.dataset.filter === filter; button.classList.toggle("active", active); button.setAttribute("aria-pressed", String(active)); });
}
if (taskForm && taskInput) taskForm.addEventListener("submit", (event) => {
  event.preventDefault(); const text = taskInput.value.trim();
  if (!text) { if (taskFeedback) taskFeedback.textContent = "Please enter a task first."; taskInput.focus(); return; }
  tasks = [...tasks, { id: Date.now(), text, done: false }]; persistTasks(); taskInput.value = "";
  if (taskFeedback) taskFeedback.textContent = "Task added."; renderTasks(); taskInput.focus();
});
filterButtons.forEach((button) => button.addEventListener("click", () => {
  const next = button.dataset.filter; if (!FILTERS.includes(next)) return; filter = next; updateFilterURL(filter); renderTasks();
}));
renderTasks();
function updateClock() { if (liveClock) liveClock.textContent = new Date().toLocaleTimeString(); }
updateClock();
const clockTimerId = window.setInterval(updateClock, 1000);
function updateConnectionStatus() { if (offlineBanner) offlineBanner.hidden = navigator.onLine; }
window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);
updateConnectionStatus();
