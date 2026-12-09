(() => {
  const STORAGE_KEY = "tasks-v1";

  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const list = document.getElementById("task-list");
  const empty = document.getElementById("empty");
  const summary = document.getElementById("summary");
  const bar = document.getElementById("bar");
  const clearBtn = document.getElementById("clear-done");
  const filterBtns = document.querySelectorAll(".filter");

  let tasks = load();
  let filter = "all";
  let newestId = null;

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      /* storage unavailable: tasks stay in memory for this session */
    }
  }

  function addTask(text) {
    const task = { id: Date.now().toString(), text, done: false };
    tasks.unshift(task);
    newestId = task.id;
    save();
    render();
  }

  function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) task.done = !task.done;
    save();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    save();
    render();
  }

  function visibleTasks() {
    if (filter === "active") return tasks.filter((t) => !t.done);
    if (filter === "done") return tasks.filter((t) => t.done);
    return tasks;
  }

  function render() {
    list.innerHTML = "";

    visibleTasks().forEach((task) => {
      const li = document.createElement("li");
      li.className = "task" + (task.done ? " is-done" : "") + (task.id === newestId ? " is-new" : "");

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = task.done;
      check.setAttribute("aria-label", "Mark done: " + task.text);
      check.addEventListener("change", () => toggleTask(task.id));

      const text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;

      const del = document.createElement("button");
      del.className = "btn-delete";
      del.type = "button";
      del.innerHTML = "&times;";
      del.setAttribute("aria-label", "Delete task: " + task.text);
      del.addEventListener("click", () => deleteTask(task.id));

      li.append(check, text, del);
      list.appendChild(li);
    });

    newestId = null;

    const total = tasks.length;
    const doneCount = tasks.filter((t) => t.done).length;
    const left = total - doneCount;

    summary.textContent =
      total === 0
        ? "Nothing planned yet."
        : left === 0
        ? "All " + total + " done. Nice work."
        : left + (left === 1 ? " task" : " tasks") + " left";

    bar.style.width = total ? (doneCount / total) * 100 + "%" : "0";

    const messages = {
      all: "No tasks yet. Add your first one above.",
      active: "Nothing left to do.",
      done: "No completed tasks yet.",
    };
    empty.hidden = visibleTasks().length > 0;
    empty.textContent = messages[filter];

    clearBtn.hidden = doneCount === 0;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    addTask(text);
    input.value = "";
    input.focus();
  });

  filterBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      render();
    })
  );

  clearBtn.addEventListener("click", () => {
    tasks = tasks.filter((t) => !t.done);
    save();
    render();
  });

  render();
})();
