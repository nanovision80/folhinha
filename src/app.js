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

// ---------- Storage (fica no perfil do WebView, em %LOCALAPPDATA%) ----------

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

// ---------- State ----------

const state = {
  view: ["week", "month", "year"].includes(store.get("view")) ? store.get("view") : "month",
  cursor: startOfDay(new Date()), // data de referência da visualização
  today: startOfDay(new Date()),
};

function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function sameDay(a, b) { return a.getTime() === b.getTime(); }
function startOfWeek(d) { const s = startOfDay(d); s.setDate(s.getDate() - s.getDay()); return s; }
function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }

// ---------- Rendering ----------

const $view = document.getElementById("view");
const $title = document.getElementById("title");

function el(tag, props = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") e.className = v;
    else if (k === "dataset") Object.assign(e.dataset, v);
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v);
  }
  for (const c of children) if (c != null) e.append(c);
  return e;
}

function dayClasses(date, base) {
  const cls = [base];
  const dow = date.getDay();
  if (dow === 0) cls.push("sun");
  if (dow === 0 || dow === 6) cls.push("weekend");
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
  }, h.name);
}

function weekdayHeader() {
  return el("div", { class: "weekdays" },
    ...WEEKDAYS_SHORT.map((w, i) => el("div", { class: i === 0 ? "sun" : "" }, w)));
}

function renderMonth() {
  const y = state.cursor.getFullYear();
  const m = state.cursor.getMonth();
  $title.replaceChildren(cap(MONTHS[m]) + " ", el("span", { class: "muted" }, String(y)));

  const grid = el("div", { class: "month-grid" });
  const start = startOfWeek(new Date(y, m, 1));
  for (let i = 0; i < 42; i++) {
    const date = addDays(start, i);
    const key = dateKey(date);
    const cls = dayClasses(date, "day");
    if (date.getMonth() !== m) cls.push("other");
    const note = getNote(key);
    grid.append(el("div", {
      class: cls.join(" "),
      title: note ? note : "Clique para anotar",
      onclick: () => openNote(date),
    },
      el("span", { class: "num" }, String(date.getDate())),
      holidayTag(date),
      note ? el("div", { class: "note-preview" }, note) : null,
    ));
  }
  $view.replaceChildren(el("div", { class: "panel" }, weekdayHeader(), grid));
}

function renderWeek() {
  const start = startOfWeek(state.cursor);
  const end = addDays(start, 6);
  const sameMonth = start.getMonth() === end.getMonth();
  const label = sameMonth
    ? `${start.getDate()} – ${end.getDate()} de ${MONTHS[end.getMonth()]}`
    : `${start.getDate()} ${MONTHS_SHORT[start.getMonth()]} – ${end.getDate()} ${MONTHS_SHORT[end.getMonth()]}`;
  $title.replaceChildren(label + " ", el("span", { class: "muted" }, String(end.getFullYear())));

  const grid = el("div", { class: "week-grid" });
  for (let i = 0; i < 7; i++) {
    const date = addDays(start, i);
    const key = dateKey(date);
    const ta = el("textarea", { placeholder: "Anotações…", "aria-label": `Anotações de ${date.getDate()} de ${MONTHS[date.getMonth()]}` });
    ta.value = getNote(key);
    ta.addEventListener("input", () => setNote(key, ta.value));
    grid.append(el("div", { class: dayClasses(date, "wday").join(" ") },
      el("div", { class: "wday-head" },
        el("span", { class: "wday-name" }, WEEKDAYS_SHORT[i]),
        el("span", { class: "wday-num" }, String(date.getDate())),
      ),
      holidayTag(date),
      ta,
    ));
  }
  $view.replaceChildren(el("div", { class: "panel" }, grid));
}

function renderYear() {
  const y = state.cursor.getFullYear();
  $title.replaceChildren(String(y));
  const grid = el("div", { class: "year-grid" });
  for (let m = 0; m < 12; m++) {
    const isCurrent = y === state.today.getFullYear() && m === state.today.getMonth();
    const mg = el("div", { class: "mini-grid" },
      ...WEEKDAYS_MINI.map((w, i) => el("span", { class: "h" + (i === 0 ? " sun" : "") }, w)));
    const first = new Date(y, m, 1);
    for (let i = 0; i < first.getDay(); i++) mg.append(el("span"));
    const days = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const date = new Date(y, m, d);
      const key = dateKey(date);
      const cls = dayClasses(date, "d");
      const note = getNote(key);
      if (note) cls.push("has-note");
      const h = getHoliday(date);
      const tip = [h ? h.name : null, note || null].filter(Boolean).join(" — ");
      mg.append(el("span", { class: cls.join(" "), title: tip || null, onclick: () => openNote(date) }, String(d)));
    }
    grid.append(el("section", { class: "mini" + (isCurrent ? " current" : "") },
      el("button", {
        class: "mini-title",
        title: "Abrir mês",
        onclick: () => { state.cursor = new Date(y, m, 1); setView("month"); },
      }, cap(MONTHS[m])),
      mg,
    ));
  }
  $view.replaceChildren(grid);
}

function render() {
  document.querySelectorAll(".segmented button").forEach((b) =>
    b.setAttribute("aria-selected", String(b.dataset.view === state.view)));
  ({ week: renderWeek, month: renderMonth, year: renderYear })[state.view]();
}

// ---------- Navigation ----------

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

document.getElementById("prev").addEventListener("click", () => step(-1));
document.getElementById("next").addEventListener("click", () => step(1));
document.getElementById("today").addEventListener("click", goToday);
document.querySelectorAll(".segmented button").forEach((b) =>
  b.addEventListener("click", () => setView(b.dataset.view)));

// Roda do mouse troca de mês/semana/ano (exceto na visão anual, que rola)
let wheelLock = 0;
$view.addEventListener("wheel", (e) => {
  if (state.view === "year" || e.target.closest("textarea")) return;
  const now = Date.now();
  if (now - wheelLock < 250 || Math.abs(e.deltaY) < 10) return;
  wheelLock = now;
  step(e.deltaY > 0 ? 1 : -1);
}, { passive: true });

document.addEventListener("keydown", (e) => {
  if (e.target.closest("textarea, input") || dialog.open || e.ctrlKey || e.altKey || e.metaKey) return;
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "pageup") step(-1);
  else if (k === "arrowright" || k === "pagedown") step(1);
  else if (k === "h" || k === "home") goToday();
  else if (k === "s") setView("week");
  else if (k === "m") setView("month");
  else if (k === "a") setView("year");
  else return;
  e.preventDefault();
});

// ---------- Note dialog ----------

const dialog = document.getElementById("note-dialog");
const $noteText = document.getElementById("note-text");
const $noteHoliday = document.getElementById("note-holiday");
let editingKey = null;

function openNote(date) {
  editingKey = dateKey(date);
  document.getElementById("note-weekday").textContent = cap(WEEKDAYS[date.getDay()]);
  document.getElementById("note-date").textContent =
    `${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`;
  const h = getHoliday(date);
  $noteHoliday.hidden = !h;
  if (h) {
    $noteHoliday.className = "chip " + h.type;
    $noteHoliday.textContent = h.name + (h.type === "facultativo" ? " · ponto facultativo" : " · feriado nacional");
  }
  $noteText.value = getNote(editingKey);
  $noteDelete.hidden = !$noteText.value;
  dialog.showModal();
  $noteText.focus();
  $noteText.setSelectionRange($noteText.value.length, $noteText.value.length);
}

const $noteDelete = document.getElementById("note-delete");
$noteText.addEventListener("input", () => { if (editingKey) setNote(editingKey, $noteText.value); });
$noteDelete.addEventListener("click", () => {
  if (editingKey) setNote(editingKey, "");
  dialog.close();
});
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener("close", () => { editingKey = null; render(); });

// ---------- Mantém "hoje" correto se o app ficar aberto na virada do dia ----------

setInterval(() => {
  const now = startOfDay(new Date());
  if (!sameDay(now, state.today)) { state.today = now; render(); }
}, 30_000);

// Bloqueia o menu de contexto do navegador (fica com cara de app nativo)
document.addEventListener("contextmenu", (e) => {
  if (!e.target.closest("textarea")) e.preventDefault();
});

render();
