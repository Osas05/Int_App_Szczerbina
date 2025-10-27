class Todo {
  constructor() {
    this.tasks = [];
    this.term = ''; 
    this.taskList = document.getElementById('task-list');
    this.newTaskInput = document.getElementById('new-task');
    this.taskDateInput = document.getElementById('task-date');
    this.addBtn = document.getElementById('add-btn');
    this.searchInput = document.getElementById('search');

    this.addBtn.addEventListener('click', () => this.addTask());
    this.searchInput.addEventListener('input', () => this.search());

    this.load();
  }

  get filteredTasks() {
    if (!this.term || this.term.length < 2) return this.tasks;
    return this.tasks.filter(t =>
      t.text.toLowerCase().includes(this.term.toLowerCase())
    );
  }

  load() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
      this.tasks = JSON.parse(saved);
      this.draw();
    }
  }

  save() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
  }

  validateTask(text, date) {
    if (text.length < 3 || text.length > 255) return false;
    if (date) {
      const d = new Date(date);
      if (isNaN(d.getTime()) || d < new Date().setHours(0,0,0,0)) return false;
    }
    return true;
  }

  addTask() {
    const text = this.newTaskInput.value.trim();
    const date = this.taskDateInput.value;

    if (!this.validateTask(text, date)) {
      alert('Niepoprawne zadanie lub data');
      return;
    }

    this.tasks.push({ text, date });
    this.save();
    this.draw();

    this.newTaskInput.value = '';
    this.taskDateInput.value = '';
  }

  deleteTask(index) {
    this.tasks.splice(index, 1);
    this.save();
    this.draw();
  }

  draw() {
    this.taskList.innerHTML = '';

    this.filteredTasks.forEach((task, index) => {
      const li = document.createElement('li');

      const highlighted = (this.term.length >= 2)
        ? task.text.replace(
            new RegExp(this.term, 'gi'),
            (match) => `<span>${match}</span>`
          )
        : task.text;

      let dateDisplay = '';
      if (task.date) {
        const d = new Date(task.date);
        if (!isNaN(d.getTime())) dateDisplay = d.toLocaleString();
      }

      li.innerHTML = `<div class="task-text">${highlighted}</div>
                      <div class="task-date">${dateDisplay}</div>`;

      const delBtn = document.createElement('button');
      delBtn.textContent = 'Usuń';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteTask(index);
      });

      li.appendChild(delBtn);

      li.addEventListener('click', (e) => {
        if (li.dataset.editing === 'true') return;
        this.editTaskInline(index, li);
      });

      this.taskList.appendChild(li);
    });
  }

  editTaskInline(index, li) {
    li.dataset.editing = 'true';
    li.innerHTML = '';

    const inputText = document.createElement('input');
    inputText.type = 'text';
    inputText.value = this.tasks[index].text;
    inputText.style.flex = '2';
    inputText.style.marginRight = '5px';

    const inputDate = document.createElement('input');
    inputDate.type = 'datetime-local';
    inputDate.value = this.tasks[index].date || '';
    inputDate.style.flex = '1';
    inputDate.style.marginRight = '5px';

    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'Zapisz';

    [inputText, inputDate, saveBtn].forEach(el => {
      el.addEventListener('click', (ev) => ev.stopPropagation());
      el.addEventListener('mousedown', (ev) => ev.stopPropagation());
      el.addEventListener('keydown', (ev) => ev.stopPropagation());
    });

    const cancelEdit = () => {
      li.dataset.editing = 'false';
      this.draw();
    };

    inputText.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') cancelEdit();
    });
    inputDate.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') cancelEdit();
    });

    saveBtn.addEventListener('click', () => {
      const newText = inputText.value.trim();
      const newDate = inputDate.value;

      if (!this.validateTask(newText, newDate)) {
        alert('Niepoprawne dane');
        return;
      }

      this.tasks[index].text = newText;
      this.tasks[index].date = newDate;
      this.save();
      li.dataset.editing = 'false';
      this.draw();
    });

    li.appendChild(inputText);
    li.appendChild(inputDate);
    li.appendChild(saveBtn);

    inputText.focus();
  }

  search() {
    this.term = this.searchInput.value.trim(); 
    this.draw();
  }
}

window.addEventListener('load', () => new Todo());
