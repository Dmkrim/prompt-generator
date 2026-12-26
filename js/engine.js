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
  E.detect = text => {
    const t = E.stripNeg(text);
    return KB.patterns.map(p => { let first = 1e9, hits = 0; p.k.forEach(k => { const m = t.match(E.kre(k)); if (m) { hits++; first = Math.min(first, m.index); } }); return { p, hits, first }; })
      .filter(x => x.hits > 0).sort((a, b) => (b.hits - a.hits) || (a.first - b.first)).map(x => x.p);
  };
  E.archetype = id => KB.archetypes.find(a => a.id === id);
  E.guessArchetype = text => {
    const t = String(text || "").toLowerCase();
    const map = [["game", /\b(games?|bingo|tetris|puzzles?|arcade|snake|play|player|levels?|crossword|trivia|match-3|memory game)\b/], ["learning", /\b(learn\w*|quiz\w*|flashcards?|study|lessons?|language|vocabulary|words)\b/], ["business", /\b(business|sellers?|pric\w*|invoices?|shop|profit|inventory|stock|clients?|etsy|orders?)\b/], ["tracker", /\b(track\w*|habits?|log|streaks?|water|sleep|reminders?|goals?)\b/], ["planner", /\b(plan\w*|tasks?|todo|to-do|schedul\w*|calendar|agenda|email)\b/], ["wellbeing", /\b(calm|breath\w*|meditat\w*|relax\w*|stress|mood|gratitude)\b/], ["directory", /\b(catalog\w*|directory|browse|recipes|collection|guide)\b/]];
    for (const [id, re] of map) if (re.test(t)) return id;
    return "utility";
  };

  /* ---------- suggestions ---------- */
  E.suggest = A => {
    const arch = E.archetype(A.archetype) || E.archetype(E.guessArchetype(A.idea));
    const pats = E.detect([A.appName, A.idea].join(" "));
    const screens = uniq([...(pats[0] ? pats[0].s : []), ...arch.screens, ...(pats[1] ? pats[1].s : []), "Settings", "About"]).slice(0, 9);
    return {
      arch, pats,
      screens,
      smart: uniq([...pats.map(p => p.c), arch.smart]).filter(l => E.onTopic(l, A, arch.id)).slice(0, 3),
      wow: uniq([...pats.map(p => p.w), arch.wow, ...KB.wowChips]).slice(0, 7),
      retention: uniq([...pats.map(p => p.r), arch.retention, ...KB.retentionChips]).slice(0, 7),
      online: uniq([...pats.map(p => p.o), ...arch.online]),
      settings: uniq([...pats.flatMap(p => p.t || []), "Dark / light theme", "Reduced motion", "Export data", "Reset app", "About & version"]).filter(l => E.onTopic(l, A, arch.id)).slice(0, 10),
      users: uniq([arch.users, ...KB.userChips]).slice(0, 8),
      problem: uniq([arch.problem, ...KB.problemChips]).slice(0, 7)
    };
  };

  /* ---------- full-sentence suggestions for every step ---------- */
  const GOALS = { utility: "get a daily task done faster", tracker: "track their progress every day", game: "enjoy a quick game break", learning: "learn something new every day", directory: "find the right information fast", planner: "plan their day and get things done", business: "run their small business more easily", wellbeing: "feel calmer and more balanced" };
  const art = w => /^[aeiou]/i.test(w) ? "an" : "a";
  E.profile = A => {
    const pats = E.detect([A.appName, A.idea].join(" "));
    const archId = A.archetype || E.guessArchetype([A.appName, A.idea].join(" "));
    const arch = E.archetype(archId) || KB.archetypes[0];
    let P = null, pat = null;
    for (const p of pats) { if (KB.prof[p.k[0]]) { P = KB.prof[p.k[0]]; pat = p; break; } }
    const parsed = E.parseIdea([A.idea, A.appName].filter(Boolean).join(". "), archId, arch);
    if (!P) P = parsed;
    else if (parsed.aud) P = Object.assign({}, P, { who: [parsed.aud, `${parsed.aud} who want a simpler way to ${P.goal}`, ...P.who] });
    return { P, pat, pats, archId, arch };
  };
  /* every template line must fit this app: lines with domain words are kept only if the user's own
     answers mention them or the app type fits (fixes leftover lines from other templates) */
  E.ownText = A => [A.appName, A.idea, A.users, A.problem, A.wow, A.retention, ...(A.screens || []), ...(A.appSettings || []), ...(A.online || [])].join(" ");
  E.onTopic = (line, A, archId) => {
    archId = archId || A.archetype || E.guessArchetype([A.appName, A.idea].join(" "));
    const own = E.stripNeg(E.ownText(A));
    return KB.guards.every(g => !g.re.test(line) || g.ok.includes(archId) || g.re.test(own));
  };
  E.hasPromo = A => { const P = A.project || {}; return !!((P.blocks || {}).hp) || /\b(product strip|promo strip|house ads?|ads-style strip|our own products)\b/i.test(E.ownText(A)); };
  E.deAds = (t, A) => !E.hasPromo(A) ? t : String(t)
    .replace(/\bfull of ads, sign-ups and settings\b/gi, "full of annoying full-screen ads, sign-ups and settings")
    .replace(/\b(are |is )?full of ads\b(?! between)/gi, (m, v) => (v || "") + "full of annoying full-screen ads")
    .replace(/\bfull of ads between every question\b/gi, "full of annoying full-screen ads between every question")
    .replace(/\bwithout an account or ads\b/gi, "without an account or annoying ads");
  E.topic = A => E.profile(A).P.label;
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
    if (!goal) goal = GOALS[archId] || "get things done";
    const who0 = aud || (archId === "game" ? "players who enjoy short game breaks" : `people who want to ${goal}`);
    return {
      label, goal, aud, parsed: true,
      who: [who0, aud ? `${aud} who want a simpler way to ${goal}` : `beginners who want ${art(label)} ${label} app without ads or sign-ups`],
      pains: [`existing ${label} apps are cluttered, full of ads or need an account`, arch.problem],
      hooks: archId === "game" ? ["they want to beat their best score and unlock the next level", arch.retention] : archId === "learning" ? ["they see how many new items they mastered this week", arch.retention] : [`their ${label} is always up to date and one tap away`, arch.retention]
    };
  };
  E.sentences = A => {
    const { P, pat, pats, archId, arch } = E.profile(A);
    const L = P.label, g = P.goal, game = archId === "game", biz = archId === "business", learn = archId === "learning";
    const w0 = (pat && pat.w && E.onTopic(pat.w, A, archId) ? pat.w : arch.wow), c0 = (pat && pat.c && E.onTopic(pat.c, A, archId) ? pat.c : arch.smart);
    const hasIdea = (A.idea || "").trim().length > 6;
    const idea = uniq([
      ...(hasIdea ? [`${ucFirst(art(L))} ${L} app that helps ${P.who[0]} ${g}, with ${w0}`, `${ucFirst(art("offline"))} offline ${L} app for ${P.who[1]} that works without an account or ads`, `${ucFirst(art(L))} ${L} app with a smart engine that ${c0}`] : []),
      ...(KB.archIdeas[archId] || []), ...KB.surprise.filter(x => E.guessArchetype(x) === archId), ...KB.surprise
    ]).slice(0, 10);
    const users = uniq([
      P.who[0], P.who[1],
      `first-time users who have never used an app to ${g}`,
      `people who need ${art(L)} ${L} app that also works offline`,
      `people who want to ${g} without spending more than a minute a day`,
      `people who tried other apps to ${g} but gave up because of ads and sign-ups`,
      `busy people who want to ${g} but keep forgetting during a full day`,
      game ? "players who enjoy short sessions on the bus or during a break" : biz ? "small online sellers and makers who need this every week" : learn ? "adult learners with only 5 to 10 minutes a day" : `older adults who need big buttons and clear text to ${g}`,
      `families who want to ${g} together and share their progress`,
      `students and young adults who want to ${g} on a small budget`,
      arch.users
    ]).slice(0, 10);
    const problem = uniq([
      ...P.pains,
      `they forget to ${g} because nothing reminds them at the right moment`,
      `most apps that help people ${g} are full of ads, sign-ups and settings they never use`,
      "keeping track in notes or spreadsheets is slow and messy on a phone",
      `they can't see their progress, so they lose motivation and stop trying to ${g}`,
      "they don't know where to start, so they give up before they begin",
      "existing apps need internet and an account, which is slow and feels unsafe for personal data",
      "it takes too many taps to do a simple thing, so they stop using the app after a few days",
      arch.problem
    ]).slice(0, 10);
    const wow = uniq([
      ...pats.slice(0, 2).map(p => p.w), arch.wow,
      ...(game ? ["a card that lights up with a burst of confetti when a line is complete", "a combo meter that grows with every fast, correct answer"] : []),
      /^[a-z]+s\b/.test(c0) ? `a smart engine that ${c0}` : `a smart engine where ${c0}`,
      `a one-tap action that lets the user ${g} in under three seconds`,
      `a beautiful progress animation that celebrates every time the user manages to ${g}`,
      `a smart daily suggestion that tells the user the best next step to ${g}`,
      ...(game ? ["a daily challenge with the same puzzle for every player", "satisfying haptic feedback and crisp sound on every move"] : ["a shareable summary card that can be sent to WhatsApp in one tap", "a calm home screen that shows only what matters today"]),
      "a 'Surprise me' button that picks something useful when the user can't decide",
      "full offline use with instant results, even in airplane mode",
      arch.wow
    ]).slice(0, 12);
    const retention = uniq([
      ...P.hooks,
      "they get a gentle reminder at the time they choose",
      "they don't want to break the streak they see on the home screen",
      "their progress is visible every time they open the app",
      "the app shows a fresh tip every day",
      game ? "they want to beat their personal best score" : "their saved work is always one tap away",
      "a weekly summary shows how much they improved",
      "small rewards and badges mark every milestone",
      "the first screen always shows the next useful step"
    ]).slice(0, 10);
    const fit = arr => arr.filter(l => E.onTopic(l, A, archId)).map(l => E.deAds(l, A));
    return { idea: idea.map(l => E.deAds(l, A)), users, problem: fit(problem), wow: fit(wow), retention: fit(retention), topic: L };
  };

  /* ---------- icon suggestions ---------- */
  E.icons = A => {
    const archId = A.archetype || E.guessArchetype(A.idea);
    const txt = " " + [A.appName, A.idea].join(" ").toLowerCase() + " ";
    const hits = KB.iconBank.map(b => ({ b, n: b.k.filter(k => E.kre(k).test(txt)).length })).filter(x => x.n).sort((a, b) => b.n - a.n).map(x => x.b);
    const color = KB.archColor[archId] || "sage green";
    const concepts = uniq([...hits.slice(0, 2).map(h => h.launch), KB.archIcon[archId]]);
    const cc = k => concepts[k % concepts.length];
    const launcher = uniq([
      `${cc(0)}, drawn as one bold, flat white shape on a ${color} background`,
      `${cc(1)}, in a soft 3D glossy style with a gentle shadow on a light background`,
      `${cc(2)}, as a minimal line icon in ${color} on a white background`,
      `${cc(0)}, in a 3D clay style with soft rounded edges on a pastel ${color} background`,
      `${cc(1)}, inside a white circle on a smooth ${color} gradient`,
      archId === "game" ? `${cc(0)}, as retro pixel art on a dark background` : `${cc(2)}, as a friendly hand-drawn sticker with a thick white outline`
    ]);
    const syms = uniq([...(A.screens || []).map(s => KB.screenSym[String(s).toLowerCase()]), ...hits.slice(0, 4).map(h => h.sym), "settings", "share", "help"]).slice(0, 14);
    return { launcher, symbols: syms.map(sym => ({ sym, e: KB.symEmoji[sym] || (KB.iconBank.find(b => b.sym === sym) || {}).e || "◻️" })) };
  };

  /* ---------- difficulty ---------- */
  E.difficulty = A => {
    const all = E.stripNeg([A.idea, ...(A.online || []).filter(o => !/none/i.test(o)), A.wow, ...(A.rules || []).filter(r => !/^no |data stays/i.test(r))].join(" ")).toLowerCase();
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
    let reason;
    if (!why.length) reason = "it is a static app with local storage, a manifest and a simple service worker";
    else if (level === "Beginner") reason = "it is mostly a static app with local storage, and the only slightly harder part is that " + why[0];
    else if (level === "Intermediate") reason = "it needs more than a static app: " + why.slice(0, 2).join(", and ");
    else reason = "several parts need real backend or device work: " + why.slice(0, 3).join(", ");
    return { level, why, reason };
  };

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
  E.conflicts = (A, S) => {
    const txt = [A.idea, A.wow, ...(A.online || []), ...(A.rules || []), ...(A.appSettings || [])].join(" | ");
    const out = [];
    const offline = (A.online || []).includes("None – fully offline");
    if (offline && (A.online || []).length > 1) out.push({ id: "offline-online", msg: "You picked 'None – fully offline' together with online extras. Remove one of them.", step: "online" });
    const pos = E.stripNeg(txt).replace(/\bNo account required\b|\bNo ads\b|\bData stays on the phone\b|\bNo external libraries\b|\bPortrait only\b/gi, " ");
    KB.conflicts.forEach((c, i) => { if (c.a.test(txt) && c.b.test(pos)) out.push({ id: "r" + i, msg: c.msg, step: "rules" }); });
    const enabled = E.enabledSections(S).length;
    if ((A.sentences || 0) < enabled) out.push({ id: "len", msg: `You asked for ${A.sentences} sentences, but ${enabled} sections are switched on. Use at least ${enabled} sentences.`, step: "length" });
    const n = (A.screens || []).length;
    if (n > 10 && E.difficulty(A).level === "Beginner") out.push({ id: "scr", msg: `${n} screens is a lot for a beginner build. Consider 4 to 8 screens.`, step: "screens" });
    if (n < 2) out.push({ id: "scr2", msg: "Add at least 2 screens (for example Home and Settings).", step: "screens" });
    const P = A.project || {};
    const cc = E.contentCheck(P); if (cc) out.push({ id: "content", msg: cc, step: "content" });
    if ((A.appName || "").length > 30) out.push({ id: "name30", msg: `The app name has ${A.appName.length} characters; Google Play allows 30.`, step: "idea" });
    if ((P.launcher || "").length > 14) out.push({ id: "launch12", msg: `The launcher name has ${P.launcher.length} characters; keep it to about 12–14 so it is not cut under the icon.`, step: "audience" });
    if (P.age === "kids" && E.hasPromo(A)) out.push({ id: "kidsads", msg: "Apps for children under 13 must follow the Families policy; a product strip counts as ads. Consider turning the strip off for this app.", step: "release" });
    if (P.offline === "yes" && (A.online || []).some(o => /cloud sync|user accounts|community/i.test(o))) out.push({ id: "offreq", msg: "You said the app must work fully offline, but you chose online features that need a server.", step: "look" });
    if ((A.appSettings || []).includes("Language") && /english only/i.test(txt)) out.push({ id: "lang", msg: "'Language' setting conflicts with an English-only app.", step: "settings" });
    return out;
  };

  /* ---------- quality score ---------- */
  E.score = (A, S, opts = {}) => {
    let s = 0; const tips = [];
    const add = (ok, pts, tip) => { if (ok) s += pts; else tips.push({ tip, pts }); };
    add((A.idea || "").length >= 40, 15, "Describe the idea in one full sentence (40+ characters)");
    add((A.users || "").trim().split(/\s+/).length >= 2 && !/^(everyone|anyone|all people|people|users)$/i.test((A.users || "").trim()), 12, "Name a specific target user, not 'everyone'");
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
    const sl = (v, name, d) => E.frag(v) || (S.slots ? "[[" + name + "]]" : d);
    const users = sl(A.users, "TARGET_USERS", sug.arch.users);
    const problem = sl(A.problem, "MAIN_PROBLEM", sug.arch.problem);
    const idea = sl(A.idea, "APP_IDEA", sug.arch.idea);
    const wow = sl(A.wow, "WOW_FEATURE", sug.arch.wow);
    const ret = sl(A.retention, "COMES_BACK_BECAUSE", sug.arch.retention);
    const online = (A.online || []).filter(x => x !== "None – fully offline");
    const offline = !online.length;
    const diff = E.difficulty(A);
    const rules = A.rules || [];
    const setts = uniq(A.appSettings && A.appSettings.length ? A.appSettings : sug.settings);
    const need = E.neededScreens(A);
    const C = {};
    C.screens = [`The app has about ${n} main screens: ${E.joinList(screens)}.`,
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
    const verbS = c => /^[a-z]+s\b/.test(c);
    C.smart = [...(sug.smart.length ? sug.smart : [sug.arch.smart]).slice(0, 2).map((c, i) => i === 0 ? (verbS(c) ? `The smart core ${c}.` : `In the smart core, ${c}.`) : (verbS(c) ? `It also ${c}.` : `Also, ${c}.`)),
      "All logic runs on the phone in plain JavaScript, so results are instant and private.",
      "It remembers the user's recent choices and offers them first next time."];
    C.wow = [`The wow feature is ${lc(wow)}.`,
      "Polish this feature first, with smooth 60 fps animation and haptic feedback on supported phones.",
      "The user should see it within the first minute of use."];
    const clause = /^(they|it|every|each|when|there|people|users|he|she|we|you|their|its)\b/i.test(ret) || /\b(is|are|get|gets|want|wants|show|shows|keep|keeps|give|gives|bring|brings|appear|appears|work|works|grow|grows|answer|answers|arrive|arrives|remind|reminds|make|makes|feel|feels|see|sees|unlock|unlocks|mark|marks|tell|tells|stay|stays|help|helps)\b/i.test(ret);
    C.retention = [clause ? `People will come back because ${lc(ret)}.` : `People will come back because of ${lc(ret)}.`,
      "A gentle, optional reminder can be turned off in Settings.",
      "Visible progress on the main screen makes every visit feel rewarding."];
    C.online = offline
      ? ["The app works fully offline and needs no server or account.", "If a connection is available, nothing ever waits for the network.", "Data can be exported as a file so the user never loses it."]
      : [`When connected, the app offers ${E.joinList(online.map(o => ONLINE[o] || lc(o)))}.`,
        `Every online feature is optional, and the app ${m} still work offline with a friendly message when there is no connection.`,
        "Online data is cached so the last result is visible offline."];
    C.difficulty = [`Build difficulty for an Android PWA developer is ${diff.level}.`,
      `The reason is that ${diff.reason}.`,
      "The main technical parts are the service worker for offline caching, the web app manifest and wrapping for Google Play as a Trusted Web Activity."];
    const promo = E.hasPromo(A);
    const ruleS = rules.map(r => r === "No ads" && promo ? `The app ${m} not show third-party or full-screen ads; the only promotion is a small, quiet strip of our own products.` : RULE[r] ? RULE[r].replace("{m}", m) + "." : end(`Hard rule: ${E.frag(r)}`));
    const pwa = S.pwa || {};
    C.rules = [...ruleS,
      `Build it as ${PLATFORM[pwa.platform] || PLATFORM.android}.`,
      `Use a ${CACHE[pwa.cache] || CACHE.cache} caching strategy with an offline fallback page.`,
      `Primary buttons ${m} be at least ${pwa.touch === "44" ? "44 × 44" : "48 × 48"} px and placed within thumb reach.`,
      pwa.orientation === "adaptive" ? "The layout adapts to portrait and landscape." : "The layout is designed for portrait first.",
      `Animations ${m} use only transform and opacity and respect prefers-reduced-motion.`,
      ...(S.tone === "senior" ? ["Handle edge cases such as empty states, very long text, storage full and interrupted saves."] : [])];
    C.count = [`The app needs about ${n} screens (${E.joinList(screens)}); add more if a feature needs it.`,
      need.length ? `The features also suggest ${E.joinList(need.map(x => x.s))}, so add ${need.length > 1 ? "them" : "it"} if they are not covered by another screen.` : "Dialogs and bottom sheets do not count as screens.",
      "Keep the number of screens as small as the features allow."];
    const first = screens.slice(0, 2);
    C.steps = ["Step 1: set up the project with index.html, styles.css, app.js, manifest.json and sw.js.",
      `Step 2: build the ${E.joinList(first)} screen${first.length > 1 ? "s" : ""} with the core logic and local storage.`,
      "Step 3: add the remaining screens, the smart core and the wow feature.",
      `Step 4: add offline caching with a ${CACHE[pwa.cache] || CACHE.cache} strategy and an offline fallback page.`,
      "Step 5: add Settings, dark mode, reduced motion and accessibility checks.",
      "Step 6: test on a real Android phone in Chrome, offline and with large font size.",
      "Step 7: host on GitHub Pages with HTTPS and check the PWA with Lighthouse.",
      "Step 8: build the Google Play package with PWABuilder, with assetlinks.json, a 512 × 512 px icon and a maskable icon."];
    const endScr = screens.find(x => /result|game over|score|summary|report/i.test(x)) || "end";
    C.output = [...(KB.shareByType[sug.arch.id] || KB.shareByType.utility).map(l => l.replace(/the Results screen/g, `the ${endScr} screen`)), "After copying, the button changes to a check mark with the word Copied for two seconds."];
    const ic = E.icons(A);
    const icSyms = (A.icons && A.icons.length ? A.icons : ic.symbols.map(x => x.sym));
    const P = A.project || {};
    C.icons = [P.ownIcon ? `Use the attached app icon exactly as it is${E.frag(P.iconDesc) ? " (" + E.frag(P.iconDesc) + ")" : ""}; make the 512, 192 and maskable sizes from it and do not redesign it.` : `The launcher icon is ${lc(E.frag(A.icon) || (S.slots ? "[[LAUNCHER_ICON]]" : ic.launcher[0]))}.`,
      `Inside the app, use Material Symbols Rounded icons: ${E.joinList(icSyms)}.`,
      "Provide the launcher icon as 512 × 512 px and 192 × 192 px PNG files, plus a maskable version with the design inside the central 80% safe zone.",
      "Every icon button also has a short text label or an accessible name.",
      "Use one icon style and one stroke weight across the whole app."];
    C.settings = [`Settings include ${E.joinList(setts.map(lc))}.`,
      "Every setting has a safe default and is saved on the phone immediately.",
      "A Reset button restores the defaults after a confirmation."];
    Object.keys(C).forEach(k => C[k] = C[k].map(l => E.deAds(l, A)));
    return C;
  };

  /* screens that the features need but the list does not have */
  E.neededScreens = A => {
    const txt = [A.appName, A.idea, A.wow, A.retention, ...(A.appSettings || [])].join(" ") + " " + ((A.project || {}).items ? (A.project.items + " words") : "");
    const have = (A.screens || []).map(x => x.toLowerCase());
    const has = name => have.some(h => h.includes(name.toLowerCase().split(" ")[0]) || (name === "Results" && /game over|result|score/.test(h)) || (name === "Level select" && /level/.test(h)) || (name === "Onboarding" && /welcome|intro|tutorial|onboard/.test(h)) || (name === "Progress" && /stat|progress/.test(h)));
    const archId = A.archetype || E.guessArchetype([A.appName, A.idea].join(" "));
    return KB.needScreens.filter(x => x.re.test(txt) && !has(x.s) && !(x.s === "Results" && !/game|learning/.test(archId))).map(x => ({ s: x.s, why: x.why }));
  };

  /* project answers (questions 7–19) → release & build blocks outside the sentence count */
  const slug = t => String(t || "my-app").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "my-app";
  E.slug = slug;
  E.launcherGuess = name => { name = String(name || ""); if (name.length <= 14) return name; const w = name.split(" "); for (let k = 1; k < w.length; k++) { const t = w.slice(k).join(" "); if (t.length <= 14) return t; } return w[w.length - 1]; };
  E.suggestCategory = A => {
    const archId = A.archetype || E.guessArchetype([A.appName, A.idea].join(" "));
    const t = [A.appName, A.idea].join(" ").toLowerCase();
    let c = archId === "game" ? (/\b(tycoon|simulat\w*|manage\w*|stand|shop|business)\b/.test(t) && !/\b(bingo|word|crossword)\b/.test(t) ? "Game · Simulation" : /\b(word|bingo|buzzword|vocab|crossword)\b/.test(t) ? "Game · Word" : /\b(trivia|quiz)\b/.test(t) ? "Game · Trivia" : /\b(puzzle|block|tetris)\b/.test(t) ? "Game · Puzzle" : /\b(learn|teach|educat)\w*/.test(t) ? "Game · Educational" : "Game · Casual")
      : archId === "learning" ? "App · Education" : archId === "business" ? "App · Business" : archId === "planner" ? "App · Productivity" : archId === "wellbeing" ? "App · Health & Fitness"
      : archId === "tracker" ? (/\b(water|workout|sleep|fitness|health)\b/.test(t) ? "App · Health & Fitness" : "App · Productivity") : archId === "directory" ? "App · Lifestyle" : "App · Tools";
    return { cat: c, reason: KB.catReason[c] || "It matches what users do most in the app." };
  };
  E.contentCheck = P => {
    const items = +P.items || 0, lv = +P.levels || 0, per = +P.perLevel || 0;
    if (items && lv && per && lv * per > items) return `${lv} levels × ${per} items per level = ${lv * per} items, but the bank has only ${items} unique items. Items will repeat – add ${lv * per - items} more, lower the levels, or say that reuse is on purpose.`;
    return "";
  };
  E.blocks = (A, S) => {
    const P = A.project || {}; const B = P.blocks || {}; const pub = Object.assign({}, KB.pubDefault, S.pub || {});
    const name = E.frag(A.appName) || "[[APP_NAME]]";
    const launcher = E.frag(P.launcher) || E.launcherGuess(name);
    const repo = slug(P.repo || A.appName);
    const pkg = (P.pkg || (pub.pkg + "." + repo.replace(/-/g, ""))).toLowerCase();
    const cat = P.category ? { cat: P.category, reason: P.catReason || KB.catReason[P.category] || "" } : E.suggestCategory(A);
    const age = (KB.ages.find(x => x[0] === (P.age || "13")) || KB.ages[1])[1];
    const reminders = /\b(remind|notification|alarm)/i.test([A.retention, ...(A.appSettings || []), ...(A.online || [])].join(" "));
    const out = [];
    const det = [`Final Google Play name: ${name} (${name.length} of 30 characters${name.length > 30 ? " – too long, shorten it" : ""}); launcher name under the icon: ${launcher}.`,
      `Google Play category: ${cat.cat.replace(" · ", " – ")}${cat.reason ? ", because " + lcFirst(cat.reason.replace(/\.$/, "")) : ""}.`,
      `Target audience: ${age}${P.age === "kids" ? "; this brings Google Play Families policy rules (no ads to children, careful data handling)" : ""}.`];
    if (P.items || P.levels) det.push(`Content: ${P.items ? P.items + " unique items in the data bank" : "a data bank"}${P.levels ? ", " + P.levels + " levels" : ""}${P.perLevel ? " with " + P.perLevel + " items per level" : ""}; content ${({ ai: "is written by you (the AI) – keep it accurate and suitable for the audience", file: "comes from a file I will supply – load it from a data.json file", web: "is loaded from a website – cache it for offline use" })[P.source || "ai"]}.`);
    const cc = E.contentCheck(P); if (cc) det.push(cc);
    out.push({ t: "App details", l: det });
    out.push({ t: "Look & behavior", l: [
      `Theme: ${({ both: "light and dark, following the phone", light: "light", dark: "dark" })[P.theme || "both"]}${E.frag(P.bg) ? "; background: " + E.frag(P.bg) : ""}.`,
      `${P.icons3d === false ? "Use simple flat icons." : "Use 3D icons everywhere."}${P.animIcon ? " Show the app icon animated on the main screen." : ""}`,
      `Animations: ${P.anim === "always" ? "always on (no switch), but keep them smooth and short" : "on by default with an on/off switch in Settings, and respect prefers-reduced-motion"}.`,
      `Phone Back button: always goes back one step inside the app${/game/.test(A.archetype || E.guessArchetype([A.appName, A.idea].join(" "))) || P.back === "ask" ? ", and asks before leaving a running game" : ""}; on the main screen it closes the app.`,
      `Offline: ${({ yes: "the app must work fully without internet", partly: "core features work offline; online parts show a friendly offline message", no: "an internet connection is required" })[P.offline || "yes"]}.`] });
    if (B.hp !== false) {
      const young = /^(13|kids|everyone)$/.test(P.age || "13");
      out.push({ t: pub.brand + " block", l: [
        `Show the ${pub.brand} logo in the top bar, linking to ${pub.products} (opens in the browser).`,
        `Add a small product strip at the bottom of every screen with pictures of ${pub.brand} products from ${pub.products}, different products on each screen, changing every 10 seconds with a soft fade, labeled 'From ${pub.brand}'.`,
        young ? "Exclude product types that do not fit the audience, such as wine items and weapon replicas." : "Pick products that fit the app's audience.",
        "Never show third-party or full-screen ads."] });
    }
    const links = (P.links || []).map(n => (pub.apps || "").split("\n").map(l => l.split("|").map(x => x.trim())).find(x => x[0] === n)).filter(x => x && x[1]);
    if (links.length) out.push({ t: "Links to my other apps", l: [`Add a 'More apps by ${pub.brand}' menu item with: ${links.map(x => x[0] + " (" + x[1] + ")").join("; ")}.`, "Only list apps that are live on Google Play."] });
    out.push({ t: "Hosting & package", l: [`GitHub repository: ${repo}; address: https://${pub.repoBase}/${repo}/.`, `Package ID: ${pkg}.`,
      `Add this app's package ID and SHA-256 fingerprint as a new entry in the shared https://${pub.repoBase}/.well-known/assetlinks.json, without removing the entries of my other apps.`] });
    if (B.play !== false) out.push({ t: "Google Play release", l: [
      `Create a privacy policy page (privacy-policy.html): the app collects no personal data; contact ${pub.email}.`,
      "Write the store listing: title (max 30 characters), short description (max 80 characters) and full description (max 4000 characters).",
      "Prepare a 512 × 512 px icon, a 1024 × 500 px feature graphic and 7 phone screenshots with short captions.",
      "Give me the answers for the content rating questionnaire and the Data safety form (no data collected or shared).",
      ...(E.hasPromo(A) ? ["Play Console: answer YES to 'Contains ads' – the strip of our own products counts as house ads."] : [])] });
    if (B.pwab !== false) out.push({ t: "PWABuilder package", l: [
      `Package ID ${pkg}; app name ${name}; launcher name ${launcher}; version 1.0.0 (version code 1); display standalone; orientation ${(A.rules || []).includes("Portrait only") || P.orientation !== "any" ? "portrait" : "any"}.`,
      "Check 'Enable site settings shortcut' (it prevents a crash on new Android versions).",
      reminders ? "Turn on notification delegation, because the app sends reminders." : "Notification delegation is not needed."] });
    if (B.test !== false) out.push({ t: "Testing", l: ["After the code, give me a test table whose first column is Test 1, Test 2, Test 3 and so on, with what to do and what should happen.", "Include tests for offline mode, the phone Back button, dark mode and a small 360 px wide screen."] });
    return out.map(b => ({ t: b.t, l: b.l.map(x => E.deAds(x, A)) }));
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
      care: `Context: you are ${role}. Action: build the app below. Result: a working, installable PWA. Example: keep the screen list, and add a screen only when a feature needs it.`,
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
    const snip = (S.snippets || []).map(id => KB.snippets.find(x => x.id === id)).filter(Boolean);
    const BL = E.blocks(A, S);
    const blPlain = BL.map(b => `${b.t}:\n` + b.l.map(x => "- " + x).join("\n")).join("\n\n");
    const extra = snip.map(x => x.text);
    if (fmt === "custom" && (S.customTpl || "").trim()) {
      const map = { role: pre, app_name: appName, final: post.join(" "), extras: extra.join(" "), market_research: note };
      sections.forEach(x => map[x.id] = x.s.join(" "));
      map.all = sections.map(x => x.label + ": " + x.s.join(" ")).join("\n\n"); map.blocks = blPlain;
      return S.customTpl.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (m, k) => map[k] != null ? map[k] : "");
    }
    if (fmt === "yaml") {
      const q = v => JSON.stringify(v);
      let t = ""; if (appName) t += `app_name: ${q(appName)}\n`; if (pre) t += `role: ${q(pre)}\n`;
      sections.forEach(x => { t += `${tag(x.id)}:\n` + x.s.map(v => `  - ${q(v)}`).join("\n") + "\n"; });
      if (note) t += `market_research: ${q(note)}\n`; if (extra.length) t += "extras:\n" + extra.map(v => `  - ${q(v)}`).join("\n") + "\n";
      t += "release_and_build:\n" + BL.map(b => `  ${q(b.t)}:\n` + b.l.map(v => `    - ${q(v)}`).join("\n")).join("\n") + "\n";
      return t + `final_check: ${q(post.join(" "))}`;
    }
    if (fmt === "table") {
      const c = v => String(v).replace(/\|/g, "\\|");
      let t = ""; if (appName) t += `# ${appName}\n\n`; if (pre) t += `${pre}\n\n`;
      t += "| Element | Definition |\n|---|---|\n" + sections.map(x => `| ${c(x.label)} | ${c(x.s.join(" "))} |`).join("\n") + "\n";
      if (note) t += `| Market research | ${c(note)} |\n`; if (extra.length) t += `| Extras | ${c(extra.join(" "))} |\n`;
      BL.forEach(b => t += `| ${c(b.t)} | ${c(b.l.join(" "))} |\n`);
      return t + `\n${post.join(" ")}`;
    }
    if (fmt === "oneline") return [pre, appName ? "App name: " + appName + "." : "", ...sections.map(x => x.label + ": " + x.s.join(" ")), note, ...extra, ...BL.map(b => b.t + ": " + b.l.join(" ")), ...post].filter(Boolean).join(" ").replace(/\s+/g, " ");
    if (fmt === "json") {
      const o = {}; if (appName) o.app_name = appName; if (pre) o.role = pre;
      sections.forEach(x => o[tag(x.id)] = x.s.join(" ")); if (note) o.market_research = note; if (extra.length) o.extras = extra; o.release_and_build = {}; BL.forEach(b => o.release_and_build[b.t] = b.l); o.final_check = post.join(" ");
      return JSON.stringify(o, null, 2);
    }
    if (fmt === "xml") {
      let t = ""; if (pre) t += `<role>${pre}</role>\n\n`; if (head) t += `<app_name>${appName}</app_name>\n\n`;
      sections.forEach(x => t += `<${tag(x.id)} title="${x.label}">\n${x.s.join("\n")}\n</${tag(x.id)}>\n\n`);
      if (note) t += `<market_research>${note}</market_research>\n\n`;
      if (extra.length) t += `<extras>\n${extra.join("\n")}\n</extras>\n\n`;
      t += `<release_and_build>\n${BL.map(b => `<block title="${b.t}">\n${b.l.join("\n")}\n</block>`).join("\n")}\n</release_and_build>\n\n`;
      return t + `<final_check>${post.join(" ")}</final_check>`;
    }
    if (fmt === "markdown") {
      let t = ""; if (head) t += `# ${appName}\n\n`; if (pre) t += `**Role:** ${pre}\n\n`;
      sections.forEach((x, i) => t += `## ${i + 1}. ${x.label}\n` + (x.s.length > 2 ? x.s.map(s => "- " + s).join("\n") : x.s.join(" ")) + "\n\n");
      if (note) t += `## Market research\n${note}\n\n`;
      if (extra.length) t += `## Extras\n${extra.map(x => "- " + x).join("\n")}\n\n`;
      BL.forEach(b => t += `## ${b.t}\n${b.l.map(x => "- " + x).join("\n")}\n\n`);
      return t + `**Final check:** ${post.join(" ")}`;
    }
    if (fmt === "numbered") {
      let t = ""; if (pre) t += pre + "\n\n"; if (head) t += head + "\n\n";
      sections.forEach((x, i) => t += `${i + 1}. ${x.label}: ${x.s.join(" ")}\n\n`);
      if (note) t += `Market research: ${note}\n\n`;
      if (extra.length) t += `Extras: ${extra.join(" ")}\n\n`;
      t += blPlain + "\n\n";
      return t + post.join(" ");
    }
    let t = ""; if (pre) t += pre + "\n\n"; if (head) t += head + "\n\n";
    sections.forEach(x => t += `${x.label}: ${x.s.join(" ")}\n\n`);
    if (note) t += `Market research: ${note}\n\n`;
    if (extra.length) t += `Extras: ${extra.join(" ")}\n\n`;
    t += blPlain + "\n\n";
    return t + post.join(" ");
  };

  E.summary = A => [
    ["App type", (E.archetype(A.archetype) || {}).label || "Auto"], ["App name", A.appName], ["Idea", A.idea], ["For whom", A.users], ["Problem", A.problem],
    ["Wow feature", A.wow], ["Comes back because", A.retention], ["Screens", (A.screens || []).join(", ")], ["Online extras", (A.online || []).join(", ")],
    ["Hard rules", (A.rules || []).join(", ")], ["App settings", (A.appSettings || []).join(", ")], ["App icon", (A.project || {}).ownIcon ? "My own icon (attached)" : A.icon], ["In-app icons", (A.icons || []).join(", ")], ["Content", (A.project || {}).items ? A.project.items + " items" + (A.project.levels ? ", " + A.project.levels + " levels" : "") : ""], ["Audience & Play", (A.project || {}).age ? (KB.ages.find(x => x[0] === A.project.age) || [0, ""])[1] + " · " + (A.project.category || E.suggestCategory(A).cat) : ""], ["Sentences", A.sentences]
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


  /* =========================================================
     V3 + V4 tools
     ========================================================= */
  E.slots = text => uniq((String(text).match(/\[\[[A-Z0-9_ ]+\]\]/g) || []));
  E.fillSlots = (text, map) => String(text).replace(/\[\[([A-Z0-9_ ]+)\]\]/g, (m, k) => (map[k] || "").trim() || m);

  /* two prompts: product (ideation) + code (for AI coding tools) */
  E.split = (A, S) => {
    const C = E.candidates(A, S);
    const name = E.frag(A.appName) || "the app";
    const pick = ids => ids.filter(id => C[id]).map(id => [id, (KB.sections.find(x => x[0] === id) || [id, id])[1], C[id]]);
    const block = list => list.map(([id, l, arr]) => `${l}: ${arr.join(" ")}`).join("\n\n");
    const product = `You are an experienced product manager for mobile apps. Help me refine this Android PWA idea called ${name}. Give me 3 improvements, the biggest risks, and a small MVP scope I can build first.\n\n` +
      block(pick(["problem", "users", "what", "smart", "wow", "retention", "online", "difficulty"])) + "\n\nAnswer with short headings and bullet points.";
    const files = "index.html, css/styles.css, js/app.js, js/data.js, manifest.json, sw.js, icons/icon-192.png, icons/icon-512.png, icons/maskable-512.png";
    const code = `You are a senior front-end developer. Write the complete code for the Android PWA ${name}, using plain HTML, CSS and JavaScript.\n\nFile structure: ${files}.\n\n` +
      block(pick(["screens", "count", "rules", "settings", "icons", "output", "steps"])) +
      `\n\nData: store everything in localStorage under one key, and define the data model as a JSON example first. Return every file in full, in its own code block.`;
    return { product, code };
  };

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
  const GENERIC_USERS = /^(everyone|anyone|all|people|users|all people|everybody)$/i;
  E.clarify = A => {
    const q = [];
    if ((A.idea || "").trim().length < 50) q.push({ id: "first", field: "idea", q: "What does the user do first after opening the app? Finish the sentence: 'First, the user…'", ph: "adds a card with a photo and its year" });
    if (!(A.users || "").trim() || GENERIC_USERS.test((A.users || "").trim()) || (A.users || "").trim().split(/\s+/).length < 2) q.push({ id: "who", field: "users", q: "Who exactly will use it most? Describe their age, job or situation.", ph: "for example: office workers aged 25–40" });
    if ((A.problem || "").trim().length < 25) q.push({ id: "today", field: "problem", q: "What do they do today instead, and what is annoying about it?", ph: "for example: they use a paper list that gets lost" });
    if ((A.wow || "").trim().length < 12) q.push({ id: "wow", field: "wow", q: "What would make someone say 'wow' and show the app to a friend?", ph: "for example: the plant face smiles after watering" });
    if ((A.screens || []).length < 3) q.push({ id: "screens", field: "screens", q: "Which screens do you picture? Separate them with commas.", ph: "Home, Add item, History, Settings" });
    if ((A.retention || "").trim().length < 10) q.push({ id: "back", field: "retention", q: "What would make them open the app again tomorrow?", ph: "for example: they get a reminder at 8 am" });
    if (!(A.online || []).length) q.push({ id: "net", field: "online", q: "Does the app need internet for anything? (yes / no, and what for)", ph: "no – everything offline" });
    return q.slice(0, 5);
  };
  E.fold = (A, item, ans) => {
    ans = E.frag(ans); if (!ans) return;
    const f = item.field;
    if (item.id === "first") A.idea = E.frag(A.idea) + "; first, the user " + lcFirst(ans.replace(/^(the user|they|users?|you)\s+/i, ""));
    else if (item.id === "who") A.users = A.users && !GENERIC_USERS.test(A.users.trim()) ? ans + ", especially " + lcFirst(E.frag(A.users)) : ans;
    else if (item.id === "today") A.problem = (E.frag(A.problem) ? E.frag(A.problem) + "; " : "") + "today " + lcFirst(ans.replace(/^today,?\s*/i, ""));
    else if (item.id === "screens") A.screens = uniq([...(A.screens || []), ...ans.split(/[,;]/).map(x => ucFirst(x.trim()))]);
    else if (item.id === "net") { if (/^\s*no\b/i.test(ans)) A.online = ["None – fully offline"]; else A.online = uniq([...(A.online || []), ans]); }
    else A[f] = ans;
  };

  window.Engine = E;
})();
