(function () {
  'use strict';

  // ── 1. Constants ───────────────────────────────────────

  const STORAGE_KEYS = {
    USER_NAME:   'ld_userName',
    THEME:       'ld_theme',
    TASKS:       'ld_tasks',
    QUICK_LINKS: 'ld_quickLinks',
  };

  const DEFAULT_TIMER_MINUTES = 25;

  const GREETING_RANGES = [
    { start: 5,  end: 11, prefix: 'Good morning'  },
    { start: 12, end: 17, prefix: 'Good afternoon' },
    { start: 18, end: 20, prefix: 'Good evening'   },
    // "Good night" is the fallback for all other hours [21-23, 0-4]
  ];

  // ── 2. State ────────────────────────────────────────────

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

  // ── 3. Storage helpers + utilities ─────────────────────

  /**
   * Read a string from localStorage, returning `fallback` on any error or
   * when the key is absent.
   */
  function loadString(key, fallback) {
    try { return localStorage.getItem(key) ?? fallback; }
    catch (e) { console.warn('localStorage read failed:', e); return fallback; }
  }

  /**
   * Persist a string value to localStorage, silently swallowing quota/security
   * errors so the app continues to function in restricted environments.
   */
  function saveString(key, value) {
    try { localStorage.setItem(key, value); }
    catch (e) { console.warn('localStorage write failed:', e); }
  }

  /**
   * Read a JSON-serialised value from localStorage.
   * Returns `fallback` when the key is absent or the stored value is
   * not valid JSON.
   */
  function loadJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch (e) { return fallback; }
  }

  /** Serialise `value` to JSON and persist it via saveString. */
  function saveJSON(key, value) {
    saveString(key, JSON.stringify(value));
  }

  /**
   * Escape a string for safe insertion as HTML text content, preventing XSS
   * when building innerHTML strings.
   */
  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Generate a collision-resistant unique ID.
   * Prefers the Web Crypto API's randomUUID() when available; falls back to a
   * timestamp + random-number combo for older environments.
   */
  function generateId() {
    return (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  // ── 4. Greeting module ──────────────────────────────────

  /**
   * Return the appropriate greeting prefix for the given hour (0-23).
   * Falls back to "Good night" for hours not covered by GREETING_RANGES
   * (i.e. 21-23 and 0-4).
   */
  function getGreetingPrefix(hour) {
    for (const range of GREETING_RANGES) {
      if (hour >= range.start && hour <= range.end) return range.prefix;
    }
    return 'Good night';
  }

  /**
   * Compose the full greeting string.
   * If `name` is non-empty (after trimming), appends ", {name}!";
   * otherwise returns the bare prefix.
   */
  function composeGreeting(prefix, name) {
    return name.trim() ? `${prefix}, ${name.trim()}!` : prefix;
  }

  /** Format a Date object as HH:MM (24-hour, zero-padded). */
  function formatTime(date) {
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  }

  /**
   * Format a Date object as a human-readable string, e.g.
   * "Monday, January 1, 2025".
   */
  function formatDate(date) {
    return date.toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  /**
   * Refresh the three greeting DOM elements (time, date, text) to reflect
   * the current moment and the stored user name.
   */
  function updateGreetingDisplay() {
    const now = new Date();
    document.getElementById('greeting-time').textContent = formatTime(now);
    document.getElementById('greeting-date').textContent = formatDate(now);
    const prefix = getGreetingPrefix(now.getHours());
    document.getElementById('greeting-text').textContent = composeGreeting(prefix, state.userName);
  }

  /**
   * Persist a new user name, update in-memory state, and refresh the
   * greeting display immediately.
   */
  function setUserName(name) {
    state.userName = name.trim();
    saveString(STORAGE_KEYS.USER_NAME, state.userName);
    updateGreetingDisplay();
  }

  // ── 5. Timer module ─────────────────────────────────────

  /**
   * Convert a total-seconds value into a "MM:SS" display string.
   * Both parts are zero-padded to two digits.
   */
  function formatTimerDisplay(totalSeconds) {
    const mm = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const ss = String(totalSeconds % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  /** Write the current remainingSeconds to the #timer-display element. */
  function renderTimerDisplay() {
    document.getElementById('timer-display').textContent =
      formatTimerDisplay(state.timer.remainingSeconds);
  }

  /**
   * Called once per second while the timer is running.
   * Decrements the remaining seconds, updates the display, and triggers
   * the completion handler when the countdown reaches zero.
   */
  function timerTick() {
    if (state.timer.remainingSeconds <= 0) return;
    state.timer.remainingSeconds -= 1;
    renderTimerDisplay();
    if (state.timer.remainingSeconds === 0) {
      timerStop();
      notifyTimerComplete();
    }
  }

  /**
   * Start the countdown interval.
   * No-ops if already running or if there are no seconds remaining.
   */
  function timerStart() {
    if (state.timer.isRunning || state.timer.remainingSeconds === 0) return;
    state.timer.isRunning = true;
    state.timer.intervalId = setInterval(timerTick, 1000);
  }

  /**
   * Pause the countdown by clearing the interval.
   * Leaves remainingSeconds intact so the timer can be resumed.
   */
  function timerStop() {
    clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
    state.timer.isRunning = false;
  }

  /**
   * Stop the timer and reset remainingSeconds back to the configured
   * duration, then refresh the display.
   */
  function timerReset() {
    timerStop();
    state.timer.remainingSeconds = state.timer.configuredMinutes * 60;
    renderTimerDisplay();
  }

  /**
   * Update the configured duration and reset the timer.
   * Returns true on success, false when the supplied value is not a
   * positive integer.
   */
  function setTimerDuration(rawValue) {
    const n = parseInt(rawValue, 10);
    if (!Number.isInteger(n) || n <= 0) return false;
    state.timer.configuredMinutes = n;
    timerReset();
    return true;
  }

  /**
   * Visual + audible notification when the countdown reaches zero.
   * Adds the CSS flash class to #timer-display for 3 seconds and plays a
   * short beep via the Web Audio API (silently ignored if unavailable).
   */
  function notifyTimerComplete() {
    const el = document.getElementById('timer-display');
    el.classList.add('timer-complete');
    setTimeout(() => el.classList.remove('timer-complete'), 3000);
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      osc.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (_) { /* silent fallback */ }
  }

  // ── 6. To-Do module ─────────────────────────────────────

  /** Persist the current tasks array to localStorage. */
  function saveTasks() {
    saveJSON(STORAGE_KEYS.TASKS, state.tasks);
  }

  /**
   * Create and append a single <li> element for the given task object.
   * Relies on escapeHTML to prevent XSS in task text.
   */
  function renderTaskItem(task) {
    const ul = document.getElementById('todo-list');
    const li = document.createElement('li');
    li.dataset.id = task.id;
    if (task.done) li.classList.add('done');
    li.innerHTML = `
      <input type="checkbox" class="task-toggle"${task.done ? ' checked' : ''} aria-label="Mark complete">
      <span class="task-text">${escapeHTML(task.text)}</span>
      <button class="task-edit" aria-label="Edit task">Edit</button>
      <button class="task-delete" aria-label="Delete task">✕</button>
    `;
    ul.appendChild(li);
  }

  /** Clear and re-render the entire task list from state.tasks. */
  function renderAllTasks() {
    const ul = document.getElementById('todo-list');
    ul.innerHTML = '';
    state.tasks.forEach(task => renderTaskItem(task));
  }

  /**
   * Add a new task with the given text.
   * Ignores empty/whitespace-only strings.
   * Returns true when a task was added, false otherwise.
   */
  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return false;
    const task = { id: generateId(), text: trimmed, done: false };
    state.tasks.push(task);
    saveTasks();
    renderTaskItem(task);
    return true;
  }

  /**
   * Toggle the done state of the task identified by `id`.
   * Updates both in-memory state and the corresponding DOM element.
   */
  function toggleTask(id) {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    task.done = !task.done;
    saveTasks();
    const li = document.querySelector(`#todo-list [data-id="${id}"]`);
    if (li) {
      li.classList.toggle('done', task.done);
      li.querySelector('.task-toggle').checked = task.done;
    }
  }

  /**
   * Update the text of an existing task.
   * Ignores empty/whitespace-only replacement strings.
   * Returns true on success, false otherwise.
   */
  function editTask(id, newText) {
    const trimmed = newText.trim();
    if (!trimmed) return false;
    const task = state.tasks.find(t => t.id === id);
    if (!task) return false;
    task.text = trimmed;
    saveTasks();
    const span = document.querySelector(`#todo-list [data-id="${id}"] .task-text`);
    if (span) span.textContent = trimmed;
    return true;
  }

  /**
   * Remove a task from state and the DOM by its ID.
   * No-ops when the ID is not found.
   */
  function deleteTask(id) {
    const idx = state.tasks.findIndex(t => t.id === id);
    if (idx === -1) return;
    state.tasks.splice(idx, 1);
    saveTasks();
    const li = document.querySelector(`#todo-list [data-id="${id}"]`);
    if (li) li.remove();
  }

  /**
   * Replace the task text <span> with an inline <input> for editing.
   * Enter commits the edit; Escape cancels it; blur also commits.
   * Guards against activating when already in edit mode.
   */
  function activateInlineEdit(li) {
    const span = li.querySelector('.task-text');
    if (!span || li.querySelector('.task-edit-input')) return; // already editing
    const id = li.dataset.id;
    const original = span.textContent;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'task-edit-input';
    input.value = original;
    span.replaceWith(input);
    input.focus();
    input.select();

    function commit() {
      const success = editTask(id, input.value);
      // Build a fresh <span> to replace the input whether or not the edit
      // succeeded — editTask already updated state on success.
      const newSpan = document.createElement('span');
      newSpan.className = 'task-text';
      newSpan.textContent = success
        ? (state.tasks.find(t => t.id === id)?.text || original)
        : original;
      input.replaceWith(newSpan);
    }

    function cancel() {
      const restored = document.createElement('span');
      restored.className = 'task-text';
      restored.textContent = original;
      input.replaceWith(restored);
    }

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter')  { e.preventDefault(); commit(); }
      if (e.key === 'Escape') { e.preventDefault(); cancel(); }
    });
    // blur fires after keydown, so commit/cancel will already have swapped
    // the input out — use a guard to avoid a double-replace.
    input.addEventListener('blur', () => {
      if (input.isConnected) commit();
    });
  }

  /**
   * Delegated click handler for the #todo-list.
   * Routes clicks on checkboxes, Edit buttons, and Delete buttons to the
   * appropriate task functions.
   */
  function handleTodoClick(e) {
    const li = e.target.closest('li[data-id]');
    if (!li) return;
    const id = li.dataset.id;

    if (e.target.classList.contains('task-toggle')) {
      toggleTask(id);
      return;
    }
    if (e.target.classList.contains('task-edit')) {
      activateInlineEdit(li);
      return;
    }
    if (e.target.classList.contains('task-delete')) {
      deleteTask(id);
      return;
    }
  }

  /**
   * Delegated keydown handler for the #todo-list.
   * Keyboard interactions within the inline edit input are managed inside
   * activateInlineEdit; this handler is a hook for any future list-level
   * keyboard navigation.
   */
  function handleTodoKeydown(/* e */) {
    // Per-input keyboard handling lives inside activateInlineEdit.
  }

  // ── 7. Quick Links module ───────────────────────────────

  /** Persist the current quickLinks array to localStorage. */
  function saveQuickLinks() {
    saveJSON(STORAGE_KEYS.QUICK_LINKS, state.quickLinks);
  }

  /**
   * Create and append a single link card <a> element for the given link
   * object. The delete button lives inside the anchor but stops propagation
   * via the delegated handler in bindEvents so it doesn't follow the link.
   */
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

  /** Clear and re-render the entire links grid from state.quickLinks. */
  function renderAllLinks() {
    const grid = document.getElementById('links-grid');
    grid.innerHTML = '';
    state.quickLinks.forEach(link => renderLinkCard(link));
  }

  /**
   * Add a new quick link with the given name and URL.
   * Ignores entries where either field is empty/whitespace-only.
   * Returns true when the link was added, false otherwise.
   */
  function addQuickLink(name, url) {
    const trimmedName = name.trim();
    const trimmedUrl  = url.trim();
    if (!trimmedName || !trimmedUrl) return false;
    const link = { id: generateId(), name: trimmedName, url: trimmedUrl };
    state.quickLinks.push(link);
    saveQuickLinks();
    renderLinkCard(link);
    return true;
  }

  /**
   * Remove a quick link from state and the DOM by its ID.
   * No-ops when the ID is not found.
   */
  function deleteQuickLink(id) {
    const idx = state.quickLinks.findIndex(l => l.id === id);
    if (idx === -1) return;
    state.quickLinks.splice(idx, 1);
    saveQuickLinks();
    const card = document.querySelector(`#links-grid [data-id="${id}"]`);
    if (card) card.remove();
  }

  // ── 8. Theme module ─────────────────────────────────────

  /**
   * Apply a theme ('light' or 'dark') by writing the data-theme attribute
   * on <html>, updating state, and syncing the toggle button emoji.
   */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    state.theme = theme;
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  /**
   * Flip between light and dark themes and persist the choice to
   * localStorage so it survives page reloads.
   */
  function toggleTheme() {
    const next = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    saveString(STORAGE_KEYS.THEME, next);
  }

  // ── 9. Event binding ────────────────────────────────────

  /**
   * Attach all DOM event listeners.
   * Uses event delegation on list/grid containers wherever possible to
   * keep the listener count low and to handle dynamically added elements.
   */
  function bindEvents() {
    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

    // Greeting — save user name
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

    // Timer — set custom duration
    document.getElementById('timer-config-form').addEventListener('submit', e => {
      e.preventDefault();
      const input = document.getElementById('timer-duration-input');
      setTimerDuration(input.value);
      input.value = '';
    });

    // To-Do — add task
    document.getElementById('todo-form').addEventListener('submit', e => {
      e.preventDefault();
      const input = document.getElementById('todo-input');
      if (addTask(input.value)) input.value = '';
    });

    // To-Do — delegated click + keydown on the list
    document.getElementById('todo-list').addEventListener('click', handleTodoClick);
    document.getElementById('todo-list').addEventListener('keydown', handleTodoKeydown);

    // Quick Links — add link
    document.getElementById('links-form').addEventListener('submit', e => {
      e.preventDefault();
      const nameInput = document.getElementById('link-name-input');
      const urlInput  = document.getElementById('link-url-input');
      if (addQuickLink(nameInput.value, urlInput.value)) {
        nameInput.value = '';
        urlInput.value  = '';
      }
    });

    // Quick Links — delegated delete on the grid
    // preventDefault stops the enclosing <a> from navigating when the ×
    // button is clicked.
    document.getElementById('links-grid').addEventListener('click', e => {
      const btn = e.target.closest('.link-delete');
      if (btn) {
        e.preventDefault();
        deleteQuickLink(btn.dataset.id);
      }
    });
  }

  // ── 10. Init ────────────────────────────────────────────

  /**
   * Bootstrap the application:
   * 1. Restore persisted state from localStorage.
   * 2. Apply the saved theme (prevents a FOUC flash after the inline
   *    pre-loader in <head> already set the attribute).
   * 3. Render all widgets from the restored state.
   * 4. Attach all event listeners.
   * 5. Start a 60-second interval to keep the greeting clock in sync.
   */
  function init() {
    state.userName   = loadString(STORAGE_KEYS.USER_NAME, '');
    state.theme      = loadString(STORAGE_KEYS.THEME, 'light');
    state.tasks      = loadJSON(STORAGE_KEYS.TASKS, []);
    state.quickLinks = loadJSON(STORAGE_KEYS.QUICK_LINKS, []);

    applyTheme(state.theme);
    updateGreetingDisplay();
    renderTimerDisplay();
    renderAllTasks();
    renderAllLinks();
    bindEvents();

    // Refresh time/greeting text every minute
    setInterval(updateGreetingDisplay, 60_000);
  }

  init();
})();
