import { loadTasks, saveTasks } from './storage.js';
import { CommandHistory, StateCommand } from './commands.js';
import { makeId, escapeHTML, debounce, highlightText } from './utils.js';

let tasks = loadTasks();
let draggedTaskId = null;
const history = new CommandHistory(20);

const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#task-title');
const dateInput = document.querySelector('#task-date');
const priorityInput = document.querySelector('#task-priority');
const categoryInput = document.querySelector('#task-category');
const descriptionInput = document.querySelector('#task-description');
const idInput = document.querySelector('#task-id');
const list = document.querySelector('#task-list');
const searchInput = document.querySelector('#search-input');
const filterSelect = document.querySelector('#filter-select');
const sortSelect = document.querySelector('#sort-select');

function updateURL() {
    const params = new URLSearchParams();
    if (filterSelect.value !== 'all') params.set('filter', filterSelect.value);
    if (sortSelect.value !== 'manual') params.set('sort', sortSelect.value);
    if (searchInput.value.trim()) params.set('q', searchInput.value.trim());
    const query = params.toString();
    window.history.replaceState(null, '', query ? `${location.pathname}?${query}` : location.pathname);
}

function readURL() {
    const params = new URLSearchParams(location.search);
    if (['all', 'pending', 'completed'].includes(params.get('filter'))) filterSelect.value = params.get('filter');
    if (['manual', 'date-asc', 'date-desc', 'title-asc', 'priority-desc', 'created-desc'].includes(params.get('sort'))) sortSelect.value = params.get('sort');
    searchInput.value = params.get('q') || '';
}

function setTasks(newTasks) {
    tasks = newTasks;
    saveTasks(tasks);
    render();
}

function changeTasks(nextTasks) {
    history.execute(new StateCommand(() => tasks, setTasks, tasks, nextTasks));
    render();
}

function resetForm() {
    form.reset();
    idInput.value = '';
    document.querySelector('#form-heading').textContent = 'Add a Task';
    document.querySelector('#save-button').textContent = 'Add Task';
    document.querySelector('#cancel-edit').hidden = true;
}

form.addEventListener('submit', event => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (!title) return;
    const existingId = idInput.value;
    const before = tasks;
    let next;
    if (existingId) {
        next = tasks.map(task => task.id === existingId ? {
            ...task, title, dueDate: dateInput.value, priority: priorityInput.value,
            category: categoryInput.value.trim() || 'General',
            description: descriptionInput.value.trim()
        } : task);
    } else {
        next = [...tasks, {
            id: makeId(), title, dueDate: dateInput.value, priority: priorityInput.value,
            category: categoryInput.value.trim() || 'General',
            description: descriptionInput.value.trim(), completed: false,
            createdAt: new Date().toISOString()
        }];
    }
    changeTasks(next);
    resetForm();
});

function editTask(id) {
    const task = tasks.find(item => item.id === id);
    if (!task) return;
    idInput.value = task.id;
    titleInput.value = task.title;
    dateInput.value = task.dueDate || '';
    priorityInput.value = task.priority || 'medium';
    categoryInput.value = task.category || '';
    descriptionInput.value = task.description || '';
    document.querySelector('#form-heading').textContent = 'Edit Task';
    document.querySelector('#save-button').textContent = 'Save Changes';
    document.querySelector('#cancel-edit').hidden = false;
    document.querySelector('#add-task').scrollIntoView({ behavior: 'smooth' });
}
document.querySelector('#cancel-edit').addEventListener('click', resetForm);

function deleteTask(id) {
    if (!confirm('Delete this task?')) return;
    changeTasks(tasks.filter(task => task.id !== id));
}
function toggleTask(id) {
    changeTasks(tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task));
}

function getVisibleTasks() {
    let result = [...tasks];
    if (filterSelect.value === 'pending') result = result.filter(task => !task.completed);
    if (filterSelect.value === 'completed') result = result.filter(task => task.completed);
    const query = searchInput.value.trim().toLowerCase();
    if (query) result = result.filter(task =>
        `${task.title} ${task.description} ${task.category}`.toLowerCase().includes(query)
    );
    switch (sortSelect.value) {
        case 'date-asc': result.sort((a,b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999')); break;
        case 'date-desc': result.sort((a,b) => (b.dueDate || '').localeCompare(a.dueDate || '')); break;
        case 'title-asc': result.sort((a,b) => a.title.localeCompare(b.title)); break;
        case 'priority-desc': result.sort((a,b) => ({high:3,medium:2,low:1}[b.priority] - {high:3,medium:2,low:1}[a.priority])); break;
        case 'created-desc': result.sort((a,b) => (b.createdAt || '').localeCompare(a.createdAt || '')); break;
    }
    return result;
}

function render() {
    const visible = getVisibleTasks();
    list.innerHTML = '';
    document.querySelector('#empty-state').hidden = visible.length > 0;
    document.querySelector('#result-count').textContent = `${visible.length} task(s) shown`;
    document.querySelector('#total-count').textContent = tasks.length;
    document.querySelector('#pending-count').textContent = tasks.filter(t => !t.completed).length;
    document.querySelector('#completed-count').textContent = tasks.filter(t => t.completed).length;

    visible.forEach(task => {
        const card = document.createElement('article');
        card.className = `task-card ${task.completed ? 'done' : ''}`;
        card.draggable = true;
        card.dataset.id = task.id;
        card.innerHTML = `
            <input class="task-check" type="checkbox" aria-label="Mark completed" ${task.completed ? 'checked' : ''}>
            <div class="task-main">
                <h3>${highlightText(task.title, searchInput.value.trim())}</h3>
                <p>${highlightText(task.description || '', searchInput.value.trim())}</p>
                <div class="task-meta">
                    <span class="tag ${escapeHTML(task.priority)}">${escapeHTML(task.priority || 'medium')} priority</span>
                    <span class="tag">${escapeHTML(task.category || 'General')}</span>
                    <span class="tag">${task.dueDate ? 'Due: ' + escapeHTML(task.dueDate) : 'No due date'}</span>
                </div>
            </div>
            <div class="task-actions">
                <button data-action="edit">Edit</button>
                <button data-action="delete">Delete</button>
            </div>`;
        card.querySelector('.task-check').addEventListener('change', () => toggleTask(task.id));
        card.querySelector('[data-action="edit"]').addEventListener('click', () => editTask(task.id));
        card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteTask(task.id));
        card.addEventListener('dragstart', () => { draggedTaskId = task.id; card.classList.add('dragging'); });
        card.addEventListener('dragend', () => { draggedTaskId = null; card.classList.remove('dragging'); document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over')); });
        card.addEventListener('dragover', event => { event.preventDefault(); card.classList.add('drag-over'); });
        card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
        card.addEventListener('drop', event => {
            event.preventDefault();
            card.classList.remove('drag-over');
            if (!draggedTaskId || draggedTaskId === task.id) return;
            const ordered = [...tasks];
            const from = ordered.findIndex(t => t.id === draggedTaskId);
            const to = ordered.findIndex(t => t.id === task.id);
            const moved = ordered.splice(from, 1)[0];
            ordered.splice(to, 0, moved);
            changeTasks(ordered);
        });
        list.appendChild(card);
    });
    updateURL();
    document.querySelector('#undo-button').disabled = history.undoStack.length === 0;
    document.querySelector('#redo-button').disabled = history.redoStack.length === 0;
}

const searchLater = debounce(render, 300);
searchInput.addEventListener('input', searchLater);
filterSelect.addEventListener('change', render);
sortSelect.addEventListener('change', render);

function undo() { if (history.undo()) render(); }
function redo() { if (history.redo()) render(); }
document.querySelector('#undo-button').addEventListener('click', undo);
document.querySelector('#redo-button').addEventListener('click', redo);

document.addEventListener('keydown', event => {
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
    if (event.key === '/' && !typing) {
        event.preventDefault(); searchInput.focus();
    }
    if (event.key === 'Escape' && document.activeElement === searchInput) {
        searchInput.value = ''; render(); searchInput.blur();
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault(); undo();
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault(); redo();
    }
});

readURL();
render();
