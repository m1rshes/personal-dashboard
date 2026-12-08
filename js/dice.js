import { load, save } from "./storage.js";
import { toKey } from "./habits.js";

// Правило: 3 броска в сутки, кубик шестигранный. Развлекательный элемент.
export const DAILY_LIMIT = 3;

export function renderDice(container, random = Math.random) {
  const today = toKey(new Date());

  function draw() {
    const saved = load("dice", { date: today, rolls: [] });
    const rolls = saved.date === today ? saved.rolls : [];
    const left = DAILY_LIMIT - rolls.length;
    const last = rolls.length ? rolls[rolls.length - 1] : null;

    container.innerHTML = `
      <p>${last ? `Последний бросок: <strong>${last}</strong>` : "Бросков пока не было."}</p>
      <button type="button" data-roll ${left <= 0 ? "disabled" : ""}>Бросить кубик</button>
      <p class="muted">${left > 0 ? `Осталось бросков сегодня: ${left}` : "Лимит на сегодня исчерпан, новый бросок завтра."}</p>
      <p class="muted">Развлекательный элемент.</p>
      ${rolls.length ? `<p class="muted">Сегодня: ${rolls.join(", ")}</p>` : ""}`;

    const btn = container.querySelector("[data-roll]");
    if (btn) btn.onclick = () => {
      const value = Math.floor(random() * 6) + 1;
      save("dice", { date: today, rolls: [...rolls, value] });
      draw();
    };
  }
  draw();
}
