// IES prototype: the accounting staff board, built from the Intuit design system's components.
// Words come from data.js (the board, word for word). Pop-ups open where the board opens them.
const D = window.DATA;
const DEVS = [["phone", "Phone", 390], ["tablet", "Tablet", 834], ["small", "Small display", 1200], ["desktop", "Desktop", 1440]];
const FLAG = { "AI · check": "check", "AI · ready": "ready", "AI": "ai", "Script": "script", "waiting": "waiting" };
const LEVEL = { Urgent: "high", Soon: "medium", Later: "" };
const q = new URLSearchParams(location.search);
const fit = DEVS.filter(d => d[2] <= innerWidth - 32).pop() || DEVS[0];
const S = { dev: q.get("dev") || fit[0], tab: q.get("tab") || "feed", co: q.get("co") || "all", seg: {}, level: {}, minActions: null, noAgent: false, chat: {}, cleared: false };
if (!DEVS.some(d => d[0] === S.dev)) S.dev = fit[0];

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tab = () => D.tabs.find(t => t.id === S.tab);
const coName = id => D.companies.find(c => c.id === id).name;
const shown = co => S.co === "all" || tab().noFilter || !co || co === "all" || co === S.co;
const width = () => $("#app").clientWidth;
const mode = () => width() < 768 ? "phone" : width() < 1000 ? "tablet" : "wide";
const flag = (t) => t ? `<span class="in-flag ${FLAG[t] || "ai"}">${esc(t)}</span>` : "";
const btn = (b, id, extra = "") => `<button type="button" class="in-btn${b.startsWith("*") ? "" : " secondary"}" data-act="do" data-id="${esc(id)}"${extra}>${esc(b.replace(/^\*/, ""))}</button>`;
const open = (id) => `<button type="button" class="in-btn quiet" data-act="open" data-id="${esc(id)}">Open</button>`;
const M = window.MARKS;
// Companies in the rail keep their colours; logos on lines are monochrome, like the icons
const mark = (k, colour = false) => { const m = M[k]; if (!m) return "";
  const brand = colour && m.bg;
  return `<span class="in-mark${brand ? " brand" : ""}"${brand ? ` style="--mark-bg: ${m.bg}; --mark-fg: ${m.fg}"` : ""} aria-hidden="true"><svg viewBox="${m.box}"><path d="${m.path}"/></svg></span>`; };
const ICON = {
  send: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>'
};

// ---------- main column ----------
function row(r) {
  const split = r.split ? `<table class="in-split"><tr>${r.split.cols.map((c, i) => `<th class="${i ? "num" : ""}">${c}</th>`).join("")}</tr>${r.split.rows.map(x => `<tr>${x.map((c, i) => `<td class="${i ? "num" : ""}">${c}</td>`).join("")}</tr>`).join("")}</table>` : "";
  return `<div class="in-row has-mark"><div class="in-row-top">${mark(r.mark)}<div class="in-row-title">${esc(r.title)}${r.meta ? `<small>${esc(r.meta)}</small>` : ""}</div>
    <div class="in-row-actions">${open("row:" + r.id)}${r.buttons.map(b => btn(b, r.id)).join("")}</div></div>
    ${split}${r.note ? `<div class="in-row-note">${flag(r.tag)}<span>${esc(r.note)}</span></div>` : ""}</div>`;
}
function table(cols, rows) {
  const tracks = cols.map(c => c.w).join(" ") + " 76px";
  return `<div class="in-list in-table" style="--cols: ${tracks}"><div class="in-th">${cols.map(c => `<span class="${c.num ? "num" : ""}">${c.label}</span>`).join("")}<span></span></div>
    ${rows.map(r => `<div class="in-tr">${cols.map(c => c.main
      ? `<div class="in-td main">${mark(r.mark)}<b>${esc(r.title)}</b>${r.note ? `<div class="in-row-note">${flag(r.tag)}<span>${esc(r.note)}</span></div>` : ""}</div>`
      : `<div class="in-td${c.num ? " num" : ""}"><span class="in-label">${c.label}</span>${esc(r[c.key])}</div>`).join("")}
      <div class="in-td acts">${open("row:" + r.id)}${r.buttons.map(b => btn(b, r.id)).join("")}</div></div>`).join("")}</div>`;
}
function main() {
  const t = tab();
  const sub = t.fixedSub || [S.co === "all" ? "all companies" : coName(S.co), S.co === "all" ? t.sub : ""].filter(Boolean).join(" · ");
  const tools = (t.headNote ? `<span class="in-note">${esc(t.headNote)}</span>` : "") +
    (t.headButtons || []).map(b => `<button type="button" class="in-btn${b.primary ? "" : " secondary"}" data-act="${b.pop ? "pop" : "do"}" data-id="${b.pop || ""}">${esc(b.text)}</button>`).join("");
  const seg = S.seg[t.id] || 0;
  const segs = t.segments ? `<div class="in-seg" role="group" aria-label="View"><span class="in-seg-thumb"></span>${t.segments.map((s, i) => `<button type="button" aria-pressed="${i === seg}" data-act="seg" data-id="${i}">${esc(s)}</button>`).join("")}</div>` : "";
  let body = "";
  if (seg > 0) body = `<div class="in-list"><p class="in-empty">Nothing to show here.</p></div>`;
  else if (t.groups) body = t.groups.map(g => {
    const rows = g.rows.filter(r => shown(r.co));
    return rows.length ? (g.label ? `<h2 class="in-group-title">${esc(g.label)}</h2>` : "") + `<div class="in-list">${rows.map(row).join("")}</div>` : "";
  }).join("");
  else if (t.table) body = table(t.table.cols, t.table.rows.filter(r => shown(r.co)));
  else if (t.tables) body = t.tables.filter(x => shown(x.co)).map(x => `<h2 class="in-group-title">${esc(x.label)}</h2>` + table(t.tableCols, x.rows)).join("");
  if (!body) body = `<div class="in-list"><p class="in-empty">Nothing for ${esc(coName(S.co))} here.</p></div>`;
  $("#main").innerHTML = `<div class="in-page-head"><h1>${esc(t.title)}</h1><span class="in-sub">${esc(sub)}</span><span class="in-tools">${tools}</span></div>${segs}${body}`;
  $("#main").scrollTop = 0;
}

// ---------- Actions ----------
function actions() {
  const t = tab(), lv = S.level[t.id];
  const cards = t.actions.cards.filter(c => !lv || c.level === lv);
  $("#actions").innerHTML = `<div class="in-side-head"><h2>Actions</h2><button type="button" class="in-btn quiet" data-act="hide" data-id="actions">Hide</button></div>
    <div class="in-side-body in-scroll">
      <div class="in-filters dense">${Object.keys(t.actions.filters).map(k => `<button type="button" class="in-priority ${LEVEL[k]}" aria-pressed="${lv === k}" aria-label="${k}" title="${k}" data-act="level" data-id="${k}"></button>`).join("")}
        <span class="in-chip">${esc(coName(S.co))}</span></div>
      ${cards.map(c => `<div class="in-move action ${LEVEL[c.level]}"><h3>${esc(c.title)}</h3><p>${esc(c.meta)}</p>
        <div class="in-move-actions">${open("card:" + c.id)}<button type="button" class="in-btn" data-act="card" data-id="${c.id}">${esc(c.button)}</button></div></div>`).join("")}
    </div>`;
  const n = t.actions.cards.length;
  $("#strip").innerHTML = `<span>Actions</span><b>${n}</b>`;
  $("#strip").setAttribute("aria-label", `Actions, ${n}`);
  $("#show-actions").textContent = "Actions";
}

// ---------- Agent ----------
function agent() {
  const t = tab();
  const msgs = t.agent.messages.concat(S.chat[t.id] || []);
  const pings = S.cleared ? [] : D.pings.items;
  $("#agent").innerHTML = `<div class="in-side-head"><h2>Agent</h2><span class="in-dots"><span class="in-pop-anchor">${pings.length ? `<button type="button" class="in-dot" aria-label="Pings" title="Pings" aria-expanded="false" aria-controls="pings" data-act="pings"></button>` : ""}
      <div class="in-popover" id="pings" role="dialog" aria-label="Pings"><div class="in-popover-head"><b>${D.pings.title}</b><span>${D.pings.note}</span></div>
        ${pings.map(p => `<div class="in-popover-item"><span>${esc(p.text)}</span>${open("ping:" + p.id)}</div>`).join("")}
        <div class="in-popover-foot"><button type="button" class="in-btn secondary" data-act="clearpings">Clear all</button></div></div></span>
      <span class="in-dot risk static" role="img" aria-label="Risks" title="Risks"></span></span>
    <button type="button" class="in-btn quiet" data-act="hide" data-id="agent">Hide</button></div>
    <div class="in-side-body in-scroll">
      <div class="in-msgs" style="display:flex;flex-direction:column;gap:var(--space-4)">${msgs.map(m => m.from === "you"
        ? `<div class="in-msg user"><div class="in-bubble">${esc(m.text)}</div></div>`
        : `<div class="in-msg"><span class="in-avatar ai" aria-hidden="true">AI</span><div class="in-bubble">${esc(m.text)}</div></div>`).join("")}</div>
    </div>
    <div class="in-side-foot"><div class="in-filters">${t.agent.chips.map((c, i) => `<button type="button" class="in-prompt" data-act="chip" data-id="${i}">${esc(c.text)}</button>`).join("")}</div>
      <form class="in-composer" data-act="ask"><input name="q" placeholder="Ask the agent" aria-label="Ask the agent" autocomplete="off"><button class="in-send" type="submit" aria-label="Send" disabled>${ICON.send}</button></form></div>`;
  const m = $("#agent .in-side-body"); m.scrollTop = m.scrollHeight;
}

// The Agent button in the app bar carries a dot while there are pings
function signals() { $("#show-agent").classList.toggle("has-dot", !S.cleared); }

// ---------- shell: rail, tabs, layout ----------
function shell() {
  document.querySelectorAll("#rail a").forEach(a => a.toggleAttribute("aria-current", a.dataset.id === S.co));
  document.querySelectorAll(".in-tab").forEach(b => b.setAttribute("aria-selected", b.dataset.id === S.tab));
  layout();
}
function layout() {
  const app = $("#app"), m = mode();
  const minActions = m === "wide" ? !!S.minActions : m === "tablet";
  app.classList.toggle("min-actions", minActions);
  app.classList.toggle("no-agent", m === "wide" && S.noAgent);
  ["#actions", "#agent"].forEach(id => $(id).classList.toggle("in-drawer", m !== "wide"));
  if (m === "wide") closeDrawers(true);
  requestAnimationFrame(() => { moveLine(); moveThumb(); fadeTabs(); });
}
function moveLine() {
  const on = $(".in-tab[aria-selected='true']"), line = $(".in-tabs-line");
  if (!on) return;
  line.style.width = on.offsetWidth + "px";
  line.style.transform = `translateX(${on.offsetLeft}px)`;
  const tabs = $(".in-tabs");
  if (on.offsetLeft < tabs.scrollLeft || on.offsetLeft + on.offsetWidth > tabs.scrollLeft + tabs.clientWidth)
    tabs.scrollTo({ left: on.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
}
function moveThumb() {
  const seg = $(".in-seg"); if (!seg) return;
  const on = seg.querySelector("[aria-pressed='true']"), th = seg.querySelector(".in-seg-thumb");
  th.style.width = on.offsetWidth + "px";
  th.style.transform = `translateX(${on.offsetLeft - 3}px)`;
  th.style.left = "3px";
}
function fadeTabs() {
  const t = $(".in-tabs");
  t.classList.toggle("more-l", t.scrollLeft > 2);
  t.classList.toggle("more-r", t.scrollLeft + t.clientWidth < t.scrollWidth - 2);
}

// ---------- overlays: drawers, dialog, popover ----------
let lastFocus = null;
function show(el) { el.classList.add("shown"); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("open"))); }
function hide(el, now) {
  el.classList.remove("open");
  const done = () => el.classList.remove("shown");
  if (now) done(); else setTimeout(done, 300);
}
const over = { drawer: false, dialog: false };
function scrim() { const el = $("#scrim"), on = over.drawer || over.dialog; if (on && !el.classList.contains("open")) show(el); if (!on && el.classList.contains("shown")) hide(el); }
function openDrawer(id) {
  closeDrawers(true);
  const el = $(id); show(el);
  document.querySelectorAll(`[aria-controls='${id.slice(1)}']`).forEach(b => b.setAttribute("aria-expanded", "true"));
  over.drawer = true; scrim();
}
function closeDrawers(now) {
  document.querySelectorAll(".in-drawer.shown").forEach(el => hide(el, now));
  document.querySelectorAll("#show-actions, #show-agent").forEach(b => b.setAttribute("aria-expanded", "false"));
  over.drawer = false; scrim();
}
function openDialog(key, from) {
  const p = D.pops[key];
  const field = f => f.input != null ? `<input class="in-field" value="${esc(f.input)}" aria-label="${esc(f.label)}">`
    : f.area ? `<textarea class="in-field" aria-label="${esc(f.label)}">${esc(f.area)}</textarea>`
    : f.lines ? f.lines.map(esc).join("<br>")
    : `${f.strong ? esc(f.strong) + " " : ""}${esc(f.text || "")}${f.tag ? " " + flag(f.tag) : ""}${f.after ? " " + esc(f.after) : ""}`;
  $("#dialog").innerHTML = `<h2 id="dialog-title">${esc(p.title)}</h2><dl class="in-fields">${p.fields.map(f => `<dt>${esc(f.label)}</dt><dd>${field(f)}</dd>`).join("")}</dl>
    <div class="in-dialog-foot">${p.buttons.map(b => `<button type="button" class="in-btn${b.startsWith("*") ? "" : " secondary"}" data-act="dlg" data-id="${esc(b.replace(/^\*/, ""))}">${esc(b.replace(/^\*/, ""))}</button>`).join("")}</div>`;
  lastFocus = from || document.activeElement;
  show($("#dialog"));
  over.dialog = true; scrim();
  setTimeout(() => ($("#dialog .in-field") || $("#dialog .in-btn:last-child")).focus(), 60);
}
function closeDialog() { hide($("#dialog")); over.dialog = false; scrim(); if (lastFocus) lastFocus.focus?.(); }
function togglePings(force) {
  const pop = $("#pings"), b = $("[data-act='pings']");
  if (!pop) return;
  const on = force ?? !pop.classList.contains("shown");
  if (on) show(pop); else hide(pop);
  b.setAttribute("aria-expanded", on);
}

// Where the board opens a pop-up
function popFor(el) {
  const label = el.textContent.trim(), card = el.closest(".in-move"), line = el.closest(".in-row, .in-tr");
  const title = card ? card.querySelector("h3").textContent : line ? (line.querySelector(".in-row-title, .in-td.main b")?.firstChild?.textContent || "") : "";
  if (line && title.startsWith("Fuel card") && label === "Open") return "dup";
  if (card && title === "Make a rule for Shell") return "rule";
  if (card && title === "Ask the bank for the statement") return "bankmsg";
  if (line && title.startsWith("Progress bill") && (label === "Open" || label === "Edit")) return "newinv";
  if (card && title === "Send 3 progress bills" && label === "Open") return "newinv";
  return null;
}

// ---------- events ----------
function render() { shell(); main(); actions(); agent(); signals(); preview(); requestAnimationFrame(() => { moveLine(); moveThumb(); }); }
document.addEventListener("click", e => {
  const dev = e.target.closest("[data-dev]");
  if (dev) { S.dev = dev.dataset.dev; size(); return render(); }
  if (!e.target.closest("#pings, [data-act='pings']")) togglePings(false);
  const el = e.target.closest("[data-act]");
  if (!el || !el.closest("#app")) return;
  const { act, id } = el.dataset, t = tab();
  if (act === "tab") { S.tab = id; closeDrawers(); return render(); }
  if (act === "co") { e.preventDefault(); S.co = id; return render(); }
  if (act === "seg") { S.seg[t.id] = +id; return main(), moveThumb(); }
  if (act === "level") { S.level[t.id] = S.level[t.id] === id ? null : id; return actions(); }
  if (act === "hide") {
    if (mode() !== "wide") return closeDrawers();
    if (id === "actions") S.minActions = true; else S.noAgent = true;
    return layout();
  }
  if (act === "strip") { if (mode() === "wide") { S.minActions = false; return layout(); } return openDrawer("#actions"); }
  if (act === "show-agent") { if (mode() === "wide") { S.noAgent = false; return layout(); } return $("#agent").classList.contains("open") ? closeDrawers() : openDrawer("#agent"); }
  if (act === "show-actions") return $("#actions").classList.contains("open") ? closeDrawers() : openDrawer("#actions");
  if (act === "scrim") { if (over.dialog) return closeDialog(); return closeDrawers(); }
  if (act === "pings") return togglePings();
  if (act === "clearpings") { S.cleared = true; signals(); return agent(); }
  if (act === "chip") {
    const c = t.agent.chips[+id];
    if (c.co) { S.co = c.co; return render(); }
    const f = $("#agent .in-composer input"); f.value = c.text; f.focus(); f.dispatchEvent(new Event("input", { bubbles: true })); return;
  }
  if (act === "dlg") { if (id === "Edit") return $("#dialog textarea, #dialog .in-field")?.focus(); return closeDialog(); }
  if (act === "pop") return openDialog(id, el);
  if (act === "open" && id.startsWith("ping:")) return togglePings(false);
  const p = popFor(el);
  if (p) openDialog(p, el);
});
document.addEventListener("input", e => { if (e.target.closest(".in-composer")) e.target.form.querySelector(".in-send").disabled = !e.target.value.trim(); });
document.addEventListener("submit", e => {
  e.preventDefault();
  const v = e.target.q.value.trim(); if (!v) return;
  (S.chat[S.tab] ||= []).push({ from: "you", text: v }); agent();
});
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if ($("#dialog").classList.contains("open")) return closeDialog();
  togglePings(false); closeDrawers();
});
$(".in-tabs").addEventListener("scroll", fadeTabs, { passive: true });

// ---------- preview bar ----------
function preview() {
  const i = D.screens.findIndex(s => s.tab === S.tab && !s.pop && !s.pings && (s.co || "all") === S.co);
  $("#preview").innerHTML = `<b class="screen-name">${D.role}</b><label for="screen">Screen</label><select id="screen">${i < 0 ? "<option selected>Your clicks</option>" : ""}${D.screens.map((s, k) => `<option value="${k}"${k === i ? " selected" : ""}>${esc(s.label)}</option>`).join("")}</select>
    <div class="devs">${DEVS.map(d => `<button type="button" data-dev="${d[0]}" aria-pressed="${d[0] === S.dev}">${d[1]} ${d[2]}</button>`).join("")}</div>`;
  const u = new URLSearchParams({ tab: S.tab, dev: S.dev }); if (S.co !== "all") u.set("co", S.co);
  history.replaceState(null, "", "?" + u);
}
document.addEventListener("change", e => {
  if (e.target.id !== "screen") return;
  const s = D.screens[+e.target.value];
  S.tab = s.tab; S.co = s.co || "all"; render();
  if (s.pop) openDialog(s.pop); if (s.pings) setTimeout(() => { if (mode() !== "wide") openDrawer("#agent"); togglePings(true); }, 50);
});
function size() { $("#site").style.width = DEVS.find(d => d[0] === S.dev)[2] + "px"; }

// Build the fixed parts once
function build() {
  $("#rail").innerHTML = D.companies.map(c => `<a href="#" data-act="co" data-id="${c.id}" title="${c.name}">${mark(c.mark, true)}<span>${c.short}</span></a>`).join("");
  $(".in-tabs").insertAdjacentHTML("afterbegin", D.tabs.map(t => `<button type="button" class="in-tab" role="tab" data-act="tab" data-id="${t.id}">${t.label}<span class="in-count">${t.count}</span></button>`).join(""));
  size(); render();
  const qp = q.get("pop"); if (qp && D.pops[qp]) openDialog(qp);
  if (q.get("pings") === "1") setTimeout(() => { if (mode() !== "wide") openDrawer("#agent"); togglePings(true); }, 50);
  new ResizeObserver(() => layout()).observe($("#app"));
}
build();
