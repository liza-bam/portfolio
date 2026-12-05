// All text comes from the "Accounting staff · all her screens" board.
window.DATA = {
  product: "IES",
  org: "Acme Group",
  period: "December",
  role: "Accounting staff",
  companies: [
    { id: "all", short: "All", name: "All companies" },
    { id: "E1", short: "E1", name: "Entity 1" },
    { id: "E2", short: "E2", name: "Entity 2" },
    { id: "E3", short: "E3", name: "Entity 3" }
  ],

  screens: [
    { label: "1 Feed: AI work ready for review", tab: "feed" },
    { label: "2 Feed: a duplicate, opened", tab: "feed", pop: "dup" },
    { label: "3 Bank: review and post", tab: "bank" },
    { label: "4 Bank: a rule, from a line", tab: "bank", pop: "rule" },
    { label: "5 Bills: approve and pay", tab: "bills", pings: true },
    { label: "6 Invoices: create and remind", tab: "invoices" },
    { label: "7 Invoices: a new invoice", tab: "invoices", pop: "newinv" },
    { label: "8 Reconcile: accounts left, per company", tab: "reconcile" },
    { label: "9 Reconcile: an action, opened", tab: "reconcile", pop: "bankmsg" },
    { label: "10 Intercompany: allocate and enter", tab: "intercompany", co: "E1" }
  ],

  pings: {
    title: "Pings",
    note: "Urgent first",
    items: [
      { id: "p1", text: "Grainger bill captured from email" },
      { id: "p2", text: "Finance lead approved 2 bills" }
    ]
  },
  risks: "Risks · 1",

  tabs: [
    {
      id: "feed", label: "Feed", count: 5,
      title: "Ready for review", sub: "4 need you",
      groups: [
        { rows: [
          { id: "f1", co: "E3", title: "Fuel card · $612", meta: "Entity 3 · possible duplicate", tag: "AI · check", note: "Coded twice, Dec 3 and Dec 4, same card and amount. 91% sure.", pop: "dup", buttons: ["Keep both", "*Remove duplicate"] },
          { id: "f2", co: "E1", title: "Adobe · $59.99", meta: "Entity 1 · category", tag: "AI · check", note: "Booked to Office supplies; your rule says Software.", buttons: ["Change", "*Move to Software"] },
          { id: "f3", co: "E2", title: "Grainger · $1,240", meta: "Entity 2 · bill captured", tag: "AI · ready", note: "Read from the email forwarded on Dec 9.", buttons: ["Edit", "*Create bill"] },
          { id: "f4", co: "E2", title: "Deposit · $2,300", meta: "Entity 2 · bank match", tag: "AI · check", note: "Two invoices could match: #1031 and #1036. 58% sure.", buttons: ["Skip", "*Match"] }
        ] },
        { label: "Done quietly", rows: [
          { id: "f5", co: "all", title: "112 bank lines posted today", meta: "all companies", tag: "AI", note: "Within your limits and rules.", buttons: [] }
        ] }
      ],
      actions: {
        filters: { Urgent: 1, Soon: 2, Later: 0 },
        cards: [
          { id: "fa1", level: "Urgent", title: "Ask the bank for the statement", meta: "Urgent · Entity 3 · 2 days late", pop: "bankmsg", button: "Ask the bank" },
          { id: "fa2", level: "Soon", title: "Lock Entity 1 for December", meta: "Soon · Entity 1 · ready now", button: "Lock" },
          { id: "fa3", level: "Soon", title: "Send 3 progress bills", meta: "Soon · Entity 3 · due Friday", button: "Send" }
        ]
      },
      agent: {
        messages: [{ from: "agent", text: "Feed, all companies: 4 things need you. I posted 112 routine lines today." }],
        chips: [{ text: "What did you post today?" }, { text: "Only Entity 2", co: "E2" }]
      }
    },

    {
      id: "bank", label: "Bank", count: 14,
      title: "Bank transactions",
      headButtons: [{ text: "Rules" }, { text: "Upload statement" }],
      segments: ["For review 14", "Posted", "Excluded"],
      table: {
        cols: [
          { key: "date", label: "Date", w: "72px", narrow: "meta" },
          { key: "title", label: "Description", w: "minmax(190px, 2fr)", main: true },
          { key: "company", label: "Company", w: "minmax(80px, 1fr)", narrow: "meta" },
          { key: "category", label: "Category", w: "minmax(96px, 1fr)", narrow: "meta" },
          { key: "dimension", label: "Dimension", w: "minmax(110px, 1fr)", narrow: "meta" },
          { key: "amount", label: "Amount", w: "110px", num: true, narrow: "side" }
        ],
        rows: [
          { id: "b1", co: "E1", date: "Dec 12", title: "Bank transfer", tag: "AI · check", note: "Same amount reached Entity 3 that day.", company: "Entity 1", category: "Intercompany", dimension: "—", amount: "$4,800.00", buttons: ["*Post"] },
          { id: "b2", co: "E3", date: "Dec 12", title: "Shell #4471", tag: "AI", note: "Your rule: Shell is Fuel.", company: "Entity 3", category: "Fuel", dimension: "Field ops", amount: "$88.40", buttons: ["*Post"] },
          { id: "b3", co: "E3", date: "Dec 11", title: "Home Depot", tag: "AI · check", note: "Project from the purchase order. 84% sure.", company: "Entity 3", category: "Materials", dimension: "Riverside Clinic", amount: "$1,932.10", buttons: ["*Post"] },
          { id: "b4", co: "E1", date: "Dec 11", title: "Stripe payout", tag: "AI", note: "Matches 6 invoices.", company: "Entity 1", category: "Sales", dimension: "—", amount: "$7,415.00", buttons: ["*Post"] },
          { id: "b5", co: "E2", date: "Dec 10", title: "Uber", company: "Entity 2", category: "Travel", dimension: "Sales", amount: "$46.20", buttons: ["*Post"] }
        ]
      },
      actions: {
        filters: { Urgent: 0, Soon: 1, Later: 1 },
        cards: [
          { id: "ba1", level: "Soon", title: "Post 9 lines that follow your rules", meta: "Soon · all companies · today", button: "Post 9" },
          { id: "ba2", level: "Later", title: "Make a rule for Shell", meta: "Later · all companies · 6 lines this month", pop: "rule", button: "Make rule" }
        ]
      },
      agent: {
        messages: [{ from: "agent", text: "Bank, all companies: 14 to review; 9 follow your rules." }],
        chips: [{ text: "Why the transfer?" }, { text: "Show Entity 3 only", co: "E3" }]
      }
    },

    {
      id: "bills", label: "Bills", count: 3,
      title: "Bills",
      headNote: "Forward bills to bills@acme.ies.app",
      headButtons: [{ text: "Upload" }],
      segments: ["Needs approval 3", "To pay 4", "Paid"],
      groups: [
        { rows: [
          { id: "l1", co: "E2", title: "Grainger · $1,240", meta: "Entity 2 · due Dec 20 · waiting on you", tag: "AI · ready", note: "Matches order #552 and the receipt.", buttons: ["Reject", "*Approve"] },
          { id: "l2", co: "E3", title: "Ferguson · $8,900", meta: "Entity 3 · due Dec 18 · waiting on the finance lead", tag: "Script", script: true, note: "Reminded Dec 10; reminds again tomorrow.", buttons: [] },
          { id: "l3", co: "E1", title: "Sunbelt Rentals · $3,150", meta: "Entity 1 · due Dec 22 · waiting on the project manager", tag: "Script", script: true, note: "Reminded Dec 11.", buttons: [] }
        ] }
      ],
      actions: {
        filters: { Urgent: 1, Soon: 1, Later: 0 },
        cards: [
          { id: "la1", level: "Soon", title: "Pay 4 approved bills · $14,380", meta: "Soon · all companies · due this week", button: "Pay" },
          { id: "la2", level: "Urgent", title: "Ferguson is due in 4 days", meta: "Urgent · Entity 3 · waiting on approval", button: "See" }
        ]
      },
      agent: {
        messages: [{ from: "agent", text: "Bills, all companies: 1 waits on you, 2 on others, 4 ready to pay." }],
        chips: [{ text: "What is due this week?" }]
      }
    },

    {
      id: "invoices", label: "Invoices", count: 2,
      title: "Invoices",
      headButtons: [{ text: "New invoice", primary: true, pop: "newinv" }],
      segments: ["Overdue 2", "Open 7", "Drafts 3", "Paid"],
      groups: [
        { rows: [
          { id: "i1", co: "E3", title: "#1043 · Riverside Clinic · $48,000", meta: "Entity 3 · 12 days overdue", tag: "AI · ready", note: "Reminder drafted. They opened the invoice on Dec 2.", buttons: ["*Send reminder"] },
          { id: "i2", co: "E1", title: "#1039 · Harbor Lofts · $6,400", meta: "Entity 1 · 5 days overdue", tag: "AI · ready", note: "Reminder drafted; they usually pay after one.", buttons: ["*Send reminder"] }
        ] },
        { label: "Drafts", rows: [
          { id: "i3", co: "E3", title: "Progress bill · Riverside Clinic · $48,000", meta: "Entity 3 · from the project manager", tag: "AI · ready", note: "Drafted from 62% complete.", pop: "newinv", buttons: ["Edit", "*Send"] }
        ] }
      ],
      actions: {
        filters: { Urgent: 0, Soon: 2, Later: 0 },
        cards: [
          { id: "ia1", level: "Soon", title: "Send 2 reminders", meta: "Soon · Entities 1 and 3 · overdue", button: "Send" },
          { id: "ia2", level: "Soon", title: "Send 3 progress bills", meta: "Soon · Entity 3 · due Friday", pop: "newinv", button: "Send" }
        ]
      },
      agent: {
        messages: [{ from: "agent", text: "Invoices, all companies: 2 overdue, $54,400. Reminders are drafted." }],
        chips: [{ text: "Who pays late most?" }]
      }
    },

    {
      id: "reconcile", label: "Reconcile", count: 5,
      title: "Reconcile · December", sub: "5 left",
      tables: [
        { co: "E1", label: "Entity 1", rows: [
          { id: "r1", title: "Operating ·1102", tag: "AI · ready", note: "All 212 lines matched.", statement: "$218,400", books: "$218,400", difference: "$0", buttons: ["*Reconcile"] },
          { id: "r2", title: "Credit card ·7731", tag: "AI · ready", note: "All lines matched.", statement: "$9,120", books: "$9,120", difference: "$0", buttons: ["*Reconcile"] }
        ] },
        { co: "E2", label: "Entity 2", rows: [
          { id: "r3", title: "Operating ·4410", tag: "AI · check", note: "One deposit; two invoices could match.", statement: "$96,300", books: "$94,000", difference: "$2,300", buttons: ["*Match"] }
        ] },
        { co: "E3", label: "Entity 3", rows: [
          { id: "r4", title: "Operating ·5520", tag: "waiting", script: true, note: "No statement yet.", statement: "waiting", books: "$141,780", difference: "—", buttons: [] },
          { id: "r5", title: "Payroll ·5521", tag: "AI · ready", note: "All lines matched.", statement: "$40,000", books: "$40,000", difference: "$0", buttons: ["*Reconcile"] }
        ] }
      ],
      tableCols: [
        { key: "title", label: "Account", w: "minmax(220px, 2fr)", main: true },
        { key: "statement", label: "Statement", w: "minmax(100px, 1fr)", num: true, narrow: "label" },
        { key: "books", label: "Books", w: "minmax(100px, 1fr)", num: true, narrow: "label" },
        { key: "difference", label: "Difference", w: "minmax(100px, 1fr)", num: true, narrow: "label" }
      ],
      actions: {
        filters: { Urgent: 1, Soon: 1, Later: 0 },
        cards: [
          { id: "ra1", level: "Urgent", title: "Ask the bank for the statement", meta: "Urgent · Entity 3 · 2 days late", pop: "bankmsg", button: "Ask the bank" },
          { id: "ra2", level: "Soon", title: "Lock Entity 1 for December", meta: "Soon · Entity 1 · after 2 reconciles", button: "Lock" }
        ]
      },
      agent: {
        messages: [
          { from: "agent", text: "Reconcile, all companies: 5 accounts left; 3 are ready." },
          { from: "you", text: "What blocks Entity 3?" },
          { from: "agent", text: "Only its bank statement, 2 days late. I can ask the bank." }
        ],
        chips: [{ text: "Lock what is ready" }]
      }
    },

    {
      id: "intercompany", label: "Intercompany", count: 1,
      title: "Intercompany", fixedSub: "Entity 1 · parent", noFilter: true,
      headButtons: [{ text: "New entry" }],
      groups: [
        { label: "Allocate an expense", rows: [
          { id: "c1", title: "Insurance · $12,000", meta: "paid by Entity 1", tag: "AI · ready", note: "Same split as last quarter, by headcount.", buttons: ["Change split", "*Create entries"],
            split: { cols: ["Company", "Share", "Amount"], rows: [["Entity 1", "40%", "$4,800"], ["Entity 2", "35%", "$4,200"], ["Entity 3", "25%", "$3,000"]] } }
        ] },
        { label: "Entries · December", rows: [
          { id: "c2", title: "Entity 1 and Entity 3 · $4,800", meta: "transfer, Dec 12", tag: "AI · ready", note: "Nets to zero.", buttons: ["*Approve"] },
          { id: "c3", title: "Entity 2 and Entity 3 · $12,120", meta: "", tag: "Script", script: true, note: "Off by $120; sent to the outside accountant.", buttons: [] }
        ] }
      ],
      actions: {
        filters: { Urgent: 0, Soon: 1, Later: 0 },
        cards: [
          { id: "ca1", level: "Soon", title: "Create December allocations", meta: "Soon · Entity 1 · before the close", button: "Create" }
        ]
      },
      agent: {
        messages: [{ from: "agent", text: "Intercompany, Entity 1: one allocation to make, one pair with the outside accountant." }],
        chips: [{ text: "Show last quarter’s split" }]
      }
    }
  ],

  // Pop-ups. Fields with "input" are editable; "*" marks the main button.
  pops: {
    dup: {
      title: "Fuel card · $612 · Entity 3", done: "f1",
      fields: [
        { label: "Line 1", text: "Dec 3 · Shell #4471 · $612.00 · Fuel" },
        { label: "Line 2", text: "Dec 4 · Shell #4471 · $612.00 · Fuel" },
        { label: "Card", text: "Visa ending 2208, same on both" },
        { label: "Bank feed", text: "Shows one charge, Dec 3" },
        { label: "Suggested", text: "Remove the Dec 4 line", tag: "AI · check", after: "91% sure" }
      ],
      buttons: ["Close", "Keep both", "*Remove duplicate"]
    },
    rule: {
      title: "New bank rule", done: "ba2",
      fields: [
        { label: "When description has", input: "SHELL" },
        { label: "Category", input: "Fuel" },
        { label: "Dimension", input: "Department: Field ops" },
        { label: "Companies", input: "All companies" },
        { label: "Also apply to", text: "6 lines this month", tag: "AI", after: "found them" }
      ],
      buttons: ["Cancel", "*Save rule"]
    },
    newinv: {
      title: "New invoice", done: "i3",
      fields: [
        { label: "Customer", input: "Riverside Clinic" },
        { label: "Company", input: "Entity 3" },
        { label: "Lines", lines: ["Progress billing, 62% complete · $45,200", "Change order #14 · $2,800"] },
        { label: "Due", input: "Jan 4 · net 30" },
        { label: "Total", strong: "$48,000", tag: "AI", after: "from the progress bill" }
      ],
      buttons: ["Cancel", "Save draft", "*Send"]
    },
    bankmsg: {
      title: "Ask the bank for the statement", done: "ra1",
      fields: [
        { label: "To", text: "Pacific Bank, business support" },
        { label: "Company", text: "Entity 3 · Operating ·5520" },
        { label: "Message", area: "Hello, the December statement for account ·5520 has not reached our feed. Could you resend it? Thank you." },
        { label: "Drafted by", tag: "AI", after: "from the missing statement" }
      ],
      buttons: ["Archive", "Edit", "*Send"]
    }
  }
};
