// Получение новостей: Currents API с кэшем и запасным демо-режимом.
import { load, save } from "../storage.js";

const ENDPOINT = "https://api.currentsapi.services/v1/latest-news";
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 минут, чтобы не тратить дневной лимит

async function readKey() {
  try {
    const cfg = await import("../config.js");
    return cfg.CURRENTS_API_KEY || "";
  } catch {
    return ""; // файла config.js нет: работаем в демо-режиме
  }
}

function sourceName(article) {
  if (article.author) return article.author;
  try {
    return new URL(article.url).hostname;
  } catch {
    return "Источник";
  }
}

function normalize(raw) {
  return {
    id: raw.id || raw.url,
    title: raw.title || "Без названия",
    description: raw.description || "",
    url: raw.url,
    source: sourceName(raw),
    published: raw.published || "",
    category: Array.isArray(raw.category) ? raw.category : [],
  };
}

async function fetchDemo() {
  const res = await fetch("data/sample-news.json");
  if (!res.ok) throw new Error("не найден демо-файл");
  const json = await res.json();
  return json.news.map(normalize);
}

async function fetchLive(key) {
  const url = `${ENDPOINT}?language=ru&apiKey=${encodeURIComponent(key)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (json.status !== "ok") throw new Error(json.message || "ошибка API");
  return (json.news || []).map(normalize);
}

// Возвращает { source: "live" | "demo" | "cache", articles, warning }.
export async function fetchNews({ force = false } = {}) {
  const cache = load("news-cache", null);
  if (!force && cache && Date.now() - cache.at < CACHE_TTL_MS && cache.articles.length) {
    return { source: "cache", articles: cache.articles, warning: null };
  }

  const key = await readKey();
  if (!key) {
    const articles = await fetchDemo();
    return { source: "demo", articles, warning: "API-ключ не задан: показаны демо-данные." };
  }

  try {
    const articles = await fetchLive(key);
    save("news-cache", { at: Date.now(), articles });
    return { source: "live", articles, warning: null };
  } catch (err) {
    const articles = await fetchDemo();
    return {
      source: "demo",
      articles,
      warning: `Источник новостей недоступен (${err.message}). Показаны демо-данные.`,
    };
  }
}
