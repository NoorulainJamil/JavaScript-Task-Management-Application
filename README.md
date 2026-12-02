# JavaScript Task Management Application

A no-framework single-page task manager built with HTML, CSS and vanilla JavaScript ES modules.

## Run locally
1. Extract the ZIP folder.
2. Open the folder in Visual Studio Code.
3. Install/use the **Live Server** extension.
4. Right-click `index.html` and choose **Open with Live Server**.
5. Keep the browser tab open while testing. The app uses localStorage.

You can also run a local static server from the project folder with `python -m http.server 5500`, then visit `http://localhost:5500`. ES modules should be tested over HTTP, not by double-clicking the HTML file.

## Files
- `index.html`: page structure and form controls.
- `css/style.css`: styling and responsive layout.
- `js/app.js`: UI, CRUD, filtering, sorting, URL state, drag/drop, shortcuts.
- `js/storage.js`: localStorage and version migration.
- `js/commands.js`: command pattern and undo/redo history.
- `js/utils.js`: IDs, HTML escaping, debounce and search highlighting.

## Features
CRUD; completion toggle; search with 300ms debounce and highlighted matches; status filters; sorting; URL query persistence; drag-and-drop order; localStorage schema version 2 with v1 migration; keyboard shortcuts; undo/redo with a 20-command limit.

## Important test note
Undo/redo covers task changes made during the current page session. Reloading restores tasks from localStorage, but the history stack is intentionally in-memory and starts empty.
