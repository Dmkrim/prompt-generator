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
  /* whole-word matching: "daily" must not match "ai", "card" must not match "car" */
  const RE_CACHE = {};
  E.kre = k => RE_CACHE[k] || (RE_CACHE[k] = new RegExp(k.length <= 3 ? "\\b" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "s?\\b" : "\\b" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
  E.stripNeg = t => String(t || "").replace(/\b(no|zero|without|free of|at no|no extra|never any)\s+(extra\s+)?(cost|costs|price|prices|charge|fees?|ads|account|accounts|sign-?ups?)\b/gi, " ");
  E.archetype = id => KB.archetypes.find(a => a.id === id);
  E.guessArchetype = text => {
    const t = String(text || "").toLowerCase();
    const map = [["game", /\b(games?|bingo|tetris|puzzles?|arcade|snake|play|player|levels?|crossword|trivia|match-3|memory game)\b/], ["learning", /\b(learn\w*|quiz\w*|flashcards?|study|lessons?|language|vocabulary|words)\b/], ["business", /\b(business|sellers?|pric\w*|invoices?|shop|profit|inventory|stock|clients?|etsy|orders?)\b/], ["tracker", /\b(track\w*|habits?|log|streaks?|water|sleep|reminders?|goals?)\b/], ["planner", /\b(plan\w*|tasks?|todo|to-do|schedul\w*|calendar|agenda|email)\b/], ["wellbeing", /\b(calm|breath\w*|meditat\w*|relax\w*|stress|mood|gratitude)\b/], ["directory", /\b(catalog\w*|directory|browse|recipes|collection|guide)\b/]];
    for (const [id, re] of map) if (re.test(t)) return id;
    return "utility";
  };

  /* ---------- suggestions ---------- */
  /* ---------- full-sentence suggestions for every step ---------- */
  const art = w => /^[aeiou]/i.test(w) ? "an" : "a";
  /* every template line must fit this app: lines with domain words are kept only if the user's own
     answers mention them or the app type fits (fixes leftover lines from other templates) */
  /* read the topic, the users and the goal straight from the user's own words */
  const plural = w => /(s|sh|ch|x)$/.test(w) ? w : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s";
  const own = t => t.replace(/\b(my|our)\b/g, "their").replace(/\b(me|us)\b/g, "them");
  E.parseIdea = (text, archId, arch) => {
    let t = String(text || "").toLowerCase().replace(/[.!?]+\s.*$/, "").replace(/^\s*(i want |i need |make |build |create )?(an? |the )?/, "").trim();
    let label = "", goal = "", aud = "";
    const mFor = t.match(/\bfor (?:my |our |the |a |an )?([a-z][a-z\s-]{2,40}?)(?=\s(?:that|to|who|with|so|which|where)\b|[,.]|$)/);
    if (mFor && !/^(free|fun|everyone|people|all|daily|work|home)$/.test(mFor[1].trim())) { const w = mFor[1].trim().split(/\s+/); w[w.length - 1] = plural(w[w.length - 1]); aud = w.join(" "); }
    if (!aud) { const mA = t.match(/\b((?:new |young |busy |small |first-time |office |remote |adult |high-school |college )*(?:employees|students|kids|children|parents|teachers|sellers|makers|beginners|teams|workers|managers|learners|families|seniors|teens|teenagers|owners|walkers|travelers|freelancers|founders|nurses|drivers|gamers|readers|writers|designers|developers))\b/); if (mA) aud = mA[1].trim(); }
    const mApp = t.match(/\bapp (?:to|that|which|for|where you can|where i can)\s+(?:helps? (?:you |people |users |me |us )?(?:to )?)?([a-z]+)\s+((?:my|your|our|their|the|a|an)\s+)?([a-z][a-z\s-]{2,40}?)(?=\s(?:for|with|so|and|in|on|that|by)\b|[,.]|$)/);
    if (mApp && !/^(the|a|an|my|your)$/.test(mApp[1])) { goal = own((mApp[1].endsWith("s") && !/(ss|us)$/.test(mApp[1]) ? mApp[1].slice(0, -1) : mApp[1]) + " " + ((mApp[2] || "").trim() ? own(mApp[2].trim()) + " " : "") + mApp[3].trim()); label = mApp[3].trim().split(/\s+/).slice(-3).join(" "); }
    if (!label) { const pre = t.split(/\s(?:for|that|to|which|with|where|so)\s|,/)[0].replace(/\b(simple|small|new|little|free|android|pwa|mobile)\b/g, "").replace(/\bapp(lication)?\b/g, "").trim(); label = pre.split(/\s+/).filter(Boolean).slice(-3).join(" "); }
    if (!label || label.length < 3) label = arch.label.toLowerCase().split(" / ")[0];
    label = label.replace(/\s+/g, " ").trim();
    if (!goal) goal = "get things done";
    const who0 = aud || (archId === "game" ? "players who enjoy short game breaks" : `people who want to ${goal}`);
    return {
      label, goal, aud, parsed: true,
      who: [who0, aud ? `${aud} who want a simpler way to ${goal}` : `beginners who want ${art(label)} ${label} app without ads or sign-ups`],
      pains: [`existing ${label} apps are cluttered, full of ads or need an account`, arch.problem],
      hooks: archId === "game" ? ["they want to beat their best score and unlock the next level", arch.retention] : archId === "learning" ? ["they see how many new items they mastered this week", arch.retention] : [`their ${label} is always up to date and one tap away`, arch.retention]
    };
  };
  /* ---------- icon suggestions ---------- */
  /* ---------- difficulty ---------- */
  /* ---------- cleanup (deterministic, no AI) ---------- */
  E.clean = (text, preserve) => {
    const keep = new Set((preserve || []).map(w => String(w).trim().toLowerCase()).filter(Boolean));
    const before = String(text || "");
    const changes = [];
    let t = before.replace(/\s+/g, " ").trim();
    t = t.replace(/\s+([,.!?;:])/g, "$1").replace(/([,;:])(?=[A-Za-z])/g, "$1 ").replace(/([!?.]){2,}/g, "$1").replace(/,{2,}/g, ",");
    t = t.replace(/[A-Za-z][A-Za-z'-]*/g, w => {
      const low = w.toLowerCase();
      if (keep.has(low)) return w;
      if (KB.misspell[low]) { const r = KB.misspell[low]; changes.push(w + " → " + r); return /^[A-Z]/.test(w) && !/^[A-Z]/.test(r) ? ucFirst(r) : r; }
      if (KB.terms[low] && w !== KB.terms[low]) { changes.push(w + " → " + KB.terms[low]); return KB.terms[low]; }
      if (w === "i") { changes.push("i → I"); return "I"; }
      return w;
    });
    (KB.grammar || []).forEach(([re, rep, note]) => { if (re.test(t)) { t = t.replace(re, rep); changes.push(note); } });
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
  /* ---------- quality score ---------- */
  /* ---------- prompt synthesis ---------- */
  /* screens that the features need but the list does not have */
  /* project answers (questions 7–19) → release & build blocks outside the sentence count */
  const slug = t => String(t || "my-app").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "my-app";
  E.slug = slug;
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


  /* =========================================================
     V3 + V4 tools
     ========================================================= */
  /* two prompts: product (ideation) + code (for AI coding tools) */
  /* manifest.json + icon checklist */
  const HEX = { utility: "#5b7189", tracker: "#5f7f6d", game: "#5b3f8c", learning: "#c7772f", directory: "#2f8a87", planner: "#4b5aa8", business: "#2d4a7a", wellbeing: "#8a7fb5" };
  E.manifest = A => {
    const archId = A.archetype || E.guessArchetype(A.idea);
    const name = (E.frag(A.appName) || "My App").slice(0, 45);
    let short = name.split(" ").reduce((acc, w) => (acc + " " + w).trim().length <= 12 ? (acc + " " + w).trim() : acc, "") || name.slice(0, 12);
    const color = HEX[archId] || "#5f7f6d";
    const portrait = (A.rules || []).includes("Portrait only");
    const sc = (A.screens || []).filter(x => !/^(home|today|start|settings|about)$/i.test(x)).slice(0, 3);
    const m = {
      name, short_name: short, description: (E.frag(A.idea) || name).slice(0, 130), id: "./", start_url: "./", scope: "./",
      display: "standalone", orientation: portrait ? "portrait" : "any", background_color: "#ffffff", theme_color: color, lang: "en",
      categories: ({ game: ["games"], learning: ["education"], business: ["business", "productivity"], wellbeing: ["health", "lifestyle"], tracker: ["productivity", "lifestyle"], planner: ["productivity"], directory: ["lifestyle"], utility: ["utilities"] })[archId] || ["utilities"],
      icons: [{ src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" }, { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" }, { src: "icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
      shortcuts: sc.map(x => ({ name: x, url: "./?screen=" + encodeURIComponent(x.toLowerCase().replace(/\s+/g, "-")) }))
    };
    const checklist = [
      "icons/icon-192.png – 192 × 192 px launcher icon (PNG)",
      "icons/icon-512.png – 512 × 512 px icon (PNG), also used for the Google Play store icon",
      "icons/maskable-512.png – 512 × 512 px with the design inside the central 80% (safe zone), full-bleed background",
      "Google Play feature graphic – 1024 × 500 px (JPG or PNG, no transparency)",
      "At least 2 phone screenshots – 1080 × 1920 px recommended",
      `Theme color ${color} matches the top bar; background color #ffffff matches the splash screen`,
      ".well-known/assetlinks.json with your package name and SHA-256 fingerprint (plus an empty .nojekyll file on GitHub Pages)"
    ];
    return { json: JSON.stringify(m, null, 2), checklist, color, short };
  };

  /* Google Play / TWA readiness */
  E.audit = A => {
    const txt = [A.idea, A.wow, ...(A.online || []), ...(A.rules || []), ...(A.screens || []), ...(A.appSettings || [])].join(" ").replace(/\b(no|without|never)\s+(an?\s+)?(ads|account|accounts|sign-?ups?|sign-?in|login)\b/gi, "").replace(/\bNo account required\b|\bNo ads\b/gi, "");
    const found = KB.audit.filter(x => x.re.test(txt)).map(x => ({ lvl: x.lvl, t: x.t }));
    const req = [
      { lvl: "todo", t: "Host the app on HTTPS (GitHub Pages works) and pass the PWA install check in Chrome." },
      { lvl: "todo", t: "Build the Android App Bundle (AAB) with PWABuilder, and keep the signing key safe." },
      { lvl: "todo", t: "Publish .well-known/assetlinks.json so the address bar is hidden." },
      { lvl: "todo", t: "Privacy policy URL, Data safety form, content rating and target audience in Play Console." },
      { lvl: "todo", t: "512 × 512 px icon, 1024 × 500 px feature graphic and at least 2 screenshots." }
    ];
    const bad = found.filter(x => x.lvl === "bad").length, warn = found.filter(x => x.lvl === "warn").length;
    const verdict = bad ? "Needs native Android code for some features" : warn ? "Fits a TWA – check the warnings" : "Fits a Trusted Web Activity well";
    return { verdict, bad, warn, items: found, req };
  };

  /* offline simulator */
  E.offline = A => {
    const online = (A.online || []).filter(x => x !== "None – fully offline");
    const heavy = online.some(o => /cloud sync|user accounts|community/i.test(o));
    const live = online.some(o => /live data|ai assistant/i.test(o));
    return (A.screens || []).map(n => {
      const l = n.toLowerCase();
      if (KB.netScreens.needs.some(k => l.includes(k))) return { n, st: "needs", why: "Needs a connection; show a friendly 'You are offline' message and the last saved data." };
      if (heavy && /feed|profile|account|group|share/.test(l)) return { n, st: "needs", why: "Uses online accounts or sync." };
      if (KB.netScreens.partly.some(k => l.includes(k)) || (live && /home|today|dashboard|search/.test(l))) return { n, st: "partly", why: "Works offline with cached data; fresh data loads when online." };
      return { n, st: "ok", why: "Works fully offline from the service-worker cache and local storage." };
    });
  };

  /* screen flow map */
  E.flow = A => {
    const sc = uniq(A.screens || []); if (!sc.length) return { nodes: [], edges: [], notes: [] };
    const hub = sc[0]; const edges = []; const low = x => x.toLowerCase();
    const stem = w => w.replace(/(ies)$/, "y").replace(/s$/, "");
    const words = x => low(x).replace(/\b(add|new|edit|detail|details|my|the|view|screen)\b/g, " ").split(/\s+/).filter(w => w.length > 2).map(stem);
    const gameFlow = { start: ["game", "high scores", "settings"], game: ["pause", "game over"], pause: ["game", "settings"], "game over": ["game", "high scores"] };
    sc.forEach((n, i) => {
      if (i === 0) return;
      const l = low(n);
      if (/^(settings|about|help|profile)$/.test(l)) { edges.push([hub, n]); return; }
      const gf = Object.keys(gameFlow).find(k => gameFlow[k].includes(l) && sc.some(x => low(x) === k) && k !== l);
      if (gf) { edges.push([sc.find(x => low(x) === gf), n]); return; }
      if (/\b(detail|details|add|new|edit|study|session|active)\b/.test(l)) {
        const w = words(n); const parent = sc.find(x => x !== n && !/\b(detail|add|new|edit)\b/.test(low(x)) && words(x).some(y => w.includes(y)));
        if (parent) { edges.push([parent, n]); return; }
      }
      edges.push([hub, n]);
    });
    const out = {}; sc.forEach(n => out[n] = edges.filter(e => e[0] === n).length);
    const notes = [];
    if (!sc.some(x => /settings/i.test(x))) notes.push("There is no Settings screen. Most Google Play apps need one (theme, reset, about).");
    const deep = sc.filter(n => { let d = 0, c = n; while (c !== hub && d < 9) { const e = edges.find(x => x[1] === c); if (!e) break; c = e[0]; d++; } return d >= 3; });
    if (deep.length) notes.push(`${E.joinList(deep)} ${deep.length > 1 ? "are" : "is"} 3 or more taps from ${hub}. Consider a shortcut.`);
    const leaves = sc.filter(n => n !== hub && !out[n] && /game over|result|results|settle up/i.test(n));
    leaves.forEach(n => notes.push(`${n} should have a clear next step (for example 'Play again' or 'Back to ${hub}'), so it is not a dead end.`));
    if (sc.length > 9) notes.push(`${sc.length} screens is a lot for a first version. Consider merging some.`);
    if (!notes.length) notes.push("No dead ends found. Every screen can be reached from " + hub + " and the Back button returns.");
    return { nodes: sc, edges, notes, hub };
  };

  /* token estimates per AI (rough) */
  E.tokens = text => {
    const c = String(text).length, w = String(text).split(/\s+/).filter(Boolean).length;
    return [["ChatGPT", Math.round(c / 4.0), 128000], ["Claude", Math.round(c / 3.6), 200000], ["Gemini", Math.round(c / 4.2), 1000000], ["Local LLM (Ollama)", Math.round(c / 3.8), 8192]].map(([m, t, ctx]) => ({ m, t, ctx, pct: Math.min(100, t / ctx * 100), w }));
  };

  /* clarifying questions when answers are vague */
  window.Engine = E;
})();
