export function makeId() {
    return 'task-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

export function escapeHTML(value = '') {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}

export function debounce(callback, delay = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => callback(...args), delay);
    };
}

export function highlightText(value, search) {
    const safe = escapeHTML(value || '');
    if (!search) return safe;
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedSearch})`, 'ig');
    return safe.replace(regex, '<mark>$1</mark>');
}
