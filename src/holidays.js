// Feriados nacionais do Brasil, calculados offline.
// type: "nacional" = feriado; "facultativo" = ponto facultativo nacional.

function easterSunday(year) {
  // Algoritmo de Meeus/Jones/Butcher (calendário gregoriano)
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

const holidayCache = new Map();

function holidaysForYear(year) {
  if (holidayCache.has(year)) return holidayCache.get(year);
  const easter = easterSunday(year);
  const list = [
    [new Date(year, 0, 1), "Confraternização Universal", "nacional", "🎆"],
    [addDays(easter, -48), "Carnaval", "facultativo", "🎭"],
    [addDays(easter, -47), "Carnaval", "facultativo", "🎭"],
    [addDays(easter, -46), "Quarta-feira de Cinzas", "facultativo"],
    [addDays(easter, -2), "Sexta-feira Santa", "nacional"],
    [easter, "Páscoa", "facultativo", "🐣"],
    [new Date(year, 3, 21), "Tiradentes", "nacional"],
    [new Date(year, 4, 1), "Dia do Trabalho", "nacional", "🛠️"],
    [addDays(easter, 60), "Corpus Christi", "facultativo"],
    [new Date(year, 8, 7), "Independência do Brasil", "nacional"],
    [new Date(year, 9, 12), "Nossa Senhora Aparecida", "nacional"],
    [new Date(year, 10, 2), "Finados", "nacional", "🕯️"],
    [new Date(year, 10, 15), "Proclamação da República", "nacional"],
    [new Date(year, 11, 25), "Natal", "nacional", "🎄"],
  ];
  // Dia Nacional de Zumbi e da Consciência Negra: feriado nacional desde 2024 (Lei 14.759/2023)
  if (year >= 2024) {
    list.push([new Date(year, 10, 20), "Consciência Negra", "nacional", "✊🏿"]);
  }
  const map = new Map();
  for (const [date, name, type, emoji = ""] of list) {
    map.set(dateKey(date), { name, type, emoji });
  }
  holidayCache.set(year, map);
  return map;
}

function getHoliday(date) {
  return holidaysForYear(date.getFullYear()).get(dateKey(date)) || null;
}

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
