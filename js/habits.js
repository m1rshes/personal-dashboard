import { load, save } from "./storage.js";

// Данные: { items: [{ id, name }], marks: { "YYYY-MM-DD": [id, ...] } }
// Отметка относится к конкретному дню. Смена дня показывает его отметки.

const HISTORY_DAYS = 7;

export function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function getHabits() {
  return load("habits", { items: [], marks: {} });
}

function persist(data) {
  save("habits", data);
  document.dispatchEvent(new CustomEvent("pd-habits-changed"));
}

export function renderHabits(container) {
  let selected = toKey(new Date());

  function draw() {
    const data = getHabits();
    const doneSet = new Set(data.marks[selected] || []);
    const today = toKey(new Date());

    const list = data.items.length
      ? data.items.map((h) => `
          <li>
            <label>
              <input type="checkbox" data-toggle="${h.id}" ${doneSet.has(h.id) ? "checked" : ""}>
              ${esc(h.name)}
            </label>
            <button type="button" class="link" data-delete="${h.id}">Удалить</button>
          </li>`).join("")
      : '<li class="muted">Привычек пока нет. Добавьте первую.</li>';

    container.innerHTML = `
      <form data-add class="row">
        <input name="name" placeholder="Новая привычка" maxlength="60" required>
        <button type="submit">Добавить</button>
      </form>
      <label class="row">День:
        <input type="date" data-day value="${selected}" max="${today}">
      </label>
      <p class="muted">Отметки относятся к выбранному дню: ${selected}</p>
      <ul class="habit-list">${list}</ul>
      ${history(data, today)}`;

    container.querySelector("[data-add]").onsubmit = (e) => {
      e.preventDefault();
      const name = new FormData(e.target).get("name").trim();
      if (!name) return;
      const next = getHabits();
      next.items.push({ id: crypto.randomUUID(), name });
      persist(next);
      draw();
    };

    container.querySelector("[data-day]").onchange = (e) => {
      if (e.target.value) selected = e.target.value;
      draw();
    };

    container.querySelectorAll("[data-toggle]").forEach((box) => {
      box.onchange = () => {
        const next = getHabits();
        const id = box.dataset.toggle;
        const set = new Set(next.marks[selected] || []);
        if (box.checked) set.add(id); else set.delete(id);
        next.marks[selected] = [...set];
        persist(next);
        draw();
      };
    });

    container.querySelectorAll("[data-delete]").forEach((btn) => {
      btn.onclick = () => {
        const next = getHabits();
        const id = btn.dataset.delete;
        next.items = next.items.filter((h) => h.id !== id);
        for (const key of Object.keys(next.marks)) {
          next.marks[key] = next.marks[key].filter((x) => x !== id);
        }
        persist(next);
        draw();
      };
    });
  }

  // Календарь сообщает выбранный день.
  document.addEventListener("pd-day", (e) => {
    selected = e.detail;
    draw();
  });

  draw();
}

function history(data, today) {
  if (!data.items.length) return "";
  const days = [];
  const now = new Date();
  for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    days.push(toKey(d));
  }
  const rows = data.items.map((h) => {
    const cells = days.map((key) => {
      const done = (data.marks[key] || []).includes(h.id);
      return `<span class="dot ${done ? "on" : ""}" title="${key}"></span>`;
    }).join("");
    return `<div class="history-row"><span>${esc(h.name)}</span><span class="dots">${cells}</span></div>`;
  }).join("");
  return `<div class="muted">История за ${HISTORY_DAYS} дней (до ${today})</div><div class="history">${rows}</div>`;
}
