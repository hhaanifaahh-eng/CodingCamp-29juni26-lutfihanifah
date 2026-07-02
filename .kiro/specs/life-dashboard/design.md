# Design Document: Life Dashboard

## Overview

The Life Dashboard is a zero-dependency, client-side web application consisting of exactly three files: `index.html`, `css/style.css`, and `js/app.js`. It provides four interactive widgets — a personalized Greeting, a Pomodoro Focus Timer, a To-Do List, and Quick Links — all persisted through the browser's `localStorage` API.

The design deliberately avoids frameworks, build tools, and external network resources. All state lives in memory (a single `AppState` object) and is synced to `localStorage` on every mutation. The JavaScript is organized as an IIFE module to avoid polluting the global scope while maintaining a single-file constraint.

---

## Architecture

```
life-dashboard/
├── index.html          ← Shell: semantic HTML, inline <script> tag for theme pre-load
├── css/
│   └── style.css       ← All styles: CSS variables, layout, widgets, animations, media queries
└── js/
    └── app.js          ← All logic: state, storage, DOM manipulation, event delegation
```

### Data Flow

```
User Interaction
      │
      ▼
Event Listener (delegated on container or direct on static element)
      │
      ▼
Logic Function (pure: validate, compute new state)
      │
      ├──► AppState mutation (in-memory)
      │
      ├──► localStorage.setItem(...) (sync write)
      │
      └──► DOM update (targeted element swap)
```

No virtual DOM. No diffing. Each mutation targets only the specific DOM node that changed.

---

## Components and Interfaces

### 1. HTML Structure (`index.html`)

The page is divided into a top navigation bar and a main content area with a CSS grid of widget cards.

```
<html>
└── <head>
│     <meta charset, viewport>
│     <title>Life Dashboard</title>
│     <link rel="stylesheet" href="css/style.css">
│     <script> ← inline theme pre-loader (prevents FOUC)
└── <body data-theme="light">
      ├── <nav class="topbar">
      │     ├── <span class="app-title">Life Dashboard</span>
      │     └── <button id="theme-toggle" aria-label="Toggle theme">🌙</button>
      │
      ├── <main class="dashboard-grid">
      │     ├── <section class="widget" id="greeting-widget">
      │     │     ├── <p id="greeting-time">      ← HH:MM
      │     │     ├── <p id="greeting-date">      ← "Monday, June 9, 2025"
      │     │     ├── <h1 id="greeting-text">     ← "Good morning, Alex!"
      │     │     └── <form id="name-form">
      │     │           ├── <input id="name-input" type="text" placeholder="Enter your name">
      │     │           └── <button type="submit">Save</button>
      │     │
      │     ├── <section class="widget" id="timer-widget">
      │     │     ├── <div id="timer-display">25:00</div>
      │     │     ├── <div class="timer-controls">
      │     │     │     ├── <button id="timer-start">Start</button>
      │     │     │     ├── <button id="timer-stop">Stop</button>
      │     │     │     └── <button id="timer-reset">Reset</button>
      │     │     └── <form id="timer-config-form">
      │     │           ├── <input id="timer-duration-input" type="number" min="1">
      │     │           └── <button type="submit">Set</button>
      │     │
      │     ├── <section class="widget" id="todo-widget">
      │     │     ├── <form id="todo-form">
      │     │     │     ├── <input id="todo-input" type="text" placeholder="Add a task…">
      │     │     │     └── <button type="submit">Add</button>
      │     │     └── <ul id="todo-list">
      │     │           └── <li data-id="..."> (rendered dynamically)
      │     │                 ├── <input type="checkbox" class="task-toggle">
      │     │                 ├── <span class="task-text">
      │     │                 ├── <button class="task-edit">Edit</button>
      │     │                 └── <button class="task-delete">Delete</button>
      │     │
      │     └── <section class="widget" id="links-widget">
      │           ├── <form id="links-form">
      │           │     ├── <input id="link-name-input" type="text" placeholder="Name">
      │           │     ├── <input id="link-url-input" type="url" placeholder="https://...">
      │           │     └── <button type="submit">Add</button>
      │           └── <div id="links-grid">
      │                 └── <a class="link-card" href="..." target="_blank"> (rendered dynamically)
      │                       ├── <span class="link-name">
      │                       └── <button class="link-delete">×</button>
      │
      └── <script src="js/app.js"></script>
```

#### Theme Pre-loader (Inline Script in `<head>`)

To prevent a flash of incorrect theme (FOUC), a tiny inline `<script>` runs before the page renders:

```html
<script>
  (function() {
    var t = localStorage.getItem('theme');
    if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  })();
</script>
```

This sets `data-theme` on `<html>` (not `<body>`) immediately, before the stylesheet is parsed.

---

### 2. CSS Architecture (`css/style.css`)

#### CSS Custom Properties (Theme Variables)

All color and shadow values are defined as CSS variables on `[data-theme="light"]` and `[data-theme="dark"]`. No JavaScript is needed to apply themes — toggling only changes the `data-theme` attribute on `<html>`.

```css
/* ── Light theme (default) ──────────────────────────── */
[data-theme="light"], :root {
  --color-bg:         #f0f2f5;
  --color-surface:    #ffffff;
  --color-primary:    #4a6cf7;
  --color-primary-hover: #3a5ce5;
  --color-text:       #1a1a2e;
  --color-text-muted: #6b7280;
  --color-border:     #e5e7eb;
  --color-danger:     #ef4444;
  --color-success:    #22c55e;
  --shadow-card:      0 2px 8px rgba(0,0,0,0.08);
  --transition-theme: background-color 0.3s ease, color 0.3s ease;
}

/* ── Dark theme ──────────────────────────────────────── */
[data-theme="dark"] {
  --color-bg:         #0f0f1a;
  --color-surface:    #1a1a2e;
  --color-primary:    #6d8ef7;
  --color-primary-hover: #8aa3ff;
  --color-text:       #e5e7eb;
  --color-text-muted: #9ca3af;
  --color-border:     #2d2d44;
  --color-danger:     #f87171;
  --color-success:    #4ade80;
  --shadow-card:      0 2px 8px rgba(0,0,0,0.4);
}
```

#### Layout: Responsive Grid

The `<main class="dashboard-grid">` uses CSS Grid with `auto-fill` columns to naturally reflow from 1 column on mobile to 2–3 columns on wider screens. No JavaScript layout logic required.

```css
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.25rem;
  padding: 1.25rem;
  max-width: 1400px;
  margin: 0 auto;
}

/* Mobile override: single column below 768px */
@media (max-width: 767px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
    padding: 0.75rem;
    gap: 0.75rem;
  }
}
```

#### Widget Card Styling

```css
.widget {
  background: var(--color-surface);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-card);
  border: 1px solid var(--color-border);
  transition: var(--transition-theme);
}
```

#### Typography

- Font stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` — system fonts, no external loading.
- Base size: `16px` on desktop, `15px` on mobile (`< 768px`).
- Timer display: `clamp(3rem, 8vw, 5rem)` — scales fluidly.

#### Transition Animations

| Trigger | Property | Duration | Easing |
|---|---|---|---|
| Theme toggle | `background-color`, `color`, `border-color` | 300ms | `ease` |
| Widget hover | `box-shadow`, `transform: translateY(-2px)` | 150ms | `ease-out` |
| Task completion | `text-decoration`, `opacity` | 200ms | `ease` |
| Link card hover | `background-color`, `transform: scale(1.02)` | 150ms | `ease-out` |
| Button active | `transform: scale(0.97)` | 100ms | `ease` |

Animations are purely CSS — no `requestAnimationFrame` or JS-driven animation needed.

---

## Data Models

All persisted data lives in `localStorage` under the following keys. The in-memory `AppState` object mirrors these at runtime.

### `localStorage` Schema

| Key | Type | Default | Description |
|---|---|---|---|
| `ld_userName` | `string` | `""` | The user's display name. Empty string if not set. |
| `ld_theme` | `"light" \| "dark"` | `"light"` | Active theme. |
| `ld_tasks` | `JSON string` of `Task[]` | `"[]"` | Serialized task array. |
| `ld_quickLinks` | `JSON string` of `QuickLink[]` | `"[]"` | Serialized quick links array. |

Keys are prefixed with `ld_` to avoid collisions with other apps sharing the same origin.

### TypeScript-style Interfaces (for documentation; impl is vanilla JS)

```typescript
interface Task {
  id: string;          // crypto.randomUUID() or Date.now().toString()
  text: string;        // non-empty, trimmed
  done: boolean;       // completion state
}

interface QuickLink {
  id: string;          // crypto.randomUUID() or Date.now().toString()
  name: string;        // non-empty, trimmed display label
  url: string;         // non-empty URL string
}

interface AppState {
  userName: string;
  theme: "light" | "dark";
  tasks: Task[];
  quickLinks: QuickLink[];
  timer: {
    configuredMinutes: number;   // default: 25, not persisted
    remainingSeconds: number;    // default: 25*60, not persisted
    isRunning: boolean;          // default: false, not persisted
    intervalId: number | null;   // setInterval handle, not persisted
  };
}
```

### ID Generation Strategy

IDs are generated with `crypto.randomUUID()` if available (modern browsers), with a fallback to `Date.now().toString() + Math.random().toString(36).slice(2)`. IDs are never reused after deletion.

---

## JavaScript Architecture (`js/app.js`)

The entire application is wrapped in a single IIFE to avoid global scope pollution:

```javascript
(function () {
  'use strict';

  // ── 1. Constants ───────────────────────────────────────
  // ── 2. State ────────────────────────────────────────────
  // ── 3. Storage helpers ──────────────────────────────────
  // ── 4. Greeting module ──────────────────────────────────
  // ── 5. Timer module ─────────────────────────────────────
  // ── 6. To-Do module ─────────────────────────────────────
  // ── 7. Quick Links module ───────────────────────────────
  // ── 8. Theme module ─────────────────────────────────────
  // ── 9. Event binding ────────────────────────────────────
  // ── 10. Init ────────────────────────────────────────────

  init();
})();
```

### Section 1: Constants

```javascript
const STORAGE_KEYS = {
  USER_NAME:   'ld_userName',
  THEME:       'ld_theme',
  TASKS:       'ld_tasks',
  QUICK_LINKS: 'ld_quickLinks',
};

const DEFAULT_TIMER_MINUTES = 25;

const GREETING_RANGES = [
  { start: 5,  end: 11, prefix: 'Good morning'   },
  { start: 12, end: 17, prefix: 'Good afternoon'  },
  { start: 18, end: 20, prefix: 'Good evening'    },
  // "Good night" is the fallback for all other hours [21-23, 0-4]
];
```

### Section 2: In-Memory State

```javascript
const state = {
  userName: '',
  theme: 'light',
  tasks: [],
  quickLinks: [],
  timer: {
    configuredMinutes: DEFAULT_TIMER_MINUTES,
    remainingSeconds: DEFAULT_TIMER_MINUTES * 60,
    isRunning: false,
    intervalId: null,
  },
};
```

### Section 3: Storage Helpers

Four small, symmetric functions handle all localStorage I/O:

```javascript
function loadString(key, fallback = '')    { return localStorage.getItem(key) ?? fallback; }
function saveString(key, value)            { localStorage.setItem(key, value); }
function loadJSON(key, fallback = [])      {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function saveJSON(key, value)              { localStorage.setItem(key, JSON.stringify(value)); }
```

All writes are synchronous. There is no batching or debouncing — writes happen immediately on every mutation, satisfying the 100ms requirement (Requirement 6.2).

### Section 4: Greeting Module

```javascript
// Pure function — no side effects, fully testable
function getGreetingPrefix(hour) {
  for (const range of GREETING_RANGES) {
    if (hour >= range.start && hour <= range.end) return range.prefix;
  }
  return 'Good night'; // hours 21-23 and 0-4
}

// Pure function
function composeGreeting(prefix, name) {
  return name.trim() ? `${prefix}, ${name.trim()}!` : prefix;
}

// Formats a Date to "HH:MM" (24-hour)
function formatTime(date) {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

// Formats a Date to "Weekday, Month D, YYYY"
function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

function updateGreetingDisplay() {
  const now = new Date();
  document.getElementById('greeting-time').textContent = formatTime(now);
  document.getElementById('greeting-date').textContent = formatDate(now);
  const prefix = getGreetingPrefix(now.getHours());
  document.getElementById('greeting-text').textContent = composeGreeting(prefix, state.userName);
}

function setUserName(name) {
  state.userName = name.trim();
  saveString(STORAGE_KEYS.USER_NAME, state.userName);
  updateGreetingDisplay();
}
```

The greeting clock updates via `setInterval(updateGreetingDisplay, 60_000)` started in `init()`.

### Section 5: Timer Module

```javascript
// Pure function — fully testable
function formatTimerDisplay(totalSeconds) {
  const mm = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const ss = String(totalSeconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function renderTimerDisplay() {
  document.getElementById('timer-display').textContent =
    formatTimerDisplay(state.timer.remainingSeconds);
}

function timerTick() {
  if (state.timer.remainingSeconds <= 0) return;
  state.timer.remainingSeconds -= 1;
  renderTimerDisplay();
  if (state.timer.remainingSeconds === 0) {
    timerStop();
    notifyTimerComplete();
  }
}

function timerStart() {
  if (state.timer.isRunning || state.timer.remainingSeconds === 0) return;
  state.timer.isRunning = true;
  state.timer.intervalId = setInterval(timerTick, 1000);
}

function timerStop() {
  clearInterval(state.timer.intervalId);
  state.timer.intervalId = null;
  state.timer.isRunning = false;
}

function timerReset() {
  timerStop();
  state.timer.remainingSeconds = state.timer.configuredMinutes * 60;
  renderTimerDisplay();
}

function setTimerDuration(rawValue) {
  const n = parseInt(rawValue, 10);
  if (!Number.isInteger(n) || n <= 0) return false; // reject
  state.timer.configuredMinutes = n;
  timerReset();
  return true;
}

function notifyTimerComplete() {
  // Visual: briefly flash the timer display red via a CSS class
  const el = document.getElementById('timer-display');
  el.classList.add('timer-complete');
  setTimeout(() => el.classList.remove('timer-complete'), 3000);
  // Audible: Web Audio API beep (no external file needed)
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    osc.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch (_) { /* AudioContext not available — silent fallback */ }
}
```

### Section 6: To-Do Module

```javascript
function generateId() {
  return (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function saveTasks() {
  saveJSON(STORAGE_KEYS.TASKS, state.tasks);
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return false; // reject whitespace-only
  const task = { id: generateId(), text: trimmed, done: false };
  state.tasks.push(task);
  saveTasks();
  renderTaskItem(task); // append single <li>, not full re-render
  return true;
}

function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  task.done = !task.done;
  saveTasks();
  // Update only the specific <li>'s class and checkbox
  const li = document.querySelector(`#todo-list [data-id="${id}"]`);
  if (li) {
    li.classList.toggle('done', task.done);
    li.querySelector('.task-toggle').checked = task.done;
  }
}

function editTask(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) return false; // reject — caller restores previous text
  const task = state.tasks.find(t => t.id === id);
  if (!task) return false;
  task.text = trimmed;
  saveTasks();
  const span = document.querySelector(`#todo-list [data-id="${id}"] .task-text`);
  if (span) span.textContent = trimmed;
  return true;
}

function deleteTask(id) {
  const idx = state.tasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  state.tasks.splice(idx, 1);
  saveTasks();
  const li = document.querySelector(`#todo-list [data-id="${id}"]`);
  if (li) li.remove();
}

function renderAllTasks() {
  const ul = document.getElementById('todo-list');
  ul.innerHTML = '';
  state.tasks.forEach(task => renderTaskItem(task));
}

function renderTaskItem(task) {
  // Builds a single <li> and appends to #todo-list
  const ul = document.getElementById('todo-list');
  const li = document.createElement('li');
  li.dataset.id = task.id;
  if (task.done) li.classList.add('done');
  li.innerHTML = `
    <input type="checkbox" class="task-toggle"${task.done ? ' checked' : ''} aria-label="Mark complete">
    <span class="task-text">${escapeHTML(task.text)}</span>
    <button class="task-edit" aria-label="Edit task">Edit</button>
    <button class="task-delete" aria-label="Delete task">Delete</button>
  `;
  ul.appendChild(li);
}
```

Inline editing is handled by the event delegation handler (Section 9): when `Edit` is clicked, the `<span class="task-text">` is replaced with an `<input>` pre-filled with the task text. On blur or Enter, `editTask()` is called; on Escape, the span is restored.

### Section 7: Quick Links Module

```javascript
function saveQuickLinks() {
  saveJSON(STORAGE_KEYS.QUICK_LINKS, state.quickLinks);
}

function addQuickLink(name, url) {
  const trimmedName = name.trim();
  const trimmedUrl  = url.trim();
  if (!trimmedName || !trimmedUrl) return false; // reject
  const link = { id: generateId(), name: trimmedName, url: trimmedUrl };
  state.quickLinks.push(link);
  saveQuickLinks();
  renderLinkCard(link);
  return true;
}

function deleteQuickLink(id) {
  const idx = state.quickLinks.findIndex(l => l.id === id);
  if (idx === -1) return;
  state.quickLinks.splice(idx, 1);
  saveQuickLinks();
  const card = document.querySelector(`#links-grid [data-id="${id}"]`);
  if (card) card.remove();
}

function renderAllLinks() {
  const grid = document.getElementById('links-grid');
  grid.innerHTML = '';
  state.quickLinks.forEach(link => renderLinkCard(link));
}

function renderLinkCard(link) {
  const grid = document.getElementById('links-grid');
  const a = document.createElement('a');
  a.className = 'link-card';
  a.href = link.url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.dataset.id = link.id;
  a.innerHTML = `
    <span class="link-name">${escapeHTML(link.name)}</span>
    <button class="link-delete" aria-label="Remove link" data-id="${link.id}">×</button>
  `;
  grid.appendChild(a);
}
```

### Section 8: Theme Module

```javascript
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  state.theme = theme;
  // Update toggle button label for accessibility
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
  const next = state.theme === 'light' ? 'dark' : 'light';
  applyTheme(next);
  saveString(STORAGE_KEYS.THEME, next);
}
```

### Section 9: Event Binding

Static elements get direct listeners. The To-Do list and Quick Links grid use **event delegation** because their children are created dynamically:

```javascript
function bindEvents() {
  // Theme
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

  // Greeting name form
  document.getElementById('name-form').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('name-input');
    setUserName(input.value);
    input.value = '';
  });

  // Timer controls
  document.getElementById('timer-start').addEventListener('click', timerStart);
  document.getElementById('timer-stop').addEventListener('click', timerStop);
  document.getElementById('timer-reset').addEventListener('click', timerReset);
  document.getElementById('timer-config-form').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('timer-duration-input');
    setTimerDuration(input.value);
    input.value = '';
  });

  // To-Do form
  document.getElementById('todo-form').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('todo-input');
    if (addTask(input.value)) input.value = '';
  });

  // To-Do list — delegated
  document.getElementById('todo-list').addEventListener('click', handleTodoClick);
  document.getElementById('todo-list').addEventListener('keydown', handleTodoKeydown);

  // Quick Links form
  document.getElementById('links-form').addEventListener('submit', e => {
    e.preventDefault();
    const nameInput = document.getElementById('link-name-input');
    const urlInput  = document.getElementById('link-url-input');
    if (addQuickLink(nameInput.value, urlInput.value)) {
      nameInput.value = '';
      urlInput.value = '';
    }
  });

  // Quick Links grid — delegated (intercept delete button, not the <a> click)
  document.getElementById('links-grid').addEventListener('click', e => {
    const btn = e.target.closest('.link-delete');
    if (btn) {
      e.preventDefault(); // prevent <a> navigation
      deleteQuickLink(btn.dataset.id);
    }
  });
}
```

`handleTodoClick` and `handleTodoKeydown` check `e.target.closest(...)` to route to the correct action (toggle, edit, delete) without individual per-item listeners.

### Section 10: Init

```javascript
function init() {
  // Load persisted state
  state.userName   = loadString(STORAGE_KEYS.USER_NAME, '');
  state.theme      = loadString(STORAGE_KEYS.THEME, 'light');
  state.tasks      = loadJSON(STORAGE_KEYS.TASKS, []);
  state.quickLinks = loadJSON(STORAGE_KEYS.QUICK_LINKS, []);

  // Apply theme (already set by inline pre-loader, but sync state object)
  applyTheme(state.theme);

  // Render initial UI
  updateGreetingDisplay();
  renderTimerDisplay();
  renderAllTasks();
  renderAllLinks();

  // Bind events
  bindEvents();

  // Start clocks
  setInterval(updateGreetingDisplay, 60_000);
}
```

### Utility: HTML Escape

```javascript
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
```

All user-supplied text (task names, link names, link URLs rendered as text) is escaped before insertion into `innerHTML` to prevent XSS.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

Before finalizing properties, redundancies across prework items were considered:

- **1.3–1.6** (four greeting prefix ranges) are combined into one property that covers all hours 0–23.
- **1.7 + 1.9** (compose greeting + set name) are consolidated into one round-trip property (1.9 subsumes 1.7 when combined with the persistence check).
- **3.3 toggle idempotence** and **3.5/3.6 edit acceptance/rejection** are kept separate as they verify distinct logic paths.
- **3.7 deleteTask** and **4.4 deleteQuickLink** share the same structural pattern but operate on different data structures — kept separate.
- **3.8/3.9** (task persistence round-trip) and **4.5/4.6** (link persistence round-trip) are each one consolidated round-trip property per widget.
- **5.2/5.3/5.4** (theme toggle, load, save) are consolidated into two properties: one for toggle correctness and one for the persistence round-trip.

---

### Property 1: Greeting prefix covers all hours

*For any* integer hour in the range [0, 23], `getGreetingPrefix(hour)` shall return exactly one of "Good morning", "Good afternoon", "Good evening", or "Good night", and every hour shall map to exactly one prefix with no overlap.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

---

### Property 2: Greeting composition format

*For any* greeting prefix string and any non-empty name string, `composeGreeting(prefix, name)` shall return a string of the form `"[prefix], [name.trim()]!"`.

**Validates: Requirements 1.7**

---

### Property 3: User name persistence round-trip

*For any* name string, after `setUserName(name)` is called, reading `localStorage.getItem('ld_userName')` shall return `name.trim()`, and `composeGreeting(getGreetingPrefix(hour), state.userName)` shall reflect that name for any hour.

**Validates: Requirements 1.9, 1.10**

---

### Property 4: Time format is always HH:MM

*For any* `Date` object, `formatTime(date)` shall return a string matching the pattern `^\d{2}:\d{2}$` where the hour component is in [00, 23] and the minute component is in [00, 59].

**Validates: Requirements 1.1**

---

### Property 5: Date format contains all required components

*For any* `Date` object, `formatDate(date)` shall return a string that contains the full weekday name, the full month name, the numeric day, and the four-digit year corresponding to that date.

**Validates: Requirements 1.2**

---

### Property 6: Timer tick decrements by exactly one second

*For any* remaining time value greater than zero, calling `timerTick()` once shall reduce `state.timer.remainingSeconds` by exactly 1.

**Validates: Requirements 2.2**

---

### Property 7: Timer reset restores configured duration

*For any* configured duration N (positive integer minutes), calling `timerReset()` shall set `state.timer.remainingSeconds` to `N * 60` and `state.timer.isRunning` to `false`.

**Validates: Requirements 2.4**

---

### Property 8: Timer display is always MM:SS

*For any* integer value of total seconds in [0, 5999], `formatTimerDisplay(seconds)` shall return a string matching `^\d{2}:\d{2}$` where the minutes and seconds components are arithmetically correct.

**Validates: Requirements 2.8**

---

### Property 9: Valid timer duration is accepted and invalid is rejected

*For any* positive integer N, `setTimerDuration(N)` shall return `true` and set `state.timer.configuredMinutes` to N. *For any* value that is not a positive integer (negative numbers, zero, floats, non-numeric strings, NaN), `setTimerDuration(value)` shall return `false` and leave `state.timer.configuredMinutes` unchanged.

**Validates: Requirements 2.6, 2.7**

---

### Property 10: Valid tasks are added; whitespace-only tasks are rejected

*For any* non-empty, non-whitespace-only string, `addTask(text)` shall increase `state.tasks.length` by 1, and the new task's `text` shall equal `text.trim()`. *For any* string composed entirely of whitespace (including the empty string), `addTask(text)` shall return `false` and leave `state.tasks` unchanged.

**Validates: Requirements 3.1, 3.2**

---

### Property 11: Task completion toggle is its own inverse

*For any* task in `state.tasks` with any initial `done` value, calling `toggleTask(id)` twice shall return the task's `done` value to its original state.

**Validates: Requirements 3.3**

---

### Property 12: Task edit accepts valid text and rejects whitespace-only text

*For any* task with a given `text` value, `editTask(id, newText)` with a non-empty trimmed string shall set the task's `text` to `newText.trim()` and return `true`. With a whitespace-only `newText`, it shall return `false` and leave `task.text` unchanged.

**Validates: Requirements 3.5, 3.6**

---

### Property 13: Deleted task is no longer in the list

*For any* task list containing a task with a given `id`, calling `deleteTask(id)` shall result in `state.tasks` containing no element with that `id`, and `state.tasks.length` shall decrease by exactly 1.

**Validates: Requirements 3.7**

---

### Property 14: Task list persistence round-trip

*For any* array of `Task` objects written to `localStorage` under `ld_tasks`, calling `init()` (with a mocked DOM) shall produce a `state.tasks` array that is structurally equal to the stored array, preserving all `id`, `text`, and `done` values.

**Validates: Requirements 3.8, 3.9**

---

### Property 15: Valid quick links are added; invalid (empty name or URL) are rejected

*For any* pair of non-empty strings `(name, url)`, `addQuickLink(name, url)` shall increase `state.quickLinks.length` by 1 and the new link shall match `name.trim()` and `url.trim()`. *For any* pair where at least one is empty or whitespace-only, `addQuickLink` shall return `false` and leave `state.quickLinks` unchanged.

**Validates: Requirements 4.1, 4.2**

---

### Property 16: Deleted quick link is no longer in the list

*For any* quick links list containing a link with a given `id`, calling `deleteQuickLink(id)` shall result in `state.quickLinks` containing no element with that `id`, and `state.quickLinks.length` shall decrease by exactly 1.

**Validates: Requirements 4.4**

---

### Property 17: Quick links persistence round-trip

*For any* array of `QuickLink` objects written to `localStorage` under `ld_quickLinks`, calling `init()` shall produce a `state.quickLinks` array structurally equal to the stored array.

**Validates: Requirements 4.5, 4.6**

---

### Property 18: Theme toggle is its own inverse

*For any* initial theme value ("light" or "dark"), calling `toggleTheme()` twice shall return `state.theme` and the `data-theme` attribute on `<html>` to their original values.

**Validates: Requirements 5.2**

---

### Property 19: Theme persistence round-trip

*For any* theme value ("light" or "dark") stored in `localStorage` under `ld_theme`, calling `init()` shall set `state.theme` to that value and apply the corresponding `data-theme` attribute. When no theme is stored, `state.theme` shall be "light".

**Validates: Requirements 5.3, 5.4, 5.5**

---

## Error Handling

| Scenario | Handler | Behavior |
|---|---|---|
| `localStorage` unavailable (private browsing, quota exceeded) | `try/catch` in `loadString`, `saveString`, `loadJSON`, `saveJSON` | Log warning to console; app continues with in-memory state only |
| `JSON.parse` fails on corrupted stored data | `try/catch` in `loadJSON` | Return the provided `fallback` value (empty array for tasks and links) |
| `setTimerDuration` receives non-positive or non-integer input | Validation in `setTimerDuration` | Return `false`; leave configured duration unchanged; clear the input field |
| `addTask` receives empty/whitespace input | Validation in `addTask` | Return `false`; do not modify state or DOM |
| `addQuickLink` receives empty name or URL | Validation in `addQuickLink` | Return `false`; do not modify state or DOM |
| `editTask` receives empty/whitespace replacement | Validation in `editTask` | Return `false`; restore original `<span>` text in DOM |
| `AudioContext` not supported | `try/catch` in `notifyTimerComplete` | Silent fallback — visual flash still occurs |
| `crypto.randomUUID` not available | Conditional fallback in `generateId` | Fallback to `Date.now` + `Math.random` composite ID |
| Invalid URL submitted as quick link | No runtime error — browser handles `<a href>` gracefully | No special validation; the `type="url"` input attribute provides basic hint |

---

## Performance Considerations

### No External Dependencies

- **No CDN** — zero network requests for scripts or styles.
- **No web fonts** — system font stack renders immediately.
- **No framework runtime** — no React, Vue, Angular, jQuery, or similar.
- Total payload: three files. Typical combined size < 30 KB uncompressed.

### localStorage Write Strategy

- All writes are single `localStorage.setItem()` calls triggered synchronously at the point of mutation.
- No debouncing is needed because individual writes are small (tasks array averages < 2 KB).
- `JSON.stringify()` is called only when the relevant data structure changes, not on every render.

### DOM Update Strategy

- **No full re-renders.** Each operation targets a specific element:
  - `addTask` → `appendChild` a single new `<li>`
  - `toggleTask` → update one `<li>`'s class and one `<input>`'s `checked`
  - `editTask` → update one `<span>`'s `textContent`
  - `deleteTask` / `deleteQuickLink` → `element.remove()`
  - `addQuickLink` → `appendChild` a single new `<a>`
- Full renders (`renderAllTasks`, `renderAllLinks`) happen only once: at `init()`.
- Timer display updates once per second via `innerHTML` assignment to a single `<div>`.
- Greeting time updates once per minute via `textContent` assignments on two elements.

### No Render-Blocking Resources

- `<link rel="stylesheet">` is in `<head>` but is a local file — no network latency.
- `<script src="js/app.js">` is at the end of `<body>` — parsed after HTML.
- The only inline `<script>` in `<head>` is the 3-line theme pre-loader.

---

## Browser Extension Compatibility

The application is designed to work as a standalone `index.html` page and can optionally be packaged as a **Chrome/Edge/Firefox New Tab extension** without any code changes.

### `manifest.json` (Manifest V3)

```json
{
  "manifest_version": 3,
  "name": "Life Dashboard",
  "version": "1.0.0",
  "description": "Personal productivity dashboard as a new tab page.",
  "chrome_url_overrides": {
    "newtab": "index.html"
  },
  "permissions": ["storage"],
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

### Compatibility Notes

| Concern | Status |
|---|---|
| External network requests | None — fully offline-capable |
| Server-dependent APIs | None — `localStorage` only |
| `eval()` or `new Function()` | Not used — passes CSP restrictions |
| Inline event handlers (`onclick=...`) | Not used — all listeners via `addEventListener` |
| `document.write()` | Not used |
| `crypto.randomUUID()` | Available in all Manifest V3 extension environments (Chrome 92+) |
| `AudioContext` for timer beep | Supported in extensions; requires user gesture (the Start button click counts) |
| `localStorage` in extension context | Fully available for New Tab pages; `chrome.storage.local` can be used as an upgrade if cross-device sync is desired later |

No code changes are required to package the app as an extension — only the `manifest.json` and icon assets need to be added.

---

## Testing Strategy

### Dual Testing Approach

The project uses two complementary test types:

1. **Unit / Example tests** — specific scenarios, edge cases, and error conditions with concrete inputs.
2. **Property-based tests** — universal properties verified across randomly generated inputs (100+ iterations per property).

### Property-Based Testing Library

**[fast-check](https://github.com/dubzzz/fast-check)** (JavaScript/TypeScript PBT library) is the chosen library. It runs in Node.js alongside a test runner such as **Vitest** or **Jest**, which are both zero-config for plain JavaScript projects.

Each property-based test references a specific property from the Correctness Properties section above using this tag format:

```
// Feature: life-dashboard, Property N: <property title>
```

### Test File Structure

```
tests/
├── greeting.test.js     ← Properties 1–5 (getGreetingPrefix, composeGreeting, formatTime, formatDate)
├── timer.test.js        ← Properties 6–9 (timerTick, timerReset, formatTimerDisplay, setTimerDuration)
├── todo.test.js         ← Properties 10–14 (addTask, toggleTask, editTask, deleteTask, persistence)
├── quicklinks.test.js   ← Properties 15–17 (addQuickLink, deleteQuickLink, persistence)
└── theme.test.js        ← Properties 18–19 (toggleTheme, init with saved theme)
```

### Property Test Configuration

Each property test runs with a minimum of **100 iterations** (fast-check default):

```javascript
// Example: Property 1 — greeting prefix covers all hours
// Feature: life-dashboard, Property 1: Greeting prefix covers all hours
test('getGreetingPrefix returns a valid greeting for every hour', () => {
  fc.assert(
    fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
      const result = getGreetingPrefix(hour);
      expect(['Good morning', 'Good afternoon', 'Good evening', 'Good night']).toContain(result);
    }),
    { numRuns: 100 }
  );
});
```

### Unit Test Focus

Unit tests cover:
- Timer boundary: countdown stops at 0 (Property 6 edge case)
- `composeGreeting` with empty name (edge case for Requirement 1.8)
- `addTask` with a URL, special characters, very long strings
- `addQuickLink` — both empty name and empty URL cases independently
- Theme defaults to "light" when no value is stored

### What is NOT Tested

- CSS layout and visual appearance (requires browser rendering)
- `setInterval` timing accuracy (browser-dependent)
- `AudioContext` beep (browser audio API)
- `localStorage` quota exhaustion (environment-specific)
