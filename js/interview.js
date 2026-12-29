/* =========================================================
   V2.0 – the interview: app types, detection and questions.
   Every type has its own questions. Nothing about games is
   asked for an app, and nothing about apps for a website.
   ========================================================= */
(function () {
  const E = window.Engine, I = window.Interview = {};
  const uniq = a => [...new Set((a || []).filter(Boolean).map(s => String(s).trim()).filter(Boolean))];
  const lines = t => Array.isArray(t) ? uniq(t) : uniq(String(t || "").split(/\n+/).map(x => x.replace(/^\s*(?:[-•*]|\d+[.)])\s+/, "")));
  I.lines = lines; I.uniq = uniq;

  /* ---------- app types. g = general know-how when no topic blueprint fits ---------- */
  I.types = [
    { id: "game", n: "Game", ic: "game", d: "Something to play: puzzle, action, business, words", ex: "A business game where the player runs a small shop and learns to set prices", g: {} },
    { id: "learning", n: "Learning or quiz", ic: "grad", d: "Lessons, flashcards, exercises, tests", ex: "Flashcards for learning Spanish words, 10 minutes a day",
      g: { f: ["Open: today's exercise is ready", "Practice for a few minutes", "Get an answer with a short explanation at once", "See what is mastered and what comes back"], m: ["Item: topic, question, answer, explanation, difficulty", "Progress: item id, times right, times wrong, next date"], r: ["Mistakes come back until they are right on two different days", "At most one new idea at a time", "Every wrong answer gets a friendly explanation in one sentence"], s: [["Today", "today's exercise and goal", "Start"], ["Exercise", "one question, large answers", "Answer"], ["Result", "what went well, what comes back", "Repeat mistakes"], ["Progress", "topics and mastery", "Choose a topic"], ["Settings", "daily goal, reminder, backup", "Save"]], w: ["an exercise that changes with every answer, so it is never too easy or too hard"], e: ["No exercise due today", "App closed in the middle of an exercise", "Fewer items than one round needs"], o: ["accounts", "online rankings"] } },
    { id: "tracker", n: "Tracker or log", ic: "chart", d: "Log something regularly and see progress", ex: "An app that reminds me to water my plants and keeps their history",
      g: { f: ["Open: today is on the first screen", "Log an entry in one or two taps", "The numbers and the picture of progress update at once", "Look back at the week or month"], m: ["Entry: date and time, value, note"], r: ["Averages use only days with an entry and say how many", "Entries can be corrected later", "A new day starts at midnight, local time"], s: [["Today", "today's state", "Log an entry"], ["Add entry", "as few fields as possible", "Save"], ["History", "entries by day", "Edit an entry"], ["Statistics", "week and month", "Change the period"], ["Settings", "goal, reminder, units, backup", "Save"]], w: ["one picture on the first screen that shows progress without any text"], e: ["First day without data", "A forgotten day that is added later", "Time zone change"], o: ["accounts", "online comparison with others"] } },
    { id: "utility", n: "Tool or calculator", ic: "toolbox", d: "Enter something, get a result", ex: "A bill splitter for trips that shows who pays whom",
      g: { f: ["Open: the input is ready", "Enter the values", "The result appears while typing", "Copy, share or save it"], m: ["Saved result: inputs, result, date, name"], r: ["Every result can be explained: show how it was calculated", "Calculate with full precision and round only the display", "Accept a comma and a point as decimal sign"], s: [["Tool", "inputs and live result", "Enter values"], ["Saved", "earlier results", "Open"], ["Settings", "units, number format, theme", "Save"]], w: ["a result that appears while typing, with a short line that explains it"], e: ["Empty input", "Zero and negative values", "Very large values"], o: ["accounts", "cloud"] } },
    { id: "planner", n: "Planner or list", ic: "calendar", d: "Tasks, plans, lists, schedules", ex: "A weekly meal planner that builds one shopping list",
      g: { f: ["Open: see what matters today", "Add an entry with a date", "Finish or move it", "Look ahead at the week"], m: ["Entry: title, date, status, repeat, note"], r: ["Order: late, then today, then later", "An unfinished entry is never deleted without asking", "A repeating entry creates the next one when it is finished"], s: [["Today", "what is due", "Finish an entry"], ["Week", "next 7 days", "Move an entry"], ["Add", "title and date", "Save"], ["Done", "finished entries", "Restore"], ["Settings", "week start, reminder, backup", "Save"]], w: ["a first screen that shows only what can really be done today"], e: ["Entries without a date", "Everything done", "A date in the past"], o: ["accounts", "teams"] } },
    { id: "notes", n: "Notes or journal", ic: "memo", d: "Write, collect and find again", ex: "A journal with one gentle question per day",
      g: { f: ["Open: ready to write", "Write or add a photo", "It is saved without a button", "Find it later by any word"], m: ["Entry: text, photos, tags, created, changed"], r: ["Save automatically while typing", "Deleted entries stay in the bin for 30 days", "The export can be read without the app"], s: [["Entries", "newest first", "New entry"], ["Entry", "text and photos", "Write"], ["Search", "words and tags", "Search"], ["Bin", "deleted entries", "Restore"], ["Settings", "lock, theme, backup", "Export"]], w: ["writing that starts at once, without choosing anything first"], e: ["App closed while writing", "Very long entries", "Storage is full"], o: ["accounts", "editing together"] } },
    { id: "business", n: "Business tool", ic: "briefcase", d: "Your own prices, invoices, stock, clients", ex: "A price calculator for handmade products with shop fees",
      g: { f: ["Open: open work and important numbers", "Create a new record with few fields", "The app calculates and checks", "Send or export the result"], m: ["Record: number, date, client, amount, status, note"], r: ["Store money in cents", "Numbers are never used twice", "Every total can be opened to see how it was calculated"], s: [["Overview", "open records and sums", "New record"], ["Record", "fields and live total", "Save"], ["List", "search and filter by status", "Open"], ["Report", "sums per month", "Export as CSV"], ["Settings", "business data, currency, backup", "Save"]], w: ["a new record made from the last one in two taps"], e: ["Half-finished records", "Rounding differences", "A record that was already sent is changed"], o: ["accounts and teams", "bookkeeping", "online payment"] } },
    { id: "directory", n: "Finder or catalog", ic: "dividers", d: "Find, compare and browse: apps, places, products", ex: "A catalog of my products with filters by use and size",
      g: { f: ["Choose a category or search", "Narrow the list with filters", "Open one entry with all details", "Act: save, share, call or open a link"], m: ["Entry: name, category, photo, details, link, last checked", "Favorite: entry id"], r: ["All entries come from one data file that can be changed without changing the app", "Search accepts small typing mistakes", "Filters show the number of results"], s: [["Home", "categories as pictures", "Choose"], ["Results", "list with filters", "Open an entry"], ["Entry", "photos and details", "Main action"], ["Favorites", "saved entries", "Share"], ["About", "source and date of the data", "Contact"]], w: ["search by what the user needs, not only by name"], e: ["No result: show the closest entries", "A picture does not load", "An entry is out of date"], o: ["accounts", "reviews by users"] } },
    { id: "booking", n: "Booking", ic: "bell", d: "Appointments, reservations, orders", ex: "Appointment booking for a small hair salon", g: {} },
    { id: "community", n: "Community", ic: "speak", d: "People share and talk with each other", ex: "A club app with news, events and questions", g: {} },
    { id: "wellbeing", n: "Wellbeing or timer", ic: "herb", d: "Sessions, breathing, focus, relaxing", ex: "A breathing app that starts with one tap",
      g: { f: ["Open: the last session is ready", "Start with one tap", "Follow the session", "End with a short, calm summary"], m: ["Session: date, kind, planned and real minutes"], r: ["Timing uses the clock, so it stays right after a screen lock", "A stopped session counts with its real minutes", "No health promises"], s: [["Start", "last session, one large button", "Start"], ["Session", "guidance and time left", "Stop"], ["Choose", "kinds of sessions", "Choose"], ["History", "minutes per week", "Open"], ["Settings", "sound, vibration, theme", "Save"]], w: ["a session that needs no instructions"], e: ["A phone call during the session", "Screen lock", "Sound is blocked"], o: ["courses", "health claims", "accounts"] } },
    { id: "assistant", n: "AI assistant", ic: "robot", d: "An AI model does one kind of task", ex: "An assistant that writes product descriptions for my shop", g: {} },
    { id: "website", n: "Website", ic: "globe", d: "Business site, landing page, portfolio", ex: "A website for a small repair shop", g: {} }
  ];
  I.type = id => I.types.find(t => t.id === id);
  I.topic = id => BANK2.topics.find(t => t.id === id);
  I.genre = id => BANK2.genres.find(t => t.id === id);
  I.lesson = id => BANK2.lessons.find(t => t.id === id);

  /* ---------- detection ---------- */
  /* "scout the store", "finds free useful apps": looking for things that exist outside, not "find my tools" */
  const FINDER = /\b(?:scouts?|scouting|(?:app|deal|job|tool|event|gift|grant|supplier) finder|(?:finds?|finding|search(?:es)? for|looks? for|discovers?|collects?|compares?|recommends?|shows? me)\s+(?:(?!my\b|our\b|his\b|her\b|their\b|the\b)[\w-]+[\s,]+){0,4}(?:apps?|applications?|programs?|software|tools?|websites?|offers?|deals?|discounts?|jobs?|events?|services?|suppliers?|grants?|courses?|podcasts?|prices))\b/i;
  const TYPE_RE = [
    ["game", /\b(games?|tycoon|tower defen[cs]e|endless runner|platformer|bingo|tetris|snake|match[- ]?(?:3|three)|crossword|sudoku|solitaire|arcade)\b/i],
    ["website", /\b(website|web ?site|landing page|homepage|portfolio)\b/i],
    ["assistant", /\b(an? assistant (?:that|which|to|for)|ai (?:assistant|chat\w*|helper|coach|writer|tutor)|chat ?bots?|gpt)\b/i],
    ["booking", /\b(book(?:ing|ings)|appointments?|reservations?|time slots?)\b/i],
    ["community", /\b(community|neighbou?rs? (?:lend|share|help)|social (?:app|network)|forum|club app|members)\b/i],
    ["directory", FINDER],
    ["learning", /\b(learn\w*|quiz\w*|flash ?cards?|teach\w*|lessons?|vocabular\w*|exam|practice)\b/i],
    ["business", /\b(invoic\w*|inventory|crm|pric(?:e|ing) calculator|clients?|orders?|quotes?)\b/i],
    ["wellbeing", /\b(breath\w*|meditat\w*|relax\w*|focus|pomodoro|timer)\b/i],
    ["planner", /\b(plann?\w*|schedul\w*|to-?do|tasks?|checklists?|calendar|organi[sz]e\w*)\b/i],
    ["notes", /\b(notes?|journal\w*|diary|memos?)\b/i],
    ["tracker", /\b(track\w*|log(?:s|ging)?|habits?|streaks?|remind\w*|history of|progress)\b/i],
    ["utility", /\b(calculat\w*|convert\w*|generat\w*|tool|split\w*|scan\w*|picker|maker)\b/i],
    ["directory", /\b(catalog\w*|collections?|guide|directory|shows?|browse|gallery|list of|find)\b/i]
  ];
  const tidy = t => t.replace(/\b(?:boy|girl) scouts?(?: \w+)?/gi, " ").replace(/\b(?:publish|releas|upload|put|sell)\w*[^.,;]{0,30}?(?:google play|play store|app ?store|etsy|amazon)(?: store)?/gi, " ");
  const typeOf = t => { for (const [id, re] of TYPE_RE) if (re.test(t)) return id; return ""; };
  /* "for dog walkers to plan walks": the audience must not decide the topic */
  const noAudience = t => t.replace(/\bfor (?:my |our |the |a |an )?[a-z' -]{3,40}?(?=\s(?:to|that|who|with|which)\b|[,.;]|$)/gi, " ");
  I.rankTopics = text => { const t = E.stripNeg(text); return BANK2.topics.map(b => { const m = t.match(new RegExp(b.k.source, "gi")) || []; return { b, n: new Set(m.map(x => x.toLowerCase())).size, at: t.search(b.k) }; }).filter(x => x.n).sort((a, b) => b.n - a.n || a.at - b.at).map(x => x.b); };
  I.detect = (idea, name) => {
    const full = tidy(E.stripNeg([idea, name].filter(Boolean).join(". "))), core = noAudience(full);
    let type = typeOf(core), topic = null;
    if (!["game", "website", "assistant", "booking", "community"].includes(type) && FINDER.test(full)) return { type: "directory", topic: "scout", genre: "", lesson: "", sure: true };
    if (type === "game") {
      const g = BANK2.genres.find(x => x.k.test(core)) || I.genre("other");
      return { type, topic: "", genre: g.id, lesson: (BANK2.lessons.find(l => l.k.test(full)) || {}).id || "", sure: true };
    }
    if (type === "website") return { type, topic: "bizsite", genre: "", lesson: "", sure: true };
    topic = I.rankTopics(core)[0] || null;
    if (!topic && !type) topic = I.rankTopics(full)[0] || null;
    if (topic) type = topic.t;
    return { type: type || "utility", topic: topic ? topic.id : "", genre: "", lesson: type === "learning" ? (BANK2.lessons.find(l => l.k.test(core)) || {}).id || "" : "", sure: !!(type || topic) };
  };

  /* ---------- answers ---------- */
  I.blank = () => ({ v: 2, name: "", idea: "", type: "", topic: "", genre: "", lesson: "", ans: {}, qa: [], research: "" });
  I.know = a => { /* know-how for this app: topic first, then general know-how of the type */
    const t = I.type(a.type) || I.types[3], b = I.topic(a.topic);
    if (b) return b;
    if (t.id === "booking") return I.topic("appoint"); if (t.id === "community") return I.topic("club");
    if (t.id === "assistant") return I.topic("assistant"); if (t.id === "website") return I.topic("bizsite");
    return Object.assign({ u: [], p: [], d: "", x: "", general: true }, t.g);
  };
  const audience = a => { try { const x = E.parseIdea(a.idea || "", "utility", KB.archetypes[0]).aud || ""; if (/^(?:the |my |a |an )?(?:business|businesses|work|home|office|school|free|android|phones?|smartphones?|everyone|everybody|all|daily use)$/i.test(x.trim())) return ""; return x; } catch (e) { return ""; } };
  I.val = (a, id) => { if (Object.prototype.hasOwnProperty.call(a.ans, id)) return a.ans[id]; const q = I.all(a).find(x => x.id === id); return q ? I.def(a, q) : undefined; };
  I.def = (a, q) => { const d = typeof q.def === "function" ? q.def(a) : q.def; return d === undefined ? (q.kind === "many" ? [] : "") : d; };
  I.mine = (a, id) => Object.prototype.hasOwnProperty.call(a.ans, id);
  const v = I.val;
  const opt = (a, q) => (typeof q.opts === "function" ? q.opts(a) : q.opts) || [];
  I.opts = opt;

  /* ---------- the questions ---------- */
  const know = I.know;
  const REMIND = [["none", "No reminders"], ["cal", "Entry in the phone's calendar", "Works without a server"], ["push", "Push messages", "Reliable, but needs a small server"]];
  /* ideas that need data from outside: which source, and what is known about it. way = the safest default */
  const PLAY = "Google Play has no open search service for everyone. Its official interfaces are for your own apps or for registered app stores.";
  const FEEDS = [
    [/\b(google play|play store|app ?store)\b/i, /\b(scout\w*|find\w*|search\w*|discover\w*|collect\w*|list\w*|compar\w*|show\w*|scan\w*|monitor\w*|check\w*)\b/i, "the app store", PLAY, "daily"],
    [/\b(etsy|amazon|ebay|aliexpress|temu|online shops?|marketplaces?)\b/i, /\b(scout\w*|find\w*|search\w*|collect\w*|compar\w*|scan\w*|monitor\w*|trend\w*|best ?sell\w*)\b/i, "the online shop", "Large shops allow access only with a key and with limits, and they forbid copying their pages.", "daily"],
    [/\b(facebook|instagram|tiktok|pinterest|youtube|linkedin|reddit|twitter)\b/i, /\b(scout\w*|find\w*|search\w*|collect\w*|scan\w*|monitor\w*|track\w*|trend\w*|analy[sz]e\w*)\b/i, "the social network", "Social networks give data only with a key, and often only for your own account.", "server"],
    [/\b(weather|rain|wind) ?(?:forecast|report|today|now|warning\w*)?\b/i, /\b(weather forecast|forecast|weather (?:app|today|now|report|warning)|shows? the weather|depending on the weather)\b/i, "a weather service", "There are open weather services that a web app can ask directly.", "open"],
    [/\b(exchange rates?|currency|currencies)\b/i, /\b(rates?|convert\w*|current|live)\b/i, "a service for exchange rates", "There are open services for exchange rates that a web app can ask directly.", "open"],
    [/\b(stock (?:prices?|market)|share prices?|crypto\w*|bitcoin)\b/i, /./, "a service for market prices", "Live market prices usually need a key, and free services have limits.", "server"],
    [/\b(?:(?:bus|train|tram|flight|ferry) (?:times?|timetables?|schedules?|departures?|delays?|connections?|status)|live (?:bus|train|tram|flight|traffic)\w*|traffic (?:jams?|news|reports?))\b/i, /./, "the transport company", "Timetables are often open, but live times usually need a key.", "server"],
    [/\b(news|headlines|articles)\b/i, /\b(latest|collect\w*|find\w*|scout\w*|summari[sz]e\w*|headlines|news app)\b/i, "news websites", "Many news websites offer a free feed (RSS), but a web app usually can't read it directly.", "daily"],
    [/\b(scouts?|scouting|scrap(?:e|es|ing)|crawl\w*|(?:from|on|in|search(?:es)?) (?:the )?(?:web|internet)|other websites)\b/i, /./, "other websites", "A web app in the browser can't read other websites by itself. The browser blocks it.", "daily"]
  ];
  I.sense = a => {
    if (!a.type || a.type === "game" || a.type === "website") return null;
    const t = tidy(E.stripNeg([a.idea, a.name, a.ans.key, a.ans.flow].filter(Boolean).join(". "))).replace(/\bfor (?:etsy|amazon|ebay|online|instagram|youtube)[\w -]*?(?:sellers?|shops?|owners?|creators?)\b/gi, " "), f = FEEDS.find(x => x[0].test(t) && x[1].test(t));
    if (f) return { from: f[2], why: f[3], way: f[4] };
    return a.type === "directory" && a.ans.source === "web" ? { from: "other websites", why: FEEDS[FEEDS.length - 1][3], way: "daily" } : null;
  };
  I.need = a => a.ans.feed === "none" ? null : I.sense(a);
  const feed = a => I.need(a) ? v(a, "feed") : "";
  const isServer = a => ["booking", "community"].includes(a.type) || v(a, "store") === "cloud" || feed(a) === "server";
  I.isServer = isServer;
  const scr = a => (know(a).s || []).map(x => x.join(" | "));

  const Q = {
    feed: { g: "core", kind: "one", q: "How should the data get into the app?", help: a => { const n = I.sense(a); return n ? `Your idea needs data from ${n.from}. ${n.why}` : ""; },
      opts: [["daily", "A list that is updated once a day", "A small script collects it. The app only reads the finished list. Usually free"], ["server", "Live search with a small server", "Always fresh, but the server needs care and can cost money"], ["open", "Directly from an open service", "Only if the source offers one"], ["hand", "I keep the list myself", "The simplest way: one file that I change"], ["none", "My app needs no data from outside"]], def: a => (I.sense(a) || {}).way || "daily", when: a => !!I.sense(a) },
    feedFrom: { g: "core", kind: "text", q: "Exactly which source?", help: "Name of the service or website, with the address if you know it.", def: "", ph: "for example: Google Play, category Business, only free apps", when: a => !!I.need(a) },
    /* people */
    users: { g: "people", kind: "text", q: a => a.type === "game" ? "Who will play it?" : a.type === "website" ? "Who should visit the website?" : "Who will use it?", help: "Name one clear group and their situation.", sug: a => uniq([a.type === "website" ? "" : audience(a), ...(a.type === "game" ? GU(a) : know(a).u || [])]), def: a => (a.type === "website" ? "" : audience(a)) || (a.type === "game" ? GU(a) : know(a).u || [])[0] || "", ph: "for example: parents with children from 6 to 12" },
    problem: { g: "people", kind: "text", q: "What goes wrong today without it?", help: "One or two concrete situations.", sug: a => know(a).p, def: a => (know(a).p || [])[0] || "", ph: "for example: they write it on paper and lose the paper" },
    done: { g: "people", kind: "text", q: "How do we see that it works well?", help: "One result that can be checked.", sug: a => [know(a).d], def: a => know(a).d || "", ph: "for example: a new entry takes less than 10 seconds" },
    diff: { g: "people", kind: "text", q: a => a.type === "game" ? "What should be better than in similar games?" : a.type === "website" ? "Why should people choose this offer?" : "What should be better than in similar apps?", help: "Optional. Leave it empty if you don't know.", def: "", ph: "for example: no account, and only one screen for daily use" },

    /* game */
    genre: { g: "core", kind: "one", q: "What kind of game is it?", opts: () => BANK2.genres.map(g => [g.id, g.n]), def: a => a.genre || "other", reset: ["loop", "goal", "rules", "example", "controls", "levels", "stars", "screens", "key", "keyHow"] },
    loop: { g: "core", kind: "list", q: "What happens in one round?", help: "One step per line.", def: a => G(a).loop.join("\n") },
    goal: { g: "core", kind: "text", q: "When does the player win, and when does a round end?", def: a => G(a).goal },
    stars: { g: "type", kind: "text", q: "How is success rewarded?", def: a => G(a).st },
    /* general core */
    flow: { g: "core", kind: "list", q: a => a.type === "website" ? "What does a visitor do on the page?" : "What does the user do, step by step?", help: "One step per line. This is the main path.", def: a => (know(a).f || []).join("\n") },
    rules: { g: "core", kind: "list", q: a => a.type === "website" ? "Which rules must the texts and pages follow?" : a.type === "game" ? "Which rules and formulas does the game follow?" : "Which rules or calculations must be right?", help: "One rule per line. Exact rules make the biggest difference.", def: a => (a.type === "game" ? uniq([...(teach(a) && L(a) ? L(a).r : []), ...G(a).r]) : know(a).r || []).join("\n") },
    example: { g: "core", kind: "area", q: a => a.type === "website" ? "How can the result be checked?" : "One example with real numbers or data", help: "The AI must reach exactly this result. It finds mistakes early.", def: a => a.type === "game" ? (teach(a) && L(a) ? L(a).x : G(a).x) : know(a).x || "", ph: "Input … gives result …" },
    data: { g: "core", kind: "list", q: "Which information is saved?", help: "One line per thing: Name: detail, detail, detail", def: a => (know(a).m || []).join("\n") },

    /* game details */
    controls: { g: "type", kind: "text", q: "How is it controlled?", def: a => G(a).ctl },
    levels: { g: "type", kind: "num", q: "How many levels?", help: "0 means endless play.", def: a => G(a).lv },
    teach: { g: "type", kind: "yes", q: "Should the player learn something?", def: a => !!a.lesson || /\b(learn|teach|educat|train|understand)\w*/i.test(a.idea) },
    lesson: { g: "type", kind: "one", q: "What should the player learn?", opts: () => [...BANK2.lessons.map(l => [l.id, l.n]), ["own", "Something else"]], def: a => a.lesson || "own", when: a => teach(a), reset: ["lessons", "rules", "example"] },
    lessonOwn: { g: "type", kind: "text", q: "Name the subject", def: "", ph: "for example: how to talk to unhappy customers", when: a => teach(a) && v(a, "lesson") === "own" },
    lessons: { g: "type", kind: "list", q: "The lessons in their order", help: "One per line, from easy to hard.", def: a => (L(a) ? L(a).l : []).join("\n"), ph: "First lesson\nSecond lesson", when: a => teach(a) },
    comeback: { g: "type", kind: "many", q: "What brings players back?", help: "Fewer, well-made features are better.", opts: [["best", "Beat your own best result"], ["daily", "Daily challenge", "The same for everyone on that day"], ["streak", "Daily streak with a free day"], ["collect", "Collection to complete"], ["upgrade", "Upgrades with earned coins"], ["story", "Characters and a small story"], ["league", "Weekly goal against own results"]], def: ["best", "daily"] },
    sound: { g: "type", kind: "one", q: "Sound", opts: [["full", "Effects and music"], ["fx", "Effects only"], ["none", "No sound"]], def: "full" },

    /* learning */
    level: { g: "type", kind: "one", q: "What do the learners know already?", opts: [["zero", "Nothing yet"], ["some", "The basics"], ["mixed", "Very different levels"]], def: "zero" },
    tasks: { g: "type", kind: "many", q: "Which kinds of exercises?", opts: [["cards", "Turn cards"], ["choice", "Choose an answer"], ["type", "Type the answer"], ["order", "Put in order or match"], ["listen", "Listen"], ["read", "Short lessons to read"], ["case", "Decide in a real situation"]], def: a => a.topic === "cards" ? ["cards", "type"] : a.topic === "math" ? ["type"] : ["choice", "read"] },
    amount: { g: "type", kind: "num", q: a => a.type === "learning" ? "How many cards or questions at the start?" : "How many entries at the start?", def: a => a.type === "learning" ? 200 : "" , ph: "for example 200" },
    source: { g: "type", kind: "one", q: "Where does the content come from?", opts: [["ai", "The AI writes it", "I check it before it goes online"], ["me", "I give a file"], ["user", "The users add it themselves"], ["web", "From other websites or a store"]], when: a => !I.need(a) || a.ans.source === "web", def: a => a.topic === "cards" ? "user" : a.type === "directory" ? "me" : "ai" },
    repeat: { g: "type", kind: "one", q: "How do mistakes come back?", opts: [["space", "After growing pauses", "Best for remembering"], ["round", "Again at the end of the round"], ["none", "Not at all"]], def: "space" },
    lsub: { g: "type", kind: "text", q: "What exactly is learned?", def: "", ph: "for example: the 500 most common Spanish words", when: a => a.type === "learning" && !["math"].includes(a.topic) },

    /* tracker */
    often: { g: "type", kind: "one", q: "How often is something logged?", opts: [["many", "Several times a day"], ["day", "Once a day"], ["some", "When it happens"]], def: a => ["water", "medicine"].includes(a.topic) ? "many" : ["plants", "fuel", "workout", "budget"].includes(a.topic) ? "some" : "day" },
    target: { g: "type", kind: "text", q: "Is there a goal or a limit?", help: "Optional", def: "", ph: "for example: 2,000 ml per day, chosen by the user" },
    stats: { g: "type", kind: "many", q: "Which statistics are really useful?", opts: [["week", "This week in one picture"], ["month", "Calendar of the month"], ["trend", "Line over time"], ["avg", "Averages"], ["streak", "Streak"], ["cmp", "Comparison with the last period"]], def: ["week", "month"] },
    remind: { g: "type", kind: "one", q: "Reminders", opts: REMIND, def: a => ["tracker", "planner"].includes(a.type) ? "cal" : "none" },

    /* tool */
    inputs: { g: "type", kind: "list", q: "What does the user enter?", help: "One per line, with unit and allowed range.", def: "", ph: "Amount: number, 0 to 1,000,000\nPeople: whole number, 1 to 50" },
    outputs: { g: "type", kind: "list", q: "What is shown as the result?", def: "", ph: "Share per person\nRest that cannot be divided" },
    live: { g: "type", kind: "yes", q: "Should the result appear while typing?", def: true },
    save: { g: "type", kind: "yes", q: "Should results be saved in a list?", def: true },

    /* planner */
    views: { g: "type", kind: "many", q: "Which views are needed?", opts: [["today", "Today"], ["week", "Week"], ["month", "Month"], ["list", "Lists by topic"], ["board", "Board with columns"]], def: ["today", "week"] },
    recur: { g: "type", kind: "yes", q: "Do entries repeat?", def: true },
    sharing: { g: "type", kind: "one", q: "Is it used together with others?", opts: [["no", "No, one person"], ["file", "Send a list or file"], ["live", "Shared live", "Needs accounts and a server"]], def: "no" },

    /* notes */
    kinds: { g: "type", kind: "many", q: "What can an entry contain?", opts: [["text", "Text"], ["photo", "Photos"], ["voice", "Voice recording"], ["tag", "Tags"], ["check", "Check boxes"]], def: ["text", "photo", "tag"] },
    lock: { g: "type", kind: "yes", q: "Lock with a PIN?", def: a => a.topic === "journal" },
    prompts: { g: "type", kind: "yes", q: "Should the app offer a question or idea to write about?", def: a => a.topic === "journal" },

    /* business */
    docs: { g: "type", kind: "many", q: "What must it be able to produce?", opts: [["pdf", "PDF document"], ["csv", "Table file (CSV)"], ["share", "Text to send"], ["print", "Print page"]], def: a => a.topic === "invoice" ? ["pdf", "csv"] : ["csv"] },
    money: { g: "type", kind: "text", q: "Currency, taxes and fees", def: "", ph: "for example: euros, 17% sales tax, fees can be changed by the user" },
    crew: { g: "type", kind: "one", q: "Who works with it?", opts: [["one", "One person"], ["team", "A team", "Needs accounts and a server"]], def: "one" },

    /* catalog */
    filters: { g: "type", kind: "list", q: "How do people search and filter?", def: a => a.topic === "scout" ? "Category\nPrice model\nLowest rating" : "", ph: "Category\nSize\nPrice" },
    action: { g: "type", kind: "text", q: "What should people do in the end?", def: a => a.topic === "catalog" ? "Open the product in my shop" : a.topic === "scout" ? "Open the entry at its source" : "", ph: "for example: call, open a link, save it" },
    update: { g: "type", kind: "one", q: "How often does the content change?", opts: [["rare", "Rarely"], ["month", "Every month"], ["day", "Every day"]], def: "month", when: a => !I.need(a) || feed(a) === "hand" },

    /* booking */
    offer: { g: "type", kind: "list", q: "What can be booked?", help: "One per line, with the length.", def: "", ph: "Haircut, 45 minutes\nColor, 90 minutes" },
    hours: { g: "type", kind: "text", q: "Opening hours and breaks", def: "", ph: "Monday to Friday 9:00 to 17:00, break 13:00 to 14:00" },
    confirm: { g: "type", kind: "one", q: "Is a booking fixed at once?", opts: [["auto", "Yes, at once"], ["owner", "The owner confirms it"]], def: "auto" },
    cancel: { g: "type", kind: "text", q: "Until when can people cancel?", def: "24 hours before", ph: "24 hours before" },

    /* community */
    join: { g: "type", kind: "one", q: "Who can join?", opts: [["invite", "Only with an invitation"], ["approve", "After approval"], ["open", "Everyone"]], def: "invite" },
    posts: { g: "type", kind: "many", q: "What can members share?", opts: [["text", "Text"], ["photo", "Photos"], ["event", "Events"], ["poll", "Votes"], ["file", "Files"]], def: ["text", "photo", "event"] },
    mod: { g: "type", kind: "many", q: "How is it kept safe?", opts: [["report", "Report a post"], ["block", "Block a member"], ["admin", "Admins can delete"], ["pre", "Posts are checked first"]], def: ["report", "block", "admin"] },

    /* wellbeing */
    lengths: { g: "type", kind: "text", q: "How long is a session?", def: a => a.topic === "focus" ? "25 minutes, breaks of 5 and 15 minutes, can be changed" : "1, 3 and 5 minutes", ph: "1, 3 and 5 minutes" },
    guide: { g: "type", kind: "many", q: "How is the user guided?", opts: [["anim", "Moving picture"], ["text", "Short text"], ["sound", "Sound"], ["vib", "Vibration"], ["voice", "Spoken voice"]], def: a => a.topic === "focus" ? ["text", "sound"] : ["anim", "sound", "vib"] },

    /* assistant */
    job: { g: "type", kind: "list", q: "Which tasks does the assistant do?", help: "One per line.", def: "", ph: "Write a product description\nAnswer a customer question" },
    voice: { g: "type", kind: "text", q: "How should the answers sound?", def: "clear, friendly and short", ph: "clear, friendly and short" },
    never: { g: "type", kind: "list", q: "What must it never do?", def: "Invent facts, prices or sources\nGive medical, legal or financial decisions", ph: "Invent facts" },
    model: { g: "type", kind: "one", q: "How is the AI connected?", opts: [["user", "Each user enters their own key", "No server needed"], ["server", "My key on a small server", "The key is never in the app"]], def: "user" },

    /* website */
    want: { g: "type", kind: "text", q: "What is the one thing a visitor should do?", def: "", ph: "for example: call, send a request, buy" },
    parts: { g: "type", kind: "many", q: "Which sections or pages?", opts: [["services", "Services"], ["work", "Examples of work"], ["about", "About"], ["reviews", "Reviews"], ["prices", "Prices"], ["faq", "Questions and answers"], ["blog", "Articles"], ["contact", "Contact"]], def: ["services", "work", "about", "reviews", "faq", "contact"] },
    facts: { g: "type", kind: "area", q: "Facts for the texts", help: "Only true facts. Missing ones are marked in the page, not invented.", def: "", ph: "Name, place, since when, services, prices, phone, opening hours" },
    seo: { g: "type", kind: "text", q: "What do people type into Google to find this?", def: "", ph: "for example: phone repair near me, phone repair in Haifa" },
    form: { g: "type", kind: "one", q: "How do people get in touch?", opts: [["call", "Phone or WhatsApp"], ["mail", "Email link"], ["form", "Form", "Needs a form service"]], def: "call" },

    /* screens and special feature */
    screens: { g: "screens", kind: "list", q: a => a.type === "website" ? "Sections from top to bottom" : "Which screens?", help: "One per line: Name | what it shows | main action", def: a => a.type === "game" ? G(a).sc.map(x => x.join(" | ")).join("\n") : scr(a).join("\n") },
    key: { g: "screens", kind: "text", q: "What is the one special feature?", help: "One feature, made very well. The AI puts the most work here.", sug: a => a.type === "game" ? G(a).w : know(a).w, def: a => (a.type === "game" ? G(a).w : know(a).w || [])[0] || "", ph: "for example: a report that is ready to send in one tap" },
    keyHow: { g: "screens", kind: "list", q: "What happens there, step by step?", help: "Optional, but very helpful.", def: a => { const B = a.type === "game" ? G(a) : know(a); return I.val(a, "key") === (B.w || [])[0] ? (B.how || []).join("\n") : ""; }, ph: "First …\nThen …\nAt the end …" },
    out: { g: "screens", kind: "list", q: "What should it not do in the first version?", help: "This keeps the AI from building too much.", def: a => a.type === "game" ? "online multiplayer\naccounts\npurchases" : (know(a).o || []).join("\n") },

    /* look and technology */
    style: { g: "look", kind: "one", q: "Which look fits?", opts: [["calm", "Calm and clear"], ["bright", "Bright and playful"], ["pro", "Professional"], ["warm", "Warm and natural"], ["bold", "Bold and modern"], ["retro", "Retro"], ["you", "The AI suggests one"]], def: a => a.type === "game" ? "bright" : ["business", "website", "booking"].includes(a.type) ? "pro" : "calm" },
    colors: { g: "look", kind: "text", q: "Colors or examples you like", def: "", ph: "for example: dark green and cream, like a small bakery" },
    theme: { g: "look", kind: "one", q: "Light or dark?", opts: [["both", "Both, follows the phone"], ["light", "Light"], ["dark", "Dark"]], def: a => a.type === "game" || a.type === "website" ? "light" : "both" },
    graphics: { g: "look", kind: "one", q: "Graphics", opts: [["2d", "2D"], ["3d", "3D", "More work and a larger app"]], def: "2d", when: a => a.type === "game" },
    icons: { g: "look", kind: "one", q: "Icons", opts: [["line", "Simple line icons"], ["3d", "3D icons"], ["you", "The AI suggests"]], def: "line", when: a => a.type !== "game" },
    motion: { g: "look", kind: "one", q: "Animation", opts: [["little", "Little"], ["some", "Some, where it helps"], ["rich", "A lot"]], def: a => a.type === "game" ? "rich" : "some" },
    ownIcon: { g: "look", kind: "yes", q: a => a.type === "website" ? "Do you already have a logo?" : "Do you already have an app icon?", help: "If yes, attach the file when you send the prompt.", def: false },
    lang: { g: "look", kind: "text", q: "Language of the texts", def: "Simple English", ph: "Simple English" },
    platform: { g: "look", kind: "one", q: "Where will it run?", opts: [["android", "Android phone", "Web app that can be installed"], ["both", "Android and iPhone"], ["all", "Phone and computer"]], def: a => a.type === "business" ? "all" : "android", when: a => a.type !== "website" },
    offline: { g: "look", kind: "one", q: "Must it work without internet?", opts: [["yes", "Yes, completely"], ["part", "Partly"], ["no", "No"]], def: a => a.type === "booking" || a.type === "community" || a.type === "assistant" || I.need(a) ? "part" : "yes", when: a => a.type !== "website" },
    store: { g: "look", kind: "one", q: "Where is the data saved?", opts: [["phone", "On the phone, with a backup file"], ["cloud", "In an account, on all devices", "Needs a server and a privacy concept"]], def: a => ["booking", "community"].includes(a.type) || a.ans.crew === "team" || a.ans.sharing === "live" ? "cloud" : "phone", when: a => a.type !== "website" },
    backend: { g: "look", kind: "one", q: "Which server service?", opts: [["you", "The AI suggests one and explains the costs"], ["firebase", "Firebase"], ["supabase", "Supabase"], ["own", "My own server"]], def: "you", when: a => a.type !== "website" && isServer(a) },
    age: { g: "look", kind: "one", q: "Age of the users", opts: [["13", "13 and older"], ["18", "Adults only"], ["all", "All ages"], ["kids", "Children under 13", "Strict privacy rules"]], def: a => a.topic === "math" ? "kids" : "13" },

    /* extras: everything is off until the user says yes */
    brand: { g: "extras", kind: "yes", q: "Add your name, logo or website link?", def: false, extra: true },
    brandName: { g: "extras", kind: "text", q: "Name", def: "", ph: "Your name or company", when: a => v(a, "brand"), prof: "brand" },
    brandUrl: { g: "extras", kind: "text", q: "Website link", help: "Leave empty for no link.", def: "", ph: "https://", when: a => v(a, "brand"), prof: "url" },
    brandWhere: { g: "extras", kind: "one", q: "Where should it be?", opts: [["about", "Only on the About page"], ["top", "Small, at the top of every screen"]], def: "about", when: a => v(a, "brand") },
    strip: { g: "extras", kind: "yes", q: "Show a small strip with your own products?", def: false, extra: true, when: a => a.type !== "website" },
    stripUrl: { g: "extras", kind: "text", q: "Page with the products", def: "", ph: "https://", when: a => a.type !== "website" && v(a, "strip"), prof: "url" },
    apps: { g: "extras", kind: "yes", q: "Add links to your other apps?", def: false, extra: true, when: a => a.type !== "website" },
    appList: { g: "extras", kind: "list", q: "Which apps?", help: "One per line: Name | link. Only apps that people can already install.", def: "", ph: "My other app | https://play.google.com/…", when: a => a.type !== "website" && v(a, "apps"), prof: "apps" },
    earn: { g: "extras", kind: "one", q: "Should it earn money?", opts: [["free", "No, free without ads"], ["ads", "Ads from an ad network"], ["once", "One-time price"], ["sub", "Subscription"]], def: "free", when: a => a.type !== "website" },
    play: { g: "extras", kind: "yes", q: "Will it go to Google Play?", def: false, extra: true, when: a => a.type !== "website" },
    pkg: { g: "extras", kind: "text", q: "Package name", def: "", ph: "com.yourname.appname", when: a => a.type !== "website" && v(a, "play"), prof: "pkg", make: (p, a) => p.replace(/\.$/, "") + "." + (E.slug(a.name || "app").replace(/-/g, "")) },
    mail: { g: "extras", kind: "text", q: "Contact email for the privacy page", def: "", ph: "name@example.com", when: a => a.type !== "website" && v(a, "play"), prof: "email" },
    host: { g: "extras", kind: "yes", q: "Do you already know where it will be hosted?", def: false, extra: true },
    hostAt: { g: "extras", kind: "text", q: "Address or service", def: "", ph: "for example: GitHub Pages, yourname.github.io/app-name", when: a => v(a, "host"), prof: "host", make: (p, a) => p.replace(/\/$/, "") + "/" + E.slug(a.name || "app") + "/" },

    /* finish */
    build: { g: "finish", kind: "one", q: "How should the AI work?", opts: [["steps", "In versions, and wait for my OK after each one"], ["once", "Everything in one go", "Only good for small apps"]], def: "steps" },
    ask: { g: "finish", kind: "yes", q: "Should it ask you up to 5 questions first?", def: true },
    know2: { g: "finish", kind: "one", q: "How much do you know about programming?", opts: [["none", "Nothing"], ["some", "A little"], ["dev", "I am a developer"]], def: "some" },
    more: { g: "finish", kind: "area", q: "Anything else the AI must know?", help: "Wishes, fixed decisions, things you don't want.", def: "", ph: "Write in your own words" }
  };
  Object.keys(Q).forEach(k => Q[k].id = k);
  I.Q = Q;

  function G(a) { return I.genre(a.ans.genre || a.genre) || I.genre("other"); }
  function GU(a) { return uniq([teach(a) ? "teenagers and adults who want to learn this by playing, without previous knowledge" : "", "teenagers and adults who play a few minutes at a time", "players who like this kind of game but dislike ads and waiting times", "people who rarely play and want an easy start"]); }
  function teach(a) { return a.type === "game" ? !!(I.mine(a, "teach") ? a.ans.teach : Q.teach.def(a)) : a.type === "learning"; }
  function L(a) { return I.lesson(a.ans.lesson || a.lesson); }
  I.G = G; I.teach = teach; I.L = L;

  const PEOPLE = ["users", "problem", "done", "diff"], GPEOPLE = ["users", "diff"], CORE = ["flow", "feed", "feedFrom", "rules", "example", "data"];
  const LOOK = ["style", "colors", "theme", "graphics", "icons", "motion", "ownIcon", "lang", "age", "platform", "offline", "store", "backend"];
  const EXTRA = ["brand", "brandName", "brandUrl", "brandWhere", "strip", "stripUrl", "apps", "appList", "earn", "play", "pkg", "mail", "host", "hostAt"];
  const END = ["screens", "key", "keyHow", "out"], FIN = ["build", "ask", "know2", "more"];
  const TYPEQ = {
    game: ["controls", "levels", "stars", "teach", "lesson", "lessonOwn", "lessons", "comeback", "sound"],
    learning: ["lsub", "level", "tasks", "amount", "source", "repeat", "remind"],
    tracker: ["often", "target", "stats", "remind"],
    utility: ["inputs", "outputs", "live", "save"],
    planner: ["views", "recur", "remind", "sharing"],
    notes: ["kinds", "prompts", "lock", "remind"],
    business: ["docs", "money", "crew"],
    directory: ["filters", "action", "amount", "source", "update"],
    booking: ["offer", "hours", "confirm", "cancel", "remind"],
    community: ["join", "posts", "mod"],
    wellbeing: ["lengths", "guide", "remind"],
    assistant: ["job", "voice", "never", "model"],
    website: ["want", "parts", "facts", "seo", "form"]
  };
  const TYPE_TITLE = { game: "Game details", learning: "Learning", tracker: "Goals and statistics", utility: "Input and result", planner: "Planning", notes: "Entries", business: "Documents and money", directory: "Content and search", booking: "Booking rules", community: "Members and safety", wellbeing: "Sessions", assistant: "The assistant", website: "Content and contact" };
  I.ids = a => { const t = a.type; return [...(t === "game" ? GPEOPLE : PEOPLE), ...(t === "game" ? ["genre", "loop", "goal", "rules", "example"] : t === "website" ? ["flow", "rules", "example"] : CORE), ...(TYPEQ[t] || []), ...END, ...LOOK.filter(k => !(t === "website" && k === "age")), ...EXTRA, ...FIN]; };
  I.all = a => I.ids(a).map(k => Q[k]);
  I.asked = a => I.all(a).filter(q => !q.when || q.when(a));
  const PAGES = [["people", "People and goal", "speak"], ["core", "How it works", "brain"], ["type", "", "puzzle"], ["screens", "Screens and special feature", "phone"], ["look", "Look and technology", "palette"], ["extras", "Extras", "link"], ["finish", "Working with the AI", "robot"]];
  I.pages = a => [{ id: "idea", t: "Your idea", ic: "bulb" }, { id: "type", t: "What kind", ic: "dividers" }, ...(a.type ? PAGES.map(([g, t, ic]) => ({ id: "q-" + g, g, t: t || TYPE_TITLE[a.type], ic })) : [])];
  I.page = (a, g) => I.asked(a).filter(q => q.g === g);
  I.text = (q, k, a) => typeof q[k] === "function" ? q[k](a) : q[k] || "";
  I.label = (a, id, val) => { const o = opt(a, Q[id]).find(x => x[0] === val); return o ? o[1] : String(val == null ? "" : val); };

  /* ---------- old drafts and saved prompts (V1.x) → new answers. Links and branding are NOT taken over: they were never asked. ---------- */
  I.migrate = o => {
    if (!o || o.v === 2) return o;
    const a = I.blank(); a.name = o.appName || ""; a.idea = o.idea || ""; a.research = o.research || "";
    const d = I.detect(a.idea, a.name); a.topic = d.topic; a.genre = d.genre; a.lesson = d.lesson;
    a.type = I.type(o.archetype) ? o.archetype : d.type; if (a.topic && I.topic(a.topic).t !== a.type) a.topic = ""; if (a.type === "game" && !a.genre) a.genre = "other";
    ["users", "problem"].forEach(k => { if (o[k]) a.ans[k] = o[k]; });
    if (o.wow) a.ans.key = o.wow; const p = o.project || {}, x = o.spec || {};
    if (x.wowSteps && x.wowSteps.length) a.ans.keyHow = lines(x.wowSteps).join("\n"); if (x.modelRules && x.modelRules.length) a.ans.rules = lines(x.modelRules).join("\n"); if (x.check) a.ans.example = x.check; if (x.diff) a.ans.diff = x.diff;
    if (a.type === "game" && p.levels) a.ans.levels = +p.levels; if (p.ownIcon) a.ans.ownIcon = true;
    if (o.screens && o.screens.length) a.ans.screens = o.screens.join("\n");
    return a;
  };
})();
