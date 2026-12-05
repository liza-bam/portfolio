// All text comes from the "Accounting staff · all her screens" board.
window.DATA = {
  product: "IES",
  org: "Acme Group",
  period: "December",
  role: "Accounting staff",
  companies: [
    { id: "all", short: "All", name: "All companies", mark: "domain" },
    { id: "E1", short: "Caterpillar", name: "Caterpillar", mark: "caterpillar" },
    { id: "E2", short: "John Deere", name: "John Deere", mark: "johndeere" },
    { id: "E3", short: "Husqvarna", name: "Husqvarna", mark: "husqvarna" }
  ],

  screens: [
    { label: "1 Feed: AI work ready for review", tab: "feed" },
    { label: "2 Feed: a duplicate, opened", tab: "feed", pop: "dup" },
    { label: "3 Bank: review and post", tab: "bank" },
    { label: "3a Bank: a line, opened", tab: "bank", pop: "line:b3" },
    { label: "3b Bank: rules", tab: "bank", pop: "rules" },
    { label: "3c Bank: receipts", tab: "bank", seg: 3 },
    { label: "4 Bank: a rule, from a line", tab: "bank", pop: "rule" },
    { label: "5 Bills: approve and pay", tab: "bills", pings: true },
    { label: "5a Bills: a bill, opened", tab: "bills", pop: "bill:l1" },
    { label: "5b Bills: to pay", tab: "bills", seg: 1 },
    { label: "5c Bills: pay a bill", tab: "bills", seg: 1, pop: "pay:lp1" },
    { label: "5d Bills: payments", tab: "bills", seg: 2 },
    { label: "6 Invoices: create and remind", tab: "invoices" },
    { label: "7 Invoices: a new invoice", tab: "invoices", pop: "newinv" },
    { label: "7a Invoices: record a payment", tab: "invoices", pop: "payment:i1" },
    { label: "7b Invoices: payments received", tab: "invoices", seg: 3 },
    { label: "8 Reconcile: accounts left, per company", tab: "reconcile" },
    { label: "8a Reconcile: an account, opened", tab: "reconcile", pop: "recon:r3" },
    { label: "9 Reconcile: an action, opened", tab: "reconcile", pop: "bankmsg" },
    { label: "10 Intercompany: allocate and enter", tab: "intercompany", co: "E1" },
    { label: "10a Intercompany: an entry that failed, opened", tab: "intercompany", co: "E1", pop: "entry:c4" },
    { label: "11 Reports", tab: "feed", pop: "reports" }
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
      id: "feed", label: "Feed", count: 6,
      title: "Ready for review", sub: "5 need you",
      groups: [
        { rows: [
          { id: "f1", mark: "local_gas_station", co: "E3", title: "Fuel card · $612", meta: "Husqvarna · possible duplicate · Accounting AI", tag: "AI · check", note: "Coded twice, Dec 3 and Dec 4, same card and amount. 91% sure.", pop: "dup", buttons: ["Keep both", "*Remove duplicate"] },
          { id: "f2", mark: "adobe", co: "E1", title: "Adobe · $59.99", meta: "Caterpillar · category · Accounting AI", tag: "AI · check", note: "Booked to Office supplies; your rule says Software.", buttons: ["Change", "*Move to Software"] },
          { id: "f3", mark: "handyman", co: "E2", title: "Grainger · $1,240", meta: "John Deere · bill captured · Accounting AI", tag: "AI · ready", note: "Read from the email forwarded on Dec 9.", buttons: ["Edit", "*Create bill"] },
          { id: "f4", mark: "savings", co: "E2", title: "Deposit · $2,300", meta: "John Deere · bank match · Payments AI", tag: "AI · check", note: "Two invoices could match: #1031 and #1036. 58% sure.", buttons: ["Skip", "*Match"] },
          { id: "f6", mark: "sell", co: "E3", title: "3 lines missing a dimension", meta: "Husqvarna · dimension · Accounting AI", tag: "AI · check", note: "Suggested from the purchase orders: Riverside Clinic. 80% sure.", buttons: ["Review", "*Confirm 3"] }
        ] },
        { label: "Done automatically", rows: [
          { id: "f5", mark: "account_balance", co: "all", title: "112 bank lines posted today", meta: "all companies", tag: "AI", note: "Within your limits and rules.", buttons: [] }
        ] }
      ],
      actions: {
        filters: { Urgent: 1, Soon: 2, Later: 0 },
        cards: [
          { id: "fa1", level: "Urgent", title: "Ask the bank for the statement", meta: "Urgent · Husqvarna · 2 days late · assigned to you", pop: "bankmsg", button: "Ask the bank" },
          { id: "fa2", level: "Soon", title: "Lock Caterpillar for December", meta: "Soon · Caterpillar · ready now · assigned to you", button: "Lock" },
          { id: "fa3", level: "Soon", title: "Send 3 progress bills", meta: "Soon · Husqvarna · due Friday · assigned to you", button: "Send" }
        ]
      },
      agent: {
        messages: [{ from: "agent", text: "Feed, all companies: 5 things need you. I posted 112 routine lines today." }],
        chips: [{ text: "What did you post today?" }, { text: "Only John Deere", co: "E2" }]
      }
    },

    {
      id: "bank", label: "Bank", count: 14,
      title: "Bank transactions",
      headButtons: [{ text: "Rules", pop: "rules" }, { text: "Upload statement" }],
      segments: ["For review 14", "Posted", "Excluded", "Receipts 2"],
      // Accounts: each card is an account's bank balance and its lines to review; picking one filters the lines
      accounts: [
        { id: "Operating ·1102", co: "E1", mark: "account_balance", balance: "$218,400" },
        { id: "Credit card ·7731", co: "E1", mark: "credit_card", balance: "$9,120" },
        { id: "Operating ·4410", co: "E2", mark: "account_balance", balance: "$96,300" },
        { id: "Operating ·5520", co: "E3", mark: "account_balance", balance: "$141,780" },
        { id: "Payroll ·5521", co: "E3", mark: "payments", balance: "$40,000" }
      ],
      // Receipts: forwarded or uploaded, then matched to a bank line
      views: { 3: { note: "Forward receipts to receipts@acme.ies.app", button: "Upload", groups: [
        { rows: [
          { id: "rc1", mark: "construction", co: "E3", title: "Home Depot receipt · $1,932.10", meta: "Husqvarna · Dec 11 · for review", tag: "AI · ready", note: "Matches the Home Depot line of Dec 11.", buttons: ["*Match"] }
        ] },
        { label: "Reviewed", rows: [
          { id: "rc2", mark: "handyman", co: "E2", title: "Grainger receipt · $1,240", meta: "John Deere · Dec 9 · reviewed", tag: "AI", note: "Matched to the Grainger bill.", buttons: [] }
        ] }
      ] } },
      table: {
        cols: [
          { key: "date", label: "Date", w: "52px", narrow: "meta" },
          { key: "title", label: "Description", w: "minmax(140px, 2fr)", main: true },
          { key: "company", label: "Company", w: "minmax(64px, 1fr)", narrow: "meta" },
          { key: "account", label: "Account", w: "minmax(96px, 1fr)", narrow: "meta" },
          { key: "category", label: "Category", w: "minmax(88px, 1fr)", narrow: "meta" },
          { key: "dimension", label: "Dimension", w: "minmax(96px, 1fr)", narrow: "meta" },
          { key: "amount", label: "Amount", w: "92px", num: true, narrow: "side" }
        ],
        rows: [
          { id: "b1", mark: "swap_horiz", co: "E1", date: "Dec 12", title: "Bank transfer", tag: "AI · check", note: "Same amount reached Husqvarna that day.", company: "Caterpillar", category: "Intercompany", dimension: "—", amount: "$4,800.00", account: "Operating ·1102", source: "Bank", payee: "—", past: "Nov 12 · $4,800.00 · Intercompany", buttons: ["*Post"] },
          { id: "b2", mark: "shell", co: "E3", date: "Dec 12", title: "Shell #4471", tag: "AI", note: "Your rule: Shell is Fuel.", company: "Husqvarna", category: "Fuel", dimension: "Field ops", amount: "$88.40", account: "Operating ·5520", source: "Bank", payee: "Shell", past: "6 lines this month, all Fuel", buttons: ["*Post"] },
          { id: "b3", mark: "construction", co: "E3", date: "Dec 11", title: "Home Depot", tag: "AI · check", note: "Project from the purchase order. 84% sure.", company: "Husqvarna", category: "Materials", dimension: "Riverside Clinic", amount: "$1,932.10", account: "Operating ·5520", source: "Bank", payee: "Home Depot", past: "Nov 14 · $1,210.40 · Materials · Riverside Clinic", receipt: "Home Depot receipt, for review", buttons: ["*Post"] },
          { id: "b4", mark: "stripe", co: "E1", date: "Dec 11", title: "Stripe payout", tag: "AI", note: "Matches 6 invoices.", company: "Caterpillar", category: "Sales", dimension: "—", amount: "$7,415.00", account: "Operating ·1102", source: "Stripe", payee: "—", past: "Nov 11 · $6,980.00 · Sales", buttons: ["*Post"] },
          { id: "b5", mark: "uber", co: "E2", date: "Dec 10", title: "Uber", company: "John Deere", category: "Travel", dimension: "Sales", amount: "$46.20", account: "Operating ·4410", source: "Bank", payee: "Uber", past: "Nov 20 · $38.10 · Travel", buttons: ["*Post"] }
        ]
      },
      actions: {
        filters: { Urgent: 0, Soon: 1, Later: 2 },
        cards: [
          { id: "ba1", level: "Soon", title: "Post 9 lines that follow your rules", meta: "Soon · all companies · today · assigned to you", button: "Post 9" },
          { id: "ba2", level: "Later", title: "Make a rule for Shell", meta: "Later · all companies · 6 lines this month · assigned to you", pop: "rule", button: "Make rule" },
          { id: "ba3", level: "Later", title: "Ask for the Uber receipt", meta: "Later · John Deere · $46.20, no receipt yet · assigned to you", button: "Ask" }
        ]
      },
      agent: {
        messages: [{ from: "agent", text: "Bank, all companies: 14 to review; 9 follow your rules." }],
        chips: [{ text: "Why the transfer?" }, { text: "Show Husqvarna only", co: "E3" }]
      }
    },

    {
      id: "bills", label: "Bills", count: 3,
      title: "Bills",
      headNote: "Forward bills to bills@acme.ies.app",
      headButtons: [{ text: "Upload" }],
      segments: ["Needs approval 3", "To pay 4", "Paid"],
      // To pay: approved bills, each paid from an account by ACH or check; Paid: payments on their way and done
      views: {
        1: { note: "Approved bills, due soonest first", groups: [{ rows: [
          { id: "lp1", mark: "construction", co: "E1", title: "United Rentals · $6,200", meta: "Caterpillar · due Dec 16 · approved", buttons: ["*Pay"] },
          { id: "lp2", mark: "handyman", co: "E2", title: "Fastenal · $1,480", meta: "John Deere · due Dec 17 · approved", buttons: ["*Pay"] },
          { id: "lp3", mark: "handyman", co: "E3", title: "Grainger · $2,950", meta: "Husqvarna · due Dec 19 · approved", buttons: ["*Pay"] },
          { id: "lp4", mark: "construction", co: "E1", title: "Cintas · $3,750", meta: "Caterpillar · due Dec 19 · approved", buttons: ["*Pay"] }
        ] }] },
        2: { note: "Payments, newest first", groups: [
          { label: "Scheduled", rows: [{ id: "lq1", mark: "payments", co: "E2", title: "Home Depot · $860", meta: "John Deere · ACH, standard · Dec 15 · waiting on the finance lead to release", tag: "waiting", script: true, note: "From Operating ·4410.", buttons: ["Cancel"] }] },
          { label: "In transit", rows: [{ id: "lq2", mark: "payments", co: "E1", title: "Ferrellgas · $1,120", meta: "Caterpillar · ACH, instant · sent Dec 12 · arrives today", tag: "AI", note: "From Operating ·1102.", buttons: [] }] },
          { label: "Paid", rows: [{ id: "lq3", mark: "payments", co: "E3", title: "Shell Fleet · $2,410", meta: "Husqvarna · check · paid Dec 9", tag: "AI", note: "From Operating ·5520; matched to the bank line of Dec 9.", buttons: [] }] }
        ] }
      },
      groups: [
        { rows: [
          { id: "l1", mark: "handyman", co: "E2", title: "Grainger · $1,240", meta: "John Deere · due Dec 20 · waiting on you", number: "G-7712", came: "By email, Dec 9", alloc: "John Deere only", tag: "AI · ready", note: "Matches order #552 and the receipt.", buttons: ["Reject", "*Approve"] },
          { id: "l2", mark: "plumbing", co: "E3", title: "Ferguson · $8,900", meta: "Husqvarna · due Dec 18 · waiting on the finance lead", number: "F-30418", came: "Uploaded, Dec 6", alloc: "Husqvarna only", tag: "Script", script: true, note: "Reminded Dec 10; reminds again tomorrow.", buttons: [] },
          { id: "l3", mark: "construction", co: "E1", title: "Sunbelt Rentals · $3,150", meta: "Caterpillar · due Dec 22 · waiting on the project manager", number: "SR-2291", came: "By email, Dec 8", alloc: "Caterpillar 60%, John Deere 40%", repeats: true, tag: "Script", script: true, note: "Reminded Dec 11.", buttons: [] }
        ] }
      ],
      actions: {
        filters: { Urgent: 1, Soon: 1, Later: 0 },
        cards: [
          { id: "la1", level: "Soon", title: "Pay 4 approved bills · $14,380", meta: "Soon · all companies · due this week · assigned to you", button: "Pay" },
          { id: "la2", level: "Urgent", title: "Ferguson is due in 4 days", meta: "Urgent · Husqvarna · waiting on approval · assigned to you", button: "See" }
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
      // Paid: payments received, each against an invoice and matched to its bank line
      views: { 3: { note: "Payments received, newest first", groups: [{ rows: [
        { id: "ip1", mark: "apartment", co: "E1", title: "#1028 · Harbor Lofts · $6,400", meta: "Caterpillar · ACH · paid Dec 9", tag: "AI", note: "Matched to the deposit of Dec 9.", buttons: [] },
        { id: "ip2", mark: "local_hospital", co: "E3", title: "#1021 · Riverside Clinic · $12,500", meta: "Husqvarna · check · paid Dec 4", tag: "AI", note: "Matched to the deposit of Dec 5.", buttons: [] }
      ] }] } },
      groups: [
        { rows: [
          { id: "i1", mark: "local_hospital", co: "E3", title: "#1043 · Riverside Clinic · $48,000", meta: "Husqvarna · 12 days overdue", tag: "AI · ready", note: "Reminder drafted. They opened the invoice on Dec 2.", buttons: ["Record payment", "*Send reminder"] },
          { id: "i2", mark: "apartment", co: "E1", title: "#1039 · Harbor Lofts · $6,400", meta: "Caterpillar · 5 days overdue", tag: "AI · ready", note: "Reminder drafted; they usually pay after one.", buttons: ["Record payment", "*Send reminder"] }
        ] },
        { label: "Drafts", rows: [
          { id: "i3", mark: "local_hospital", co: "E3", title: "Progress bill · Riverside Clinic · $48,000", meta: "Husqvarna · from the project manager", tag: "AI · ready", note: "Drafted from 62% complete.", pop: "newinv", buttons: ["Edit", "*Send"] }
        ] }
      ],
      actions: {
        filters: { Urgent: 0, Soon: 2, Later: 0 },
        cards: [
          { id: "ia1", level: "Soon", title: "Send 2 reminders", meta: "Soon · Caterpillar and Husqvarna · overdue · assigned to you", button: "Send" },
          { id: "ia2", level: "Soon", title: "Send 3 progress bills", meta: "Soon · Husqvarna · due Friday · assigned to you", pop: "newinv", button: "Send" }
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
        { co: "E1", label: "Caterpillar", rows: [
          { id: "r1", mark: "account_balance", title: "Operating ·1102", tag: "AI · ready", note: "All 212 lines matched.", statement: "$218,400", books: "$218,400", difference: "$0", buttons: ["*Reconcile"],
            begin: "$203,950", file: "December statement", lines: [["Dec 12", "Bank transfer", "-$4,800.00", true], ["Dec 11", "Stripe payout", "$7,415.00", true], ["Dec 9", "Deposit", "$6,400.00", true]], more: "and 209 more, all cleared", past: ["November · reconciled Dec 3", "October · reconciled Nov 4"] },
          { id: "r2", mark: "credit_card", title: "Credit card ·7731", tag: "AI · ready", note: "All lines matched.", statement: "$9,120", books: "$9,120", difference: "$0", buttons: ["*Reconcile"],
            begin: "$7,880", file: "December statement", lines: [["Dec 10", "Adobe", "$59.99", true], ["Dec 6", "Card payment", "-$4,200.00", true]], more: "and 31 more, all cleared", past: ["November · reconciled Dec 2"] }
        ] },
        { co: "E2", label: "John Deere", rows: [
          { id: "r3", mark: "account_balance", title: "Operating ·4410", tag: "AI · check", note: "One deposit; two invoices could match.", statement: "$96,300", books: "$94,000", difference: "$2,300", buttons: ["*Match"],
            begin: "$91,700", file: "December statement", lines: [["Dec 10", "Deposit", "$2,300.00", false], ["Dec 10", "Uber", "-$46.20", true], ["Dec 9", "Grainger", "-$1,240.00", true]], more: "and 84 more, all cleared", past: ["November · reconciled Dec 4"] }
        ] },
        { co: "E3", label: "Husqvarna", rows: [
          { id: "r4", mark: "account_balance", title: "Operating ·5520", tag: "waiting", script: true, note: "No statement yet.", statement: "waiting", books: "$141,780", difference: "—", buttons: [],
            begin: "$133,420", file: null, lines: [["Dec 12", "Shell #4471", "-$88.40", false], ["Dec 11", "Home Depot", "-$1,932.10", false]], more: "and 96 more, waiting for the statement", past: ["November · reconciled Dec 5"] },
          { id: "r5", mark: "payments", title: "Payroll ·5521", tag: "AI · ready", note: "All lines matched.", statement: "$40,000", books: "$40,000", difference: "$0", buttons: ["*Reconcile"],
            begin: "$40,000", file: "December statement", lines: [["Dec 1", "Payroll", "-$38,600.00", true], ["Dec 1", "Transfer in", "$38,600.00", true]], more: "", past: ["November · reconciled Dec 1"] }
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
          { id: "ra1", level: "Urgent", title: "Ask the bank for the statement", meta: "Urgent · Husqvarna · 2 days late · assigned to you", pop: "bankmsg", button: "Ask the bank" },
          { id: "ra2", level: "Soon", title: "Lock Caterpillar for December", meta: "Soon · Caterpillar · after 2 reconciles · assigned to you", button: "Lock" }
        ]
      },
      agent: {
        messages: [
          { from: "agent", text: "Reconcile, all companies: 5 accounts left; 3 are ready." },
          { from: "you", text: "What blocks Husqvarna?" },
          { from: "agent", text: "Only its bank statement, 2 days late. I can ask the bank." }
        ],
        chips: [{ text: "Lock what is ready" }]
      }
    },

    {
      id: "intercompany", label: "Intercompany", count: 1,
      title: "Intercompany", fixedSub: "Caterpillar · parent", noFilter: true,
      headButtons: [{ text: "New entry" }],
      groups: [
        { label: "Allocate an expense", rows: [
          { id: "c1", mark: "shield", title: "Insurance · $12,000", meta: "paid by Caterpillar", tag: "AI · ready", note: "Same split as last quarter, by headcount.", buttons: ["Change split", "*Create entries"],
            split: { cols: ["Company", "Share", "Amount", "Category", "Project"], rows: [["Caterpillar", "40%", "$4,800", "Insurance", "—"], ["John Deere", "35%", "$4,200", "Insurance", "—"], ["Husqvarna", "25%", "$3,000", "Insurance", "Riverside Clinic"]] } }
        ] },
        { label: "Entries · December", rows: [
          { id: "c2", mark: "sync_alt", title: "Caterpillar and Husqvarna · $4,800", meta: "IC-1207 · transfer, Dec 12 · needs review", tag: "AI · ready", note: "Nets to zero.", buttons: ["*Approve"],
            journal: [["Caterpillar", "Due from Husqvarna", "$4,800.00", "", "Transfer, Dec 12", "—"], ["Caterpillar", "Operating ·1102", "", "$4,800.00", "Transfer, Dec 12", "—"], ["Husqvarna", "Operating ·5520", "$4,800.00", "", "Transfer, Dec 12", "—"], ["Husqvarna", "Due to Caterpillar", "", "$4,800.00", "Transfer, Dec 12", "—"]] },
          { id: "c3", mark: "sync_alt", title: "John Deere and Husqvarna · $12,120", meta: "IC-1204 · journal entry, Dec 8 · needs review", tag: "Script", script: true, note: "Off by $120; sent to the outside accountant.", buttons: [],
            journal: [["John Deere", "Due from Husqvarna", "$12,120.00", "", "Shared equipment, Dec 8", "Field ops"], ["Husqvarna", "Due to John Deere", "", "$12,000.00", "Shared equipment, Dec 8", "Field ops"]] }
        ] },
        { label: "Failed to post", rows: [
          { id: "c4", mark: "sync_alt", title: "Caterpillar and John Deere · $2,600", meta: "IC-1201 · allocation, Dec 1 · error", tag: "AI · check", note: "Did not post: no account is mapped for what John Deere owes Caterpillar.", buttons: ["*Fix"], missing: "Due to Caterpillar, in John Deere",
            journal: [["Caterpillar", "Due from John Deere", "$2,600.00", "", "Software, December share", "—"], ["Caterpillar", "Software", "", "$2,600.00", "Software, December share", "—"], ["John Deere", "Software", "$2,600.00", "", "Software, December share", "Sales"], ["John Deere", "Not mapped", "", "$2,600.00", "Software, December share", "Sales"]] }
        ] }
      ],
      actions: {
        filters: { Urgent: 0, Soon: 1, Later: 0 },
        cards: [
          { id: "ca1", level: "Soon", title: "Create December allocations", meta: "Soon · Caterpillar · before the close · assigned to you", button: "Create" }
        ]
      },
      agent: {
        messages: [{ from: "agent", text: "Intercompany, Caterpillar: one allocation to make, one pair with the outside accountant." }],
        chips: [{ text: "Show last quarter’s split" }]
      }
    }
  ],

  // Pop-ups. Fields with "input" are editable; "*" marks the main button.
  pops: {
    dup: {
      title: "Fuel card · $612 · Husqvarna", done: "f1",
      fields: [
        { label: "Line 1", text: "Dec 3 · Shell #4471 · $612.00 · Fuel" },
        { label: "Line 2", text: "Dec 4 · Shell #4471 · $612.00 · Fuel" },
        { label: "Card", text: "Visa ending 2208, same on both" },
        { label: "Bank feed", text: "Shows one charge, Dec 3" },
        { label: "Suggested", text: "Remove the Dec 4 line", tag: "AI · check", after: "91% sure" }
      ],
      buttons: ["Close", "Keep both", "*Remove duplicate"]
    },
    reports: {
      title: "Reports",
      fields: [
        { label: "Business overview", text: "Profit and loss · Balance sheet · Cash flow" },
        { label: "Who owes you", text: "Accounts receivable aging · Open invoices" },
        { label: "What you owe", text: "Accounts payable aging · Unpaid bills" },
        { label: "Report", input: "Profit and loss" },
        { label: "Companies", input: "All companies" },
        { label: "Period", input: "December" }
      ],
      buttons: ["Cancel", "*Run report"]
    },
    rules: {
      title: "Bank rules",
      fields: [
        { label: "Order", rules: [
          { text: "Description has SHELL", sub: "Fuel · Field ops · all companies", on: true },
          { text: "Description has ADOBE", sub: "Software · all companies", on: false }
        ] }
      ],
      buttons: ["New rule", "*Done"]
    },
    rule: {
      title: "New bank rule", done: "ba2",
      fields: [
        { label: "When description has", input: "SHELL" },
        { label: "Category", input: "Fuel" },
        { label: "Dimension", input: "Department: Field ops" },
        { label: "Companies", input: "All companies" },
        { label: "Priority", input: "3, after the other rules" },
        { label: "Posts on its own", toggle: false },
        { label: "Also apply to", text: "6 lines this month", tag: "AI", after: "found them" }
      ],
      buttons: ["Cancel", "*Save rule"]
    },
    newinv: {
      title: "New invoice", done: "i3",
      fields: [
        { label: "From a file or photo", upload: "Upload", tag: "AI", after: "fills the invoice from it" },
        { label: "Customer", input: "Riverside Clinic" },
        { label: "Company", input: "Husqvarna" },
        { label: "Lines", lines: ["Progress billing, 62% complete · $45,200", "Change order #14 · $2,800"] },
        { label: "Due", input: "Jan 4 · net 30" },
        { label: "Total", strong: "$48,000", tag: "AI", after: "from the progress bill" }
      ],
      buttons: ["Cancel", "Preview", "Save draft", "*Send"]
    },
    bankmsg: {
      title: "Ask the bank for the statement", done: "ra1",
      fields: [
        { label: "To", text: "Pacific Bank, business support" },
        { label: "Company", text: "Husqvarna · Operating ·5520" },
        { label: "Message", area: "Hello, the December statement for account ·5520 has not reached our feed. Could you resend it? Thank you." },
        { label: "Drafted by", tag: "AI", after: "from the missing statement" }
      ],
      buttons: ["Archive", "Edit", "*Send"]
    }
  }
};
