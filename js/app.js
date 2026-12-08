import { load, save, resetAll } from "./storage.js";
import { age, parseBirth, validateBirth, zodiacSign } from "./profile.js";
import { renderHabits } from "./habits.js";
import { renderCalendar } from "./calendar.js";
import { renderHoroscope } from "./horoscope.js";
import { renderTarot } from "./tarot.js";
import { renderDice } from "./dice.js";
import { renderNews } from "./news/view.js";

const grid = document.getElementById("grid");

function tile(title, wide = false) {
  const el = document.createElement("section");
  el.className = "tile" + (wide ? " wide" : "");
  el.innerHTML = `<h2>${title}</h2>`;
  grid.appendChild(el);
  const body = document.createElement("div");
  el.appendChild(body);
  return body;
}

function renderProfile(body) {
  const profile = load("profile");
  if (!profile) {
    body.innerHTML = `
      <form id="profile-form">
        <label>Дата рождения <input type="date" name="birth" required></label>
        <p class="error" data-error hidden></p>
        <button type="submit">Сохранить</button>
      </form>`;
    const form = body.querySelector("form");
    form.onsubmit = (e) => {
      e.preventDefault();
      const value = new FormData(form).get("birth");
      const error = validateBirth(value);
      const errorEl = body.querySelector("[data-error]");
      if (error) {
        errorEl.textContent = error;
        errorEl.hidden = false;
        return;
      }
      save("profile", { birth: value });
      location.reload();
    };
    return;
  }
  const birth = parseBirth(profile.birth);
  body.innerHTML = `
    <p>Возраст: ${age(birth)}</p>
    <p>Знак зодиака: ${zodiacSign(birth)}</p>
    <p class="muted">Дата хранится только в этом браузере.</p>
    <button type="button" id="reset">Сбросить все данные</button>`;
  body.querySelector("#reset").onclick = () => {
    if (confirm("Удалить профиль, привычки, отметки и адаптацию?")) {
      resetAll();
      location.reload();
    }
  };
}

renderProfile(tile("Профиль"));
renderCalendar(tile("Календарь"));
renderHabits(tile("Привычки"));
renderHoroscope(tile("Гороскоп (развлечение)"));
renderTarot(tile("Таро (развлечение)"));
renderDice(tile("Кубик (развлечение)"));
renderNews(tile("Новости", true));
