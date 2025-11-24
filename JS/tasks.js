/* tasks.js
   Features:
   - Add tasks with title + optional due date
   - Delete tasks
   - Toggle complete
   - Filter (all/active/completed)
   - Persist to localStorage
*/

// ----- Utilities -----
const $ = selector => document.querySelector(selector);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);

// ----- Elements -----
const taskForm = $('#task-form');
const taskTitle = $('#task-title');
const taskDue = $('#task-due');
const formError = $('#form-error');
const taskList = $('#task-list');
const summary = $('#summary');
const filters = document.querySelectorAll('.filter');

let tasks = [];      // in-memory tasks
let currentFilter = 'all';

// ----- Local Storage helpers -----
const STORAGE_KEY = 'portfolio_tasks_v1';
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    tasks = [];
  }
}

// ----- Rendering -----
function taskMatchesFilter(task) {
  if (currentFilter === 'all') return true;
  if (currentFilter === 'active') return !task.completed;
  if (currentFilter === 'completed') return task.completed;
}
function render() {
  // summary
  const total = tasks.length;
  const done = tasks.filter(t=>t.completed).length;
  summary.textContent = `${total} tasks • ${done} completed`;

  // list
  taskList.innerHTML = '';
  const visible = tasks.filter(taskMatchesFilter);
  if (visible.length === 0) {
    taskList.innerHTML = `<li class="task-item"><div class="left"><div class="title" style="font-weight:600;color:#6b7280">No tasks found</div></div></li>`;
    return;
  }

  visible.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    const left = document.createElement('div');
    left.className = 'left';

    // checkbox
    const cb = document.createElement('button');
    cb.className = 'checkbox' + (task.completed ? ' checked' : '');
    cb.setAttribute('aria-label', task.completed ? 'Mark as incomplete' : 'Mark as complete');
    cb.innerHTML = task.completed ? '✓' : '';
    cb.addEventListener('click', () => toggleComplete(task.id));

    const titleWrap = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = task.title;

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = task.due ? `Due ${task.due}` : '';

    titleWrap.appendChild(title);
    titleWrap.appendChild(meta);

    left.appendChild(cb);
    left.appendChild(titleWrap);

    // actions
    const actions = document.createElement('div');
    actions.className = 'actions';

    const del = document.createElement('button');
    del.className = 'action-btn danger';
    del.textContent = 'Delete';
    del.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(del);

    li.appendChild(left);
    li.appendChild(actions);

    taskList.appendChild(li);
  });
}

// ----- Task operations -----
function addTask(title, due) {
  const newTask = { id: uid(), title: title.trim(), due: due || '', completed: false, createdAt: new Date().toISOString() };
  tasks.unshift(newTask); // newest first
  saveTasks();
  render();
}

function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function toggleComplete(id) {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.completed = !t.completed;
  saveTasks();
  render();
}

// ----- Form handling -----
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  formError.textContent = '';

  const title = taskTitle.value;
  const due = taskDue.value;

  // Basic validation
  if (!title || title.trim().length < 2) {
    formError.textContent = 'Please enter a task title (2+ characters).';
    return;
  }

  addTask(title, due);
  taskForm.reset();
  taskTitle.focus();
});

// ----- Filters handling -----
filters.forEach(btn => {
  btn.addEventListener('click', () => {
    filters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

// ----- Initialization -----
loadTasks();
render();
