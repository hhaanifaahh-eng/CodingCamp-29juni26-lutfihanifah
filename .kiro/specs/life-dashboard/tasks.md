# Implementation Plan: Life Dashboard

## Overview

Build the Life Dashboard as three files: `index.html`, `css/style.css`, and `js/app.js`. Tasks are ordered so each step builds on the previous one — HTML structure first, then CSS theming and layout, then JavaScript module by module, and finally wiring everything together.

No build tools, no frameworks, no external dependencies. All logic lives in a single IIFE in `app.js`.

---

## Tasks

- [x] 1. Create the HTML skeleton (`index.html`)
  - Create `index.html` with correct `<!DOCTYPE html>`, `<meta charset>`, and `<meta name="viewport">` tags
  - Add `<link rel="stylesheet" href="css/style.css">` in `<head>`
  - Add the inline theme pre-loader `<script>` in `<head>` that reads `localStorage.getItem('theme')` and sets `data-theme` on `<html>` before render (prevents FOUC)
  - Add `<nav class="topbar">` with `<span class="app-title">Life Dashboard</span>` and `<button id="theme-toggle" aria-label="Toggle theme">🌙</button>`
  - Add `<main class="dashboard-grid">` containing four `<section class="widget">` elements with IDs: `greeting-widget`, `timer-widget`, `todo-widget`, `links-widget`
  - Populate `#greeting-widget` with `<p id="greeting-time">`, `<p id="greeting-date">`, `<h1 id="greeting-text">`, and `<form id="name-form">` (input `#name-input` + submit button)
  - Populate `#timer-widget` with `<div id="timer-display">25:00</div>`, `.timer-controls` (buttons `#timer-start`, `#timer-stop`, `#timer-reset`), and `<form id="timer-config-form">` (number input `#timer-duration-input` + submit button)
  - Populate `#todo-widget` with `<form id="todo-form">` (input `#todo-input` + submit button) and `<ul id="todo-list">`
  - Populate `#links-widget` with `<form id="links-form">` (inputs `#link-name-input`, `#link-url-input` + submit button) and `<div id="links-grid">`
  - Add `<script src="js/app.js"></script>` just before `</body>`
  - All interactive elements must have `aria-label` attributes where the label is not obvious from visible text
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.8, 3.1, 4.1, 5.1_

- [x] 2. Build CSS foundation — theme variables, reset, and typography (`css/style.css`)
  - Create `css/style.css`
  - Write a minimal CSS reset (`*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }`)
  - Define all CSS custom properties for the light theme on `[data-theme="light"], :root`: `--color-bg`, `--color-surface`, `--color-primary`, `--color-primary-hover`, `--color-text`, `--color-text-muted`, `--color-border`, `--color-danger`, `--color-success`, `--shadow-card`, `--transition-theme` — use the exact values from the design document
  - Define all CSS custom properties for the dark theme on `[data-theme="dark"]` — use the exact values from the design document
  - Set `body` base styles: `background: var(--color-bg)`, `color: var(--color-text)`, system font stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`), `font-size: 16px`, `transition: var(--transition-theme)`
  - _Requirements: 5.1, 5.2, 5.3, 5.5_

- [x] 3. Build CSS layout — topbar, responsive grid, and widget cards (`css/style.css`)
  - Style `.topbar`: full-width, flex row, space-between alignment, consistent padding, `background: var(--color-surface)`, bottom border, `position: sticky; top: 0; z-index: 100`
  - Style `.dashboard-grid`: `display: grid`, `grid-template-columns: repeat(auto-fill, minmax(320px, 1fr))`, `gap: 1.25rem`, `padding: 1.25rem`, `max-width: 1400px`, `margin: 0 auto`
  - Style `.widget`: `background: var(--color-surface)`, `border-radius: 12px`, `padding: 1.5rem`, `box-shadow: var(--shadow-card)`, `border: 1px solid var(--color-border)`, `transition: var(--transition-theme)`
  - Add widget hover effect: `transform: translateY(-2px)` and updated `box-shadow` on `.widget:hover` with `150ms ease-out` transition
  - Add `@media (max-width: 767px)` override: `grid-template-columns: 1fr`, `padding: 0.75rem`, `gap: 0.75rem`, `font-size: 15px` on `body`
  - _Requirements: 6.3, 6.4_

- [x] 4. Build CSS widget-specific styles (`css/style.css`)
  - Style `#greeting-widget`: `#greeting-time` and `#greeting-date` in `--color-text-muted`, smaller font; `#greeting-text` as a prominent `<h1>`; `#name-form` as an inline flex row with a text input and button
  - Style `#timer-widget`: `#timer-display` using `font-size: clamp(3rem, 8vw, 5rem)`, centered, monospace; `.timer-controls` as a flex row of three buttons; `#timer-config-form` as a compact inline form; add `.timer-complete` class that applies a red flash animation (CSS `@keyframes`)
  - Style `#todo-widget`: `#todo-form` as a flex row; `#todo-list` as an unstyled list; each `<li>` as a flex row with checkbox, text span, and action buttons; `.done .task-text` with `text-decoration: line-through`, reduced `opacity`, `transition: 200ms ease`; style the inline edit `<input>` to replace the span seamlessly
  - Style `#links-widget`: `#links-form` as a two-input flex row; `#links-grid` as a flex-wrap container; `.link-card` as a styled anchor card with `background: var(--color-surface)`, border, padding, hover `scale(1.02)` + background color change at `150ms ease-out`; `.link-delete` button positioned in the top-right corner of the card
  - Style all buttons consistently: `background: var(--color-primary)`, `color: #fff`, `border: none`, `border-radius: 6px`, `padding: 0.4rem 0.8rem`, `cursor: pointer`; hover uses `--color-primary-hover`; active uses `transform: scale(0.97)` at `100ms ease`; danger variant (delete buttons) uses `--color-danger`
  - Style all text `<input>` elements: full width where applicable, `border: 1px solid var(--color-border)`, `border-radius: 6px`, `padding: 0.4rem 0.6rem`, `background: var(--color-bg)`, `color: var(--color-text)`, `transition: var(--transition-theme)`
  - _Requirements: 1.1, 2.8, 3.3, 5.2_

- [x] 5. Create `js/app.js` — IIFE shell, constants, and state object
  - Create `js/app.js`
  - Wrap the entire file in `(function () { 'use strict'; ... init(); })();`
  - Define `STORAGE_KEYS` constant object with keys `USER_NAME: 'ld_userName'`, `THEME: 'ld_theme'`, `TASKS: 'ld_tasks'`, `QUICK_LINKS: 'ld_quickLinks'`
  - Define `DEFAULT_TIMER_MINUTES = 25`
  - Define `GREETING_RANGES` array with objects `{ start, end, prefix }` for morning (5–11), afternoon (12–17), and evening (18–20); "Good night" is the fallback
  - Define the `state` object with `userName: ''`, `theme: 'light'`, `tasks: []`, `quickLinks: []`, and `timer: { configuredMinutes: 25, remainingSeconds: 1500, isRunning: false, intervalId: null }`
  - _Requirements: 2.1, 5.5_

- [x] 6. Implement storage helpers and `escapeHTML` utility (`js/app.js`)
  - Implement `loadString(key, fallback)`: `localStorage.getItem(key) ?? fallback` wrapped in `try/catch`
  - Implement `saveString(key, value)`: `localStorage.setItem(key, value)` wrapped in `try/catch` with `console.warn` on failure
  - Implement `loadJSON(key, fallback)`: parse with `try/catch`, return `fallback` on error or null
  - Implement `saveJSON(key, value)`: `JSON.stringify` then `saveString`
  - Implement `escapeHTML(str)`: replace `&`, `<`, `>`, `"` with their HTML entities to prevent XSS on all user-supplied text inserted via `innerHTML`
  - Implement `generateId()`: use `crypto.randomUUID()` if available, otherwise fall back to `Date.now().toString(36) + Math.random().toString(36).slice(2)`
  - _Requirements: 3.8, 3.9, 4.5, 4.6_

- [x] 7. Implement the Greeting module (`js/app.js`)
  - Implement `getGreetingPrefix(hour)`: iterate `GREETING_RANGES`; return the matching prefix or `'Good night'` as the default
  - Implement `composeGreeting(prefix, name)`: return `"${prefix}, ${name.trim()}!"` if `name.trim()` is truthy, otherwise return `prefix` alone
  - Implement `formatTime(date)`: return `HH:MM` with `padStart(2, '0')` for both components
  - Implement `formatDate(date)`: use `date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })`
  - Implement `updateGreetingDisplay()`: update `#greeting-time`, `#greeting-date`, and `#greeting-text` using the above pure functions and `state.userName`
  - Implement `setUserName(name)`: trim, assign to `state.userName`, call `saveString(STORAGE_KEYS.USER_NAME, ...)`, call `updateGreetingDisplay()`
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10_

- [x] 8. Implement the Timer module (`js/app.js`)
  - Implement `formatTimerDisplay(totalSeconds)`: compute `mm = Math.floor(totalSeconds / 60)` and `ss = totalSeconds % 60`, return `MM:SS` with `padStart(2, '0')`
  - Implement `renderTimerDisplay()`: set `#timer-display` textContent to `formatTimerDisplay(state.timer.remainingSeconds)`
  - Implement `timerTick()`: decrement `state.timer.remainingSeconds` by 1, call `renderTimerDisplay()`; if it reaches 0, call `timerStop()` then `notifyTimerComplete()`
  - Implement `timerStart()`: guard if already running or at 0; set `isRunning = true`; assign `setInterval(timerTick, 1000)` to `state.timer.intervalId`
  - Implement `timerStop()`: `clearInterval(state.timer.intervalId)`, reset `intervalId = null`, set `isRunning = false`
  - Implement `timerReset()`: call `timerStop()`, set `remainingSeconds = configuredMinutes * 60`, call `renderTimerDisplay()`
  - Implement `setTimerDuration(rawValue)`: `parseInt(rawValue, 10)`; reject if not a positive integer (return `false`); otherwise set `configuredMinutes`, call `timerReset()`, return `true`
  - Implement `notifyTimerComplete()`: add class `timer-complete` to `#timer-display`, remove it after 3 seconds; play a short beep using Web Audio API (`AudioContext`, `OscillatorNode` at 880 Hz for 0.4s) inside a `try/catch` for silent fallback
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

- [x] 9. Implement the To-Do module (`js/app.js`)
  - Implement `saveTasks()`: call `saveJSON(STORAGE_KEYS.TASKS, state.tasks)`
  - Implement `renderTaskItem(task)`: create `<li data-id="...">` with checkbox `.task-toggle` (checked if `task.done`), `<span class="task-text">` (escaped text), `<button class="task-edit">Edit</button>`, `<button class="task-delete">Delete</button>`; add `done` class to `<li>` if `task.done`; append to `#todo-list`
  - Implement `renderAllTasks()`: clear `#todo-list` innerHTML, iterate `state.tasks`, call `renderTaskItem` for each
  - Implement `addTask(text)`: trim and reject empty; push `{ id: generateId(), text: trimmed, done: false }` to `state.tasks`; call `saveTasks()`; call `renderTaskItem` for the new task; return `true`
  - Implement `toggleTask(id)`: find task in `state.tasks`, flip `done`, call `saveTasks()`; update only the matching `<li>`'s class and checkbox `checked` — no full re-render
  - Implement `editTask(id, newText)`: trim and reject empty (return `false`); update `task.text`, call `saveTasks()`; update only the matching `<span class="task-text">` textContent; return `true`
  - Implement `deleteTask(id)`: find and `splice` from `state.tasks`, call `saveTasks()`; call `.remove()` on the matching `<li>`
  - Implement `handleTodoClick(e)`: use `e.target.closest(...)` to dispatch to `toggleTask`, activate inline edit mode, or `deleteTask` depending on which element was clicked
  - Implement `handleTodoKeydown(e)`: while an inline edit `<input>` is active, commit on Enter or `editTask` returns true; restore the span on Escape
  - Inline edit flow: when Edit is clicked, replace the `<span class="task-text">` with an `<input>` pre-filled with the task text and focused; on blur or Enter call `editTask()`; on Escape restore the original span text
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9_

- [x] 10. Implement the Quick Links module (`js/app.js`)
  - Implement `saveQuickLinks()`: call `saveJSON(STORAGE_KEYS.QUICK_LINKS, state.quickLinks)`
  - Implement `renderLinkCard(link)`: create `<a class="link-card" href="..." target="_blank" rel="noopener noreferrer" data-id="...">` with `<span class="link-name">` (escaped) and `<button class="link-delete" data-id="...">×</button>`; append to `#links-grid`
  - Implement `renderAllLinks()`: clear `#links-grid` innerHTML, iterate `state.quickLinks`, call `renderLinkCard` for each
  - Implement `addQuickLink(name, url)`: trim both; reject if either is empty (return `false`); push `{ id: generateId(), name: trimmedName, url: trimmedUrl }` to `state.quickLinks`; call `saveQuickLinks()`; call `renderLinkCard`; return `true`
  - Implement `deleteQuickLink(id)`: find and `splice` from `state.quickLinks`, call `saveQuickLinks()`; call `.remove()` on the matching `.link-card`
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 11. Implement the Theme module (`js/app.js`)
  - Implement `applyTheme(theme)`: call `document.documentElement.setAttribute('data-theme', theme)`, assign `state.theme = theme`, update `#theme-toggle` textContent to `'☀️'` for dark and `'🌙'` for light
  - Implement `toggleTheme()`: compute `next = state.theme === 'light' ? 'dark' : 'light'`; call `applyTheme(next)`; call `saveString(STORAGE_KEYS.THEME, next)`
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 12. Implement event binding and `init` function (`js/app.js`)
  - Implement `bindEvents()`: attach all event listeners as specified in the design:
    - `#theme-toggle` click → `toggleTheme`
    - `#name-form` submit → `e.preventDefault()`, `setUserName(input.value)`, clear input
    - `#timer-start`, `#timer-stop`, `#timer-reset` click → respective functions
    - `#timer-config-form` submit → `e.preventDefault()`, `setTimerDuration(input.value)`, clear input
    - `#todo-form` submit → `e.preventDefault()`, `addTask(input.value)`, clear input on success
    - `#todo-list` click → `handleTodoClick`; `#todo-list` keydown → `handleTodoKeydown` (event delegation)
    - `#links-form` submit → `e.preventDefault()`, `addQuickLink(nameInput.value, urlInput.value)`, clear both inputs on success
    - `#links-grid` click → delegated handler: `e.target.closest('.link-delete')`; if found, `e.preventDefault()` then `deleteQuickLink(btn.dataset.id)`
  - Implement `init()`:
    1. Load from localStorage: `state.userName`, `state.theme`, `state.tasks`, `state.quickLinks`
    2. Call `applyTheme(state.theme)` to sync the state object with the pre-loader's attribute
    3. Call `updateGreetingDisplay()`, `renderTimerDisplay()`, `renderAllTasks()`, `renderAllLinks()`
    4. Call `bindEvents()`
    5. Start the greeting clock: `setInterval(updateGreetingDisplay, 60_000)`
  - _Requirements: 1.10, 2.1, 3.9, 4.6, 5.3, 6.2_

- [x] 13. Checkpoint — verify the full application end-to-end
  - Open `index.html` directly in a browser (no server required)
  - Confirm the greeting shows the correct time-of-day prefix, current time in HH:MM, and today's date
  - Confirm the timer starts, stops, resets, and counts to zero with a visual flash
  - Confirm tasks can be added, checked, edited inline, and deleted; reload the page and confirm they persist
  - Confirm quick links can be added, clicked (open in new tab), and deleted; reload and confirm persistence
  - Confirm theme toggle switches light/dark and the selection survives a reload
  - Confirm layout is usable at both mobile (375px) and desktop (1280px) widths using browser dev tools
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- CSS tasks 2–4 can be worked on independently of JS tasks 5–12; they only need to merge before task 13
- Task 6 (storage helpers and `escapeHTML`) must be complete before any module that reads/writes state (tasks 7–11)
- Task 5 (IIFE shell + constants + state) is a prerequisite for all JS tasks
- The inline theme pre-loader in `index.html` (task 1) and `applyTheme` in `app.js` (task 11) both set `data-theme` — this is intentional; the pre-loader prevents FOUC and `applyTheme` syncs the state object on load


## Task Dependency Graph

```json
{
  "waves": [
    { "wave": 1, "tasks": ["1"] },
    { "wave": 2, "tasks": ["2", "5"] },
    { "wave": 3, "tasks": ["3", "6"] },
    { "wave": 4, "tasks": ["4", "7", "8", "9", "10", "11"] },
    { "wave": 5, "tasks": ["12"] },
    { "wave": 6, "tasks": ["13"] }
  ]
}
```
