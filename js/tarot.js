import { load, save } from "./storage.js";
import { toKey } from "./habits.js";

// Правило: одна карта в сутки. Повторно вытянуть можно на следующий день.
// Развлекательный элемент.
export const CARDS = [
  ["Шут", "новое начало и доверие к пути"], ["Маг", "умение использовать имеющиеся ресурсы"],
  ["Верховная Жрица", "интуиция и тишина, где ответ"], ["Императрица", "забота, рост и творчество"],
  ["Император", "порядок, структура и ответственность"], ["Иерофант", "традиции и наставничество"],
  ["Влюблённые", "выбор и согласие с собой"], ["Колесница", "движение вперёд с решимостью"],
  ["Сила", "мягкость, которая сильнее спешки"], ["Отшельник", "пауза для размышлений"],
  ["Колесо Фортуны", "перемены, которые приходят сами"], ["Справедливость", "честный итог и баланс"],
  ["Повешенный", "взгляд под другим углом"], ["Смерть", "завершение, освобождающее место новому"],
  ["Умеренность", "гармония и спокойное течение"], ["Дьявол", "привычки, которые стоит осмотреть"],
  ["Башня", "неожиданный поворот и освобождение"], ["Звезда", "надежда и восстановление"],
  ["Луна", "неясность, требующая времени"], ["Солнце", "ясность, радость и успех"],
  ["Суд", "итог, пересмотр и новое решение"], ["Мир", "завершённость и целостность"],
];

export function drawCard(random = Math.random) {
  const index = Math.floor(random() * CARDS.length);
  const reversed = random() < 0.5;
  return { index, reversed };
}

export function renderTarot(container, random = Math.random) {
  const today = toKey(new Date());

  function draw() {
    const saved = load("tarot", null);
    const drawnToday = saved && saved.date === today ? saved : null;

    if (!drawnToday) {
      container.innerHTML = `
        <p class="muted">Одна карта в сутки. Нажмите, чтобы вытянуть.</p>
        <button type="button" data-draw>Вытянуть карту</button>
        <p class="muted">Развлекательный элемент.</p>`;
      container.querySelector("[data-draw]").onclick = () => {
        const card = drawCard(random);
        save("tarot", { date: today, ...card });
        draw();
      };
      return;
    }

    const [name, meaning] = CARDS[drawnToday.index];
    const position = drawnToday.reversed ? " (перевёрнутая)" : "";
    const text = drawnToday.reversed ? "Перевёрнутая карта: тема проявится через внутреннюю работу." : meaning;
    container.innerHTML = `
      <p><strong>${name}${position}</strong></p>
      <p>${text}</p>
      <p class="muted">Новая карта будет доступна завтра. Развлекательный элемент.</p>`;
  }
  draw();
}
