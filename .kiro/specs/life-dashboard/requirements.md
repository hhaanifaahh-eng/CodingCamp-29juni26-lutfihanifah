# Requirements Document

## Introduction

The Life Dashboard is a standalone, client-side web application that serves as a personal productivity hub. It provides users with a greeting based on time of day, a Pomodoro focus timer, a to-do list, quick navigation links, and a light/dark theme toggle. All data is persisted using the browser's `localStorage` API. The application is built with HTML5, CSS3, and Vanilla JavaScript only — no frameworks, no backend server. It can be served as a static web page or loaded as a browser extension.

## Glossary

- **Dashboard**: The main application page (`index.html`) that displays all widgets.
- **Widget**: A self-contained UI section of the Dashboard (e.g., Greeting, Timer, To-Do, Quick Links).
- **LocalStorage**: The browser's `localStorage` API used for persisting user data across page reloads.
- **Pomodoro_Timer**: The focus timer Widget that counts down from a configurable duration.
- **Task**: A single to-do item in the To-Do List Widget.
- **Quick_Link**: A named URL shortcut displayed as a card or button in the Quick Links Widget.
- **Theme**: The visual color scheme applied to the Dashboard — either `light` or `dark`.
- **User_Name**: The custom name entered by the user, displayed in the Greeting Widget.

---

## Requirements

### Requirement 1: Greeting Widget

**User Story:** As a user, I want to see a personalized greeting with the current time and date, so that I get a friendly and context-aware welcome each time I open the Dashboard.

#### Acceptance Criteria

1. THE Dashboard SHALL display the current local time in HH:MM format, updating every minute, independently of the date display.
2. THE Dashboard SHALL display the current local date in a human-readable format (e.g., "Monday, June 9, 2025").
3. WHEN the current local hour is between 5 and 11 (inclusive), THE Dashboard SHALL display the greeting prefix "Good morning".
4. WHEN the current local hour is between 12 and 17 (inclusive), THE Dashboard SHALL display the greeting prefix "Good afternoon".
5. WHEN the current local hour is between 18 and 20 (inclusive), THE Dashboard SHALL display the greeting prefix "Good evening".
6. WHEN the current local hour is between 21 and 4 (inclusive, wrapping midnight), THE Dashboard SHALL display the greeting prefix "Good night".
7. WHEN a User_Name is stored in LocalStorage, THE Dashboard SHALL display the greeting as "[prefix], [User_Name]!" (e.g., "Good morning, Alex!").
8. WHEN no User_Name is stored in LocalStorage, THE Dashboard SHALL display the greeting prefix alone without a name suffix.
9. WHEN a user submits a new User_Name through the name input field, THE Dashboard SHALL save the User_Name to LocalStorage and update the greeting display immediately.
10. WHEN the Dashboard loads, THE Dashboard SHALL read the User_Name from LocalStorage and display it in the greeting if present.

---

### Requirement 2: Pomodoro Focus Timer

**User Story:** As a user, I want a countdown focus timer with configurable duration, so that I can use the Pomodoro technique to manage my work sessions.

#### Acceptance Criteria

1. THE Pomodoro_Timer SHALL always default to a 25-minute countdown duration on every page load, regardless of any previously configured duration.
2. WHEN a user clicks the Start button, THE Pomodoro_Timer SHALL begin counting down from the current remaining time, decrementing by one second each second.
3. WHEN a user clicks the Stop button while the Pomodoro_Timer is running, THE Pomodoro_Timer SHALL pause the countdown and retain the remaining time.
4. WHEN a user clicks the Reset button, THE Pomodoro_Timer SHALL stop the countdown and reset the remaining time to the configured duration.
5. WHEN the Pomodoro_Timer countdown reaches zero, THE Pomodoro_Timer SHALL stop automatically and display a visual or audible notification to the user.
6. WHEN a user enters a positive integer value (in minutes) into the duration configuration input and confirms the change, THE Pomodoro_Timer SHALL update the configured duration and reset the remaining time to the new value.
7. IF a user enters a non-positive or non-integer value into the duration configuration input, THEN THE Pomodoro_Timer SHALL reject the input and retain the previously configured duration.
8. THE Pomodoro_Timer SHALL display the remaining time in MM:SS format at all times.
9. THE Pomodoro_Timer state (running/paused and remaining time) SHALL NOT be required to persist across page reloads.

---

### Requirement 3: To-Do List

**User Story:** As a user, I want to manage a list of tasks that persist across page reloads, so that I can track my work and keep my to-dos organized.

#### Acceptance Criteria

1. WHEN a user types a task description into the task input field and confirms (via Enter key or Add button), THE To-Do_List SHALL create a new Task and append it to the list.
2. WHEN a user attempts to add a Task with an empty or whitespace-only description, THE To-Do_List SHALL reject the input and leave the task list unchanged.
3. WHEN a user clicks the complete toggle on a Task, THE To-Do_List SHALL toggle the Task's completion status between complete and incomplete.
4. WHEN a user activates the edit action on a Task, THE To-Do_List SHALL allow the user to modify the Task's description inline.
5. WHEN a user confirms an edited Task description, THE To-Do_List SHALL update the Task's stored description with the new value.
6. IF a user confirms an edited Task description that is empty or whitespace-only, THEN THE To-Do_List SHALL reject the edit and restore the Task's previous description.
7. WHEN a user clicks the delete button on a Task, THE To-Do_List SHALL remove that Task from the list permanently.
8. WHEN any Task is added, edited, toggled, or deleted, THE To-Do_List SHALL immediately save the updated task list to LocalStorage.
9. WHEN the Dashboard loads, THE To-Do_List SHALL read and restore all Tasks from LocalStorage, preserving their descriptions and completion states.

---

### Requirement 4: Quick Links

**User Story:** As a user, I want to save and access my favorite website links from the Dashboard, so that I can navigate to frequently visited pages with a single click.

#### Acceptance Criteria

1. WHEN a user submits a new Quick_Link with a name and URL, THE Quick_Links_Widget SHALL add the Quick_Link to the list and display it as a card or button.
2. IF a user attempts to add a Quick_Link with an empty name or an empty URL, THEN THE Quick_Links_Widget SHALL reject the input and leave the Quick Links list unchanged.
3. WHEN a user clicks a Quick_Link card or button, THE Quick_Links_Widget SHALL open the associated URL in a new browser tab.
4. WHEN a user clicks the delete button on a Quick_Link, THE Quick_Links_Widget SHALL remove that Quick_Link from the list permanently.
5. WHEN any Quick_Link is added or deleted, THE Quick_Links_Widget SHALL immediately save the updated Quick Links list to LocalStorage.
6. WHEN the Dashboard loads, THE Quick_Links_Widget SHALL read and restore all Quick_Links from LocalStorage.

---

### Requirement 5: Light/Dark Mode

**User Story:** As a user, I want to toggle between a light and dark theme, so that I can use the Dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a toggle control to switch between light and dark Theme.
2. WHEN a user activates the theme toggle, THE Dashboard SHALL switch the active Theme to the opposite value (light → dark, or dark → light) and apply the corresponding styles immediately.
3. WHEN the Dashboard loads, THE Dashboard SHALL read the saved Theme from LocalStorage and apply it before rendering the UI to prevent a flash of incorrect theme.
4. WHEN a Theme change occurs, THE Dashboard SHALL save the new Theme value to LocalStorage.
5. WHEN no Theme is stored in LocalStorage, THE Dashboard SHALL default to the light Theme.

---

### Requirement 6: Performance and Responsiveness

**User Story:** As a user, I want the Dashboard to load quickly and respond without noticeable lag, so that it does not disrupt my workflow.

#### Acceptance Criteria

1. THE Dashboard SHALL load and be interactive within 3 seconds on a modern browser with a standard internet connection.
2. WHEN a user adds, updates, or deletes any data item (Task, Quick_Link, User_Name, Theme), THE Dashboard SHALL update the UI and LocalStorage within 100 milliseconds.
3. THE Dashboard SHALL render a usable layout on screen widths from 320px to 2560px without horizontal scrolling or content overflow.
4. THE Dashboard SHALL apply CSS media queries to adjust layout, font sizes, and widget arrangement for mobile (< 768px) and desktop (≥ 768px, including exactly 768px) screen widths.
