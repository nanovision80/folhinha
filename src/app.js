"use strict";

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const MONTHS_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun",
  "jul", "ago", "set", "out", "nov", "dez"];
const WEEKDAYS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira",
  "quinta-feira", "sexta-feira", "sábado"];
const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const WEEKDAYS_MINI = ["D", "S", "T", "Q", "Q", "S", "S"];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const pad = (n) => String(n).padStart(2, "0");

// ---------- Armazenamento (perfil do WebView, em %LOCALAPPDATA%) ----------

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem("folhinha." + key);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem("folhinha." + key, JSON.stringify(value)); } catch { /* sem armazenamento */ }
  },
};

let notes = store.get("notes", {});
function getNote(key) { return notes[key] || ""; }
function setNote(key, text) {
  if (text.trim()) notes[key] = text; else delete notes[key];
  store.set("notes", notes);
}

const settings = Object.assign({ weekStart: 0, theme: "system", sidebar: true }, store.get("settings", {}));
function saveSettings() { store.set("settings", settings); }

// ---------- Estado ----------

const state = {
  view: ["week", "month", "year"].includes(store.get("view")) ? store.get("view") : "month",
  cursor: startOfDay(new Date()),
  today: startOfDay(new Date()),
};

function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function sameDay(a, b) { return a.getTime() === b.getTime(); }
function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
function startOfWeek(d) {
  const s = startOfDay(d);
  s.setDate(s.getDate() - ((s.getDay() - settings.weekStart + 7) % 7));
  return s;
}
/** Dias da semana na ordem de exibição (0 = domingo). */
function weekOrder() { return Array.from({ length: 7 }, (_, i) => (settings.weekStart + i) % 7); }

// ---------- Utilidades de DOM ----------

const $ = (id) => document.getElementById(id);

function el(tag, props = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v);
  }
  for (const c of children) if (c != null) e.append(c);
  return e;
}

function dayClasses(date, base) {
  const cls = [base];
  if (date.getDay() === 0) cls.push("sun");
  if (sameDay(date, state.today)) cls.push("today");
  const h = getHoliday(date);
  if (h) cls.push(h.type === "nacional" ? "holiday" : "facultativo");
  return cls;
}

function holidayTag(date) {
  const h = getHoliday(date);
  if (!h) return null;
  return el("div", {
    class: "tag " + h.type,
    title: h.name + (h.type === "facultativo" ? " (ponto facultativo)" : " (feriado nacional)"),
  },
    h.emoji ? el("span", { class: "emoji" }, h.emoji) : null,
    el("span", { class: "label" }, h.name),
  );
}

function weekdayHeader() {
  return el("div", { class: "weekdays" },
    ...weekOrder().map((d) => el("div", { class: d === 0 ? "sun" : "" }, WEEKDAYS_SHORT[d].toUpperCase())));
}

// ---------- Mês ----------

function renderMonth() {
  const y = state.cursor.getFullYear();
  const m = state.cursor.getMonth();
  $("title").replaceChildren(cap(MONTHS[m]) + " ", el("span", { class: "muted" }, String(y)));

  const grid = el("div", { class: "month-grid" });
  const start = startOfWeek(new Date(y, m, 1));
  for (let i = 0; i < 42; i++) {
    const date = addDays(start, i);
    const note = getNote(dateKey(date));
    const cls = dayClasses(date, "day");
    if (date.getMonth() !== m) cls.push("other");
    grid.append(el("div", {
      class: cls.join(" "),
      title: note || "Clique para anotar",
      onclick: () => openNote(date),
    },
      el("span", { class: "num" }, String(date.getDate())),
      holidayTag(date),
      note ? el("div", { class: "note-pill" }, note) : null,
    ));
  }
  $("view").replaceChildren(el("div", { class: "panel" }, weekdayHeader(), grid));
}

// ---------- Semana ----------

function renderWeek() {
  const start = startOfWeek(state.cursor);
  const end = addDays(start, 6);
  const label = start.getMonth() === end.getMonth()
    ? `${start.getDate()} – ${end.getDate()} de ${MONTHS[end.getMonth()]}`
    : `${start.getDate()} ${MONTHS_SHORT[start.getMonth()]} – ${end.getDate()} ${MONTHS_SHORT[end.getMonth()]}`;
  $("title").replaceChildren(label + " ", el("span", { class: "muted" }, String(end.getFullYear())));

  const grid = el("div", { class: "week-grid" });
  for (let i = 0; i < 7; i++) {
    const date = addDays(start, i);
    const key = dateKey(date);
    const ta = el("textarea", {
      placeholder: "Anotações…",
      "aria-label": `Anotações de ${date.getDate()} de ${MONTHS[date.getMonth()]}`,
    });
    ta.value = getNote(key);
    ta.addEventListener("input", () => { setNote(key, ta.value); renderSidebar(); });
    grid.append(el("div", { class: dayClasses(date, "wday").join(" ") },
      el("div", { class: "wday-num" }, String(date.getDate())),
      el("div", { class: "wday-month" }, MONTHS[date.getMonth()]),
      holidayTag(date),
      ta,
    ));
  }
  $("view").replaceChildren(el("div", { class: "panel" }, weekdayHeader(), grid));
}

// ---------- Mini calendários (visão anual e painel lateral) ----------

function miniGrid(y, m, onDay) {
  const grid = el("div", { class: "mini-grid" },
    ...weekOrder().map((d) => el("span", { class: "h" + (d === 0 ? " sun" : "") }, WEEKDAYS_MINI[d])));
  const first = new Date(y, m, 1);
  const lead = (first.getDay() - settings.weekStart + 7) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const cells = Math.ceil((lead + days) / 7) * 7;
  const start = addDays(first, -lead);
  for (let i = 0; i < cells; i++) {
    const date = addDays(start, i);
    const out = date.getMonth() !== m;
    const cls = out ? ["d", "out"] : dayClasses(date, "d");
    const note = getNote(dateKey(date));
    if (note) cls.push("has-note");
    const h = getHoliday(date);
    const tip = out ? null : [h && h.name, note].filter(Boolean).join(" — ") || null;
    grid.append(el("span", {
      class: cls.join(" "),
      title: tip,
      onclick: onDay && !out ? () => onDay(date) : null,
    }, String(date.getDate())));
  }
  return grid;
}

function openMonth(y, m) {
  state.cursor = new Date(y, m, 1);
  setView("month");
}

function renderYear() {
  const y = state.cursor.getFullYear();
  $("title").replaceChildren(String(y));
  const grid = el("div", { class: "year-grid" });
  for (let m = 0; m < 12; m++) {
    const isCurrent = y === state.today.getFullYear() && m === state.today.getMonth();
    grid.append(el("section", { class: "card" + (isCurrent ? " current" : "") },
      el("button", { class: "mini-title", title: "Abrir mês", onclick: () => openMonth(y, m) },
        cap(MONTHS[m])),
      miniGrid(y, m, openNote),
    ));
  }
  $("view").replaceChildren(grid);
}

// ---------- Painel lateral ----------

const calIcon = () => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", "#i-cal");
  svg.append(use);
  return svg;
};

function fillMiniCard(card, offset) {
  const d = new Date(state.cursor.getFullYear(), state.cursor.getMonth() + offset, 1);
  const y = d.getFullYear();
  const m = d.getMonth();
  card.replaceChildren(
    el("div", { class: "mini-title" }, calIcon(), `${cap(MONTHS[m])} ${y}`),
    miniGrid(y, m, null),
  );
  card.onclick = () => openMonth(y, m);
  card.setAttribute("aria-label", `Abrir ${MONTHS[m]} de ${y}`);
}

function whenLabel(date) {
  const diff = Math.round((date - state.today) / 86400000);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  return `${WEEKDAYS_SHORT[date.getDay()]}, ${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
}

function renderUpcoming() {
  const items = [];
  for (let i = 0; i <= 120 && items.length < 6; i++) {
    const date = addDays(state.today, i);
    const h = getHoliday(date);
    if (h) items.push({ date, type: h.type, text: (h.emoji ? h.emoji + " " : "") + h.name });
    const note = getNote(dateKey(date));
    if (note) items.push({ date, type: "note", text: note.trim() });
  }
  const list = $("upcoming");
  if (!items.length) {
    list.replaceChildren(el("li", { class: "empty" }, "Nada nos próximos dias."));
    return;
  }
  list.replaceChildren(...items.slice(0, 6).map((it) =>
    el("li", { class: it.type, onclick: () => openNote(it.date), title: it.text },
      el("span", { class: "bar" }),
      el("div", {},
        el("div", { class: "when" }, whenLabel(it.date)),
        el("div", { class: "what" }, it.text),
      ),
    )));
}

function renderSidebar() {
  fillMiniCard($("mini-prev"), -1);
  fillMiniCard($("mini-next"), 1);
  renderUpcoming();
}

// ---------- Render geral ----------

function renderFooter() {
  const t = state.today;
  $("today-label").textContent =
    `Hoje é ${WEEKDAYS[t.getDay()]}, ${t.getDate()} de ${MONTHS[t.getMonth()]} de ${t.getFullYear()}`;
}

function render() {
  document.querySelectorAll(".segmented button").forEach((b) =>
    b.setAttribute("aria-selected", String(b.dataset.view === state.view)));
  document.body.classList.toggle("year-view", state.view === "year");
  document.body.classList.toggle("no-sidebar", !settings.sidebar);
  ({ week: renderWeek, month: renderMonth, year: renderYear })[state.view]();
  renderSidebar();
  renderFooter();
}

// ---------- Navegação ----------

function setView(view) {
  state.view = view;
  store.set("view", view);
  render();
}

function step(dir) {
  const c = state.cursor;
  if (state.view === "month") state.cursor = new Date(c.getFullYear(), c.getMonth() + dir, 1);
  else if (state.view === "week") state.cursor = addDays(c, 7 * dir);
  else state.cursor = new Date(c.getFullYear() + dir, c.getMonth(), 1);
  render();
}

function goToday() {
  state.today = startOfDay(new Date());
  state.cursor = state.today;
  render();
}

$("prev").addEventListener("click", () => step(-1));
$("next").addEventListener("click", () => step(1));
$("today").addEventListener("click", goToday);
$("new-note").addEventListener("click", () => openNote(state.today));
$("print").addEventListener("click", () => window.print());
document.querySelectorAll(".segmented button").forEach((b) =>
  b.addEventListener("click", () => setView(b.dataset.view)));

// Roda do mouse troca de período (exceto na visão anual, que rola)
let wheelLock = 0;
$("view").addEventListener("wheel", (e) => {
  if (state.view === "year" || e.target.closest("textarea")) return;
  const now = Date.now();
  if (now - wheelLock < 250 || Math.abs(e.deltaY) < 10) return;
  wheelLock = now;
  step(e.deltaY > 0 ? 1 : -1);
}, { passive: true });

document.addEventListener("keydown", (e) => {
  if (e.target.closest("textarea, input") || document.querySelector("dialog[open]")
      || e.ctrlKey || e.altKey || e.metaKey) return;
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "pageup") step(-1);
  else if (k === "arrowright" || k === "pagedown") step(1);
  else if (k === "h" || k === "home") goToday();
  else if (k === "s") setView("week");
  else if (k === "m") setView("month");
  else if (k === "a") setView("year");
  else if (k === "n") openNote(state.today);
  else return;
  e.preventDefault();
});

// ---------- Anotação ----------

const noteDialog = $("note-dialog");
const $noteText = $("note-text");
const $noteHoliday = $("note-holiday");
const $noteDelete = $("note-delete");
let editingKey = null;

function openNote(date) {
  editingKey = dateKey(date);
  $("note-weekday").textContent = cap(WEEKDAYS[date.getDay()]);
  $("note-date").textContent = `${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`;
  const h = getHoliday(date);
  $noteHoliday.hidden = !h;
  if (h) {
    $noteHoliday.className = "chip " + h.type;
    $noteHoliday.textContent = (h.emoji ? h.emoji + " " : "") + h.name
      + (h.type === "facultativo" ? " · ponto facultativo" : " · feriado nacional");
  }
  $noteText.value = getNote(editingKey);
  $noteDelete.hidden = !$noteText.value;
  noteDialog.showModal();
  $noteText.focus();
  $noteText.setSelectionRange($noteText.value.length, $noteText.value.length);
}

$noteText.addEventListener("input", () => { if (editingKey) setNote(editingKey, $noteText.value); });
$noteDelete.addEventListener("click", () => {
  if (editingKey) setNote(editingKey, "");
  noteDialog.close();
});
noteDialog.addEventListener("click", (e) => { if (e.target === noteDialog) noteDialog.close(); });
noteDialog.addEventListener("close", () => { editingKey = null; render(); });

// ---------- Configurações ----------

const settingsDialog = $("settings-dialog");
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme() {
  const effective = settings.theme === "system" ? (darkQuery.matches ? "dark" : "light") : settings.theme;
  document.documentElement.dataset.theme = effective;
  // Faz a barra de título do Windows acompanhar o tema escolhido
  try {
    window.__TAURI__?.window?.getCurrentWindow().setTheme(settings.theme === "system" ? null : settings.theme);
  } catch { /* fora do Tauri (navegador) */ }
}
darkQuery.addEventListener("change", applyTheme);

function syncSettingsUI() {
  settingsDialog.querySelectorAll(".choice").forEach((group) => {
    const current = String(settings[group.dataset.setting]);
    group.querySelectorAll("button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.value === current)));
  });
  $("opt-sidebar").checked = settings.sidebar;
}

settingsDialog.querySelectorAll(".choice button").forEach((b) => b.addEventListener("click", () => {
  const key = b.closest(".choice").dataset.setting;
  settings[key] = key === "weekStart" ? Number(b.dataset.value) : b.dataset.value;
  saveSettings();
  syncSettingsUI();
  applyTheme();
  render();
}));

$("opt-sidebar").addEventListener("change", (e) => {
  settings.sidebar = e.target.checked;
  saveSettings();
  render();
});

$("settings-btn").addEventListener("click", () => { syncSettingsUI(); settingsDialog.showModal(); });
settingsDialog.addEventListener("click", (e) => { if (e.target === settingsDialog) settingsDialog.close(); });

// ---------- Virada do dia com o app aberto ----------

setInterval(() => {
  const now = startOfDay(new Date());
  if (!sameDay(now, state.today)) { state.today = now; render(); }
}, 30_000);

// Sem menu de contexto do navegador (exceto em campos de texto)
document.addEventListener("contextmenu", (e) => {
  if (!e.target.closest("textarea")) e.preventDefault();
});

applyTheme();
render();
