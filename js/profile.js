// Знаки зодиака: [месяц, день начала, название]
const SIGNS = [
  [1, 20, "Водолей"], [2, 19, "Рыбы"], [3, 21, "Овен"], [4, 20, "Телец"],
  [5, 21, "Близнецы"], [6, 21, "Рак"], [7, 23, "Лев"], [8, 23, "Дева"],
  [9, 23, "Весы"], [10, 23, "Скорпион"], [11, 22, "Стрелец"], [12, 22, "Козерог"],
];

// Принимает строку YYYY-MM-DD и возвращает Date (локальное время) или null.
export function parseBirth(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return date;
}

// Возвращает текст ошибки или null, если дата корректна.
export function validateBirth(value, today = new Date()) {
  const date = parseBirth(value);
  if (!date) return "Введите дату в формате ГГГГ-ММ-ДД.";
  if (date > today) return "Дата рождения не может быть в будущем.";
  if (age(date, today) > 120) return "Проверьте год рождения: возраст больше 120 лет.";
  return null;
}

export function zodiacSign(birthDate) {
  const m = birthDate.getMonth() + 1;
  const d = birthDate.getDate();
  let sign = SIGNS[SIGNS.length - 1][2];
  for (const [month, day, name] of SIGNS) {
    if (m > month || (m === month && d >= day)) sign = name;
  }
  return sign;
}

export function age(birthDate, today = new Date()) {
  let years = today.getFullYear() - birthDate.getFullYear();
  const beforeBirthday =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate());
  if (beforeBirthday) years -= 1;
  return years;
}
