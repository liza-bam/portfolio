// Wireframe app: state in, HTML out. All words come from data.js.
const D = window.DATA;
const DEVS = [["phone", "Phone", 390], ["tablet", "Tablet", 834], ["small", "Small display", 1200], ["desktop", "Desktop", 1440]];
const q = new URLSearchParams(location.search);
const fit = DEVS.filter(d => d[2] <= window.innerWidth - 32).pop() || DEVS[0];

const S = {
  dev: q.get("dev") || fit[0],
  tab: q.get("tab") || "feed",
  co: q.get("co") || "all",
  pop: q.get("pop"),           // pop-up id, or "row:<id>" / "card:<id>" for a detail view
  from: null,                  // the row or card a pop-up was opened from
  pings: q.get("pings") === "1",
  open: q.get("pings") === "1" ? "agent" : null,  // phone: "actions" or "agent"
  cleared: new Set(),
  done: {},                    // id -> the action that finished it
  seg: {}, level: {}, chat: {},
  hide: { actions: false, agent: false }
};

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tab = () => D.tabs.find(t => t.id === S.tab);
const coName = id => D.companies.find(c => c.id === id).name;
const shown = co => S.co === "all" || tab().noFilter || !co || co === "all" || co === S.co;
const label = b => b.replace(/^\*/, "");
const btn = (b, act, id, extra = "") =>
  `<button type="button" class="b${b.startsWith("*") ? " p" : ""}" data-act="${act}" data-id="${esc(id)}" data-label="${esc(label(b))}"${extra}>${esc(label(b))}</button>`;
const openBtn = (id) => `<button type="button" class="b q" data-act="open" data-id="${esc(id)}">Open</button>`;
const tag = (t, script) => t ? `<span class="tag${script ? " s" : ""}">${esc(t)}</span>` : "";
const doneRow = (cls, id, title) =>
  `<div class="${cls} done"><span><b>${esc(title)}</b> <span class="small">Done: ${esc(S.done[id])}</span></span><button type="button" class="b q" data-act="undo" data-id="${id}">Undo</button></div>`;

// ---- main column ----
function rowHTML(r) {
  if (S.done[r.id]) return doneRow("row", r.id, r.title);
  const split = r.split ? `<table class="split"><tr>${r.split.cols.map((c, i) => `<th class="${i ? "r" : ""}">${c}</th>`).join("")}</tr>${r.split.rows.map(x => `<tr>${x.map((c, i) => `<td class="${i ? "r" : ""}">${c}</td>`).join("")}</tr>`).join("")}</table>` : "";
  return `<div class="row"><div class="a"><span class="t"><b>${esc(r.title)}</b> <span class="muted">${esc(r.meta)}</span></span>
    <span class="btns">${openBtn("row:" + r.id)}${r.buttons.map(b => btn(b, "do", r.id)).join("")}</span></div>
    ${split}${r.note ? `<div class="y">${tag(r.tag, r.script)}${esc(r.note)}</div>` : ""}</div>`;
}

function tableHTML(cols, rows) {
  const tracks = cols.map(c => c.w).join(" ") + " auto";
  const head = `<div class="th">${cols.map(c => `<span class="${c.num ? "num" : ""}">${c.label}</span>`).join("")}<span></span></div>`;
  const body = rows.map(r => {
    if (S.done[r.id]) return doneRow("tr", r.id, r.title);
    const meta = cols.filter(c => c.narrow === "meta" && r[c.key] !== "—").map(c => r[c.key])
      .concat(cols.filter(c => c.narrow === "label").map(c => `${c.label} ${r[c.key]}`)).join(" · ");
    const cells = cols.map(c => c.main
      ? `<div class="c cm"><b>${esc(r.title)}</b>${r.note ? `<div class="y">${tag(r.tag, r.script)}${esc(r.note)}</div>` : ""}</div>`
      : `<div class="c${c.num ? " num" : ""}${c.narrow === "side" ? " cs" : ""}">${esc(r[c.key])}</div>`).join("");
    return `<div class="tr">${cells}<div class="meta">${esc(meta)}</div><div class="btns">${openBtn("row:" + r.id)}${r.buttons.map(b => btn(b, "do", r.id)).join("")}</div></div>`;
  }).join("");
  return `<div class="tbl" style="--cols: ${tracks}">${head}${body}</div>`;
}

function mainHTML(t) {
  const sub = t.fixedSub || [S.co === "all" ? "all companies" : coName(S.co), S.co === "all" ? t.sub : ""].filter(Boolean).join(" · ");
  const tools = (t.headNote ? `<span class="note">${esc(t.headNote)}</span>` : "") +
    (t.headButtons || []).map(b => `<button type="button" class="b${b.primary ? " p" : ""}" data-act="${b.pop ? "pop" : "noop"}" data-id="${b.pop || ""}">${esc(b.text)}</button>`).join("");
  const seg = S.seg[t.id] || 0;
  const segs = t.segments ? `<div class="seg">${t.segments.map((s, i) => `<button type="button" aria-pressed="${i === seg}" data-act="seg" data-id="${i}">${esc(s)}</button>`).join("")}</div>` : "";
  let body = "";
  if (seg > 0) body = `<p class="empty">Not part of this wireframe.</p>`;
  else if (t.groups) body = t.groups.map(g => {
    const rows = g.rows.filter(r => shown(r.co));
    return rows.length ? (g.label ? `<h3 class="grp">${esc(g.label)}</h3>` : "") + rows.map(rowHTML).join("") : "";
  }).join("");
  else if (t.table) body = tableHTML(t.table.cols, t.table.rows.filter(r => shown(r.co)));
  else if (t.tables) body = t.tables.filter(x => shown(x.co)).map(x => `<h3 class="grp">${esc(x.label)}</h3>` + tableHTML(t.tableCols, x.rows)).join("");
  if (!body) body = `<p class="empty">Nothing here for ${esc(coName(S.co))}.</p>`;
  return `<main class="main"><div class="head"><h2>${esc(t.title)}</h2><span class="sub">${esc(sub)}</span><span class="tools">${tools}</span></div>${segs}${body}</main>`;
}

// ---- side: Actions and Agent ----
function actionsHTML(t) {
  if (S.hide.actions) return `<button type="button" class="b" data-act="show" data-id="actions">Show actions</button>`;
  const lv = S.level[t.id];
  const cards = t.actions.cards.filter(c => !lv || c.level === lv).map(c => S.done[c.id]
    ? doneRow("card", c.id, c.title)
    : `<div class="card"><b>${esc(c.title)}</b><span class="muted small">${esc(c.meta)}</span><div class="btns">${openBtn("card:" + c.id)}${btn("*" + c.button, "do", c.id)}</div></div>`).join("");
  const filters = Object.entries(t.actions.filters).map(([k, n]) => `<button type="button" aria-pressed="${lv === k}" data-act="level" data-id="${k}">${k} ${n}</button>`).join("");
  return `<section class="panel${S.open === "agent" ? " off" : ""}" aria-label="Actions"><div class="hd"><h3>Actions</h3><button type="button" class="b q" data-act="hide" data-id="actions">Hide</button></div>
    <div class="filters">${filters}<span>${esc(coName(S.co))}</span></div>${cards}</section>`;
}

function agentHTML(t) {
  if (S.hide.agent) return `<button type="button" class="b" data-act="show" data-id="agent">Show agent</button>`;
  const pings = D.pings.items.filter(p => !S.cleared.has(p.id));
  const box = S.pings ? `<div class="pings"><div class="r"><b>${D.pings.title}</b><span class="muted small">${D.pings.note}</span></div>
    ${pings.map(p => `<div class="r"><span>${esc(p.text)}</span><button type="button" class="b q" data-act="ping" data-id="${p.id}">Open</button></div>`).join("")}
    <div><button type="button" class="b" data-act="clearpings">Clear all</button></div></div>` : "";
  const msgs = t.agent.messages.concat(S.chat[t.id] || []).map(m => `<div class="msg${m.from === "you" ? " you" : ""}">${esc(m.text)}</div>`).join("");
  return `<section class="panel${S.open === "actions" ? " off" : ""}" aria-label="Agent"><div class="hd"><h3>Agent</h3><button type="button" class="b q" data-act="hide" data-id="agent">Hide</button></div>
    <div class="pills"><button type="button" class="b" aria-expanded="${S.pings}" data-act="pings">Pings · ${pings.length}</button><span class="info">${D.risks}</span></div>
    ${box}<div class="msgs">${msgs}</div>
    <div class="chips">${t.agent.chips.map((c, i) => `<button type="button" data-act="chip" data-id="${i}">${esc(c.text)}</button>`).join("")}</div>
    <form class="ask" data-act="ask"><input name="q" aria-label="Ask the agent" placeholder="Ask the agent"><button class="b" type="submit">Ask</button></form></section>`;
}

// ---- pop-ups ----
function popHTML(t) {
  if (!S.pop) return "";
  let p;
  const [kind, id] = S.pop.split(":");
  if (kind === "row") {
    const r = (t.groups || []).flatMap(g => g.rows).concat(t.table ? t.table.rows : [], (t.tables || []).flatMap(x => x.rows)).find(r => r.id === id);
    if (r.pop) p = D.pops[r.pop];
    else {
      const cols = t.table ? t.table.cols : t.tableCols;
      const fields = cols ? cols.filter(c => !c.main).map(c => ({ label: c.label, text: r[c.key] })) : [{ label: "", text: r.meta }];
      if (r.note) fields.push({ label: "", tag: r.tag, after: r.note });
      p = { title: r.title, fields, buttons: ["Close"].concat(r.buttons) };
    }
  } else if (kind === "card") {
    const c = t.actions.cards.find(c => c.id === id);
    p = c.pop ? D.pops[c.pop] : { title: c.title, fields: [{ label: "", text: c.meta }], buttons: ["Close", "*" + c.button] };
  } else p = D.pops[kind];
  if (!p) return "";
  const field = f => f.input != null ? `<input value="${esc(f.input)}" aria-label="${esc(f.label)}">`
    : f.area ? `<textarea aria-label="${esc(f.label)}">${esc(f.area)}</textarea>`
    : f.lines ? f.lines.map(esc).join("<br>")
    : `${f.strong ? `<b>${esc(f.strong)}</b> ` : ""}${esc(f.text || "")}${f.tag ? " " + tag(f.tag) : ""}${esc(f.after || "")}`;
  return `<div class="overlay" data-act="close"><div class="dialog" role="dialog" aria-modal="true" aria-label="${esc(p.title)}">
    <h3>${esc(p.title)}</h3><dl class="fields">${p.fields.map(f => `<dt>${esc(f.label)}</dt><dd>${field(f)}</dd>`).join("")}</dl>
    <div class="btns">${p.buttons.map(b => btn(b, "popbtn", S.from || p.done || "")).join("")}</div></div></div>`;
}

// ---- page and preview bar ----
function render() {
  const t = tab();
  const cards = t.actions.cards.filter(c => !S.done[c.id]).length;
  const where = [D.org, S.co === "all" ? "" : coName(S.co), D.period].filter(Boolean).join(" · ");
  document.getElementById("site").style.width = DEVS.find(d => d[0] === S.dev)[2] + "px";
  document.getElementById("site").innerHTML = `<div class="page">
    <header class="top"><span class="logo">${D.product}</span><span class="where">${esc(where)}</span><span class="role">${D.role}</span></header>
    <div class="app">
      <nav class="rail" aria-label="Companies">${D.companies.map(c => `<button type="button" aria-label="${c.name}" aria-pressed="${S.co === c.id}" data-act="co" data-id="${c.id}">${c.short}</button>`).join("")}</nav>
      <div class="work">
        <nav class="tabs" role="tablist">${D.tabs.map(x => `<button type="button" role="tab" aria-selected="${x.id === S.tab}" data-act="tab" data-id="${x.id}">${x.label}<span class="n">${x.count}</span></button>`).join("")}</nav>
        <div class="toggles">
          <button type="button" class="b toggle" aria-expanded="${S.open === "actions"}" data-act="toggle" data-id="actions">Actions ${cards}</button>
          <button type="button" class="b toggle" aria-expanded="${S.open === "agent"}" data-act="toggle" data-id="agent">Agent</button>
        </div>
        ${mainHTML(t)}
        <aside class="side${S.open ? " open" : ""}">${actionsHTML(t)}${agentHTML(t)}</aside>
      </div>
    </div>${popHTML(t)}</div>`;

  const screen = D.screens.findIndex(s => s.tab === S.tab && (s.pop || null) === (S.pop || null) && !!s.pings === S.pings && (s.co || "all") === S.co);
  document.getElementById("preview").innerHTML = `<label for="screen">Screen</label>
    <select id="screen" data-act="screen">${screen < 0 ? `<option selected>Your clicks</option>` : ""}${D.screens.map((s, i) => `<option value="${i}"${i === screen ? " selected" : ""}>${esc(s.label)}</option>`).join("")}</select>
    <div class="devs" role="group" aria-label="Breakpoint">${DEVS.map(d => `<button type="button" aria-pressed="${S.dev === d[0]}" data-act="dev" data-id="${d[0]}">${d[1]} ${d[2]}</button>`).join("")}</div>`;

  const u = new URLSearchParams({ tab: S.tab, dev: S.dev });
  if (S.co !== "all") u.set("co", S.co);
  if (S.pop && !S.pop.includes(":")) u.set("pop", S.pop);
  if (S.pings) u.set("pings", "1");
  history.replaceState(null, "", "?" + u);
}

// ---- clicks ----
const go = (patch) => { Object.assign(S, patch); render(); };
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]");
  if (!el || el.tagName === "FORM" || el.tagName === "SELECT") return;
  if (el.classList.contains("overlay") && e.target !== el) return;   // clicks inside the dialog
  const { act, id } = el.dataset, t = tab();
  if (act === "tab") go({ tab: id, pop: null, from: null });
  else if (act === "co") go({ co: id });
  else if (act === "dev") go({ dev: id });
  else if (act === "seg") { S.seg[t.id] = +id; render(); }
  else if (act === "level") { S.level[t.id] = S.level[t.id] === id ? null : id; render(); }
  else if (act === "open") go({ pop: id, from: id.split(":")[1] });
  else if (act === "pop") go({ pop: id, from: null });
  else if (act === "do") { S.done[id] = el.dataset.label; render(); }
  else if (act === "undo") { delete S.done[id]; render(); }
  else if (act === "close") go({ pop: null, from: null });
  else if (act === "popbtn") {
    const l = el.dataset.label;
    if (l === "Edit") { const f = document.querySelector(".dialog textarea, .dialog input"); if (f) f.focus(); return; }
    if (l !== "Close" && l !== "Cancel" && id) S.done[id] = l;
    go({ pop: null, from: null });
  }
  else if (act === "hide") { S.hide[id] = true; S.open = null; render(); }
  else if (act === "show") { S.hide[id] = false; render(); }
  else if (act === "toggle") { S.hide[id] = false; go({ open: S.open === id ? null : id }); }
  else if (act === "pings") go({ pings: !S.pings });
  else if (act === "ping") { S.cleared.add(id); go({ tab: "bills", pings: false }); }
  else if (act === "clearpings") D.pings.items.forEach(p => S.cleared.add(p.id)), go({ pings: false });
  else if (act === "chip") {
    const c = t.agent.chips[+id];
    if (c.co) go({ co: c.co });
    else { (S.chat[t.id] ||= []).push({ from: "you", text: c.text }); render(); }
  }
});
document.addEventListener("submit", e => {
  e.preventDefault();
  const v = e.target.q.value.trim();
  if (v) { (S.chat[S.tab] ||= []).push({ from: "you", text: v }); render(); }
});
document.addEventListener("change", e => {
  if (e.target.id !== "screen") return;
  const s = D.screens[+e.target.value];
  go({ tab: s.tab, pop: s.pop || null, from: null, pings: !!s.pings, open: s.pings ? "agent" : null, co: s.co || "all" });
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && S.pop) go({ pop: null, from: null }); });

render();
