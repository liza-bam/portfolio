// Shows the board's screens one at a time and opens its pop-ups where the board opens them.
const DEVS = [["phone", "Phone", 390], ["tablet", "Tablet", 834], ["small", "Small display", 1200], ["desktop", "Desktop", 1440]];
// Each person: name, first tab, and the screens the board shows for them
const PEOPLE = {
  staff: ["Accounting staff", "feed"], lead: ["Finance lead", "close"], pm: ["Project manager", "jobs"], oa: ["Outside accountant", "close"]
};
const SCREENS = {
  lead: [
    ["1 Close: all companies", "close"], ["2 Close: the board report", "close", "board"], ["3 AI review", "ai-review"],
    ["4 AI review: where an entry came from", "ai-review", "src"], ["5 Reports: cash and consolidated P&L", "reports"],
    ["6 Reports: sync to a spreadsheet", "reports", "sync"], ["7 Scorecard", "scorecard"], ["8 Scorecard: the biggest variance", "scorecard", "var"],
    ["9 Budgets and forecasts", "budgets"], ["10 Bills: approve and release", "bills"], ["11 Bills: release payments", "bills", "release"],
    ["12 Setup: chart of accounts and access", "setup"], ["13 Setup: one role's access", "setup", "access"]
  ],
  pm: [
    ["1 Jobs: at risk first", "jobs"], ["2 Jobs: suggestions for a job at risk", "jobs", "sugg"], ["3 Jobs: a new project", "jobs", "newjob"],
    ["4 Budget: Riverside Clinic", "budget"], ["5 Change orders", "change-orders"], ["6 Purchase orders", "purchase-orders"],
    ["7 Time", "time"], ["8 Billing: progress bills", "billing"], ["9 Billing: an AIA progress bill", "billing", "aia"],
    ["10 Work in progress", "wip"], ["11 Project reports", "reports"]
  ],
  oa: [
    ["1 Close: all clients", "close"], ["2 Close: access to a client's books", "close", "access"], ["3 Close: refer a client", "close", "refer"],
    ["4 Bank: review and reconcile", "bank"], ["5 Intercompany and eliminations", "intercompany"], ["6 Reports: consolidated and KPIs", "reports"],
    ["7 Reports: a management report", "reports", "mgmt"], ["8 Cleanup: vendors and dimensions", "cleanup"],
    ["9 Setup: chart of accounts and team", "setup"], ["10 Setup: invite firm staff", "setup", "invite"]
  ],
  staff: [
  ["1 Feed: AI work ready for review", "feed"], ["2 Feed: a duplicate, opened", "feed", "dup"],
  ["3 Bank: review and post", "bank"], ["4 Bank: a rule, from a line", "bank", "rule"],
  ["5 Bills: approve and pay", "bills", "pings"], ["6 Invoices: create and remind", "invoices"],
  ["7 Invoices: a new invoice", "invoices", "newinv"], ["8 Reconcile: accounts left, per company", "reconcile"],
  ["9 Reconcile: an action, opened", "reconcile", "bankmsg"], ["10 Intercompany: allocate and enter", "intercompany"]
  ]
};
const q = new URLSearchParams(location.search);
const fit = DEVS.filter(d => d[2] <= innerWidth - 32).pop() || DEVS[0];
const who = PEOPLE[q.get("who")] ? q.get("who") : "staff";
const S = { who, dev: q.get("dev") || fit[0], tab: q.get("tab") || PEOPLE[who][1], pop: q.get("pop"), co: null, hide: {}, open: null, min: null };
const width = () => DEVS.find(d => d[0] === S.dev)[2];
// Below 1000 the agent opens over the page; below 768 so do the actions
const drawer = col => width() < (col === "wg" ? 1000 : 768);
// Actions minimize to a strip: on their own below 1000, and when Hide is clicked
const wmMin = () => S.min ?? width() < 1000;
if (!DEVS.some(d => d[0] === S.dev)) S.dev = fit[0];

const tpl = id => document.getElementById(id).innerHTML;
// Template ids: the accounting staff's have no prefix, the others start with the person
const key = n => S.who === "staff" ? n : S.who + "-" + n;
const text = el => el.firstChild.textContent.trim();

function render() {
  const site = document.getElementById("site");
  site.style.width = width() + "px";
  site.innerHTML = `<div class="fr">${tpl("s-" + key(S.tab))}${S.pop ? tpl("p-" + key(S.pop)) : ""}</div>`;
  const fr = site.firstChild;
  // Each side column's contents in one box, so a drawer can keep them in view
  fr.querySelectorAll(".wm, .wg").forEach(c => { const d = document.createElement("div"); d.className = "dr"; d.append(...c.childNodes); c.append(d); });
  fr.querySelector(".wm").insertAdjacentHTML("afterbegin", '<div class="strip">Actions</div>');
  if (width() >= 768 && wmMin()) fr.classList.add("min-wm");
  if (width() >= 768 && width() < 1000 && !wmMin()) fr.classList.add("open-wm");
  fr.classList.toggle("no-wg", !!S.hide.wg);
  if (S.open && !drawer(S.open)) S.open = null;
  if (S.open) fr.classList.add("open-" + S.open);
  // Hidden columns come back from the top bar
  fr.querySelector(".wt").insertAdjacentHTML("beforeend",
    '<span class="b launch wm-l">Actions</span><span class="b launch wg-l">Agent</span>');
  // Rail of companies, jobs or clients: the board's own pick until another is clicked
  const rail = [...fr.querySelectorAll(".wr div")];
  const full = d => d.dataset.name ?? (d.textContent === "All" ? "" : "Entity " + d.textContent.slice(1));
  if (S.co) {
    const d = rail.find(d => d.textContent === S.co);
    rail.forEach(r => r.className = r === d ? "on" : "");
    const name = d ? full(d) : "";
    fr.querySelector(".cx").innerHTML = d?.dataset.cx ?? ["Acme Group", name, "December"].filter(Boolean).join(" · ");
    if (S.tab !== "intercompany") filter(fr, name, rail.map(full).filter(Boolean));
  }
  // Column names for stacked table rows
  fr.querySelectorAll("table.wtab").forEach(t => {
    const th = [...t.querySelectorAll("th")].map(h => h.textContent);
    t.querySelectorAll("tr").forEach(r => [...r.children].forEach((c, i) => { if (c.tagName === "TD" && th[i]) c.dataset.label = th[i]; }));
  });
  // Tabs: keep the open one in view and show which side has more
  const tb = fr.querySelector(".wtb"), on = tb.querySelector(".on");
  tb.scrollLeft = on.offsetLeft - tb.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2;
  const fade = () => {
    tb.classList.toggle("more-l", tb.scrollLeft > 2);
    tb.classList.toggle("more-r", tb.scrollLeft + tb.clientWidth < tb.scrollWidth - 2);
  };
  tb.addEventListener("scroll", fade, { passive: true });
  fade();
  preview();
}

// Shows only the lines of one company, job or client: names are all the rail's picks
function filter(fr, name, names) {
  if (!name) return;
  const other = t => names.some(n => t.includes(n)) && !t.includes(name);
  fr.querySelectorAll(".ws .wl").forEach(l => { if (other(l.querySelector(".t").textContent)) l.hidden = true; });
  fr.querySelectorAll(".ws table.wtab tr").forEach(r => {
    const cells = [...r.children].map(c => c.textContent);
    if (r.querySelector("td") && cells.some(c => names.includes(c)) && !cells.includes(name)) r.hidden = true;
  });
  fr.querySelectorAll(".ws .grp").forEach(g => {
    if (names.includes(g.textContent) && g.textContent !== name) { g.hidden = true; g.nextElementSibling.hidden = true; }
  });
}

function preview() {
  const list = SCREENS[S.who];
  const i = list.findIndex(s => s[1] === S.tab && (s[2] || null) === (S.pop || null));
  document.getElementById("preview").innerHTML = `<label for="who">Person</label>
    <select id="who">${Object.entries(PEOPLE).map(([k, p]) => `<option value="${k}"${k === S.who ? " selected" : ""}>${p[0]}</option>`).join("")}</select>
    <label for="screen">Screen</label>
    <select id="screen">${i < 0 ? "<option selected>Your clicks</option>" : ""}${list.map((s, k) => `<option value="${k}"${k === i ? " selected" : ""}>${s[0]}</option>`).join("")}</select>
    ${DEVS.map(d => `<button type="button" data-dev="${d[0]}" aria-pressed="${d[0] === S.dev}">${d[1]} ${d[2]}</button>`).join("")}`;
  const u = new URLSearchParams({ tab: S.tab, dev: S.dev });
  if (S.who !== "staff") u.set("who", S.who);
  if (S.pop) u.set("pop", S.pop);
  history.replaceState(null, "", "?" + u);
}

// Which pop-up a click opens, as on the board
function popFor(el) {
  if (el.dataset.pop) return el.dataset.pop;
  const label = el.textContent.trim();
  const card = el.closest(".cd2"), line = el.closest(".wl");
  const title = (card || line)?.querySelector("b")?.textContent || "";
  if (line && title.startsWith("Fuel card") && label === "Open") return "dup";
  if (card && title === "Make a rule for Shell") return "rule";
  if (card && title === "Ask the bank for the statement") return "bankmsg";
  if (label === "New invoice") return "newinv";
  if (line && title.startsWith("Progress bill") && (label === "Open" || label === "Edit")) return "newinv";
  if (card && title === "Send 3 progress bills" && label === "Open") return "newinv";
  return null;
}

const go = p => { Object.assign(S, p); render(); };
document.addEventListener("click", e => {
  const dev = e.target.closest("[data-dev]");
  if (dev) return go({ dev: dev.dataset.dev });
  const el = e.target.closest(".wtb span, .wr div, .pl span, .hd .sm, .dim, .b, .strip");
  if (!el || !el.closest(".fr")) return;
  if (el.matches(".wtb span")) return go({ tab: text(el).toLowerCase().replace(/ /g, "-"), pop: null });
  if (el.matches(".wr div")) return go({ co: el.textContent });
  if (el.matches(".dim")) return go({ pop: null });
  if (el.matches(".pl span")) return el.textContent.startsWith("Pings") && go({ pop: S.pop === "pings" ? null : "pings" });
  if (el.matches(".strip")) { S.min = false; if (width() < 1000) S.open = null; return render(); }
  if (el.matches(".launch")) {
    const col = el.classList.contains("wm-l") ? "wm" : "wg";
    if (drawer(col)) S.open = S.open === col ? null : col; else S.hide[col] = false;
    if (S.open === "wg" && width() < 1000) S.min = true;   // one panel open at a time
    return render();
  }
  if (el.closest(".hd") && el.textContent === "Hide") {
    const col = el.closest(".wm") ? "wm" : "wg";
    if (drawer(col)) S.open = null; else if (col === "wm") S.min = true; else S.hide.wg = true;
    return render();
  }
  if (el.closest(".pop")) return el.textContent.trim() === "Edit" ? null : go({ pop: null });
  const p = popFor(el);
  if (p) go({ pop: p });
});
document.addEventListener("change", e => {
  if (e.target.id === "who") return go({ who: e.target.value, tab: PEOPLE[e.target.value][1], pop: null, co: null });
  if (e.target.id !== "screen") return;
  const s = SCREENS[S.who][+e.target.value];
  go({ tab: s[1], pop: s[2] || null });
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && S.pop) go({ pop: null }); });
render();
