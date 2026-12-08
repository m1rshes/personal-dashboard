// Ранжирование новостей: интересы + веса адаптации + объяснение выбора.
// Веса считаются из отметок «интересно» / «не интересно» и не переобучают модель.
import { load, save } from "../storage.js";

export const TOPICS = ["космос", "наука", "еда", "работа", "спорт", "музыка",
  "технологии", "путешествия", "игры", "финансы"];

// Категории источника -> наши темы.
const CATEGORY_MAP = {
  technology: "технологии", science: "наука", sports: "спорт", food: "еда",
  business: "финансы", game: "игры", gaming: "игры", travel: "путешествия",
  music: "музыка",
};

// Ключевые слова в заголовке и описании (для статей без категории).
const TOPIC_KEYWORDS = {
  "космос": ["космос", "nasa", "телескоп", "комет", "ракет", "орбит", "space", "comet", "orbit"],
  "наука": ["учёные", "учены", "исследован", "research", "scientist", "study"],
  "еда": ["еда", "кофе", "ресторан", "рецепт", "food", "recipe", "coffee"],
  "работа": ["работа", "офис", "зарплат", "карьер", "office", "job", "career"],
  "спорт": ["спорт", "матч", "чемпионат", "футбол", "sport", "match", "league"],
  "музыка": ["музык", "альбом", "концерт", "music", "album", "concert"],
  "технологии": ["технолог", "ai ", "искусственный интеллект", "software", "chip", "gadget"],
  "путешествия": ["путешеств", "туризм", "отел", "travel", "flight", "tourism"],
  "игры": ["игр", "game", "gaming", "steam", "console"],
  "финансы": ["финанс", "рынок", "акци", "банк", "market", "bank", "stock"],
};

const WEIGHT_STEP = 1;
const INTEREST_BONUS = 2;

export function articleTopics(article) {
  const found = new Set();
  for (const c of article.category || []) {
    const mapped = CATEGORY_MAP[String(c).toLowerCase()];
    if (mapped) found.add(mapped);
  }
  const text = `${article.title || ""} ${article.description || ""}`.toLowerCase();
  for (const [topic, words] of Object.entries(TOPIC_KEYWORDS)) {
    if (words.some((w) => text.includes(w))) found.add(topic);
  }
  return [...found];
}

// feedback: { [url]: { value: "like" | "dislike", topics: [...] } }
export function computeWeights(feedback) {
  const weights = {};
  for (const entry of Object.values(feedback)) {
    const sign = entry.value === "like" ? WEIGHT_STEP : -WEIGHT_STEP;
    for (const t of entry.topics) weights[t] = (weights[t] || 0) + sign;
  }
  return weights;
}

export function getFeedback() {
  return load("feedback", {});
}

export function getInterests() {
  return load("interests", []);
}

export function setInterests(list) {
  save("interests", list);
}

export function setFeedback(article, value) {
  const feedback = getFeedback();
  const topics = articleTopics(article);
  if (feedback[article.url] && feedback[article.url].value === value) {
    delete feedback[article.url]; // повторное нажатие снимает отметку
  } else {
    feedback[article.url] = { value, topics };
  }
  save("feedback", feedback);
  save("weights", computeWeights(feedback)); // для прозрачности и сохранения
  return feedback;
}

export function resetAdaptation() {
  save("feedback", {});
  save("weights", {});
}

// Возвращает { items, hiddenCount }. Не понравившиеся статьи скрываются.
export function rank(articles, { interests = [], feedback = {} } = {}) {
  const weights = computeWeights(feedback);
  let hiddenCount = 0;
  const items = [];

  for (const article of articles) {
    const mark = feedback[article.url];
    if (mark && mark.value === "dislike") {
      hiddenCount++;
      continue;
    }
    const topics = articleTopics(article);
    let score = 0;
    const reasons = [];

    for (const topic of topics) {
      if (interests.includes(topic)) {
        score += INTEREST_BONUS;
        reasons.push(`совпало с вашим интересом «${topic}» (+${INTEREST_BONUS})`);
      }
      const w = weights[topic] || 0;
      if (w !== 0) {
        score += w;
        reasons.push(`тема «${topic}» в ваших отметках: ${w > 0 ? "+" : ""}${w}`);
      }
    }

    items.push({
      article,
      score,
      reasons: reasons.length ? reasons : ["общая подборка: совпадений с интересами нет"],
      mark: mark ? mark.value : null,
    });
  }

  items.sort((a, b) => b.score - a.score ||
    String(b.article.published || "").localeCompare(String(a.article.published || "")));

  return { items, hiddenCount, weights };
}
