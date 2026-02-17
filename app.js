(function(){
  'use strict';
  const STORAGE_KEY = 'todos-v1';

  // DOM
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const listEl = document.getElementById('todo-list');
  const countEl = document.getElementById('count');
  const clearBtn = document.getElementById('clear-completed');
  const filterButtons = Array.from(document.querySelectorAll('.filter'));

  // State
  let todos = [];
  let filter = 'all'; // all | active | completed

  // Utilities
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);

  function load() {
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      todos = raw ? JSON.parse(raw) : [];
    }catch(e){
      console.error('Failed to load todos', e);
      todos = [];
    }
  }

  function save(){
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); }
    catch(e){ console.error('Failed to save todos', e); }
  }

  // Actions
  function addTodo(text){
    const t = { id: uid(), text: text.trim(), completed: false, createdAt: Date.now() };
    if(!t.text) return;
    todos.unshift(t);
    save();
    render();
  }

  function toggleTodo(id){
    const it = todos.find(x => x.id === id);
    if(!it) return;
    it.completed = !it.completed;
    save();
    render();
  }

  function deleteTodo(id){
    todos = todos.filter(x => x.id !== id);
    save();
    render();
  }

  function updateTodoText(id, newText){
    const it = todos.find(x => x.id === id);
    if(!it) return;
    it.text = newText.trim();
    save();
    render();
  }

  function clearCompleted(){
    todos = todos.filter(x => !x.completed);
    save();
    render();
  }

  function setFilter(f){
    filter = f;
    filterButtons.forEach(b => b.classList.toggle('active', b.dataset.filter === f));
    render();
  }

  // Render
  function filteredTodos(){
    if(filter === 'active') return todos.filter(t => !t.completed);
    if(filter === 'completed') return todos.filter(t => t.completed);
    return todos;
  }

  function render(){
    listEl.innerHTML = '';
    const items = filteredTodos();
    for(const todo of items){
      const li = document.createElement('li');
      li.className = 'todo-item';
      li.dataset.id = todo.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = !!todo.completed;
      checkbox.setAttribute('aria-label', 'Toggle todo');

      const text = document.createElement('div');
      text.className = 'text' + (todo.completed ? ' completed' : '');
      text.textContent = todo.text;
      text.tabIndex = 0;
      text.title = 'Double-click or press Enter to edit';

      const del = document.createElement('button');
      del.className = 'delete-btn';
      del.title = 'Delete todo';
      del.innerHTML = '✕';

      li.appendChild(checkbox);
      li.appendChild(text);
      li.appendChild(del);

      listEl.appendChild(li);

      // Events
      checkbox.addEventListener('change', () => toggleTodo(todo.id));

      del.addEventListener('click', () => {
        deleteTodo(todo.id);
      });

      // Edit: double click or Enter key opens inline edit
      function startEdit(){
        const input = document.createElement('input');
        input.className = 'edit-input';
        input.value = todo.text;
        li.replaceChild(input, text);
        input.focus();
        input.select();

        function commit(){
          const v = input.value.trim();
          if(v) updateTodoText(todo.id, v);
          else deleteTodo(todo.id);
        }

        input.addEventListener('keydown', (e) => {
          if(e.key === 'Enter') { commit(); }
          if(e.key === 'Escape') { render(); }
        });
        input.addEventListener('blur', commit);
      }

      text.addEventListener('dblclick', startEdit);
      text.addEventListener('keydown', (e) => { if(e.key === 'Enter') startEdit(); });
    }

    updateCount();
  }

  function updateCount(){
    const left = todos.filter(t => !t.completed).length;
    countEl.textContent = `${left} item${left !== 1 ? 's' : ''} left`;
  }

  // Init
  function init(){
    load();
    render();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      addTodo(input.value);
      input.value = '';
      input.focus();
    });

    clearBtn.addEventListener('click', () => clearCompleted());

    document.querySelectorAll('.filter').forEach(btn => {
      btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Accessibility: keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if((e.ctrlKey || e.metaKey) && e.key === 'k'){
        e.preventDefault(); input.focus();
      }
    });
  }

  // Start
  init();
})();
