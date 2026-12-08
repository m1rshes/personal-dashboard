import { fetchNews } from "./client.js";
import {
  TOPICS, rank, getFeedback, getInterests, setInterests, setFeedback, resetAdaptation,
} from "./ranker.js";

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export async function renderNews(container, { force = false } = {}) {
  container.innerHTML = '<p class="muted">Загрузка новостей…</p>';

  let result;
  try {
    result = await fetchNews({ force });
  } catch (err) {
    container.innerHTML = `<p class="error">Не удалось получить новости: ${esc(err.message)}</p>
      <button type="button" data-retry>Повторить</button>`;
    container.querySelector("[data-retry]").onclick = () => renderNews(container, { force: true });
    return;
  }

  const sourceLabel = { live: "Currents API", cache: "кэш (до 30 минут)", demo: "демо-данные" }[result.source];

  function draw() {
    const interests = getInterests();
    const feedback = getFeedback();
    const { items, hiddenCount, weights } = rank(result.articles, { interests, feedback });

    const interestBoxes = TOPICS.map((t) => `
      <label class="chip"><input type="checkbox" data-interest="${t}" ${interests.includes(t) ? "checked" : ""}> ${t}</label>`).join("");

    const weightLines = Object.keys(weights).length
      ? Object.entries(weights).map(([t, w]) => `<li>${esc(t)}: ${w > 0 ? "+" : ""}${w}</li>`).join("")
      : '<li class="muted">Отметок пока нет, веса стартовые (0).</li>';

    const list = items.length
      ? items.map((it) => `
          <article class="news-item ${it.mark ? "marked-" + it.mark : ""}">
            <a href="${esc(it.article.url)}" target="_blank" rel="noopener noreferrer">${esc(it.article.title)}</a>
            <div class="muted">${esc(it.article.source)}${it.article.published ? " · " + esc(it.article.published) : ""}</div>
            <details>
              <summary>Почему показано (баллы: ${it.score})</summary>
              <ul>${it.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
            </details>
            <div class="row">
              <button type="button" class="${it.mark === "like" ? "active" : ""}" data-mark="like" data-url="${esc(it.article.url)}">Интересно</button>
              <button type="button" class="${it.mark === "dislike" ? "active" : ""}" data-mark="dislike" data-url="${esc(it.article.url)}">Не интересно</button>
            </div>
          </article>`).join("")
      : '<p class="muted">Все новости скрыты вашими отметками. Сбросьте адаптацию, чтобы вернуть их.</p>';

    container.innerHTML = `
      ${result.warning ? `<p class="warning">${esc(result.warning)}</p>` : ""}
      <p class="muted">Источник: ${sourceLabel}. Скрыто по отметкам: ${hiddenCount}.</p>
      <div class="row"><button type="button" data-refresh>Обновить новости</button></div>

      <details open>
        <summary>Интересы</summary>
        <div class="chips">${interestBoxes}</div>
      </details>

      <details>
        <summary>Что повлияло на порядок</summary>
        <p class="muted">Веса тем из отметок «интересно» (+1) и «не интересно» (−1):</p>
        <ul>${weightLines}</ul>
        <button type="button" data-reset>Сбросить адаптацию</button>
      </details>

      <div class="news-list">${list}</div>`;

    container.querySelectorAll("[data-interest]").forEach((box) => {
      box.onchange = () => {
        const current = new Set(getInterests());
        if (box.checked) current.add(box.dataset.interest); else current.delete(box.dataset.interest);
        setInterests([...current]);
        draw();
      };
    });

    container.querySelectorAll("[data-mark]").forEach((btn) => {
      btn.onclick = () => {
        const article = result.articles.find((a) => a.url === btn.dataset.url);
        if (article) setFeedback(article, btn.dataset.mark);
        draw();
      };
    });

    container.querySelector("[data-reset]").onclick = () => {
      resetAdaptation();
      draw();
    };

    container.querySelector("[data-refresh]").onclick = () => renderNews(container, { force: true });
  }

  draw();
}
