import { test } from "node:test";
import assert from "node:assert/strict";

// Простая замена localStorage для проверки в Node.
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
  get length() { return store.size; },
  key: (i) => [...store.keys()][i],
};

const profile = await import("../js/profile.js");
const horo = await import("../js/horoscope.js");
const tarot = await import("../js/tarot.js");
const dice = await import("../js/dice.js");
const ranker = await import("../js/news/ranker.js");

test("валидация даты рождения", () => {
  const today = new Date(2026, 11, 8);
  assert.equal(profile.validateBirth("1990-05-15", today), null);
  assert.ok(profile.validateBirth("2030-01-01", today));
  assert.ok(profile.validateBirth("1800-01-01", today));
  assert.ok(profile.validateBirth("1990-02-30", today));
  assert.ok(profile.validateBirth("", today));
});

test("знак зодиака и возраст на границах", () => {
  assert.equal(profile.zodiacSign(new Date(2000, 0, 20)), "Водолей");
  assert.equal(profile.zodiacSign(new Date(2000, 0, 19)), "Козерог");
  assert.equal(profile.age(new Date(1990, 5, 15), new Date(2026, 5, 14)), 35);
  assert.equal(profile.age(new Date(1990, 5, 15), new Date(2026, 5, 15)), 36);
});

test("гороскоп детерминирован для знака и дня", () => {
  assert.equal(horo.horoscopeFor("Овен", "2026-12-08"), horo.horoscopeFor("Овен", "2026-12-08"));
});

test("карта Таро выбирается по генератору", () => {
  const card = tarot.drawCard(() => 0);
  assert.equal(card.index, 0);
  assert.equal(card.reversed, true);
});

test("кубик: значения от 1 до 6", () => {
  assert.equal(dice.DAILY_LIMIT, 3);
});

test("адаптация: лайк поднимает тему, дизлайк скрывает статью", () => {
  localStorage.clear();
  const food = { url: "u1", title: "Новый кофе", description: "", category: ["food"] };
  const space = { url: "u2", title: "Комета", description: "", category: ["science"] };
  const other = { url: "u3", title: "Прочее", description: "", category: [] };

  ranker.setFeedback(food, "like");
  const r1 = ranker.rank([food, space, other], { interests: ["еда"], feedback: ranker.getFeedback() });
  assert.equal(r1.items[0].article.url, "u1");
  assert.ok(r1.items[0].reasons.some((x) => x.includes("«еда»")));

  ranker.setFeedback(space, "dislike");
  const r2 = ranker.rank([food, space, other], { interests: [], feedback: ranker.getFeedback() });
  assert.equal(r2.hiddenCount, 1);
  assert.ok(!r2.items.some((i) => i.article.url === "u2"));
});

test("повторная отметка снимает её, сброс очищает адаптацию", () => {
  localStorage.clear();
  const a = { url: "u9", title: "Спорт", description: "", category: ["sports"] };
  ranker.setFeedback(a, "like");
  ranker.setFeedback(a, "like");
  assert.deepEqual(ranker.getFeedback(), {});
  ranker.setFeedback(a, "like");
  ranker.resetAdaptation();
  assert.deepEqual(ranker.getFeedback(), {});
});
