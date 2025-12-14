// ===== State Management =====
let todos = [];
let currentFilter = 'all';
let editingTodoId = null;

// ===== DOM Elements =====
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const clearCompletedContainer = document.getElementById('clear-completed-container');

// Modal elements
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');
const editInput = document.getElementById('edit-input');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
    loadTodosFromStorage();
    renderTodos();
    updateCounts();
    attachEventListeners();
});

// ===== Event Listeners =====
function attachEventListeners() {
    // Add todo form
    todoForm.addEventListener('submit', handleAddTodo);
    
    // Filter buttons
    filterButtons.forEach(btn => {
        btn.addEventListener('click', handleFilterChange);
    });
    
    // Clear completed
    clearCompletedBtn.addEventListener('click', handleClearCompleted);
    
    // Modal controls
    closeModalBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);
    editForm.addEventListener('submit', handleSaveEdit);
    
    // Close modal on outside click
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && editModal.classList.contains('active')) {
            closeEditModal();
        }
    });
}

// ===== CREATE - Add New Todo =====
function handleAddTodo(e) {
    e.preventDefault();
    
    const text = todoInput.value.trim();
    if (!text) return;
    
    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(newTodo); // Add to beginning of array
    saveTodosToStorage();
    renderTodos();
    updateCounts();
    
    // Clear input and add success animation
    todoInput.value = '';
    todoInput.focus();
}

// ===== READ - Render Todos =====
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    // Show/hide empty state
    if (filteredTodos.length === 0) {
        emptyState.style.display = 'block';
        todoList.style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        todoList.style.display = 'flex';
    }
    
    // Clear and render todos
    todoList.innerHTML = '';
    filteredTodos.forEach(todo => {
        const todoElement = createTodoElement(todo);
        todoList.appendChild(todoElement);
    });
    
    // Show/hide clear completed button
    const hasCompleted = todos.some(todo => todo.completed);
    clearCompletedContainer.style.display = hasCompleted ? 'block' : 'none';
}

function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;
    
    li.innerHTML = `
        <input 
            type="checkbox" 
            class="todo-checkbox" 
            ${todo.completed ? 'checked' : ''}
            id="checkbox-${todo.id}"
        >
        <label for="checkbox-${todo.id}" class="todo-text">${escapeHtml(todo.text)}</label>
        <div class="todo-actions">
            <button class="todo-btn edit-btn" data-id="${todo.id}">Edit</button>
            <button class="todo-btn delete-btn" data-id="${todo.id}">Delete</button>
        </div>
    `;
    
    // Attach event listeners
    const checkbox = li.querySelector('.todo-checkbox');
    const editBtn = li.querySelector('.edit-btn');
    const deleteBtn = li.querySelector('.delete-btn');
    
    checkbox.addEventListener('change', () => handleToggleComplete(todo.id));
    editBtn.addEventListener('click', () => handleEditTodo(todo.id));
    deleteBtn.addEventListener('click', () => handleDeleteTodo(todo.id));
    
    return li;
}

function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// ===== UPDATE - Toggle Complete =====
function handleToggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodosToStorage();
        renderTodos();
        updateCounts();
    }
}

// ===== UPDATE - Edit Todo =====
function handleEditTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    editingTodoId = id;
    editInput.value = todo.text;
    openEditModal();
}

function handleSaveEdit(e) {
    e.preventDefault();
    
    const newText = editInput.value.trim();
    if (!newText || !editingTodoId) return;
    
    const todo = todos.find(t => t.id === editingTodoId);
    if (todo) {
        todo.text = newText;
        saveTodosToStorage();
        renderTodos();
        closeEditModal();
    }
}

function openEditModal() {
    editModal.classList.add('active');
    editInput.focus();
}

function closeEditModal() {
    editModal.classList.remove('active');
    editingTodoId = null;
    editInput.value = '';
}

// ===== DELETE - Remove Todo =====
function handleDeleteTodo(id) {
    // Add fade out animation
    const todoElement = document.querySelector(`[data-id="${id}"]`);
    if (todoElement) {
        todoElement.style.animation = 'slideOut 0.3s ease';
        
        setTimeout(() => {
            todos = todos.filter(t => t.id !== id);
            saveTodosToStorage();
            renderTodos();
            updateCounts();
        }, 300);
    }
}

// ===== DELETE - Clear Completed =====
function handleClearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    saveTodosToStorage();
    renderTodos();
    updateCounts();
}

// ===== Filter Management =====
function handleFilterChange(e) {
    const filter = e.currentTarget.dataset.filter;
    currentFilter = filter;
    
    // Update active state
    filterButtons.forEach(btn => btn.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    renderTodos();
}

// ===== Update Counts =====
function updateCounts() {
    const allCount = todos.length;
    const activeCount = todos.filter(t => !t.completed).length;
    const completedCount = todos.filter(t => t.completed).length;
    
    document.getElementById('count-all').textContent = allCount;
    document.getElementById('count-active').textContent = activeCount;
    document.getElementById('count-completed').textContent = completedCount;
}

// ===== LocalStorage Management =====
function saveTodosToStorage() {
    try {
        localStorage.setItem('todos', JSON.stringify(todos));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

function loadTodosFromStorage() {
    try {
        const stored = localStorage.getItem('todos');
        if (stored) {
            todos = JSON.parse(stored);
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        todos = [];
    }
}

// ===== Utility Functions =====
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add slideOut animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        to {
            opacity: 0;
            transform: translateX(-100%);
        }
    }
`;
document.head.appendChild(style);
