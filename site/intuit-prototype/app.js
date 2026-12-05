// IES prototype: the accounting staff board, built from the Intuit design system's components.
// Words come from data.js (the board, word for word). Pop-ups open where the board opens them.
const D = window.DATA;
const DEVS = [["phone", "Phone", 390], ["tablet", "Tablet", 834], ["small", "Small display", 1200], ["desktop", "Desktop", 1440]];
const FLAG = { "AI · check": "check", "AI · ready": "ready", "AI": "ai", "Script": "script", "waiting": "waiting" };
const LEVEL = { Urgent: "high", Soon: "medium", Later: "" };
const q = new URLSearchParams(location.search);
const fit = DEVS.filter(d => d[2] <= innerWidth - 32).pop() || DEVS[0];
const S = { dev: q.get("dev") || fit[0], tab: q.get("tab") || "feed", co: q.get("co") || "all", seg: q.get("seg") ? { [q.get("tab") || "feed"]: +q.get("seg") } : {}, level: {}, status: {}, sort: {}, type: {}, acct: {}, source: {}, gone: new Set(), marks: ["reconcile", "bills"], minActions: null, noAgent: false, chat: {}, cleared: false };
if (!DEVS.some(d => d[0] === S.dev)) S.dev = fit[0];

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tab = () => D.tabs.find(t => t.id === S.tab);
const coName = id => D.companies.find(c => c.id === id).name;
const shown = co => S.co === "all" || tab().noFilter || !co || co === "all" || co === S.co;
const width = () => $("#app").clientWidth;
const mode = () => width() < 768 ? "phone" : width() < 1000 ? "tablet" : "wide";
const flag = (t) => t ? `<span class="in-flag ${FLAG[t] || "ai"}">${esc(t)}</span>` : "";
// Card colour coding: each line carries its flag's colour on its left edge
const STATES = ["check", "ready", "ai", "script", "waiting"];
const TAG = Object.fromEntries(Object.entries(FLAG).map(([t, k]) => [k, t]));
const state = r => r.tag ? ` state-${FLAG[r.tag] || "ai"}` : "";
// Sorting: only by what the lines already say
const MON = { Nov: 10, Dec: 11, Jan: 12 };
const day = s => { const m = String(s || "").match(/\b(Nov|Dec|Jan) (\d+)/); return m ? MON[m[1]] * 31 + +m[2] : null; };
const money = r => { const m = String(r.amount || r.title).match(/\$([\d,]+(?:\.\d+)?)/); return m ? +m[1].replace(/,/g, "") : null; };
const SORTS = {
  amount: { label: "Amount", item: "Amount, highest first", get: money, dir: -1 },
  due: { label: "Due date", item: "Due date, soonest first", get: r => day(String(r.meta || "").match(/due (\w+ \d+)/)?.[1]), dir: 1 },
  overdue: { label: "Days overdue", item: "Days overdue, most first", get: r => +(String(r.meta || "").match(/(\d+) days overdue/)?.[1]) || null, dir: -1 },
  date: { label: "Date", item: "Date, newest first", get: r => day(r.date), dir: -1 },
  company: { label: "Company", item: "Company, A to Z", get: r => D.companies.find(c => c.id === r.co && c.id !== "all")?.name || null, dir: 1 }
};
// Company: its colour logo sits in each card's upper right corner
const coMark = co => D.companies.find(c => c.id === co && c.id !== "all");
// Company: its colour logo sits under the line's own icon, in the left column
const marks = r => { const c = coMark(r.co); return `<span class="in-marks">${mark(r.mark)}${c ? `<span class="in-co-logo" title="${esc(c.name)}">${mark(c.mark, true)}</span>` : ""}</span>`; };
// Type of transaction, only where the line states one: the bank's category, the feed's kind of check
const typeOf = (r, t) => r.category || (t.id === "feed" && r.meta ? r.meta.split(" · ")[1] || null : null);
const allRows = t => t.groups ? t.groups.flatMap(g => g.rows) : t.table ? t.table.rows : t.tables ? t.tables.flatMap(x => x.rows.map(r => ({ ...r, co: x.co }))) : [];
const sortsFor = t => Object.keys(SORTS).filter(k => allRows(t).filter(r => SORTS[k].get(r) != null).length > 1);
const ordered = (rows, k) => { if (!k) return rows; const { get, dir } = SORTS[k];
  return rows.slice().sort((a, b) => { const x = get(a), y = get(b); if (x == null) return 1; if (y == null) return -1; return (x < y ? -1 : x > y ? 1 : 0) * dir; }); };
const ICON_SORT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h12M3 18h6"/></svg>';
// FilterBar: every filter on one compact line, the same component everywhere
// A pill that opens a menu of values: Type, Source; one value at a time
const pillMenu = (id, name, values, on, act, all) => values.length > 1 ? [`<button type="button" class="in-sortpill${on ? " on" : ""}" aria-haspopup="true" aria-expanded="false" aria-controls="${id}" data-act="menu" data-id="${id}"><span>${on ? name + ": " + esc(on) : name}</span></button>`,
  `<div class="in-popover" id="${id}" role="menu" aria-label="${name}">${[null, ...values].map(k =>
    `<button type="button" class="in-popover-item" role="menuitemradio" aria-checked="${on === k}" data-act="${act}" data-id="${esc(k || "")}">${k ? esc(k[0].toUpperCase() + k.slice(1)) : all}</button>`).join("")}</div>`] : ["", ""];
function filterBar({ segs = "", squares = [], on = null, act, chip = "", cos = [], types = [], typeOn = null, sources = [], sourceOn = null, sorts = [], sortOn = null }) {
  const co = cos.length > 1 ? `<div class="in-filters dense in-cofilters" role="group" aria-label="Company">${cos.map(c =>
    `<button type="button" class="in-cofilter" aria-pressed="${S.co === c.id}" aria-label="${esc(c.name)}" title="${esc(c.name)}" data-act="cofilter" data-id="${c.id}">${mark(c.mark, true)}</button>`).join("")}</div>` : "";
  const [type, typeMenu] = pillMenu("typemenu", "Type", types, typeOn, "typeby", "All types");
  const [source, sourceMenu] = pillMenu("sourcemenu", "Source", sources, sourceOn, "sourceby", "All sources");
  const sq = squares.length ? `<div class="in-filters dense" role="group" aria-label="Filter">${squares.map(([k, cls, label]) =>
    `<button type="button" class="in-fpill ${cls || "later"}" aria-pressed="${on === k}" data-act="${act}" data-id="${esc(k)}">${esc(label)}</button>`).join("")}</div>` : "";
  const sort = sorts.length ? `<button type="button" class="in-sortpill" aria-haspopup="true" aria-expanded="false" aria-controls="sortmenu" data-act="menu" data-id="sortmenu">${ICON_SORT}<span>${sortOn ? "Sort: " + SORTS[sortOn].label : "Sort"}</span></button>` : "";
  const clear = on || typeOn || sourceOn || (cos.length > 1 && S.co !== "all") ? `<button type="button" class="in-btn quiet" data-act="clear" data-id="${act}">Clear</button>` : "";
  const menu = sorts.length ? `<div class="in-popover" id="sortmenu" role="menu" aria-label="Sort">${[null, ...sorts].map(k =>
    `<button type="button" class="in-popover-item" role="menuitemradio" aria-checked="${sortOn === k}" data-act="sortby" data-id="${k || ""}">${k ? SORTS[k].item : "Default order"}</button>`).join("")}</div>` : "";
  return `<div class="in-filterbar"><div class="in-filterbar-row in-edges">${edge(-1, "the filters")}${segs}${sq}${co}${type}${source}${chip}${sort}${clear}${edge(1, "the filters")}</div>${typeMenu}${sourceMenu}${menu}</div>`;
}
const btn = (b, id, extra = "") => `<button type="button" class="in-btn${b.startsWith("*") ? " tint" : " secondary"}" data-act="do" data-id="${esc(id)}"${extra}>${esc(b.replace(/^\*/, ""))}</button>`;
// Open: the whole card or line opens; its title is the button that does it (keyboard), stretched over the card
const open = (id, text) => `<button type="button" class="in-open" data-act="open" data-id="${esc(id)}">${esc(text)}</button>`;
const M = window.MARKS;
// Companies in the rail keep their colours; logos on lines are monochrome, like the icons
const mark = (k, colour = false) => { const m = M[k]; if (!m) return "";
  const brand = colour && m.bg;
  return `<span class="in-mark${brand ? " brand" : ""}"${brand ? ` style="--mark-bg: ${m.bg}; --mark-fg: ${m.fg}"` : ""} aria-hidden="true"><svg viewBox="${m.box}"><path d="${m.path}"/></svg></span>`; };
const PANEL = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/><path d="${d === "close" ? "m8 9 3 3-3 3" : "m10 15-3-3 3-3"}"/></svg>`;
// Collapse: the panel folds into a thin column; in a drawer the same button closes it
const collapse = (id, name) => `<button type="button" class="in-icon-btn in-collapse" data-act="hide" data-id="${id}" aria-label="Collapse ${name}" title="Collapse ${name}">${PANEL("close")}</button>`;
const ICON = {
  send: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>'
};

// ---------- main column ----------
function row(r) {
  const split = r.split ? `<table class="in-split"><tr>${r.split.cols.map((c, i) => `<th class="${i && i < 3 ? "num" : ""}">${c}</th>`).join("")}</tr>${r.split.rows.map(x => `<tr>${x.map((c, i) => `<td class="${i && i < 3 ? "num" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</table>` : "";
  return `<div class="in-row has-mark${state(r)}" data-line="${r.id}">${marks(r)}<div class="in-row-top"><div class="in-row-title">${open("row:" + r.id, r.title)}${r.meta ? `<small>${esc(r.meta)}</small>` : ""}</div>
    <div class="in-row-actions">${r.buttons.map(b => btn(b, r.id)).join("")}${S.tab === "feed" && r.tag && r.buttons.length ? more(r) : ""}</div></div>
    ${split}${r.note ? `<div class="in-row-note">${flag(r.tag)}<span>${esc(r.note)}</span></div>` : ""}</div>`;
}
// More: a feed item can wait or go; its menu holds Snooze and Dismiss
const DOTS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>';
const more = r => `<span class="in-pop-anchor in-row-more"><button type="button" class="in-icon-btn" aria-label="More for ${esc(r.title)}" aria-haspopup="true" aria-expanded="false" aria-controls="more-${r.id}" data-act="rowmenu" data-id="more-${r.id}">${DOTS}</button>
  <div class="in-popover" id="more-${r.id}" role="menu" aria-label="More"><button type="button" class="in-popover-item" role="menuitem" data-act="gone" data-id="${r.id}">Snooze until tomorrow</button><button type="button" class="in-popover-item" role="menuitem" data-act="gone" data-id="${r.id}">Dismiss</button></div></span>`;
function table(cols, rows) {
  const tracks = cols.map(c => c.w).join(" ") + " 76px";
  return `<div class="in-list in-table" style="--cols: ${tracks}"><div class="in-th">${cols.map(c => `<span class="${c.num ? "num" : ""}">${c.label}</span>`).join("")}<span></span></div>
    ${rows.map(r => `<div class="in-tr${state(r)}" data-line="${r.id}">${cols.map(c => c.main
      ? `<div class="in-td main">${marks(r)}<b>${open("row:" + r.id, r.title)}</b>${r.note ? `<div class="in-row-note">${flag(r.tag)}<span>${esc(r.note)}</span></div>` : ""}</div>`
      : `<div class="in-td${c.num ? " num" : ""}"><span class="in-label">${c.label}</span>${esc(r[c.key])}</div>`).join("")}
      <div class="in-td acts">${r.buttons.map(b => btn(b, r.id)).join("")}</div></div>`).join("")}</div>`;
}
function main(keep) {
  const t = tab(), st = S.status[t.id], so = S.sort[t.id];
  const ty = S.type[t.id], ac = S.acct[t.id], src = S.source[t.id];
  const pass = r => !S.gone.has(r.id) && shown(r.co) && (!st || FLAG[r.tag] === st) && (!ty || typeOf(r, t) === ty) && (!ac || r.account === ac) && (!src || r.source === src);
  const sub = t.fixedSub || [S.co === "all" ? "all companies" : coName(S.co), S.co === "all" ? t.sub : ""].filter(Boolean).join(" · ");
  const tools = (t.headNote ? `<span class="in-note">${esc(t.headNote)}</span>` : "") +
    (t.headButtons || []).map(b => `<button type="button" class="in-btn${b.primary ? "" : " secondary"}" data-act="${b.pop ? "pop" : "do"}" data-id="${b.pop || ""}">${esc(b.text)}</button>`).join("");
  const seg = S.seg[t.id] || 0;
  const segs = t.segments ? `<div class="in-seg" role="group" aria-label="View"><span class="in-seg-thumb"></span>${t.segments.map((s, i) => `<button type="button" aria-pressed="${i === seg}" data-act="seg" data-id="${i}">${esc(s)}</button>`).join("")}</div>` : "";
  const view = t.views && t.views[seg], now = view ? view.groups.flatMap(g => g.rows) : allRows(t);
  const present = STATES.filter(k => now.some(r => shown(r.co) && FLAG[r.tag] === k));
  const cos = t.noFilter ? [] : D.companies.filter(c => c.id !== "all" && now.some(r => r.co === c.id));
  const types = [...new Set(now.filter(r => shown(r.co)).map(r => typeOf(r, t)).filter(Boolean))];
  const sources = [...new Set(now.filter(r => shown(r.co)).map(r => r.source).filter(Boolean))];
  const bar = filterBar({ segs, squares: present.map(k => [k, "state-" + k, TAG[k]]), on: st, act: "status", cos, types, typeOn: ty, sources, sourceOn: src, sorts: sortsFor(t), sortOn: so });
  // Account cards: each account's bank balance and lines to review; picking one filters the lines
  const accts = seg === 0 && t.accounts ? t.accounts.filter(a => shown(a.co)) : [];
  const cards = accts.length ? `<div class="in-accounts" role="group" aria-label="Accounts">${accts.map(a => `<button type="button" class="in-acct" aria-pressed="${ac === a.id}" data-act="acct" data-id="${esc(a.id)}">
    <span class="in-acct-name">${mark(a.mark)}<b>${esc(a.id)}</b>${mark(coMark(a.co).mark, true)}</span><span class="in-acct-balance">${esc(a.balance)}</span><small>${(n => n ? n + " to review" : "Nothing to review")(t.table.rows.filter(r => r.account === a.id).length)}</small></button>`).join("")}</div>` : "";
  let body = "";
  if (view) body = `<div class="in-view-head"><span class="in-note">${esc(view.note)}</span>${view.button ? `<button type="button" class="in-btn secondary" data-act="do">${esc(view.button)}</button>` : ""}</div>` + view.groups.map(g => {
    const rows = ordered(g.rows.filter(pass), so);
    return rows.length ? (g.label ? `<h2 class="in-group-title">${esc(g.label)}</h2>` : "") + `<div class="in-list">${rows.map(row).join("")}</div>` : "";
  }).join("");
  else if (seg > 0) body = `<div class="in-list"><p class="in-empty">Nothing to show here.</p></div>`;
  else if (t.groups) body = t.groups.map(g => {
    const rows = ordered(g.rows.filter(pass), so);
    return rows.length ? (g.label ? `<h2 class="in-group-title">${esc(g.label)}</h2>` : "") + `<div class="in-list">${rows.map(row).join("")}</div>` : "";
  }).join("");
  else if (t.table) { const rows = ordered(t.table.rows.filter(pass), so); body = rows.length ? table(t.table.cols, rows) : ""; }
  else if (t.tables) body = t.tables.filter(x => shown(x.co)).map(x => { const rows = ordered(x.rows.map(r => ({ ...r, co: x.co })).filter(pass), so);
    return rows.length ? `<h2 class="in-group-title">${esc(x.label)}</h2>` + table(t.tableCols, rows) : ""; }).join("");
  if (!body) body = `<div class="in-list"><p class="in-empty">${st || S.co === "all" ? "Nothing to show here." : `Nothing for ${esc(coName(S.co))} here.`}</p></div>`;
  $("#main").innerHTML = `<div class="in-page-head"><h1>${esc(t.title)}</h1><span class="in-sub">${esc(sub)}</span><span class="in-tools">${tools}</span></div>${cards}${bar}${body}`;
  if (cards) edges($("#main .in-accounts"), "the accounts");
  if (!keep) $("#main").scrollTop = 0;
}

// ---------- Actions ----------
function actions() {
  const t = tab(), lv = S.level[t.id];
  const cards = t.actions.cards.filter(c => !lv || c.level === lv);
  $("#actions").innerHTML = `<div class="in-side-head"><h2>Actions</h2>${collapse("actions", "Actions")}</div>
    <div class="in-side-body in-scroll">
      ${filterBar({ squares: Object.keys(t.actions.filters).map(k => [k, LEVEL[k], k]), on: lv, act: "level", chip: `<span class="in-cochip" title="${esc(coName(S.co))}" aria-label="${esc(coName(S.co))}">${mark(D.companies.find(c => c.id === S.co).mark, true)}</span>` })}
      ${cards.map(c => `<div class="in-move action ${LEVEL[c.level]}" data-card="${c.id}"><h3>${open("card:" + c.id, c.title)}</h3><p>${esc(c.meta)}</p>
        <div class="in-move-actions"><button type="button" class="in-btn secondary small" data-act="card" data-id="${c.id}">${esc(c.button)}</button></div></div>`).join("")}
    </div>`;
  const n = t.actions.cards.length;
  $("#strip").innerHTML = `${PANEL("open")}<span>Actions</span><b>${n}</b>`;
  $("#strip").setAttribute("aria-label", `Expand Actions, ${n}`);
  $("#show-actions").textContent = "Actions";
}

// ---------- Agent ----------
function agent() {
  const t = tab();
  const msgs = t.agent.messages.concat(S.chat[t.id] || []);
  const pings = S.cleared ? [] : D.pings.items;
  $("#agent").innerHTML = `<div class="in-side-head"><h2>Agent</h2><span class="in-dots"><span class="in-pop-anchor">${pings.length ? `<button type="button" class="in-dot" aria-label="Pings" title="Pings" aria-expanded="false" aria-controls="pings" data-act="pings"></button>` : ""}
      <div class="in-popover" id="pings" role="dialog" aria-label="Pings"><div class="in-popover-head"><b>${D.pings.title}</b><span>${D.pings.note}</span></div>
        ${pings.map(p => `<div class="in-popover-item">${open("ping:" + p.id, p.text)}</div>`).join("")}
        <div class="in-popover-foot"><button type="button" class="in-btn secondary" data-act="clearpings">Clear all</button></div></div></span>
      <span class="in-dot risk static" role="img" aria-label="Risks" title="Risks"></span></span>
    ${collapse("agent", "Agent")}</div>
    <div class="in-side-body in-scroll">
      <div class="in-msgs" style="display:flex;flex-direction:column;gap:var(--space-4)">${msgs.map(m => m.from === "you"
        ? `<div class="in-msg user"><div class="in-bubble">${esc(m.text)}</div></div>`
        : `<div class="in-msg"><div class="in-bubble">${esc(m.text)}</div></div>`).join("")}</div>
    </div>
    <div class="in-side-foot"><div class="in-filters">${t.agent.chips.map((c, i) => `<button type="button" class="in-prompt" data-act="chip" data-id="${i}">${esc(c.text)}</button>`).join("")}</div>
      <form class="in-composer" data-act="ask"><input name="q" placeholder="Ask the agent" aria-label="Ask the agent" autocomplete="off"><button class="in-send" type="submit" aria-label="Send" disabled>${ICON.send}</button></form></div>`;
  const m = $("#agent .in-side-body"); m.scrollTop = m.scrollHeight;
}

// The Agent button in the app bar carries a dot while there are pings
function signals() {
  $("#show-agent").classList.toggle("has-dot", !S.cleared);
  $("#agent-strip").innerHTML = `${PANEL("open")}<span>Agent</span><span class="in-dots">${S.cleared ? "" : `<span class="in-dot static" aria-hidden="true"></span>`}<span class="in-dot risk static" aria-hidden="true"></span></span>`;
  $("#agent-strip").setAttribute("aria-label", "Expand Agent");
}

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
// Scroll edges: when a row or column does not fit, a chevron button at each cut edge says there is more and scrolls to it
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
const edge = (dir, label) => `<span class="in-edge ${dir < 0 ? "prev" : "next"}"><button type="button" tabindex="-1" aria-label="Scroll ${label} ${dir < 0 ? "back" : "on"}" data-act="edge" data-id="${dir}">${CHEV}</button></span>`;
function edges(el, label) {
  el.classList.add("in-edges");
  el.insertAdjacentHTML("afterbegin", edge(-1, label));
  el.insertAdjacentHTML("beforeend", edge(1, label));
}
document.addEventListener("scroll", e => { if (e.target.classList?.contains("in-edges")) fade(e.target); }, { capture: true, passive: true });
function fade(el) {
  const v = getComputedStyle(el).flexDirection === "column";
  const gap = getComputedStyle(el)[v ? "rowGap" : "columnGap"];
  el.classList.toggle("vertical", v);
  el.querySelector(".in-edge.prev").style.cssText = `margin-${v ? "bottom" : "right"}: -${gap}`;
  el.querySelector(".in-edge.next").style.cssText = `margin-${v ? "top" : "left"}: -${gap}`;
  const pos = v ? el.scrollTop : el.scrollLeft, size = v ? el.clientHeight : el.clientWidth, full = v ? el.scrollHeight : el.scrollWidth;
  el.classList.toggle("more-start", pos > 2);
  el.classList.toggle("more-end", pos + size < full - 2);
}
function fadeTabs() { document.querySelectorAll(".in-edges").forEach(fade); }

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
// A bank line opens to its details: where it came from, who it is, what to do with it
function linePop(id) {
  const r = allRows(D.tabs.find(t => t.id === "bank")).find(x => x.id === id);
  return { title: `${r.title} · ${r.amount}`, fields: [
    { label: "Date", text: r.date }, { label: "Account", text: `${r.account} · ${r.company}` }, { label: "From", text: r.source === "Bank" ? "The bank feed" : r.source },
    { label: "Customer or vendor", input: r.payee === "—" ? "" : r.payee }, { label: "Category", input: r.category }, { label: "Dimension", input: r.dimension === "—" ? "" : r.dimension },
    { label: "Receipt", text: r.receipt || "None yet" }, { label: "Past lines like this", text: r.past, tag: "AI" }],
    buttons: ["Exclude", "Split", "Match", "Attach file", "*Post"] };
}
const rowIn = (tabId, id) => { const t = D.tabs.find(x => x.id === tabId); return [...allRows(t), ...Object.values(t.views || {}).flatMap(v => v.groups.flatMap(g => g.rows))].find(r => r.id === id); };
const POPS = {
  // An account to reconcile: its balances, the statement, the lines to mark cleared, past months
  recon: id => { const r = rowIn("reconcile", id);
    return { title: `${r.title} · ${coName(r.co)} · December`, fields: [
      { label: "Beginning balance", text: r.begin }, { label: "Ending balance", text: r.statement === "waiting" ? "From the statement, not here yet" : r.statement },
      r.file ? { label: "Statement", text: r.file, tag: "AI", after: "read it" } : { label: "Statement", upload: "Upload statement", tag: "AI", after: "reads it when it comes" },
      { label: "Lines", grid: { cols: ["Date", "Description", "Amount", "Cleared"], rows: r.lines }, after: r.more },
      { label: "Past months", lines: r.past }],
      buttons: ["Close", r.buttons[0] ? r.buttons[0] : "*Done"] }; },
  // A bill: who sent it, its number, how it is split, whether it repeats
  bill: id => { const r = rowIn("bills", id), [vendor, amount] = r.title.split(" · ");
    return { title: r.title, fields: [
      { label: "Vendor", text: vendor }, { label: "Company", text: coName(r.co) }, { label: "Bill number", input: r.number }, { label: "Amount", text: amount },
      { label: "Due and waiting on", text: r.meta.split(" · ").slice(1).join(" · ") }, { label: "Came in", text: r.came },
      { label: "Allocation across companies", input: r.alloc }, { label: "Repeats every month", toggle: !!r.repeats }],
      buttons: r.buttons.length ? ["Close", ...r.buttons] : ["Close", "*Remind"] }; },
  // Paying an approved bill: from which account, how, when, how fast
  pay: id => { const r = rowIn("bills", id), acct = D.tabs.find(t => t.id === "bank").accounts.find(a => a.co === r.co);
    return { title: `Pay ${r.title}`, fields: [
      { label: "Pay from", input: `${acct.id} · ${acct.balance}` }, { label: "Method", input: "ACH" }, { label: "Date", input: r.meta.match(/due (\w+ \d+)/)[1] },
      { label: "Speed", input: "Standard, 2 to 3 business days" }, { label: "Then", text: "The finance lead releases it; you can cancel it until then." }],
      buttons: ["Cancel", "*Schedule payment"] }; },
  // A payment received against an invoice, matched to its bank line
  payment: id => { const r = rowIn("invoices", id), amount = r.title.split(" · ").pop();
    return { title: `Record a payment · ${r.title}`, fields: [
      { label: "Date", input: "Dec 12" }, { label: "Amount", input: amount }, { label: "Method", input: "ACH" },
      { label: "Bank line", text: `Deposit · Dec 12 · ${amount}`, tag: "AI · check", after: "could match" }],
      buttons: ["Cancel", "*Record payment"] }; },
  // An intercompany entry: reference, status, its journal lines; a failed one says why
  entry: id => { const r = rowIn("intercompany", id), [ref, kind, status] = r.meta.split(" · ");
    return { title: `${ref} · ${r.title}`, fields: [
      { label: "Type and date", text: kind }, { label: "Status", text: status, tag: r.tag },
      ...(r.missing ? [{ label: "Account mapping", text: `${r.missing}: not set. The lead accountant sets it.`, tag: "AI · check" }] : []),
      { label: "Journal lines", grid: { cols: ["Company", "Account", "Debit", "Credit", "Description", "Dimension"], rows: r.journal, edit: true, widths: ["13%", "20%", "14%", "14%", "24%", "15%"] } }],
      buttons: r.missing ? ["Close", "Ask the lead accountant", "*Post again"] : ["Close", "Save draft", "*Post"] }; }
};
function openDialog(key, from) {
  const [kind, id] = key.split(":");
  const p = kind === "line" ? linePop(id) : POPS[kind] ? POPS[kind](id) : D.pops[key];
  const sw = (on, label) => `<button type="button" class="in-switch" role="switch" aria-checked="${on}" aria-label="${esc(label)}" data-act="switch"></button>`;
  const ARROW = k => mark(k);
  const rules = f => `<ol class="in-rules">${f.rules.map((r, i) => `<li><span class="in-rule-n">${i + 1}</span><span><b>${esc(r.text)}</b><small>${esc(r.sub)}</small></span>
    <span class="in-rule-move"><button type="button" class="in-icon-btn" aria-label="Move up" data-act="ruleup">${ARROW("arrow_upward")}</button><button type="button" class="in-icon-btn" aria-label="Move down" data-act="ruledown">${ARROW("arrow_downward")}</button></span>
    <label class="in-rule-auto">${sw(r.on, "Posts on its own: " + r.text)}<span>Posts on its own</span></label></li>`).join("")}</ol>`;
  const grid = f => `<div class="in-grid-wrap"><table class="in-grid${f.grid.edit ? " edit" : ""}">${f.grid.widths ? `<colgroup>${f.grid.widths.map(w => `<col style="width:${w}">`).join("")}</colgroup>` : ""}<tr>${f.grid.cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr>${f.grid.rows.map(row => `<tr>${row.map((c, i) => (cell => cell.replace("<td", `<td data-label="${esc(f.grid.cols[i])}"`))(
    typeof c === "boolean" ? `<td class="chk"><input type="checkbox" class="in-check"${c ? " checked" : ""} aria-label="Cleared: ${esc(row[1])}"></td>`
    : f.grid.edit && i ? `<td><input class="in-field small${/^\$/.test(c) ? " num" : ""}" value="${esc(c)}" aria-label="${esc(f.grid.cols[i])}"></td>`
    : `<td class="${/^-?\$/.test(c) ? "num" : ""}">${esc(c)}</td>`)).join("")}</tr>`).join("")}</table></div>${f.after ? `<p class="in-grid-more">${esc(f.after)}</p>` : ""}`;
  const field = f => f.grid ? grid(f) : f.upload ? `<button type="button" class="in-btn secondary small" data-act="do">${esc(f.upload)}</button>${f.tag ? " " + flag(f.tag) : ""}${f.after ? " " + esc(f.after) : ""}` : f.rules ? rules(f) : f.toggle != null ? sw(f.toggle, f.label) : f.input != null ? `<input class="in-field" value="${esc(f.input)}" aria-label="${esc(f.label)}">`
    : f.area ? `<textarea class="in-field" aria-label="${esc(f.label)}">${esc(f.area)}</textarea>`
    : f.lines ? f.lines.map(esc).join("<br>")
    : `${f.strong ? esc(f.strong) + " " : ""}${esc(f.text || "")}${f.tag ? " " + flag(f.tag) : ""}${f.after ? " " + esc(f.after) : ""}`;
  $("#dialog").innerHTML = `<h2 id="dialog-title">${esc(p.title)}</h2><dl class="in-fields">${p.fields.map(f => f.rules ? `<dd class="wide">${field(f)}</dd>` : f.grid ? `<dt class="wide">${esc(f.label)}</dt><dd class="wide">${field(f)}</dd>` : `<dt>${esc(f.label)}</dt><dd>${field(f)}</dd>`).join("")}</dl>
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

function closeRowMenus() { document.querySelectorAll(".in-row-more .in-popover.shown").forEach(p => { hide(p, true); $(`[aria-controls='${p.id}']`)?.setAttribute("aria-expanded", "false"); }); }
// Bookmarks: the star in the app bar keeps pages to come back to, in an order you set
function marksPanel(keep) {
  const has = S.marks.includes(S.tab), name = id => D.tabs.find(t => t.id === id).label;
  $("#marks").innerHTML = `<div class="in-popover-head"><b>Bookmarks</b></div>
    ${S.marks.map((id, i) => `<div class="in-mark-row"><button type="button" class="in-popover-item" data-act="mark-go" data-id="${id}">${esc(name(id))}</button>
      <button type="button" class="in-icon-btn" aria-label="Move ${esc(name(id))} up" data-act="mark-up" data-id="${id}"${i ? "" : " disabled"}>${mark("arrow_upward")}</button><button type="button" class="in-icon-btn" aria-label="Move ${esc(name(id))} down" data-act="mark-down" data-id="${id}"${i < S.marks.length - 1 ? "" : " disabled"}>${mark("arrow_downward")}</button></div>`).join("") || `<p class="in-popover-empty">No bookmarks yet.</p>`}
    <div class="in-popover-foot"><button type="button" class="in-btn secondary" data-act="mark-this">${has ? "Remove " : "Bookmark "}${esc(name(S.tab))}</button></div>`;
  $("#show-marks").setAttribute("aria-pressed", has);
}
function toggleMarks(force) {
  const pop = $("#marks"), on = force ?? !pop.classList.contains("shown");
  if (on) { marksPanel(); show(pop); } else if (pop.classList.contains("shown")) hide(pop);
  $("#show-marks").setAttribute("aria-expanded", on);
}
function closeMenus() { document.querySelectorAll(".in-filterbar .in-popover.shown").forEach(p => { hide(p, true); $(`[aria-controls='${p.id}']`)?.setAttribute("aria-expanded", "false"); }); }
function toggleMenu(id) {
  const pop = $("#" + id), b = $(`[aria-controls='${id}']`);
  if (!pop) return;
  const on = !pop.classList.contains("shown");
  closeMenus();
  if (on) { const row = b.closest(".in-filterbar-row"); show(pop); pop.style.left = Math.max(0, Math.min(b.offsetLeft - row.scrollLeft, row.clientWidth - pop.offsetWidth)) + "px"; }
  else if (pop.classList.contains("shown")) hide(pop);
  b.setAttribute("aria-expanded", on);
}

// Where the board opens a pop-up
function popFor(el) {
  const label = el.dataset.act === "open" ? "Open" : el.textContent.trim(), card = el.closest(".in-move"), line = el.closest(".in-row, .in-tr");
  const title = card ? card.querySelector("h3").textContent : line ? (line.querySelector(".in-open")?.textContent || "") : "";
  if (line && title.startsWith("Fuel card") && label === "Open") return "dup";
  if (line && S.tab === "bank" && label === "Open" && line.dataset.line.startsWith("b")) return "line:" + line.dataset.line;
  const lid = line?.dataset.line;
  if (line && S.tab === "reconcile" && label === "Open") return "recon:" + lid;
  if (line && S.tab === "bills" && /^l\d$/.test(lid) && label === "Open") return "bill:" + lid;
  if (line && S.tab === "bills" && label === "Pay") return "pay:" + lid;
  if (line && S.tab === "invoices" && label === "Record payment") return "payment:" + lid;
  if (line && S.tab === "intercompany" && /^c[2-4]$/.test(lid) && (label === "Open" || label === "Fix")) return "entry:" + lid;
  if (card && title === "Make a rule for Shell") return "rule";
  if (card && title === "Ask the bank for the statement") return "bankmsg";
  if (line && title.startsWith("Progress bill") && (label === "Open" || label === "Edit")) return "newinv";
  if (card && title === "Send 3 progress bills" && label === "Open") return "newinv";
  return null;
}

// ---------- events ----------
function render() { shell(); main(); actions(); agent(); signals(); preview(); marksPanel(); requestAnimationFrame(() => { moveLine(); moveThumb(); fadeTabs(); }); }
document.addEventListener("click", e => {
  const dev = e.target.closest("[data-dev]");
  if (dev) { S.dev = dev.dataset.dev; size(); return render(); }
  if (!e.target.closest("#pings, [data-act='pings']")) togglePings(false);
  if (!e.target.closest(".in-filterbar .in-popover, [data-act='menu']")) closeMenus();
  if (!e.target.closest(".in-row-more")) closeRowMenus();
  if (!e.target.closest("#marks, [data-act='marks']")) toggleMarks(false);
  const el = e.target.closest("[data-act]");
  if (!el || !el.closest("#app")) return;
  const { act, id } = el.dataset, t = tab();
  if (act === "tab") { S.tab = id; closeDrawers(); return render(); }
  if (act === "co") { e.preventDefault(); S.co = id; return render(); }
  if (act === "seg") { S.seg[t.id] = +id; return main(true), moveThumb(), fadeTabs(); }
  if (act === "level") { S.level[t.id] = S.level[t.id] === id ? null : id; return actions(), fadeTabs(); }
  if (act === "status") { S.status[t.id] = S.status[t.id] === id ? null : id; return main(true), moveThumb(), fadeTabs(); }
  if (act === "clear") { if (id === "level") { S.level[t.id] = null; return actions(); } S.status[t.id] = null; S.type[t.id] = null; S.source[t.id] = null; S.acct[t.id] = null; S.co = "all"; return render(); }
  if (act === "cofilter") { S.co = S.co === id ? "all" : id; return render(); }
  if (act === "menu") return toggleMenu(id);
  if (act === "rowmenu") { const pop = $("#" + id), on = !pop.classList.contains("shown"); closeRowMenus(); if (on) { show(pop); el.setAttribute("aria-expanded", "true"); } return; }
  if (act === "gone") { S.gone.add(id); closeRowMenus(); return main(true), moveThumb(), fadeTabs(); }
  if (act === "marks") return toggleMarks();
  if (act === "mark-this") { const i = S.marks.indexOf(S.tab); i < 0 ? S.marks.push(S.tab) : S.marks.splice(i, 1); return marksPanel(true); }
  if (act === "mark-go") { toggleMarks(false); S.tab = id; closeDrawers(); return render(); }
  if (act === "mark-up" || act === "mark-down") { const i = S.marks.indexOf(id), j = i + (act === "mark-up" ? -1 : 1); if (j >= 0 && j < S.marks.length) [S.marks[i], S.marks[j]] = [S.marks[j], S.marks[i]]; marksPanel(true); return $(`#marks [data-act="${act}"][data-id="${id}"]`)?.focus(); }
  if (act === "acct") { S.acct[t.id] = S.acct[t.id] === id ? null : id; return main(true), moveThumb(), fadeTabs(); }
  if (act === "sourceby") { S.source[t.id] = id || null; return main(true), moveThumb(), fadeTabs(); }
  if (act === "ruleup" || act === "ruledown") { const li = el.closest("li"), to = act === "ruleup" ? li.previousElementSibling : li.nextElementSibling;
    if (to) { act === "ruleup" ? to.before(li) : to.after(li); li.parentElement.querySelectorAll("li").forEach((x, i) => x.querySelector(".in-rule-n").textContent = i + 1); el.focus(); } return; }
  if (act === "switch") { el.setAttribute("aria-checked", el.getAttribute("aria-checked") !== "true"); return; }
  if (act === "typeby") { S.type[t.id] = id || null; return main(true), moveThumb(), fadeTabs(); }
  if (act === "search-cancel") { $("#search").value = ""; return closeSearch(true); }
  if (act === "edge") { const box = el.closest(".in-edges"), v = box.classList.contains("vertical");
    return box.scrollBy({ [v ? "top" : "left"]: +id * (v ? box.clientHeight : box.clientWidth) * .7, behavior: "smooth" }); }
  if (act === "sortby") { S.sort[t.id] = id || null; return main(true), moveThumb(), fadeTabs(); }
  if (act === "hide") {
    if (mode() !== "wide") return closeDrawers();
    if (id === "actions") S.minActions = true; else S.noAgent = true;
    return layout();
  }
  if (act === "agent-strip") { S.noAgent = false; return layout(); }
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
  if (act === "dlg") { if (id === "Edit") return $("#dialog textarea, #dialog .in-field")?.focus(); if (id === "New rule") return openDialog("rule", lastFocus); return closeDialog(); }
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
  togglePings(false); closeMenus(); closeRowMenus(); toggleMarks(false); closeDrawers();
});


// ---------- search: one index of screens, companies, lines and actions; fuzzy; plus Ask Agent ----------
const INDEX = [];
function buildIndex() {
  D.tabs.forEach(t => INDEX.push({ kind: "screen", label: t.label, text: `${t.label} ${t.title}`, go: { tab: t.id } }));
  INDEX.push({ kind: "screen", label: "Reports", text: "Reports business overview profit and loss balance sheet who owes you what you owe aging", go: { pop: "reports" } });
  D.companies.filter(c => c.id !== "all").forEach(c => INDEX.push({ kind: "company", label: c.name, mark: c.mark, text: c.name, go: { co: c.id } }));
  D.tabs.forEach(t => {
    const lines = t.groups ? t.groups.flatMap(g => g.rows) : t.table ? t.table.rows : t.tables ? t.tables.flatMap(x => x.rows.map(r => ({ ...r, co: x.co }))) : [];
    lines.forEach(r => INDEX.push({ kind: "line", label: r.title, sub: r.meta || r.note, tag: r.tag, mark: r.mark,
      where: t.label + (r.co && r.co !== "all" ? " · " + coName(r.co) : ""), text: [r.title, r.meta, r.note, r.tag, r.company, r.category, r.dimension, t.label].join(" "), go: { tab: t.id, line: r.id } }));
    t.actions.cards.forEach(c => INDEX.push({ kind: "action", label: c.title, sub: c.meta, level: c.level, where: "Actions · " + t.label, text: [c.title, c.meta, t.label].join(" "), go: { tab: t.id, card: c.id } }));
  });
}
// Fuzzy: a whole phrase first, then every word must start, sit inside, or be one or two typos away from a word of the item
function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
    i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 99);
  return d[a.length][b.length]; }
function score(q, item) {
  const t = item.text.toLowerCase(), at = t.indexOf(q);
  if (at >= 0) return 200 - at / 10 + (item.label.toLowerCase().startsWith(q) ? 50 : 0);
  const words = t.split(/[^a-z0-9$#.,]+/).filter(Boolean); let sum = 0;
  for (const w of q.split(/\s+/)) {
    const tol = w.length >= 7 ? 2 : w.length >= 4 ? 1 : 0; let best = 0;
    for (const x of words) best = Math.max(best, x.startsWith(w) ? 60 : x.includes(w) ? 40
      : tol && Math.min(lev(w, x.slice(0, w.length)), lev(w, x.slice(0, w.length + 1)), lev(w, x)) <= tol ? 30 : 0);
    if (!best) return 0; sum += best;
  }
  return sum / q.split(/\s+/).length;
}
const KIND = { screen: "Screens", company: "Companies", line: "Lines", action: "Actions" };
let hits = [], hit = 0;
function results(raw) {
  const q = raw.trim().toLowerCase();
  const found = q ? INDEX.map(i => [score(q, i), i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1])
    : INDEX.filter(i => i.kind === "screen" || (i.kind === "line" && i.tag === "AI · check"));
  const pills = found.filter(i => i.kind === "screen" || i.kind === "company").slice(0, 8);
  const lines = found.filter(i => i.kind === "line").slice(0, q ? 6 : 4), acts = found.filter(i => i.kind === "action").slice(0, 3);
  hits = [...pills, ...lines, ...acts]; if (q) hits.push({ kind: "ask", label: raw.trim() });
  hit = 0;
  let n = 0;
  const item = i => `<div class="in-search-hit${i.kind === "ask" ? " ask" : ""}" role="option" id="hit-${n}" data-hit="${n++}">`;
  const pill = i => `<button type="button" class="in-chip in-search-pill" role="option" id="hit-${n}" data-hit="${n++}" tabindex="-1">${i.mark ? mark(i.mark) : ""}${esc(i.label)}</button>`;
  const line = i => `${item(i)}${i.mark ? mark(i.mark) : `<span class="in-mark level ${LEVEL[i.level] || ""}" aria-hidden="true"></span>`}
    <span class="in-search-text"><b>${esc(i.label)}</b>${i.sub ? `<small>${esc(i.sub)}</small>` : ""}</span>
    <span class="in-search-where">${i.tag ? `<span class="in-flag ${FLAG[i.tag] || "ai"}">${esc(i.tag)}</span>` : ""}<span>${esc(i.where)}</span></span></div>`;
  const group = (title, list, fn, cls = "") => list.length ? `<div class="in-search-group${cls}"><h3>${title}</h3>${cls ? `<div class="in-search-pills">${list.map(fn).join("")}</div>` : list.map(fn).join("")}</div>` : "";
  $("#search-results").innerHTML = (q ? group("Go to", pills, pill, " pills") : group("Go to", pills, pill, " pills"))
    + group(q ? "Lines" : "Need you", lines, line) + group("Actions", acts, line)
    + (q ? `<div class="in-search-group">${item({ kind: "ask" })}<span class="in-search-text"><b>Ask Agent</b><small>${esc(raw.trim())}</small></span></div></div>` : "")
    + (q && hits.length === 1 ? `<p class="in-search-none">No matches. The agent can still look.</p>` : "");
  mark_hit();
}
function mark_hit() {
  document.querySelectorAll("[data-hit]").forEach(el => el.setAttribute("aria-selected", +el.dataset.hit === hit));
  $("#search").setAttribute("aria-activedescendant", "hit-" + hit);
  $(`[data-hit="${hit}"]`)?.scrollIntoView({ block: "nearest" });
}
function openSearch() { $("#app").classList.add("searching"); results($("#search").value); show($("#search-results")); $("#search").setAttribute("aria-expanded", "true"); }
function closeSearch(blur) { $("#app").classList.remove("searching"); const p = $("#search-results"); if (p.classList.contains("shown")) hide(p); $("#search").setAttribute("aria-expanded", "false"); if (blur) $("#search").blur(); }
function flash(el) { if (!el) return; el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.remove("in-found"); void el.offsetWidth; el.classList.add("in-found"); setTimeout(() => el.classList.remove("in-found"), 1800); }
function go(i) {
  closeSearch(true); $("#search").value = "";
  if (i.kind === "ask") {
    (S.chat[S.tab] ||= []).push({ from: "you", text: i.label }); agent();
    if (mode() === "wide") { S.noAgent = false; layout(); } else openDrawer("#agent");
    return;
  }
  const g = i.go;
  if (g.pop) return openDialog(g.pop);
  if (g.co) S.co = g.co;
  if (g.tab) { if (g.tab !== S.tab) closeDrawers(); S.tab = g.tab; }
  if (g.line || g.card) { S.co = "all"; S.status[S.tab] = null; S.seg[S.tab] = 0; S.level[S.tab] = null; }
  render();
  if (g.line) requestAnimationFrame(() => flash($(`[data-line="${g.line}"]`)));
  if (g.card) { if (mode() === "wide") { S.minActions = false; layout(); } else openDrawer("#actions"); setTimeout(() => flash($(`[data-card="${g.card}"]`)), 120); }
}
$("#search").addEventListener("focus", openSearch);
// Phone: the icon opens the field across the top row
$(".in-search").addEventListener("click", () => { if (!$("#app").classList.contains("searching")) { $("#app").classList.add("searching"); requestAnimationFrame(() => $("#search").focus()); } });
$("#search").addEventListener("input", e => { results(e.target.value); if (!$("#search-results").classList.contains("shown")) openSearch(); });
$("#search").addEventListener("keydown", e => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); hit = (hit + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; mark_hit(); }
  else if (e.key === "Enter" && hits[hit]) { e.preventDefault(); go(hits[hit]); }
  else if (e.key === "Escape") { e.stopPropagation(); closeSearch(true); }
});
$("#search-results").addEventListener("mousedown", e => e.preventDefault());
$("#search-results").addEventListener("click", e => { const h = e.target.closest("[data-hit]"); if (h) go(hits[+h.dataset.hit]); });
$("#search-results").addEventListener("mousemove", e => { const h = e.target.closest("[data-hit]"); if (h && +h.dataset.hit !== hit) { hit = +h.dataset.hit; mark_hit(); } });
$("#search").addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== $("#search")) closeSearch(); }, 120));
document.addEventListener("keydown", e => {
  if ((e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) && !e.target.closest("input, textarea, select")) { e.preventDefault(); $("#search").focus(); }
});

// ---------- preview bar ----------
function preview() {
  const i = D.screens.findIndex(s => s.tab === S.tab && !s.pop && !s.pings && (s.co || "all") === S.co && (s.seg || 0) === (S.seg[S.tab] || 0));
  $("#preview").innerHTML = `<b class="screen-name">${D.role}</b><label for="screen">Screen</label><select id="screen">${i < 0 ? "<option selected>Your clicks</option>" : ""}${D.screens.map((s, k) => `<option value="${k}"${k === i ? " selected" : ""}>${esc(s.label)}</option>`).join("")}</select>
    <div class="devs">${DEVS.map(d => `<button type="button" data-dev="${d[0]}" aria-pressed="${d[0] === S.dev}">${d[1]} ${d[2]}</button>`).join("")}</div>`;
  const u = new URLSearchParams({ tab: S.tab, dev: S.dev }); if (S.co !== "all") u.set("co", S.co); if (S.seg[S.tab]) u.set("seg", S.seg[S.tab]);
  history.replaceState(null, "", "?" + u);
}
document.addEventListener("change", e => {
  if (e.target.id !== "screen") return;
  const s = D.screens[+e.target.value];
  S.tab = s.tab; S.co = s.co || "all"; S.seg[s.tab] = s.seg || 0; render();
  if (s.pop) openDialog(s.pop, $("#screen")); if (s.pings) setTimeout(() => { if (mode() !== "wide") openDrawer("#agent"); togglePings(true); }, 50);
});
function size() { $("#site").style.width = DEVS.find(d => d[0] === S.dev)[2] + "px"; }

// Build the fixed parts once
function build() {
  $("#rail").innerHTML = D.companies.map(c => `<a href="#" data-act="co" data-id="${c.id}" title="${c.name}">${mark(c.mark, true)}<span>${c.short}</span></a>`).join("");
  $(".in-tabs").insertAdjacentHTML("afterbegin", D.tabs.map(t => `<button type="button" class="in-tab" role="tab" data-act="tab" data-id="${t.id}">${t.label}<span class="in-count">${t.count}</span></button>`).join(""));
  buildIndex(); edges($(".in-tabs"), "the menu"); edges($("#rail"), "the companies");
  size(); render();
  const qp = q.get("pop"); if (qp && (D.pops[qp] || POPS[qp.split(":")[0]] || qp.startsWith("line:"))) openDialog(qp);
  if (q.get("pings") === "1") setTimeout(() => { if (mode() !== "wide") openDrawer("#agent"); togglePings(true); }, 50);
  new ResizeObserver(() => layout()).observe($("#app"));
}
build();
