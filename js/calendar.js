import { getHabits, toKey } from "./habits.js";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const MONTHS = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];

// Календарь показывает число выполненных привычек по дням и передаёт выбранный день.
export function renderCalendar(container) {
  const today = new Date();
  let view = new Date(today.getFullYear(), today.getMonth(), 1);
  let selected = toKey(today);

  function draw() {
    const data = getHabits();
    const year = view.getFullYear();
    const month = view.getMonth();
    const first = (new Date(year, month, 1).getDay() + 6) % 7; // понедельник = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayKey = toKey(today);

    let cells = "";
    for (let i = 0; i < first; i++) cells += '<span class="cal-empty"></span>';
    for (let d = 1; d <= daysInMonth; d++) {
      const key = toKey(new Date(year, month, d));
      const count = (data.marks[key] || []).length;
      const future = key > todayKey;
      const classes = ["cal-day"];
      if (key === selected) classes.push("selected");
      if (key === todayKey) classes.push("today");
      if (future) classes.push("future");
      cells += `<button type="button" class="${classes.join(" ")}" data-day="${key}" ${future ? "disabled" : ""}>
        ${d}${count ? `<span class="cal-count">${count}</span>` : ""}
      </button>`;
    }

    container.innerHTML = `
      <div class="row cal-nav">
        <button type="button" data-prev>&larr;</button>
        <strong>${MONTHS[month]} ${year}</strong>
        <button type="button" data-next>&rarr;</button>
      </div>
      <div class="cal-grid">${WEEKDAYS.map((w) => `<span class="cal-head">${w}</span>`).join("")}${cells}</div>
      <p class="muted">Число в клетке: сколько привычек отмечено в этот день.</p>`;

    container.querySelector("[data-prev]").onclick = () => {
      view = new Date(year, month - 1, 1);
      draw();
    };
    container.querySelector("[data-next]").onclick = () => {
      view = new Date(year, month + 1, 1);
      draw();
    };
    container.querySelectorAll("[data-day]").forEach((btn) => {
      btn.onclick = () => {
        selected = btn.dataset.day;
        document.dispatchEvent(new CustomEvent("pd-day", { detail: selected }));
        draw();
      };
    });
  }

  document.addEventListener("pd-habits-changed", draw);
  draw();
}
