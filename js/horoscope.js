import { load, save } from "./storage.js";
import { parseBirth, zodiacSign } from "./profile.js";
import { toKey } from "./habits.js";

// Развлекательный раздел. Текст выбирается детерминированно по знаку и дате.
const PARTS = {
  "Настроение": ["день подходит для спокойных дел", "стоит быть внимательнее к мелочам",
    "хорошее время для новых знакомств", "лучше не спешить с решениями", "отличный день, чтобы закончить начатое",
    "немного усталости, берегите силы"],
  "Работа": ["сосредоточьтесь на одной задаче", "хороший день для переговоров",
    "полезно разобрать накопившиеся письма", "идеи приходят легче во второй половине дня",
    "не берите лишних обязательств", "удачный день для обучения"],
  "Отношения": ["скажите близким что-то тёплое", "возможен разговор, который давно откладывали",
    "будьте терпеливее к собеседнику", "день для прогулки вдвоём", "лучше обойтись без споров"],
};

function hash(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

export function horoscopeFor(sign, dayKey) {
  const lines = Object.entries(PARTS).map(([title, options]) => {
    const pick = options[hash(`${sign}|${dayKey}|${title}`) % options.length];
    return `<li><strong>${title}:</strong> ${pick}</li>`;
  });
  return `<ul>${lines.join("")}</ul>`;
}

export function renderHoroscope(container) {
  const profile = load("profile");
  const birth = profile ? parseBirth(profile.birth) : null;
  if (!birth) {
    container.innerHTML = '<p class="muted">Укажите дату рождения в профиле, чтобы увидеть знак зодиака.</p>';
    return;
  }
  const sign = zodiacSign(birth);
  const today = toKey(new Date());
  let day = today;

  function draw() {
    container.innerHTML = `
      <p>Знак: <strong>${sign}</strong></p>
      <label class="row">День: <input type="date" data-day value="${day}" max="${today}"></label>
      <div data-result>${horoscopeFor(sign, day)}</div>
      <p class="muted">Развлекательный раздел, не является прогнозом.</p>`;
    container.querySelector("[data-day]").onchange = (e) => {
      if (e.target.value) day = e.target.value;
      draw();
    };
  }
  draw();
}
