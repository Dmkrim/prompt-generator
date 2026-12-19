/* =========================================================
   Smart engine: detection, suggestions, cleanup, conflicts,
   quality score, prompt synthesis, name variants
   ========================================================= */
(function () {
  const E = {};
  const uniq = a => [...new Set(a.filter(Boolean).map(s => String(s).trim()).filter(Boolean))];
  const lcFirst = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  const ucFirst = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const keepCase = s => /^(PWA|AI|API|UI|UX|Android|Google|iOS|GitHub|Etsy|WhatsApp|ChatGPT|Gemini|Claude|I\b)/.test(s);
  const lc = s => keepCase(s) ? s : lcFirst(s);
  /* one clean sentence fragment from user text: no inner sentence breaks, no end mark */
  E.frag = t => String(t || "").replace(/\s+/g, " ").trim().replace(/[.!?]+\s+(?=\S)/g, "; ").replace(/[.!?;:,\s]+$/, "");
  const end = s => { s = s.trim(); return /[.?!]$/.test(s) ? s : s + "."; };
  E.joinList = arr => { arr = arr.filter(Boolean); if (arr.length <= 1) return arr.join(""); return arr.slice(0, -1).join(", ") + " and " + arr[arr.length - 1]; };

  /* ---------- detection ---------- */
  E.detect = text => {
    const t = " " + String(text || "").toLowerCase() + " ";
    return KB.patterns.map(p => ({ p, hits: p.k.filter(k => t.includes(k)).length }))
      .filter(x => x.hits > 0).sort((a, b) => b.hits - a.hits).map(x => x.p);
  };
  E.archetype = id => KB.archetypes.find(a => a.id === id);
  E.guessArchetype = text => {
    const t = String(text || "").toLowerCase();
    const map = [["game", /game|tetris|puzzle|arcade|snake|play/], ["tracker", /track|habit|log|streak|water|sleep/], ["learning", /learn|quiz|flashcard|study|lesson|language/], ["business", /business|seller|price|invoice|shop|profit|inventory/], ["planner", /plan|task|todo|to-do|schedule|calendar/], ["wellbeing", /calm|breath|meditat|relax|stress|mood/], ["directory", /catalog|directory|list of|browse|recipes/]];
    for (const [id, re] of map) if (re.test(t)) return id;
    return "utility";
  };

  /* ---------- suggestions ---------- */
  E.suggest = A => {
    const arch = E.archetype(A.archetype) || E.archetype(E.guessArchetype(A.idea));
    const pats = E.detect([A.idea, A.problem, A.wow].join(" "));
    const screens = uniq([...(pats[0] ? pats[0].s : []), ...arch.screens, ...(pats[1] ? pats[1].s : []), "Settings", "About"]).slice(0, 9);
    return {
      arch, pats,
      screens,
      smart: uniq([...pats.map(p => p.c), arch.smart]).slice(0, 3),
      wow: uniq([...pats.map(p => p.w), arch.wow, ...KB.wowChips]).slice(0, 7),
      retention: uniq([...pats.map(p => p.r), arch.retention, ...KB.retentionChips]).slice(0, 7),
      online: uniq([...pats.map(p => p.o), ...arch.online]),
      settings: uniq([...pats.flatMap(p => p.t || []), "Dark / light theme", "Reduced motion", "Export data", "Reset app", "About & version"]).slice(0, 10),
      users: uniq([arch.users, ...KB.userChips]).slice(0, 8),
      problem: uniq([arch.problem, ...KB.problemChips]).slice(0, 7)
    };
  };

  /* ---------- full-sentence suggestions for every step ---------- */
  E.topic = A => {
    const pats = E.detect([A.idea, A.problem].join(" "));
    for (const p of pats) { const t = KB.topic[p.k[0]]; if (t) return t; }
    const arch = A.archetype || E.guessArchetype(A.idea);
    return KB.archTopic[arch] || "this task";
  };
  E.sentences = A => {
    const archId = A.archetype || E.guessArchetype(A.idea);
    const arch = E.archetype(archId) || KB.archetypes[0];
    const t = E.topic(A);
    const pats = E.detect([A.idea, A.problem, A.wow].join(" "));
    const biz = archId === "business";
    const idea = uniq([...(KB.archIdeas[archId] || []), ...KB.surprise.filter(x => E.guessArchetype(x) === archId)]).slice(0, 5);
    const users = uniq([
      `busy adults who want to handle ${t} in under a minute a day`,
      `beginners who have never used an app for ${t} and need simple, clear steps`,
      `people who tried other apps for ${t} but gave up because they were too complicated`,
      biz ? `small online sellers and makers who deal with ${t} every week` : `parents who want to manage ${t} for the whole family from one phone`,
      arch.users
    ]);
    const problem = uniq([
      `they forget about ${t} because nothing reminds them at the right moment`,
      `most apps for ${t} are full of ads, sign-ups and settings they never use`,
      `keeping track of ${t} in notes or spreadsheets is slow and messy on a phone`,
      `they can't see their progress with ${t}, so they lose motivation and stop`,
      arch.problem
    ]);
    const wow = uniq([
      ...pats.slice(0, 2).map(p => p.w),
      `a smart daily suggestion for ${t}, based on what the user did before`,
      `a one-tap summary card for ${t} that can be shared to WhatsApp`,
      `results that update instantly while typing, with a smooth animation`,
      arch.wow
    ]).slice(0, 6);
    const retention = uniq([
      `they get a gentle reminder about ${t} at the time they choose`,
      `they don't want to break the streak they see on the home screen`,
      `their progress with ${t} is visible every time they open the app`,
      `the app shows a fresh tip about ${t} every day`,
      `their saved work is always one tap away when they need it again`
    ]);
    return { idea, users, problem, wow, retention, topic: t };
  };

  /* ---------- icon suggestions ---------- */
  E.icons = A => {
    const archId = A.archetype || E.guessArchetype(A.idea);
    const txt = " " + [A.appName, A.idea, A.problem].join(" ").toLowerCase() + " ";
    const hits = KB.iconBank.map(b => ({ b, n: b.k.filter(k => txt.includes(k)).length })).filter(x => x.n).sort((a, b) => b.n - a.n).map(x => x.b);
    const color = KB.archColor[archId] || "sage green";
    const concepts = uniq([...hits.slice(0, 2).map(h => h.launch), KB.archIcon[archId]]);
    const launcher = uniq([
      `${concepts[0]}, drawn as one bold, flat white shape on a ${color} background`,
      `${concepts[1] || concepts[0]}, in a soft 3D glossy style with a gentle shadow on a light background`,
      `${concepts[2] || concepts[0]}, as a minimal line icon in ${color} on a white background`
    ]);
    const syms = uniq([...(A.screens || []).map(s => KB.screenSym[String(s).toLowerCase()]), ...hits.slice(0, 4).map(h => h.sym), "settings", "share", "help"]).slice(0, 14);
    return { launcher, symbols: syms.map(sym => ({ sym, e: KB.symEmoji[sym] || (KB.iconBank.find(b => b.sym === sym) || {}).e || "◻️" })) };
  };

  /* ---------- difficulty ---------- */
  E.difficulty = A => {
    const all = [A.idea, ...(A.online || []), A.wow, ...(A.rules || [])].join(" ").toLowerCase();
    let pts = 0; const why = [];
    if (/account|log ?in|sign ?in/.test(all)) { pts += 3; why.push("user accounts need a secure backend"); }
    if (/sync|real-?time|community|chat|multi-?user/.test(all)) { pts += 3; why.push("real-time or synced data needs a server"); }
    if (/payment|subscription|purchase/.test(all)) { pts += 3; why.push("payments need billing integration"); }
    if (/camera|barcode|scan|bluetooth|nfc|gps|location|map/.test(all)) { pts += 2; why.push("device features like the camera or location need permissions and testing"); }
    if (/api|live data|weather|ai assistant|gemini/.test(all)) { pts += 1; why.push("calling an online API needs error handling and offline fallbacks"); }
    if (/push notification|reminder/.test(all)) { pts += 1; why.push("reminders and notifications are limited in PWAs and need careful testing"); }
    if (/game|animation|physics/.test(all)) { pts += 1; why.push("smooth game loops and animations need performance tuning"); }
    if (/pdf|export|chart|statistic/.test(all)) { pts += 1; why.push("charts or file export add extra code"); }
    const n = (A.screens || []).length; if (n > 8) { pts += 1; why.push(n + " screens is a larger build"); }
    const level = pts >= 6 ? "Advanced" : pts >= 2 ? "Intermediate" : "Beginner";
    if (!why.length) why.push("it is a static app with local storage, a manifest and a simple service worker");
    return { level, why };
  };

  /* ---------- cleanup (deterministic, no AI) ---------- */
  E.clean = (text) => {
    const before = String(text || "");
    const changes = [];
    let t = before.replace(/\s+/g, " ").trim();
    t = t.replace(/\s+([,.!?;:])/g, "$1").replace(/([,;:])(?=[A-Za-z])/g, "$1 ").replace(/([!?.]){2,}/g, "$1").replace(/,{2,}/g, ",");
    t = t.replace(/[A-Za-z][A-Za-z'-]*/g, w => {
      const low = w.toLowerCase();
      if (KB.misspell[low]) { const r = KB.misspell[low]; changes.push(w + " → " + r); return /^[A-Z]/.test(w) && !/^[A-Z]/.test(r) ? ucFirst(r) : r; }
      if (KB.terms[low] && w !== KB.terms[low]) { changes.push(w + " → " + KB.terms[low]); return KB.terms[low]; }
      if (w === "i") { changes.push("i → I"); return "I"; }
      return w;
    });
    t = t.replace(/\b(\w+) \1\b/gi, (m, w) => { if (/^(that|had|very|so)$/i.test(w)) return m; changes.push("repeated word '" + w + "' removed"); return w; });
    return { before, after: t, changes: uniq(changes), changed: t !== before.trim() };
  };

  E.diff = (a, b) => {
    const A = String(a).split(/\s+/).filter(Boolean), B = String(b).split(/\s+/).filter(Boolean);
    if (A.length * B.length > 90000) return { a: esc(a), b: esc(b) };
    const dp = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
    for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    let i = 0, j = 0; const oa = [], ob = [];
    while (i < A.length && j < B.length) {
      if (A[i] === B[j]) { oa.push(esc(A[i])); ob.push(esc(B[j])); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { oa.push('<del>' + esc(A[i]) + '</del>'); i++; }
      else { ob.push('<mark class="wipe">' + esc(B[j]) + '</mark>'); j++; }
    }
    while (i < A.length) oa.push('<del>' + esc(A[i++]) + '</del>');
    while (j < B.length) ob.push('<mark class="wipe">' + esc(B[j++]) + '</mark>');
    return { a: oa.join(" "), b: ob.join(" ") };
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  E.esc = esc;

  /* ---------- contradictions ---------- */
  E.conflicts = (A, S) => {
    const txt = [A.idea, A.problem, A.wow, A.retention, ...(A.online || []), ...(A.rules || []), ...(A.appSettings || [])].join(" | ");
    const out = [];
    const offline = (A.online || []).includes("None – fully offline");
    if (offline && (A.online || []).length > 1) out.push({ id: "offline-online", msg: "You picked 'None – fully offline' together with online extras. Remove one of them.", step: "online" });
    KB.conflicts.forEach((c, i) => { if (c.a.test(txt) && c.b.test(txt)) out.push({ id: "r" + i, msg: c.msg, step: "rules" }); });
    const enabled = E.enabledSections(S).length;
    if ((A.sentences || 0) < enabled) out.push({ id: "len", msg: `You asked for ${A.sentences} sentences, but ${enabled} sections are switched on. Use at least ${enabled} sentences.`, step: "length" });
    const n = (A.screens || []).length;
    if (n > 10 && E.difficulty(A).level === "Beginner") out.push({ id: "scr", msg: `${n} screens is a lot for a beginner build. Consider 4 to 8 screens.`, step: "screens" });
    if (n < 2) out.push({ id: "scr2", msg: "Add at least 2 screens (for example Home and Settings).", step: "screens" });
    if ((A.appSettings || []).includes("Language") && /english only/i.test(txt)) out.push({ id: "lang", msg: "'Language' setting conflicts with an English-only app.", step: "settings" });
    return out;
  };

  /* ---------- quality score ---------- */
  E.score = (A, S, opts = {}) => {
    let s = 0; const tips = [];
    const add = (ok, pts, tip) => { if (ok) s += pts; else tips.push({ tip, pts }); };
    add((A.idea || "").length >= 40, 15, "Describe the idea in one full sentence (40+ characters)");
    add((A.users || "").split(" ").length >= 3 && !/everyone|anyone|all people/i.test(A.users || ""), 12, "Name a specific target user, not 'everyone'");
    add((A.problem || "").length >= 20, 12, "Explain the problem in a short sentence");
    add((A.wow || "").length >= 10, 10, "Pick one wow feature");
    add((A.retention || "").length >= 8, 8, "Say why people will come back");
    const n = (A.screens || []).length; add(n >= 3 && n <= 10, 10, "Use 3 to 10 screens");
    add((A.rules || []).length >= 3, 8, "Add at least 3 hard rules");
    add((A.online || []).length >= 1, 5, "Decide about online extras (or choose fully offline)");
    add(!E.conflicts(A, S).length, 10, "Fix the contradictions");
    add(!!opts.cleaned, 5, "Run the cleanup check");
    add((A.sentences || 0) >= 18, 5, "Use 18+ sentences for a detailed prompt");
    return { score: Math.min(100, s), tips: tips.sort((a, b) => b.pts - a.pts) };
  };

  /* ---------- prompt synthesis ---------- */
  E.enabledSections = S => KB.sections.filter(([id]) => !(S.sections && S.sections[id] === false));
  const RULE = {
    "Offline-first": "The app {m} be offline-first and open without internet after the first visit",
    "No account required": "The app {m} work without any account or sign-in",
    "No ads": "The app {m} not show ads",
    "Portrait only": "The layout {m} be locked to portrait orientation",
    "Touch targets at least 48 × 48 px": "Every tappable element {m} be at least 48 × 48 px with 8 px spacing",
    "Body text at least 16 px": "Body text and inputs {m} be at least 16 px so Android does not zoom",
    "Works on screens from 360 px wide": "The layout {m} work on screens from 360 px wide without horizontal scrolling",
    "Loads in under 2 seconds": "The app {m} load in under 2 seconds on a mid-range Android phone",
    "Data stays on the phone": "All user data {m} stay on the phone in localStorage or IndexedDB",
    "Dark and light mode": "The app {m} support dark and light mode and follow the system setting by default",
    "Accessible colors (WCAG AA)": "Text and buttons {m} meet WCAG AA color contrast",
    "No external libraries": "The code {m} use plain HTML, CSS and JavaScript with no external libraries"
  };
  const ONLINE = {
    "Backup and restore file": "a backup and restore file the user can save and load",
    "Cloud sync": "cloud sync between devices",
    "Live data from an API": "live data from a public API, cached for offline use",
    "Share via messaging apps": "sharing through the Android share sheet to WhatsApp, Telegram or email",
    "User accounts": "optional user accounts",
    "AI assistant (user key)": "an optional AI assistant that uses the user's own API key stored on the phone",
    "Community features": "community features",
    "Push notifications": "push notifications"
  };
  const CACHE = { cache: "cache-first app shell", network: "network-first", swr: "stale-while-revalidate" };
  const PLATFORM = { android: "an Android-first PWA optimized for Chrome on Android", cross: "a cross-platform PWA for Android and iOS Safari", responsive: "a responsive website that can also be installed as a PWA" };

  E.candidates = (A, S) => {
    const m = S.tone === "strict" ? "MUST" : "must";
    const sug = E.suggest(A);
    const screens = uniq(A.screens || []);
    const n = screens.length;
    const users = E.frag(A.users) || sug.arch.users;
    const problem = E.frag(A.problem) || sug.arch.problem;
    const idea = E.frag(A.idea) || sug.arch.idea;
    const wow = E.frag(A.wow) || sug.arch.wow;
    const ret = E.frag(A.retention) || sug.arch.retention;
    const online = (A.online || []).filter(x => x !== "None – fully offline");
    const offline = !online.length;
    const diff = E.difficulty(A);
    const rules = A.rules || [];
    const setts = uniq(A.appSettings && A.appSettings.length ? A.appSettings : sug.settings);
    const C = {};
    C.screens = [`The app has ${n} screens: ${E.joinList(screens)}.`,
      ...screens.map(s => { const d = KB.screenDesc[s.toLowerCase()]; return `The ${s} screen ${d || "focuses on one clear task with a single primary button"}.`; }),
      "Navigation is simple, and the Android Back button always returns to the previous screen.",
      "Every screen has one clear primary action placed in the bottom third for thumb reach."];
    C.problem = [`The main problem it solves: ${lc(problem)}.`,
      "Existing options are too complicated, need an account or are full of ads, so people give up.",
      "The app should remove this pain within the first 30 seconds of use."];
    C.users = [`It is built for ${lc(users)}.`,
      "They use an Android phone, often with one hand and only a few minutes at a time.",
      S.tone === "senior" ? "Some users are power users, so add shortcuts without cluttering the main flow." : "They are not technical, so every label uses plain, friendly words.",
      "Design for a first-time user who opens the app without any tutorial."];
    C.what = [/^(a|an|the)\s/i.test(idea) ? `The app is ${lc(idea)}.` : end(ucFirst(idea)),
      ...(S.framework === "story" ? [`User story: as one of ${lc(users)}, I want this app so that this problem disappears from my day.`] : []),
      "The main value is speed and clarity, so the user reaches the key result in as few taps as possible.",
      offline ? "All core features work without internet." : "Core features work offline, and online extras add value when connected."];
    C.smart = [...sug.smart.slice(0, 2).map((c, i) => i === 0 ? `The smart core ${c}.` : `It also ${c}.`),
      "All logic runs on the phone in plain JavaScript, so results are instant and private.",
      "It remembers the user's recent choices and offers them first next time."];
    C.wow = [`The wow feature is ${lc(wow)}.`,
      "Polish this feature first, with smooth 60 fps animation and haptic feedback on supported phones.",
      "The user should see it within the first minute of use."];
    C.retention = [/^(they|it|every|each|when|there|people|users|he|she|we|you|the app|their)\b/i.test(ret) ? `People will come back because ${lc(ret)}.` : `People will come back because of ${lc(ret)}.`,
      "A gentle, optional reminder can be turned off in Settings.",
      "Visible progress on the main screen makes every visit feel rewarding."];
    C.online = offline
      ? ["The app works fully offline and needs no server or account.", "If a connection is available, nothing ever waits for the network.", "Data can be exported as a file so the user never loses it."]
      : [`When connected, the app offers ${E.joinList(online.map(o => ONLINE[o] || lc(o)))}.`,
        `Every online feature is optional, and the app ${m} still work offline with a friendly message when there is no connection.`,
        "Online data is cached so the last result is visible offline."];
    C.difficulty = [`Build difficulty for an Android PWA developer is ${diff.level}.`,
      `The reason is that ${diff.why.slice(0, 2).join(", and ")}.`,
      "The main technical parts are the service worker for offline caching, the web app manifest and wrapping for Google Play as a Trusted Web Activity."];
    const ruleS = rules.map(r => RULE[r] ? RULE[r].replace("{m}", m) + "." : end(`Hard rule: ${E.frag(r)}`));
    const pwa = S.pwa || {};
    C.rules = [...ruleS,
      `Build it as ${PLATFORM[pwa.platform] || PLATFORM.android}.`,
      `Use a ${CACHE[pwa.cache] || CACHE.cache} caching strategy with an offline fallback page.`,
      `Primary buttons ${m} be at least ${pwa.touch === "44" ? "44 × 44" : "48 × 48"} px and placed within thumb reach.`,
      pwa.orientation === "adaptive" ? "The layout adapts to portrait and landscape." : "The layout is designed for portrait first.",
      `Animations ${m} use only transform and opacity and respect prefers-reduced-motion.`,
      ...(S.tone === "senior" ? ["Handle edge cases such as empty states, very long text, storage full and interrupted saves."] : [])];
    C.count = [`There are exactly ${n} distinct screens.`, "Dialogs and bottom sheets do not count as screens.", "Do not add extra screens unless they are needed for these features."];
    const first = screens.slice(0, 2);
    C.steps = ["Step 1: set up the project with index.html, styles.css, app.js, manifest.json and sw.js.",
      `Step 2: build the ${E.joinList(first)} screen${first.length > 1 ? "s" : ""} with the core logic and local storage.`,
      "Step 3: add the remaining screens, the smart core and the wow feature.",
      `Step 4: add offline caching with a ${CACHE[pwa.cache] || CACHE.cache} strategy and an offline fallback page.`,
      "Step 5: add Settings, dark mode, reduced motion and accessibility checks.",
      "Step 6: test on a real Android phone in Chrome, offline and with large font size.",
      "Step 7: host on GitHub Pages with HTTPS and check the PWA with Lighthouse.",
      "Step 8: build the Google Play package with PWABuilder, with assetlinks.json, a 512 × 512 px icon and a maskable icon."];
    C.output = ["Any important result or generated text is shown in a clean, readable box with a large one-tap Copy button.",
      "After copying, the button changes to a check mark with the word Copied for two seconds.",
      "A Share button opens the Android share sheet."];
    const ic = E.icons(A);
    const icSyms = (A.icons && A.icons.length ? A.icons : ic.symbols.map(x => x.sym));
    C.icons = [`The launcher icon is ${lc(E.frag(A.icon) || ic.launcher[0])}.`,
      `Inside the app, use Material Symbols Rounded icons: ${E.joinList(icSyms)}.`,
      "Provide the launcher icon as 512 × 512 px and 192 × 192 px PNG files, plus a maskable version with the design inside the central 80% safe zone.",
      "Every icon button also has a short text label or an accessible name.",
      "Use one icon style and one stroke weight across the whole app."];
    C.settings = [`Settings include ${E.joinList(setts.map(lc))}.`,
      "Every setting has a safe default and is saved on the phone immediately.",
      "A Reset button restores the defaults after a confirmation."];
    return C;
  };

  E.allocate = (S, total) => {
    const secs = E.enabledSections(S).map(([id]) => id);
    const W = { screens: 3, steps: 3, rules: 2.5, what: 1.4, smart: 1.3, users: 1.2 };
    const budget = {}; secs.forEach(id => budget[id] = 1);
    let left = Math.max(0, total - secs.length);
    const custom = S.budget || {};
    while (left > 0) {
      let best = null, bestV = -1;
      secs.forEach(id => { const w = (custom[id] || W[id] || 1); const v = w / budget[id]; if (v > bestV) { bestV = v; best = id; } });
      budget[best]++; left--;
    }
    return budget;
  };

  E.build = (A, S) => {
    const C = E.candidates(A, S);
    const secs = E.enabledSections(S);
    const total = Math.max(secs.length, A.sentences || 20);
    const budget = E.allocate(S, total);
    let sections = secs.map(([id, label]) => ({ id, label, want: budget[id], s: C[id].slice(0, budget[id]) }));
    /* redistribute unused budget to sections that still have candidates */
    let missing = sections.reduce((t, x) => t + (x.want - x.s.length), 0);
    let guard = 50;
    while (missing > 0 && guard--) {
      const cand = sections.filter(x => C[x.id].length > x.s.length).sort((a, b) => (C[b.id].length - b.s.length) - (C[a.id].length - a.s.length))[0];
      if (!cand) break; cand.s.push(C[cand.id][cand.s.length]); missing--;
    }
    sections.forEach(x => x.want = x.s.length);
    const count = sections.reduce((t, x) => t + x.s.length, 0);
    const text = E.format(A, S, sections);
    return { text, sections, count, asked: A.sentences, tokens: Math.ceil(text.length / 4), words: text.split(/\s+/).length };
  };

  E.modelFmt = S => { if (S.format && S.format !== "auto") return S.format; const m = KB.models.find(x => x.id === S.model); return m ? m.fmt : "plain"; };

  E.preamble = (A, S) => {
    const role = S.tone === "designer" ? "an expert UI/UX designer and Android PWA developer" : S.tone === "beginner" ? "a patient, expert Android PWA developer who explains every step in plain language" : S.tone === "mvp" ? "a pragmatic Android PWA developer focused on shipping a working MVP fast" : "an expert Android PWA developer and UI/UX designer";
    const fw = {
      spec: `You are ${role}. Build the app described in this specification.`,
      rtf: `Role: you are ${role}. Task: build the app described below. Format: return complete, working files.`,
      rise: `Role: you are ${role}. Input: the app specification below. Steps: follow the build steps in order. Execution: return complete, working files.`,
      care: `Context: you are ${role}. Action: build the app below. Result: a working, installable PWA. Example: follow the screen list exactly.`,
      cot: `You are ${role}. Think step by step: first plan the files and data model, then write the code.`,
      story: `You are ${role}. Build the app described by this product story and specification.`
    };
    return fw[S.framework] || fw.spec;
  };
  E.closing = S => {
    const out = [];
    if (S.selfCheck !== false) out.push("Before answering, check that every section above is covered.");
    out.push("Return complete code for every file, with no placeholders.");
    return out;
  };

  E.format = (A, S, sections) => {
    const fmt = E.modelFmt(S);
    const pre = S.roleLine !== false ? E.preamble(A, S) : "";
    const post = E.closing(S);
    const note = A.research ? E.frag(A.research) + "." : "";
    const appName = E.frag(A.appName) || "";
    const head = appName ? `App name: ${appName}` : "";
    const tag = id => id.replace(/[^a-z]/g, "_");
    if (fmt === "json") {
      const o = {}; if (appName) o.app_name = appName; if (pre) o.role = pre;
      sections.forEach(x => o[tag(x.id)] = x.s.join(" ")); if (note) o.market_research = note; o.final_check = post.join(" ");
      return JSON.stringify(o, null, 2);
    }
    if (fmt === "xml") {
      let t = ""; if (pre) t += `<role>${pre}</role>\n\n`; if (head) t += `<app_name>${appName}</app_name>\n\n`;
      sections.forEach(x => t += `<${tag(x.id)} title="${x.label}">\n${x.s.join("\n")}\n</${tag(x.id)}>\n\n`);
      if (note) t += `<market_research>${note}</market_research>\n\n`;
      return t + `<final_check>${post.join(" ")}</final_check>`;
    }
    if (fmt === "markdown") {
      let t = ""; if (head) t += `# ${appName}\n\n`; if (pre) t += `**Role:** ${pre}\n\n`;
      sections.forEach((x, i) => t += `## ${i + 1}. ${x.label}\n` + (x.s.length > 2 ? x.s.map(s => "- " + s).join("\n") : x.s.join(" ")) + "\n\n");
      if (note) t += `## Market research\n${note}\n\n`;
      return t + `**Final check:** ${post.join(" ")}`;
    }
    if (fmt === "numbered") {
      let t = ""; if (pre) t += pre + "\n\n"; if (head) t += head + "\n\n";
      sections.forEach((x, i) => t += `${i + 1}. ${x.label}: ${x.s.join(" ")}\n\n`);
      if (note) t += `Market research: ${note}\n\n`;
      return t + post.join(" ");
    }
    let t = ""; if (pre) t += pre + "\n\n"; if (head) t += head + "\n\n";
    sections.forEach(x => t += `${x.label}: ${x.s.join(" ")}\n\n`);
    if (note) t += `Market research: ${note}\n\n`;
    return t + post.join(" ");
  };

  E.summary = A => [
    ["App type", (E.archetype(A.archetype) || {}).label || "Auto"], ["App name", A.appName], ["Idea", A.idea], ["For whom", A.users], ["Problem", A.problem],
    ["Wow feature", A.wow], ["Comes back because", A.retention], ["Screens", (A.screens || []).join(", ")], ["Online extras", (A.online || []).join(", ")],
    ["Hard rules", (A.rules || []).join(", ")], ["App settings", (A.appSettings || []).join(", ")], ["App icon", A.icon], ["In-app icons", (A.icons || []).join(", ")], ["Sentences", A.sentences]
  ].filter(r => r[1]);

  /* ---------- name variants ---------- */
  E.nameVariants = (name, count = 5) => {
    name = String(name || "").trim().replace(/\s+/g, " "); if (!name) return [];
    const words = name.split(" "), low = name.toLowerCase();
    const SMALL = /^(to|for|of|and|the|a|an|in|on|with|by|my)$/i;
    const titled = arr => arr.map((w, i) => /^[A-Z0-9]{2,}$/.test(w) ? w : (i > 0 && SMALL.test(w)) ? w.toLowerCase() : ucFirst(w)).join(" ");
    const okv = arr => arr.length && !arr.some((w, i) => i && w.toLowerCase() === arr[i - 1].toLowerCase()) && !SMALL.test(arr[arr.length - 1]) && !(SMALL.test(arr[0]) && arr.length < 2);
    const buckets = { drop: [], swapLast: [], swapFirst: [], swapMid: [], extra: [] };
    const push = (b, arr) => { arr = arr.join(" ").split(" ").filter(Boolean); if (okv(arr)) buckets[b].push(titled(arr)); };
    if (words.length >= 3) words.forEach((w, i) => { if (!SMALL.test(w)) push("drop", words.filter((_, k) => k !== i)); });
    words.forEach((w, i) => {
      (KB.syn[w.toLowerCase()] || []).forEach(sy => { const v = words.slice(); v[i] = sy; push(i === words.length - 1 ? "swapLast" : i === 0 ? "swapFirst" : "swapMid", v); });
    });
    ["Pro", "Go", "Plus", "Daily", "Easy", "Smart", "Mini", "Classic"].forEach((x, k) => push("extra", k % 2 ? [x, ...words] : [...words, x]));
    const order = words.length >= 4 ? ["drop", "swapLast", "drop", "swapMid", "swapFirst", "extra"] : ["swapLast", "swapFirst", "swapMid", "swapLast", "drop", "extra", "extra"];
    const out = [], seen = new Set([low]);
    const take = b => { while (buckets[b].length) { const v = buckets[b].shift(); const k = v.toLowerCase(); if (!seen.has(k) && v.length <= 30 && v.length > 2) { seen.add(k); out.push(v); return true; } } return false; };
    let guard = 60; while (out.length < count && guard--) { let any = false; for (const b of order) { if (out.length >= count) break; if (take(b)) any = true; } if (!any) break; }
    return out.slice(0, count);
  };
  E.nameNotes = name => {
    const n = String(name || "").trim(); const notes = [];
    if (n.length > 30) notes.push({ bad: true, t: `Too long for Google Play: ${n.length} of 30 characters.` });
    else notes.push({ bad: false, t: `${n.length} of 30 characters – fits the Google Play title limit.` });
    if (/\b(google|android|chatgpt|gemini|claude|whatsapp|instagram|tiktok|facebook|youtube|apple|iphone|netflix|disney|lego|minecraft|pokemon|tetris)\b/i.test(n)) notes.push({ bad: true, t: "Contains a brand or trademarked word. This can get an app rejected or removed." });
    if (/\b(best|#1|top|free|no\.? ?1|number one)\b/i.test(n)) notes.push({ bad: true, t: "Words like 'Best', 'Top', '#1' or 'Free' in the title are not allowed by Google Play metadata rules." });
    const kw = n.toLowerCase().split(/\s+/).filter(w => KB.syn[w]);
    if (kw.length) notes.push({ bad: false, t: "Search words people use: " + kw.join(", ") + "." });
    if (n.split(/\s+/).length === 1) notes.push({ bad: false, t: "One-word names are memorable but harder to find in search. Consider adding a keyword." });
    return notes;
  };
  E.crowd = apps => { const n = apps.length; return n >= 7 ? "Crowded" : n >= 3 ? "Some" : "Open"; };

  E.countSentences = text => (String(text).match(/[^.!?]+[.!?]+(\s|$)/g) || []).length;

  window.Engine = E;
})();
