/* =========================================================
   V1.6 – "Full spec" prompt style
   Builds a complete design document in the same structure as
   a hand-written expert prompt: goal, core loop + rules + check
   example, wow scene, learning method, levels table, comeback
   features, look & animation, screens & tech, hosting, build
   order and automated tests.
   ========================================================= */
(function () {
  const E = window.Engine;
  const uniq = a => [...new Set((a || []).filter(Boolean).map(s => String(s).trim()).filter(Boolean))];
  const lines = t => String(t || "").split(/\n+/).map(x => x.replace(/^\s*[-•*\d.)]+\s*/, "").trim()).filter(Boolean);
  const frag = E.frag;
  const uc = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const lc = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  const end = s => { s = String(s || "").trim(); return !s ? s : /[.?!:]$/.test(s) ? s : s + "."; };

  /* ---------------- banks ---------------- */
  KB.dailyBank = [
    { id: "market", label: "Daily changing market", text: "A daily market or price that changes every real day (calculated from the date). Buying or acting at the right time becomes the main daily habit and a small lesson." },
    { id: "dayofday", label: "Day of the Day", text: "One special day, the same for all players on that date, with a funny or strange rule." },
    { id: "grow", label: "Something that grows", text: "A 3D object (a tree, a garden, a building) that grows in real time. Care for it once a day; it never dies if the player forgets." },
    { id: "streak", label: "Daily streak", text: "A daily streak shown as a growing 3D object, with one free Streak Saver every week." },
    { id: "gifts", label: "28-day gift calendar", text: "A 3D gift box each day, with big gifts on days 7, 14, 21 and 28. A missed day never resets it." },
    { id: "real", label: "Real-life task", text: "A short daily real-life task or question (for example 'Which price surprised you today?'). It gives coins and brings the lesson into real life. Notes stay only on the phone." },
    { id: "league", label: "Weekly league vs. own ghosts", text: "A weekly league against the player's own best results, shown as ghosts. No online connection." },
    { id: "characters", label: "Regular characters", text: "Regular characters with names, habits and small stories. They remember the player, and new story parts open on different days." },
    { id: "collect", label: "Collections", text: "Collections of 3D items (recipes, cards, characters, decorations) that rotate by touch." },
    { id: "reminder", label: "Optional reminder", text: "An optional 'Remind me daily' button that creates a phone calendar event. Never ask on the first day." },
    { id: "idle", label: "Earnings while away", text: "While the app is closed, a helper earns a little, with a full limit after 24 hours, so there is always something to collect." },
    { id: "tomorrow", label: "Tomorrow teaser", text: "At the end of each session show a short teaser for tomorrow, for example 'Tomorrow: hot day, and a regular customer brings news.'" }
  ];
  KB.techniques = [
    ["Guess, see, understand", "The player guesses first, so the result is interesting."],
    ["One new idea at a time", "Never teach two new things in one level."],
    ["Change one thing", "Comparing two tries changes only one choice, so the reason is always clear."],
    ["Mistakes are useful", "A bad result shows one friendly reason and one thing to try. Never write 'wrong'."],
    ["Help that slowly disappears", "Early levels show hints and safe limits. Later levels show less."],
    ["Ideas return", "Each idea comes back after a few levels in a new situation, mixed with others."],
    ["From the game to real life", "Every chapter ends with a 30-second case from a real small business or situation, solved with the same thinking."],
    ["Name it last", "First the player sees the idea, then gets its name as a 3D card."]
  ];
  KB.textQuality = [
    "Each explanation uses the player's own numbers from that level",
    "Explanations have 25 words maximum",
    "Every number shown must come from the game engine, never from a fixed text",
    "Never teach a one-sided rule (for example that a low price is always good)",
    "Say clearly that this is a simple model and that real life is harder to predict",
    "Real-life cases use invented people and businesses",
    "Each chapter ends with one task for real life: 'Try it today: …'"
  ];

  /* ---------------- business model library (rules + exact check examples + lessons) ---------------- */
  const pricingCheck = () => {
    const rows = [2, 3, 4].map(pr => { const buyers = Math.round(100 * (5 - pr) / 4); return [`$${pr}`, String(buyers), `$${buyers * (pr - 1)}`]; });
    return "100 customers, top prices spread evenly from $1 to $5, cost $1 per cup, stock equal to buyers, no advertising, no rent.\n" +
      "Price | Buyers | Profit\n" + rows.map(r => r.join(" | ")).join("\n") +
      "\nThe sweet spot is $3. Neither the lowest price nor the highest price wins. This is the most important lesson.\n" +
      "Advertising on the same day at $3: a $30 ad that brings 40 more customers of the same kind sells 20 more and adds $40, so the player gains $10. The same ad for $50 loses $10.";
  };
  KB.bizModels = [
    { id: "pricing", re: /\b(pric\w*|demand|sweet spot|customers? (?:pay|buy)|tycoon|lemonade|stand)\b/i,
      rules: ["Every customer has a hidden top price: the most they will pay today", "The customer buys only if the price is not above the top price, an item is ready, and the line is not too long", "Good weather, quality and reputation raise top prices; weather and location also change how many people come", "Advertising brings more people; it does not make them ready to pay more", "Profit = money from sales − cost of all items prepared − advertising − rent", "A sudden very high price on a very busy day brings money today but lowers reputation tomorrow", "Every customer who leaves shows a bubble with the true reason: too expensive, sold out, line too long, or not interested"],
      check: pricingCheck, lessons: [["Home Street", "Profit is price minus cost", "Price and stock"], ["City Park", "A higher price means fewer buyers; find the sweet spot", "The full wow scene"], ["Beach", "Demand changes with weather and season", "Forecast with chances"], ["Stadium", "Too much stock is waste, too little is lost sales", "Rush hour, a helper"], ["Farmers Market", "Supply: costs go up and down", "Buying in bulk"], ["Shopping Street", "An ad must earn more than it costs", "Posters, music, social media"], ["Food Court", "Competitors, and winning without a price war", "The rival's prices, quality"], ["Business District", "Rent, break-even and customers who care less about price", "Rent, office orders"], ["Festival", "Sizes, bundles and happy hour", "Small, medium and large"], ["Tower", "Everything together", "Several stands, managers"]],
      skills: "cost, demand, stock, advertising, competition" },
    { id: "stock", re: /\b(stock|inventory|waste|supply|sold out|perishable)\b/i,
      rules: ["Items prepared but not sold are thrown away at the end of the day (some ingredients keep for a few days)", "When stock runs out, every further customer leaves as a lost sale", "Lost sales and waste are both shown in the evening count"],
      check: () => "Demand 50, cost $1, price $3.\nStock | Sold | Waste | Lost | Profit\n40 | 40 | 0 | 10 | $80\n50 | 50 | 0 | 0 | $100\n60 | 50 | 10 | 0 | $90\nMatching stock to demand wins; too little and too much both cost money." },
    { id: "breakeven", re: /\b(rent|break-?even|fixed costs?|overheads?)\b/i,
      rules: ["Fixed costs (rent) are paid every day, even with no sales", "Break-even = fixed costs ÷ (price − cost per item)"],
      check: () => "Rent $50 per day, price $3, cost $1 per item → break-even at 25 items. 20 items = −$10, 25 items = $0, 40 items = +$30." },
    { id: "ads", re: /\b(advertis\w*|marketing|ads? campaign|promotion)\b/i,
      rules: ["An ad brings extra visitors with the same top prices as normal visitors", "An ad is worth it only if the extra profit is larger than its cost"],
      check: () => "Price $3, cost $1. A $30 ad brings 40 visitors; half buy → 20 × $2 = $40 → +$10. The same ad for $50 → −$10." },
    { id: "interest", re: /\b(interest|saving\w*|invest\w*|compound)\b/i,
      rules: ["Savings grow by a fixed interest rate each period", "Interest is added to the balance, so it also earns interest next time (compound interest)"],
      check: () => "$100 at 10% per year: year 1 = $110, year 2 = $121, year 3 = $133.10." }
  ];
  E.models = A => { const t = [A.appName, A.idea, A.problem, A.wow].join(" "); return KB.bizModels.filter(m => m.re.test(t)); };

  /* ---------------- defaults by app type ---------------- */
  const isGame = A => (A.archetype || E.guessArchetype([A.appName, A.idea].join(" "))) === "game";
  const isLearn = A => { const t = [A.appName, A.idea, A.problem, A.wow].join(" "); return /\b(learn|learns|teach|teaches|educat\w*|train\w*|understand|lesson|skills?)\b/i.test(t) || (A.archetype || E.guessArchetype(t)) === "learning"; };
  E.specDefaults = A => {
    const game = isGame(A), learn = isLearn(A), P = A.project || {};
    const unit = game ? "level" : "session";
    const ms = learn ? E.models(A) : [];
    const main = ms[0];
    return {
      unit, game, learn, models: ms.map(m => m.id),
      modelRules: uniq(ms.flatMap(m => m.rules)),
      check: main ? main.check() : "",
      lessons: (ms.find(m => m.lessons) || {}).lessons || [],
      skills: (ms.find(m => m.skills) || {}).skills || "",
      wowSteps: game && learn ? [
        "After the round ends, the results turn into a 3D scene: every person or item of the round lines up by the value that mattered most, so the player sees the whole picture at once.",
        "The player drags one value (for example a price beam) across the scene; everything above or below it reacts live, and a 3D block shows the result at that value. At the best value it locks with a deep sound and fireworks.",
        "Rewind the round: once per level everything runs backwards, then the same round plays again with the same people and one changed choice. Two ghosts show the old and the new result side by side."] : [],
      rule: game ? "Fun first. No text pages, no school feeling, no long formulas. The player tries something, sees what happened, understands why, and wants one more round." : "Simple first. One clear main action per screen, no clutter, and every result visible in one look.",
      lang: "Simple English, short sentences, every special word explained the first time it appears",
      minutes: game ? "2 to 3 minutes" : "under 1 minute",
      phases: game ? ["Prepare (30 seconds): see the situation and set 2 or 3 choices with big 3D controls. Later levels add more choices.", "Guess: the player predicts the result; a good guess gives bonus coins.", "Play (45 to 60 seconds): the action phase with taps, small events and a speed button that makes it 2x faster.", "Result: everything is counted with an animation.", "Why: a visual explanation shows why it happened.", "Reward: stars and coins, then a look at the next level."]
        : learn ? ["Warm-up: one quick question to wake up memory.", "Learn: one short card with a picture.", "Practice: 3 to 5 quick tasks.", "Feedback: what went well and one thing to try.", "Review: items due today come back."]
        : ["Open: the main action is ready on the first screen.", "Do: the user enters or chooses in a few taps.", "See: the result appears instantly.", "Keep: save, share or come back later."],
      stars: game ? "1 star for the main goal, 1 for a smart choice (judged by the plan, not by luck), 1 for little waste or few mistakes." : "",
      fair: game ? ["No payments, no lives, no waiting timers", "The player can never lose everything: after a very bad round a friendly helper gives a small boost with a joke", "Every level can be finished with 3 stars"] : ["No account, no payments, no waiting timers"],
      wowWhen: game ? "The full scene plays the first time, on special levels and when the player asks for it. On other levels show a 10-second version with a Skip button." : "The full effect plays the first time; later a short version.",
      rhythm: game ? ["First 2 levels: easy, show the new idea", "Middle levels: use it in different situations", "One Crazy Level with a funny surprise", "2 hard levels with several problems together", "Last level: a boss level, then the real-life case"] : [],
      goals: game ? "reach a target, finish perfectly, waste nothing, save a bad start, solve without hints, make the best use of a small budget, beat the rival" : "",
      upgrades: game ? "Upgrades bought with earned coins change the 3D look and also one real number, which is shown before buying. Some upgrades are a bad deal on purpose, so the player learns to check." : "",
      after: game ? ["A 3D final celebration scene", "A certificate with the player's name to share", "Endless Mode", "Expert Mode with no hints"] : [],
      daily: game ? ["market", "dayofday", "grow", "streak", "gifts", "real", "league", "characters", "collect", "reminder", "idle", "tomorrow"] : ["streak", "reminder", "tomorrow", "collect"],
      style: game ? "A bright, juicy toy world. Glossy materials, warm light, long soft shadows, a different color mood for each chapter and time of day. Thick rounded 3D buttons that press down. No flat gray cards, no plain tables, no office look. The style should please adults, not look like a game for small children." : "Clean and calm, with soft shadows, rounded cards and one accent color.",
      animGroups: game ? [
        "Main object: building itself, opening, working parts moving, upgrade effects",
        "Characters: walking, thinking, happy dance, angry leave, waiting, waving",
        "World: sunrise, moving clouds, rain, wind, sunset, street lights",
        "Score and money: coins flying, jar filling, count-up numbers, coin tower",
        "Wow scene: every part of the wow scene, including rewind or replay effects",
        "Rewards: stars landing, gift box, confetti, map moving to a new chapter",
        "Screens: 3D page turns, bouncing buttons, rotating app icon on the main screen, animated loading screen"] : [
        "Screens: soft slide and fade between screens", "Buttons: press-down and small bounce", "Progress: rings and bars that fill smoothly", "Wow: the wow feature's own animation", "Rewards: a calm check mark and glow"],
      words: game ? "Fresh!, Perfect!, Smart Choice!, Combo!" : "",
      sound: game ? "Made in code with Web Audio, so there are no copyright problems. Action sounds and light music for each chapter. Separate switches for music, sound and vibration." : "Optional soft click sounds made with Web Audio, with a switch in Settings.",
      versions: game ? ["V01, the feeling: the first 2 chapters, the full core loop, the wow feature, sound and the product strip. I test on my phone whether it is really fun.", "V02, the full game: all levels and chapters, the rival, upgrades, real-life cases and certificate.", "V03, daily play and release: all comeback features, collections, store files and the Google Play package files."]
        : ["V01: the main screens and the core feature working offline.", "V02: all screens, settings, the wow feature and polish.", "V03: comeback features, store files and the Google Play package files."]
    };
  };

  /* ---------------- build the chapters ---------------- */
  E.spec = (A, S) => {
    A = Object.assign({}, A); ["appName", "idea", "users", "problem", "wow", "retention"].forEach(f => { if (A[f]) A[f] = E.clean(A[f]).after; });
    const X = A.spec || {}, P = A.project || {}, D = E.specDefaults(A);
    const pub = Object.assign({}, KB.pubDefault, S.pub || {});
    const name = frag(A.appName) || "My App";
    const launcher = frag(P.launcher) || E.launcherGuess(name);
    const game = D.game, learn = X.learnOn === false ? false : X.learnOn === true ? true : D.learn;
    const kind = game ? "game" : "app";
    const three = P.icons3d !== false;
    const age = (KB.ages.find(k => k[0] === (P.age || "13")) || KB.ages[1])[1];
    const sug = E.suggest(A), sen = E.sentences(A);
    const users = frag(A.users) || sen.users[0];
    const screens = uniq([...(A.screens || []), ...E.neededScreens(A).map(x => x.s)]);
    const C = [];
    const hasRule = r => (A.rules || []).includes(r);
    const promo = E.hasPromo(A) && (P.blocks || {}).hp !== false;

    /* 1. Goal */
    const c1 = { t: `Goal and ${kind} idea`, b: [] };
    c1.b.push({ p: `Build a complete, polished ${three ? "3D " : ""}${game ? (learn ? "learning game" : "game") : "app"} as a PWA (HTML, CSS, JavaScript). ${end(uc(frag(A.idea)) || "")}` });
    const facts = [`Working name: ${name}`, `Short launcher name: ${launcher}`];
    if (frag(A.wow)) facts.push(`Key idea: ${frag(A.wow)}`);
    facts.push(`Brand: ${pub.brand}`);
    facts.push(`${game ? "Players" : "Users"}: ${lc(users)}${({ "13": ", age 13 and over", "18": ", age 18 and over", kids: ", children under 13", everyone: ", all ages" })[P.age || "13"]}${learn ? ". No previous knowledge needed" : ""}`);
    facts.push(`Language: ${lc(frag(X.lang) || D.lang)}`);
    if (frag(X.units)) facts.push(`Money and units: ${frag(X.units)}`);
    facts.push(`Price: free${hasRule("Offline-first") || P.offline === "yes" ? ", works offline" : ""}${hasRule("No account required") ? ", no login" : ""}`);
    c1.b.push({ ul: facts });
    if (frag(X.diff)) c1.b.push({ p: `What makes it different from other ${frag(sen.topic) || "similar"} apps: ${end(lc(frag(X.diff)))}` });
    if (frag(A.problem)) c1.b.push({ p: `The problem it solves: ${end(lc(E.deAds(frag(A.problem), A)))}` });
    c1.b.push({ p: `Main rule of the design: ${end(lc(frag(X.rule) || D.rule))}` });
    if (frag(X.story)) c1.b.push({ p: `Story: ${end(frag(X.story))}` });
    C.push(c1);

    /* 2. Core loop + rules + check */
    const U = game ? "level" : "session";
    const c2 = { t: game ? "One level = one round" : "The core loop", b: [{ p: `Each ${U} takes ${frag(X.minutes) || D.minutes}.` }] };
    c2.b.push({ ol: (X.phases && X.phases.length ? X.phases : D.phases).map(end) });
    if (D.stars) c2.b.push({ p: `Stars: ${frag(X.stars) || D.stars}` });
    const rules = X.modelRules && X.modelRules.length ? X.modelRules : D.modelRules;
    if (rules.length) { c2.b.push({ h: "Rules of the model (must be real, not random)" }); c2.b.push({ ul: rules.map(end) }); }
    else if (learn) c2.b.push({ p: "Rules of the model: write the rules as clear, simple formulas first. Every result in the game must come from these rules, never from random numbers or fixed texts." });
    const chk = String(X.check || D.check || "").trim();
    if (chk) { c2.b.push({ h: "Check example: the engine must give exactly these results" }); chk.split(/\n/).some(l => l.includes("|")) ? (() => { const L = chk.split(/\n/); const tl = L.filter(l => l.includes("|")); const pre = L.slice(0, L.indexOf(tl[0])); const post = L.slice(L.indexOf(tl[tl.length - 1]) + 1); if (pre.length) c2.b.push({ p: pre.join(" ") }); c2.b.push({ table: tl.map(l => l.split("|").map(x => x.trim())) }); if (post.length) c2.b.push({ p: post.join(" ") }); })() : c2.b.push({ pre: chk }); }
    else if (learn || game) c2.b.push({ p: "Check example: create one check level with simple round numbers, write the expected results in a small table, and make the engine reproduce them exactly. Show the main lesson with it." });
    c2.b.push({ p: `Fair play: ${end((X.fair && X.fair.length ? X.fair : D.fair).map((f, i) => i ? lc(f) : lc(f)).join("; "))}` });
    C.push(c2);

    /* 3. Wow */
    const wowShort = frag(A.wow) || sen.wow[0];
    const wt = uc(wowShort.split(/[,;.]/)[0]); const wtitle = wt.length > 60 ? wt.slice(0, 60).replace(/\s+\S*$/, "") + "…" : wt;
    const c3 = { t: `WOW feature: ${wtitle}`, b: [{ p: `This is the moment ${game ? "players" : "users"} will remember and show to friends. Give it the most work.` }] };
    const ws = X.wowSteps && X.wowSteps.length ? X.wowSteps : D.wowSteps.length ? D.wowSteps : [uc(wowShort)];
    ws.forEach((w, i) => c3.b.push({ p: ws.length > 1 ? `Part ${i + 1}: ${end(w.replace(/^part \d+:\s*/i, ""))}` : end(w) }));
    c3.b.push({ p: `Share: ${end(frag(X.wowShare) || `a short ${three ? "3D " : ""}picture card of the result, with the app icon, shared through the Android share sheet`)}` });
    c3.b.push({ p: end(frag(X.wowWhen) || D.wowWhen) });
    C.push(c3);

    /* 4. Learning method */
    if (learn) {
      const c4 = { t: "Learning method", b: [{ p: `Use these techniques in the whole ${kind}. The ${game ? "player" : "user"} should feel them, not read about them.` }] };
      const tech = X.techniques && X.techniques.length ? KB.techniques.filter(t => X.techniques.includes(t[0])) : KB.techniques;
      c4.b.push({ ol: tech.map(t => `${t[0]}. ${t[1]}`) });
      c4.b.push({ h: "Quality rules for all texts and cases" });
      c4.b.push({ ul: (X.quality && X.quality.length ? X.quality : KB.textQuality).map(x => x) });
      c4.b.push({ p: frag(X.skill) ? end(`Skill score: ${frag(X.skill)}`) : D.skills ? `Skill score: a personal score for ${D.skills.split(",").length} skills: ${D.skills}. It grows only when the player makes good choices without hints.` : "Skill score: a personal score for the 3 to 5 main skills. It grows only when the player makes good choices without hints." });
      C.push(c4);
    }

    /* 5. Levels & chapters */
    const levels = +P.levels || +X.levels || 0;
    if (levels || game) {
      const lv = levels || 50;
      const nCh = +X.chapters || (lv >= 20 ? Math.round(lv / 10) : 1);
      const per = Math.max(1, Math.round(lv / nCh));
      const word = frag(X.chapterWord) || (game ? "location" : "chapter");
      const c5 = { t: `${lv} levels in ${nCh} ${word}s`, b: [{ p: `Each ${word} has ${per} levels, its own ${three ? "3D " : ""}scenery, characters and music, one main lesson and new tools.` }] };
      let rows = lines(X.chapterRows).map(l => l.split("|").map(x => x.trim()));
      const topics = lines(X.topics);
      if (!rows.length && topics.length) rows = topics.slice(0, nCh).map((t, i) => [`${i + 1}. ${uc(word)} ${i + 1}`, t, ""]);
      if (!rows.length && D.lessons.length) rows = D.lessons.slice(0, nCh).map((l, i) => [`${i + 1}. ${l[0]}`, l[1], l[2]]);
      if (rows.length) {
        c5.b.push({ table: [[uc(word), "Levels", "Main lesson", "New in the game"], ...rows.map((r, i) => [r[0] || `${i + 1}. ${uc(word)} ${i + 1}`, `${i * per + 1}-${Math.min(lv, (i + 1) * per)}`, r[1] || "", r[2] || ""])] });
        if (rows.length < nCh) c5.b.push({ p: `Design the remaining ${nCh - rows.length} ${word}s in the same way, each with one new lesson.` });
      } else c5.b.push({ p: `Design the ${nCh} ${word}s in a table: name, levels, one main lesson and what is new in the game. Each lesson builds on the one before.` });
      if (D.rhythm.length || (X.rhythm || []).length) { c5.b.push({ h: `Rhythm inside each ${word}` }); c5.b.push({ ul: (X.rhythm && X.rhythm.length ? X.rhythm : D.rhythm) }); }
      if (frag(X.goals) || D.goals) c5.b.push({ p: `The goals must change often: ${end(frag(X.goals) || D.goals)}` });
      if (frag(X.upgrades) || D.upgrades) c5.b.push({ p: end(frag(X.upgrades) || D.upgrades) });
      if ((X.after && X.after.length) || D.after.length) c5.b.push({ p: `After the last level: ${end((X.after && X.after.length ? X.after : D.after).join(", "))}` });
      if (P.items) c5.b.push({ p: `Content bank: ${P.items} unique items${P.perLevel ? ", " + P.perLevel + " per level" : ""}. ${E.contentCheck(P) || "No item may repeat inside one level."}` });
      C.push(c5);
    }

    /* 6. Comeback */
    const dl = X.daily && X.daily.length ? X.daily : D.daily;
    const c6 = { t: "Reasons to come back every day", b: [{ p: "Everything works offline and is calculated from the date on the phone." }] };
    const items = KB.dailyBank.filter(d => dl.includes(d.id)).map(d => `${d.label}: ${d.text}`);
    lines(X.dailyCustom).forEach(x => items.push(end(x)));
    if (frag(A.retention)) { const r = lc(frag(A.retention)); const clause = /^(they|it|every|each|when|there|people|users|their|its)\b/i.test(r) || /\b(is|are|get|gets|want|wants|show|shows|keep|keeps|give|gives|bring|brings|appear|appears|grow|grows|remind|reminds|make|makes|see|sees|unlock|unlocks)\b/i.test(r.split(/\s+/).slice(0, 4).join(" ")); items.unshift(end(`Main reason: people come back because ${clause ? "" : "of "}${r}`)); }
    c6.b.push({ ol: items });
    C.push(c6);

    /* 7. Look, animation, sound */
    const c7 = { t: `${three ? "3D look" : "Look"}, animation and sound`, b: [{ p: `Style: ${end(frag(X.style) || D.style)}${frag(P.bg) ? " Background: " + end(frag(P.bg)) : ""}${frag(X.palette) ? " Colors: " + end(frag(X.palette)) : ""} Do not copy artwork, characters, names or sounds of any existing ${kind}.` }] };
    if (three) c7.b.push({ p: "All icons, notes, cards, numbers and buttons are 3D. No emoji and no flat icons anywhere, including menus, settings and pop-ups. Results are shown as 3D objects, not as a report." });
    if (three && game) { c7.b.push({ h: "How to build the 3D so it stays fast" }); c7.b.push({ ul: ["Include Three.js inside the app files, not from another website", "One main scene with simple but well-lit models", "Draw many similar characters together as one group (instancing)", "Make the icons as ready-rendered 3D sprite sheets with many rotation angles", "Target 60 frames per second on a mid-range Android phone, never under 30. If it drops, reduce shadows and particles first"] }); }
    const groups = X.animGroups && X.animGroups.length ? X.animGroups : D.animGroups;
    c7.b.push({ h: `Animations to include (at least ${game ? 40 : 15})` }); c7.b.push({ ul: [...groups, ...lines(X.animExtra)] });
    if (frag(X.words) || D.words) c7.b.push({ p: `Words grow and jump on the screen: ${end(frag(X.words) || D.words)}` });
    c7.b.push({ p: `Sound: ${end(frag(X.sound) || D.sound)}` });
    c7.b.push({ p: P.anim === "always" ? "Animations are always on. If the phone itself is set to remove animations, replace shakes and flashes with soft fades. Never flash more than three times in one second." : "Animations are on by default with an on/off switch in Settings, and the app respects the phone's reduced-motion setting. Never flash more than three times in one second." });
    C.push(c7);

    /* 8. Screens, strip, tech */
    const dsel = X.daily && X.daily.length ? X.daily : D.daily; const lvls = +P.levels || 0;
    const extra = game ? [lvls >= 20 ? "Chapter map" : "", "Pause", (X.upgrades || D.upgrades) ? "Upgrades" : "", dsel.includes("market") ? "Daily market" : "", dsel.length ? "Daily" : "", dsel.includes("collect") ? "Collections" : "", "Profile"] : [];
    const scr = uniq(["Animated splash", ...screens, ...extra, "How to Play", "About", "Privacy Policy"]);
    const c8 = { t: `Screens, ${pub.brand} strip and technical`, b: [{ p: `Screens: ${end(scr.join(", "))}` }] };
    c8.b.push({ p: `First minute: ${end(frag(X.firstMinute) || (game ? "the player reaches the first success within 15 seconds. Teach with a moving hand, not with text. The first level cannot be lost" : "the user reaches the main result within 30 seconds, with no sign-up and no tutorial wall"))}` });
    const navItems = game ? uniq([lvls >= 20 ? "Map" : "Play", dsel.length ? "Daily" : "", dsel.includes("market") ? "Market" : "", dsel.includes("collect") ? "Collections" : "High scores", "Profile"]).slice(0, 5)
      : uniq(screens.filter(x => !/splash|game over|pause|result|onboard|detail|add |about|privacy|how to/i.test(x))).slice(0, 5);
    c8.b.push({ p: `Bottom navigator: ${end(frag(X.navigator) || (navItems.join(", ") + (three ? ", all with 3D icons" : "") + (game ? ". Hide it during a level" : "")))}` });
    if (promo) {
      c8.b.push({ p: `${pub.brand} top button: the word "${pub.brand}" (or its logo) opening ${pub.products}.` });
      c8.b.push({ h: `${pub.brand} product strip` });
      const young = /^(13|kids|everyone)$/.test(P.age || "13");
      c8.b.push({ ul: [
        "At the very bottom of every screen, below the bottom navigator",
        "Shows random products with picture and name, different on each screen, changing every 10 seconds with a smooth slide",
        `Uses the products, pictures and page links from ${pub.products}; every link opens the product page on that site`,
        "Small pictures are saved inside the app, so the strip also works offline",
        `Shows a small "Ad" label and no prices${game ? ", so it is never confused with prices in the game" : ""}`,
        ...(young ? ["Exclude product types that do not fit the audience, such as wine items and weapon replicas"] : []),
        ...(game ? ["During a level: slim height, at least 12 px empty space above it, and taps ignored for half a second after the player touches the game"] : []),
        "The strip content is in one separate file, so other banners can be added later without changing the app"] });
    }
    c8.b.push({ h: "Technical" });
    c8.b.push({ ul: [
      "Full PWA: manifest, service worker, offline use, 192 and 512 px icons plus maskable icons",
      `${(A.rules || []).includes("Portrait only") || P.orientation !== "any" ? "Portrait, " : ""}from 360 px wide phones to tablets, respecting the phone's safe areas`,
      "Progress saved on the phone, with Backup and Restore as a file",
      `The phone Back button goes one screen back${game ? ", and during a level it opens Pause" : ""}`,
      `${game || learn ? "Engine, levels, texts and products in separate files. The engine has no graphics inside, so it can be tested alone" : "Logic, texts and products in separate files"}`,
      "Version number shown in About",
      "No tracking and no personal data collected",
      ...(P.ownIcon ? [`Use the attached app icon exactly as it is${frag(P.iconDesc) ? " (" + frag(P.iconDesc) + ")" : ""}; make all sizes from it and do not redesign it`] : [])] });
    C.push(c8);

    /* 9. Hosting & Google Play */
    const repo = E.slug(P.repo || A.appName);
    const pkg = (P.pkg || (pub.pkg + "." + repo.replace(/-/g, ""))).toLowerCase();
    const B = P.blocks || {};
    const c9 = { t: "Hosting and Google Play", b: [{ ul: [
      `New GitHub repository ${repo}, live at https://${pub.repoBase}/${repo}/. All paths must work inside this folder.`,
      `Package name for PWABuilder: ${pkg}`,
      `The address bar is hidden through the shared assetlinks.json in the ${pub.repoBase} repository. Add the new app to it and keep all existing apps. Never deliver a file with only this app.`,
      ...(B.pwab !== false ? ['In PWABuilder keep "Enable site settings shortcut" checked'] : []),
      ...(B.play !== false ? [`Privacy Policy page names ${pub.brand} as the maker, contact ${pub.email}`, `Prepare the store title (max 30 characters), short description (max 80) and full description, app icon, feature graphic (1024 × 500) and 8 screenshots in a separate folder, not in the app folder. The first screenshot shows the wow feature.`] : []),
      ...(promo ? ['In Play Console answer Yes to "Contains ads", because of the product strip'] : []),
      `Google Play category: ${(P.category || E.suggestCategory(A).cat).replace(" · ", " – ")}`
    ] }] };
    const links = (P.links || []).map(n => (pub.apps || "").split("\n").map(l => l.split("|").map(x => x.trim())).find(x => x[0] === n)).filter(x => x && x[1]);
    if (links.length) c9.b.push({ p: `Menu item 'More apps by ${pub.brand}': ${links.map(x => x[0] + " (" + x[1] + ")").join("; ")}.` });
    C.push(c9);

    /* 10. Build order & testing */
    const c10 = { t: "Build order and testing", b: [] };
    if (X.approval !== false) c10.b.push({ p: "Build in steps. Stop after each step and wait for my approval." });
    c10.b.push({ ol: lines(X.versions).length ? lines(X.versions) : D.versions });
    c10.b.push({ p: "Deliver each step as one ZIP ready to upload to GitHub, with short upload instructions in a table whose first column is Step 1, Step 2, Step 3." });
    c10.b.push({ h: "Test before every delivery" });
    const tests = [];
    if (frag(X.check) || learn || game) tests.push("Run the check example from section 2 and show that the numbers are exactly the same");
    if (game && X.bots !== false) tests.push("Let three automatic players play every level at least 200 times: a random one, a careful one and a smart one. Report the results per level. The smart one should earn 3 stars often, the careful one should usually pass, and the random one should usually fail after the first chapters", "Prove that one simple strategy does not win everywhere: each extreme choice (always lowest, always highest, always maximum) must fail in many levels", "Prove that every level can be passed with 3 stars");
    tests.push("Check that the wow feature shows the same data as what was played");
    tests.push(`Check offline start, saving after closing the app, the Back button${promo ? ", and the strip on every screen" : ""}`);
    tests.push("Check on 360 x 800 and 412 x 915 screens that no text is cut and nothing overlaps");
    tests.push(`Report the real frames per second and the total app size (target: under ${+X.sizeMB || (three ? 25 : 5)} MB)`);
    c10.b.push({ ul: tests });
    c10.b.push({ p: "Say clearly what you could not test. Give me a list of tests to do on my phone, in a table whose first column is Test 1, Test 2, Test 3." });
    if (X.askFirst !== false) c10.b.push({ p: "Before you start: ask me at most five questions if something important is unclear, then begin with V01." });
    C.push(c10);

    /* snippets */
    const snip = (S.snippets || []).map(id => KB.snippets.find(x => x.id === id)).filter(Boolean);
    if (snip.length) C.push({ t: "Extras", b: [{ ul: snip.map(x => x.text) }] });
    if (A.research) C.push({ t: "Market research", b: [{ p: end(frag(A.research)) }] });
    return { title: `Build prompt: ${name}${game ? " – " + (learn ? "learning game" : "game") : ""}`, chapters: C.map(c => ({ t: c.t, b: c.b.map(x => { const o = Object.assign({}, x); ["p", "h", "pre"].forEach(k => { if (o[k]) o[k] = E.deAds(o[k], A); }); ["ul", "ol"].forEach(k => { if (o[k]) o[k] = o[k].map(l => E.deAds(l, A)); }); return o; }) })) };
  };

  /* ---------------- render ---------------- */
  E.renderSpec = (sp, fmt) => {
    if (fmt === "json") return JSON.stringify({ title: sp.title, sections: sp.chapters.map((c, i) => ({ n: i + 1, title: c.t, content: c.b })) }, null, 2);
    const md = fmt === "markdown" || fmt === "xml" || fmt === "table";
    const block = b => {
      if (b.p) return b.p;
      if (b.h) return md ? `**${b.h}**` : b.h;
      if (b.pre) return b.pre;
      if (b.ul) return b.ul.map(x => (md ? "- " : "    - ") + x).join("\n");
      if (b.ol) return b.ol.map((x, i) => (md ? "" : "    ") + `${i + 1}. ${x}`).join("\n");
      if (b.table) { if (md) return [b.table[0], b.table[0].map(() => "---"), ...b.table.slice(1)].map(r => "| " + r.join(" | ") + " |").join("\n"); return b.table.map(r => r.join(" | ")).join("\n"); }
      return "";
    };
    const body = c => c.b.map(block).filter(Boolean).join("\n\n");
    if (fmt === "xml") return `<prompt title="${sp.title}">\n` + sp.chapters.map((c, i) => `<section n="${i + 1}" title="${c.t}">\n${body(c)}\n</section>`).join("\n\n") + "\n</prompt>";
    if (md) return `# ${sp.title}\n\n` + sp.chapters.map((c, i) => `## ${i + 1}. ${c.t}\n\n${body(c)}`).join("\n\n");
    if (fmt === "oneline") return (sp.title + ". " + sp.chapters.map((c, i) => `${i + 1}. ${c.t}: ` + c.b.map(b => b.p || b.h || b.pre || (b.ul || b.ol || []).join("; ") || (b.table || []).map(r => r.join(", ")).join("; ")).join(" ")).join(" ")).replace(/\s+/g, " ");
    return `${sp.title}\n\n` + sp.chapters.map((c, i) => `${i + 1}. ${c.t}\n${body(c)}`).join("\n\n");
  };

  /* hook into build(): Full spec is the default style */
  const compactBuild = E.build;
  E.build = (A, S) => {
    if ((S.style || "spec") !== "spec") return compactBuild(A, S);
    const sp = E.spec(A, S);
    let fmt = E.modelFmt(S); if (fmt === "numbered" || fmt === "yaml" || fmt === "custom") fmt = "plain";
    if (S.model === "claude" && (S.format || "auto") === "auto") fmt = "xml";
    const text = E.renderSpec(sp, fmt);
    const count = E.countSentences(text);
    return { text, sections: sp.chapters.map(c => ({ id: c.t, label: c.t, s: [] })), count, asked: count, spec: true, chapters: sp.chapters.length, tokens: Math.ceil(text.length / 4), words: text.split(/\s+/).length };
  };
  E.compactBuild = compactBuild;
})();
