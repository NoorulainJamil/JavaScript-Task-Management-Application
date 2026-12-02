const STORAGE_KEY = 'taskManagerData';
const CURRENT_VERSION = 2;

export function loadTasks() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (!saved) return [];
        // Version 1 used "done" instead of "completed".
        if (saved.version === 1) {
            const migrated = (saved.tasks || []).map(task => ({
                ...task,
                completed: Boolean(task.done),
                category: task.category || 'General'
            }));
            saveTasks(migrated);
            return migrated;
        }
        if (saved.version === CURRENT_VERSION && Array.isArray(saved.tasks)) return saved.tasks;
    } catch (error) {
        console.log('Could not load saved tasks', error);
    }
    return [];
}

export function saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: CURRENT_VERSION,
        tasks: tasks
    }));
}
