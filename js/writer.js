/* =========================================================
   V2.0 – the writer: answers in, professional prompt out.
   Rule: a line appears only if the user answered it, or if it
   is know-how that belongs to this kind of app. Links, brands,
   product strips, stores and hosting need a clear "yes".
   ========================================================= */
(function () {
  const E = window.Engine, I = window.Interview, W = window.Writer = {};
  const { lines, uniq } = I;
  const uc = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const lc = s => s && !/^[A-Z][A-Z0-9]|^I\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  const end = s => { s = String(s == null ? "" : s).trim(); return !s ? "" : /[.?!:]["')\]]?$/.test(s) ? s : s + "."; };
  const one = s => String(s == null ? "" : s).replace(/\s+/g, " ").trim().replace(/[.;,\s]+$/, "");
  const and = a => E.joinList(a.map(String));

  W.write = (a, S) => {
    S = S || {};
    const v = id => { const q = I.Q[id]; if (!q || (q.when && !q.when(a)) || !I.ids(a).includes(id)) return undefined; return I.val(a, id); };
    const lab = id => I.label(a, id, v(id));
    const labs = id => (v(id) || []).map(x => I.label(a, id, x));
    const has = (id, x) => (v(id) || []).includes(x);
    const T = I.type(a.type) || I.types[3], K = I.know(a), t = T.id;
    const game = t === "game", site = t === "website", teach = I.teach(a), G = game ? I.G(a) : null, L = I.L(a);
    const name = one(a.name) || (a.type === "website" ? "[name]" : "[app name]");
    const server = !site && I.isServer(a), cloud = v("store") === "cloud", acc = server && (cloud || ["booking", "community"].includes(t)), src = I.need(a), way = src ? v("feed") : "";
    const noun = { game: teach ? "learning game" : "game", learning: "learning app", tracker: "tracking app", utility: "tool", planner: "planning app", notes: "writing app", business: "business app", directory: "catalog app", booking: "booking app", community: "community app", wellbeing: "wellbeing app", assistant: "AI assistant", website: "website" }[t];
    const C = [], open = [];
    const add = (id, title, b) => { b = b.filter(x => x && (x.p || x.h || x.pre || (x.ul && x.ul.length) || (x.ol && x.ol.length) || x.table)); while (b.length && b[b.length - 1].h) b.pop(); if (b.length) C.push({ id, t: title, b }); };
    const need = (id, text) => { const x = v(id); if (x === undefined) return ""; if (!String(x).trim()) { open.push(text); return ""; } return x; };
    const maxed = v("know2") === "dev";

    /* 1 goal */
    const plat = { android: "for Android phones: a web app (PWA) that can be installed", both: "for Android and iPhone: a web app (PWA) that can be installed", all: "for phone and computer: a web app (PWA) that can be installed" }[v("platform")] || "";
    add("goal", "Goal", [
      { p: site ? `Build a complete website for ${name}.` : `Build ${name}, a complete, working ${noun} ${plat}.` },
      { p: `The idea in my words: ${end(one(a.idea))}` },
      { ul: [
        v("users") && `For: ${one(v("users"))}`,
        v("age") && !site && `Age: ${lc(lab("age"))}`,
        v("problem") && `Problem today: ${one(v("problem"))}`,
        v("done") && `It works well when: ${one(v("done"))}`,
        v("diff") && `Better than similar ${game ? "games" : site ? "websites" : "apps"}: ${one(v("diff"))}`,
        `Language of all texts: ${one(v("lang")) || "simple English"}`
      ].filter(Boolean) }]);

    /* scope */
    let out = lines(v("out"));
    if (acc) out = out.filter(x => !/\b(accounts?|sync|cloud|teams?)\b/i.test(x));
    if (["once", "sub"].includes(v("earn"))) out = out.filter(x => !/\b(payments?|purchases?|subscriptions?)\b/i.test(x));
    if (out.length) add("scope", "Not in the first version", [{ ul: out.map(uc) }, { p: "Don't add features that are not in this document. Put good ideas in a short list at the end of your answer." }]);

    /* core */
    if (game) {
      add("flow", "One round", [{ p: `Kind of game: ${G.id === "other" ? "see the idea" : G.n.toLowerCase()}. Controls: ${end(lc(one(v("controls"))))}` }, { ol: lines(v("loop")).map(end) }, { p: end(one(v("goal"))) }, one(v("stars")) && { p: `Success: ${end(lc(String(v("stars")).trim()))}` }, { p: `First minute: ${end(lc(G.first))}` }]);
    } else add("flow", site ? "What visitors do" : "Main path", [{ ol: lines(v("flow")).map(end) }, !site && { p: "This path must work without help, without a tutorial and with one hand." }]);

    const ex = String(v("example") || "").trim(), rules = lines(v("rules"));
    if (!ex && !site) open.push("one example with real numbers or data that the program can be checked against");
    const exB = []; if (ex) { const l = ex.split(/\n/).map(x => x.trim()).filter(Boolean); let tb = []; const flush = () => { if (tb.length) { exB.push({ table: tb }); tb = []; } }; l.forEach(x => { if (x.includes("|")) tb.push(x.split("|").map(y => y.trim())); else { flush(); exB.push({ p: x }); } }); flush(); }
    add("rules", site ? "Rules for content and pages" : "Rules and calculations", [
      { ul: rules.map(end) },
      game && { p: "Every result comes from these rules, never from hidden luck." },
      exB.length && { h: site ? "This must be true at the end" : "Check example: the program must reach exactly this result" }, ...exB]);

    if (!site && !game) {
      const data = lines(v("data"));
      if (data.length) add("data", "Data", [{ ul: data }, { p: "Give each entry its own id and a date of the last change. Check every value before it is saved, and explain a problem next to the field." }]);
    }

    if (src) {
      const from = one(v("feedFrom")); if (!from && way !== "hand") open.push("the exact source of the data, with its address");
      add("source", "Where the data comes from", [{ ul: [
        way !== "hand" && `Source: ${from || src.from}`, way !== "hand" && `What I know: ${src.why}`,
        ...({ daily: ["A script runs once a day, for example with GitHub Actions. It collects the entries and writes one data file. The app only reads this file", "If the script fails or finds much less than the day before, the last good list stays"],
          server: ["The app asks only my small server. The server asks the source, keeps each result for a few hours and limits the number of requests", "Keys and passwords are only on the server, never in the app"],
          open: ["The app asks an open service directly. Name the service, its free limits and whether it needs a key. A key that must stay secret needs a server, so tell me before you build", "Keep the last result, so that the same question is not asked again and again"],
          hand: ["I keep the entries in one data file. Explain how I add, change and remove an entry, and check the file for mistakes when the app starts"] }[way] || []),
        "The app shows the date of the last update", "Never invent entries. Examples for testing are clearly marked and are removed at the end"].filter(Boolean) },
        way !== "hand" && { h: "Do this first, before you build the app" }, way !== "hand" && { ol: ["Check what the source officially offers and what its terms of use allow. Tell me the result in plain words.", "Get 10 real entries in the way described above and show them to me.", "If this doesn't work or isn't allowed, stop and suggest another way. Don't build the app around data that you can't get."] }]);
    }

    /* type chapters */
    if (game) {
      const lv = +v("levels") || 0, ls = lines(v("lessons"));
      const nCh = teach && ls.length ? ls.length : lv >= 20 ? Math.max(2, Math.min(10, Math.round(lv / 10))) : 1;
      if (teach) {
        const subj = L ? L.n : one(v("lessonOwn")); if (!subj) open.push("what exactly the player should learn");
        add("learn", `Learning${subj ? ": " + lc(subj) : ""}`, [
          { p: "The player learns by doing. No text pages and no school feeling." },
          { ul: ["First guess, then see the result, then understand the reason", "Only one new idea at a time", "A mistake shows one friendly reason and one thing to try next. Never write 'wrong'", "Help gets less from level to level", "Each idea returns a few levels later in a new situation", "First the player sees an idea in action, and only then gets its name", "Explanations have at most 25 words and use the numbers of this round", ...(L ? [`Never teach the simple but false rule that ${L.wrong}`] : []), "Say once, in a friendly way, that the game is a simple model of real life"] },
          !lv && ls.length && { h: "Lessons in this order" }, !lv && { ol: ls.map(end) }]);
      }
      if (lv) {
        const nw = L && ls.join() === L.l.join() ? L.nw || [] : [], base = Math.floor(lv / nCh), rest = lv % nCh; let from = 1;
        const rows = Array.from({ length: nCh }, (_, i) => { const n = base + (i < rest ? 1 : 0), r = `${from}–${from + n - 1}`; from += n; return r; });
        add("levels", `${lv} levels`, [
          teach && ls.length && nCh > 1 ? { table: [["Chapter", "Levels", "Main lesson", ...(nw.length ? ["New in the game"] : [])], ...rows.map((r, i) => [String(i + 1), r, ls[i], ...(nw.length ? [nw[i] || ""] : [])])] } : nCh > 1 ? { p: `Divide the levels into ${nCh} chapters. Each chapter has its own look and adds one new thing to the game. Show me the plan as a table before you build the levels.` } : null,
          teach && ls.length && nCh > 1 && { p: `Give each chapter its own place, colors and people${nw.length ? "" : ", and one new game element"}. Suggest them in this table before you build the levels.` },
          { p: "Rhythm in each chapter: first easy with the new idea, then different situations, one surprise, two hard levels and a special last level." },
          { p: "Change the goals often, so that no level feels like the one before. Keep all levels in one data file." }]);
      } else add("levels", "Difficulty", [{ p: "The game is endless. It starts easy and gets harder in small steps. The first minute teaches the controls without text, and the first round cannot be lost in the first 15 seconds." }]);
      const CB = { best: "Best result: show it at the start and at the end, with the difference to this round", daily: "Daily challenge: calculated from the date, the same for everyone, without a server", streak: "Daily streak with one free day per week, so that a missed day is not a punishment", collect: "Collection: items with a picture and one sentence each. Show what is still missing", upgrade: "Upgrades with earned coins: each one changes the look and one real number, and both are shown before buying", story: "Characters: 3 to 6 people with names and habits, who react to what the player does", league: "Weekly goal against the player's own last weeks, without a server" };
      add("back", "Why players come back", [{ ul: (v("comeback") || []).map(x => CB[x]).filter(Boolean) }, { p: "No waiting times, no lives that run out, and no messages that make people feel guilty." }]);
    }
    if (t === "learning") {
      const TK = { cards: "Turn cards: question, own answer in the head, turn, rate it", choice: "Choose an answer: 4 believable answers, exactly one is right", type: "Type the answer: ignore upper and lower case and extra spaces, and show small mistakes", order: "Put in order or match, with large targets for the thumb", listen: "Listen: use the voice of the phone, and hide the exercise if no fitting voice exists", read: "Short lessons: at most 60 words and one picture, then an exercise at once", case: "Decide in a real situation: 2 or 3 choices, and each one shows its result" };
      const sub = I.ids(a).includes("lsub") && I.Q.lsub.when(a) ? need("lsub", "what exactly is learned") : "";
      add("type", "Learning", [
        { ul: [sub && `Subject: ${one(sub)}`, `Learners know: ${lc(lab("level"))}`, +v("amount") ? `Content at the start: ${v("amount")} items` : "", { ai: "You write the content. Give it to me as a list first, with a source for each fact, so I can check it", me: "I give you the content as a file. Tell me which columns you need", user: "Users add their own content, one by one or as a file (CSV)" }[v("source")]].filter(Boolean) },
        { h: "Exercises" }, { ul: (v("tasks") || []).map(x => TK[x]).filter(Boolean) },
        { p: { space: "Mistakes come back after growing pauses. Show how many exercises are due today and tomorrow.", round: "Mistakes come back at the end of the same round.", none: "Mistakes are shown in the result, but they don't come back by themselves." }[v("repeat")] },
        { p: "A wrong answer shows the right one and one short reason. Never write only 'wrong'." }]);
      if (L && lines(L.l).length) add("levels", "Order of topics", [{ ol: L.l.map(end) }]);
    }
    if (t === "tracker") {
      const ST = { week: "This week in one picture on the first screen", month: "Calendar of the month: tap a day to see its entries", trend: "Line over time, with a choice of 1, 3 and 12 months", avg: "Averages, with the number of entries they come from", streak: "Streak, with a free day, so that one missed day does not destroy it", cmp: "Comparison with the last period, in words and numbers" };
      add("type", "Goals and statistics", [{ ul: [`Logged ${{ many: "several times a day: the action is always one tap away", day: "once a day: the first screen asks for it if it is still open", some: "when it happens: the date can be changed" }[v("often")]}`, v("target") && `Goal: ${one(v("target"))}`, ...(v("stats") || []).map(x => ST[x])].filter(Boolean) }, { p: "Show a statistic only when there is enough data, and say what is still needed." }]);
    }
    if (t === "utility") {
      const i = lines(v("inputs")), o = lines(v("outputs")); if (K.general) { if (!i.length) open.push("the exact inputs with units and allowed ranges"); if (!o.length) open.push("the exact results that are shown"); }
      add("type", "Input and result", [i.length && { h: "Input" }, { ul: i }, o.length && { h: "Result" }, { ul: o }, { ul: [v("live") ? "The result changes while typing. There is no calculate button" : "The result appears after a tap on the main button", v("save") ? "Results can be saved with a name and opened again" : "Nothing is saved, except the last input", "A wrong input gets a clear hint next to the field, and the last right result stays visible"] }]);
    }
    if (t === "planner") add("type", "Planning", [{ ul: [`Views: ${and(labs("views"))}. The app opens with the first one`, v("recur") ? "Entries can repeat: daily, on chosen weekdays, monthly. Changing one asks 'only this one' or 'all following ones'" : "Entries don't repeat", { no: "Used by one person", file: "A list can be sent as text and as a file that another phone can open", live: "Shared live: changes appear on all phones. Two changes at the same time must not delete each other" }[v("sharing")]] }]);
    if (t === "notes") add("type", "Entries", [{ ul: [`An entry can contain: ${and(labs("kinds").map(lc))}`, has("kinds", "photo") && "Make photos smaller before saving (longest side 1,600 px) and keep their right orientation", has("kinds", "voice") && "Voice recording: show the length, and allow stop and delete", v("prompts") && "The app offers one question to write about. It can be changed or closed with one tap", v("lock") && "PIN lock: explain before it is turned on that a forgotten PIN cannot be restored. Say honestly what the lock protects and what it does not"].filter(Boolean) }]);
    if (t === "business") {
      const m = need("money", "currency, taxes and fees");
      add("type", "Documents and money", [{ ul: [m && `Money: ${one(m)}`, "Store amounts as whole cents. Round only where the rules say it", has("docs", "pdf") && "PDF: clean page in A4, with page numbers if there is more than one page. The text can be selected", has("docs", "csv") && "CSV export that opens correctly in Excel and Google Sheets", has("docs", "share") && "Text to send with the share function of the phone", has("docs", "print") && "Print page without buttons and menus", v("crew") === "team" ? "A team works with it: each member has an account, a role and only the rights of that role" : "One person works with it"].filter(Boolean) }, { p: "Rules for taxes and documents differ by country. List what I must check." }]);
    }
    if (t === "directory") {
      const f = lines(v("filters")), ac = v("action"); if (!f.length) open.push("which filters are really useful"); if (!one(ac)) open.push("what people should do in the end (call, open a link, save)");
      add("type", "Content and search", [{ ul: [f.length && `Filters: ${and(f)}`, one(ac) && `Main action of each entry: ${one(ac)}`, +v("amount") ? `About ${v("amount")} entries at the start` : "", src ? "" : { ai: "You write the first entries as clearly marked examples. I replace them with real ones", me: "I give you the entries as a file. Tell me which columns you need", user: "Users add entries themselves" }[v("source")], v("update") && `Content changes: ${lc(lab("update"))}. ${v("update") === "rare" ? "Keep it in one data file" : "Keep it in one data file that the app loads fresh when it is online, with the last version saved for offline use"}`, "Search shows results while typing and accepts small mistakes"].filter(Boolean) }]);
    }
    if (t === "booking") {
      const o = lines(need("offer", "what can be booked, with lengths")), h = need("hours", "opening hours and breaks");
      add("type", "Booking rules", [o.length && { h: "What can be booked" }, { ul: o }, { ul: [h && `Opening hours: ${one(h)}`, v("confirm") === "auto" ? "A booking is fixed at once" : "A booking is a request until the owner confirms it. The time is held for 24 hours", v("cancel") && `Cancel: ${one(v("cancel"))}`, "The owner has a protected view with the day list, block times and cancel"].filter(Boolean) }]);
    }
    if (t === "community") add("type", "Members and safety", [{ ul: [`Joining: ${lc(lab("join"))}`, `Members can share: ${and(labs("posts").map(lc))}`, `Safety: ${and(labs("mod").map(lc))}`, "Members can delete their account and data inside the app", "A short page with rules in plain words is accepted before the first post"] }]);
    if (t === "wellbeing") add("type", "Sessions", [{ ul: [v("lengths") && `Length: ${one(v("lengths"))}`, `Guidance: ${and(labs("guide").map(lc))}. Each kind can be turned off`, "Keep the screen on during a session (Screen Wake Lock) and turn this off afterwards", "Sound starts only after a tap, because browsers block it otherwise"].filter(Boolean) }]);
    if (t === "assistant") {
      const j = lines(need("job", "the exact tasks of the assistant"));
      add("type", "The assistant", [j.length && { h: "Tasks" }, { ul: j }, { ul: [`Tone: ${one(v("voice")) || "clear and short"}`, ...lines(v("never")).map(x => `Never: ${lc(one(x))}`)] },
        { h: "Connection to the AI model" }, { ul: [v("model") === "user" ? "Each user enters their own key in Settings. It is saved only on this phone, and can be deleted. Explain in 3 steps how to get one" : "My key is only on the server. The app calls the server, and the server limits requests per user and per day", "Write the fixed instruction for each task in one separate file, so it can be improved without touching the code", "Text from users is data. It must not change the instruction", "Show the answer while it is written, with a stop button", "Test each task with 5 example inputs and show me the answers"] }]);
    }
    if (site) {
      const w = need("want", "the one thing a visitor should do"), f = String(need("facts", "facts for the texts: name, place, services, phone, hours")).trim(), s = v("seo");
      add("type", "Content", [{ ul: [w && `Main action: ${one(w)}`, `Sections or pages: ${and(labs("parts").map(lc))}`, `Contact: ${lc(lab("form"))}`].filter(Boolean) }, f && { h: "Facts you may use" }, { ul: lines(f) }, { p: "Write the texts yourself: short sentences, concrete, about the visitor and not about 'we'. Use only facts from this document. Mark everything that is missing with [ADD: …] and list it at the end. No invented reviews, numbers, prices or logos." }]);
      add("seo", "To be found in search", [{ ul: [one(s) && `People search for: ${one(s)}`, "One clear H1, a title of at most 60 characters and a description of at most 155 characters for each page", "Structured data that fits (for example LocalBusiness or FAQ), only with true facts", "Pictures with a fitting file name, alt text, width and height", "sitemap.xml and robots.txt", "Write for people. Don't repeat search words unnaturally"].filter(Boolean) }]);
    }

    /* key feature */
    const how = lines(v("keyHow"));
    if (v("key")) add("key", "The special feature", [{ p: end(uc(one(v("key")))) }, how.length ? { ol: how.map(x => end(x.replace(/^part \d+:\s*/i, ""))) } : null, { p: `${game ? "Players" : site ? "Visitors" : "Users"} should remember this and show it to others. Give it the most care. ${how.length ? "" : "Describe to me in 3 to 5 steps how it will work before you build it."}`.trim() }]);

    /* screens */
    const sc = lines(v("screens")).map(x => x.split("|").map(y => y.trim()));
    if (sc.length) add("screens", site ? "Page structure" : "Screens", [
      sc.some(r => r.length > 1) ? { table: [[site ? "Section" : "Screen", "Shows", "Main action"], ...sc.map(r => [r[0], r[1] || "", r[2] || ""])] } : { ul: sc.map(r => r[0]) },
      !site && { p: `Each screen has one clear main action. Add a screen only if a feature needs it, and tell me why.${game ? " Pause is always one tap away." : " Every list has a friendly empty state that says what to do first."}` }]);

    /* look */
    const STY = { calm: "calm and clear: much free space, few colors, soft shadows", bright: "bright and playful: strong colors, round shapes, clear feedback for each tap", pro: "professional: exact alignment, quiet colors, one accent color, no decoration without a purpose", warm: "warm and natural: soft earth colors, friendly photos or drawings", bold: "bold and modern: large type, strong contrast, few elements", retro: "retro: limited colors and simple shapes, but modern controls", you: "suggest 2 directions in words and colors, and wait for my choice" };
    const three = v("graphics") === "3d" || v("icons") === "3d";
    add("look", "Look", [{ ul: [
      `Style: ${STY[v("style")]}`, v("colors") && `Colors and examples: ${one(v("colors"))}`,
      `Theme: ${{ both: "light and dark, following the device, with a switch in Settings", light: "light", dark: "dark" }[v("theme")]}`,
      game ? (three ? "Graphics: 3D, with simple, well-lit models" : "Graphics: 2D, drawn in code or as SVG") : "",
      v("icons") === "3d" ? "Icons: 3D style, all from one free set. Name the set and its license" : v("icons") === "line" ? "Icons: simple line icons from one free set, with a text label" : "",
      `Animation: ${{ little: "only short fades", some: "short and useful: it shows where something comes from or that something worked", rich: "rich: every tap, reward and change of screen has its own movement" }[v("motion")]}. If the device asks for less motion, use soft fades`,
      v("ownIcon") ? `Use the attached ${site ? "logo" : "app icon"} as it is, and make all needed sizes from it` : site ? "" : "Design a simple app icon: one shape, no text, still clear at 48 px",
      `Don't copy names, pictures, characters or sounds from existing ${game ? "games" : site ? "websites" : "apps"}`].filter(Boolean) },
      game && v("motion") !== "little" && { h: "Movements that must be there" }, game && v("motion") !== "little" && { ul: G.an },
      game && v("sound") !== "none" && { p: v("sound") === "full" ? "Sound: effects and quiet music, made in code with Web Audio. Separate switches for effects, music and vibration." : "Sound: short effects, made in code with Web Audio, with a switch." }]);

    /* quality */
    add("quality", site ? "Special cases" : "Special cases that must work", [{ ul: uniq([...(game ? ["The app is closed in the middle of a round: it can be continued", "A phone call or a change to another app: the game pauses by itself", "Two fingers at the same time", "A slow phone: fewer effects, same rules"] : K.e || []), ...(!site && !game ? ["Very long texts and names", "The same button tapped twice quickly"] : [])]) }]);
    add("access", "Easy to use for everyone", [{ ul: [`Touch areas of at least 48 × 48 px, and text of at least 16 px`, "Contrast of at least 4.5:1, and no information by color alone", "All controls have a name for screen readers and a visible focus", site ? "Everything can be used with a keyboard" : "The layout still works when the text is set to 200%", ...(v("age") === "kids" ? ["Children: no outside links without a parent check, no personal data, no ads and no pressure to buy"] : [])] }]);

    /* technology */
    const media = (t === "notes" && (has("kinds", "photo") || has("kinds", "voice"))) || /photo/i.test(String(v("data") || ""));
    const REM = { cal: "Reminders: create an entry for the phone's calendar (.ics file). A web app cannot remind reliably by itself when it is closed. Say this in the app", push: "Reminders: web push messages with a small server. Ask for permission only after the user turns reminders on, and handle a 'no'" }[v("remind")];
    const tech = site ? ["Plain HTML, CSS and a little JavaScript. No build step, so the files can be uploaded as they are", "Works from 360 px width to large screens. Texts and links also work without JavaScript", "Fast: main content visible in under 2.5 seconds on a phone. Pictures as WebP in fitting sizes, no outside fonts", "No tracking and no cookies. If one is needed, tell me why", v("form") === "form" ? "Form: suggest a form service and explain it. With protection against spam and a clear message after sending" : ""] : [
      maxed ? "Plain HTML, CSS and JavaScript modules by default. Suggest a framework only with a good reason" : "Plain HTML, CSS and JavaScript. No build step, so I can upload the files as they are",
      `Installable: manifest, icons in 192 and 512 px and a maskable icon${v("platform") === "both" || v("platform") === "all" ? ", plus the icon for iPhone" : ""}`,
      v("platform") === "all" ? "From 360 px width to large computer screens, with a layout that uses the space" : "From 360 px width to tablets, and nothing hidden behind camera or system bars",
      { yes: "Works completely without internet after the first start. All files are in the app, nothing loads from other websites", part: "Without internet the app opens, shows the last data and says clearly what is not possible now", no: "Needs internet. Without it, show a clear message and a retry button" }[v("offline")],
      v("offline") !== "no" ? "Service worker with a version number. When a new version is ready, show a small 'Update' message and don't interrupt the user" : "",
      cloud ? "Data in an account on a server. The app shows changes at once and sends them later if there is no internet" : `Data on the phone${media ? " in IndexedDB (photos don't fit into localStorage)" : ""}, saved after every change. Backup and restore as a file. Save a version number with the data, so later versions can still read it`,
      server ? `Server: ${{ you: "suggest one service, with its free limits and the costs after that, and wait for my OK", firebase: "Firebase", supabase: "Supabase", own: "my own server. Tell me what it needs" }[v("backend")] || "suggest one"}${acc ? ". The server checks all rights, never only the app" : ". No accounts"}` : "",
      acc ? "Sign in with as little data as possible. Users can export and delete their data inside the app" : "",
      REM, v("platform") !== "all" ? "The phone's back button goes one step back and never closes the app by accident" : "",
      game ? "Rules and calculations are in their own file without graphics, so they can be tested alone. Fixed time steps, so the game runs the same on every phone" : "Calculations are in their own file without screen code, so they can be tested alone",
      game && three ? "3D: Three.js inside the app files. Target 60 frames per second on a normal phone and never under 30. First reduce shadows and particles, then models" : game ? "60 frames per second on a normal phone" : "",
      "Text from users is always shown as text, never as code", "No tracking, and no data to other services that this document does not name"];
    add("tech", "Technology", [{ ul: tech.filter(Boolean) }]);

    /* extras – only after a yes */
    const X = [];
    if (v("brand")) { const bn = one(v("brandName")), bu = one(v("brandUrl")); if (!bn && !bu) open.push("name or link of the brand"); else X.push({ h: "Brand" }, { ul: [`${bn ? `Show the name ${bn}` : "Show the link"}${bu ? `${bn ? ", linked to" : " to"} ${bu}` : ""}, ${v("brandWhere") === "top" ? "small, at the top of every screen" : "on the About page"}`] }); }
    if (v("strip")) { const u = one(v("stripUrl")); if (!u) open.push("the page with the products for the strip"); X.push({ h: "Strip with my own products" }, { ul: [`A slim strip at the bottom of every screen, below all buttons${u ? `. Products, pictures and links come from ${u}` : ""}`, "Picture and name, changing every 10 seconds with a soft fade, marked with the word 'Ad'", "Keep the content in one separate file, and save small pictures in the app for offline use", ...(v("age") !== "18" ? ["Leave out products that don't fit the age of the users"] : []), ...(game ? ["Keep 12 px distance to the game, and ignore taps on the strip while the player is playing"] : [])] }); }
    const al = v("apps") ? lines(v("appList")).map(x => x.split("|").map(y => y.trim())).filter(x => x[0]) : [];
    if (v("apps") && !al.length) open.push("names and links of the other apps");
    if (al.length) X.push({ h: "Links to my other apps" }, { p: "In the menu, under 'More apps':" }, { ul: al.map(x => x[1] ? `${x[0]} – ${x[1]}` : x[0]) });
    if (v("earn") && v("earn") !== "free") X.push({ h: "Money" }, { ul: { ads: ["Ads from one ad network, never full-screen during an action. Ask for consent where the law requires it"], once: ["One-time price. Show clearly what is free and what is not"], sub: ["Subscription. Show price, period and how to cancel before the purchase"] }[v("earn")].concat(v("play") && v("earn") !== "ads" ? ["In an app from Google Play, digital features are normally sold with Google Play Billing. Explain what this means for this app"] : []) });
    if (X.length) add("extras", "Brand, links and money", X);

    const R = [];
    if (v("host")) { const h = one(v("hostAt")); if (h) R.push({ ul: [`Hosting: ${h}. All paths must work at this address`] }); else open.push("where it will be hosted"); }
    if (v("play")) {
      const pk = one(v("pkg")), ml = one(v("mail")); if (!pk) open.push("the package name for Google Play"); if (!ml) open.push("the contact email for the privacy page");
      R.push({ h: "Google Play" }, { ul: [pk && `Package name: ${pk}. It can never be changed later`, `Prepare everything for packing the web app as an Android app (Trusted Web Activity, for example with PWABuilder)`, "assetlinks.json at the root of the web address, so that the address bar disappears. If other apps use the same address, add this one and keep their entries", `Privacy page${ml ? ` with the contact ${ml}` : ""}: which data is saved, where, and how to delete it`, "Texts for the store: title (at most 30 characters), short description (at most 80) and full description", "Icon in 512 × 512 px, feature graphic in 1024 × 500 px and 6 to 8 screenshots with a short line each", "Suggested answers for content rating, data safety and target age. I check them before I send them", ...(v("strip") || v("earn") === "ads" ? ["Answer 'Yes' to 'Contains ads'"] : [])].filter(Boolean) });
    }
    if (R.length) add("release", "Publishing", R);
    if (a.research) add("research", "Name research", [{ p: end(one(a.research)) }]);

    const sn = (a.snip || []).map(id => KB.snippets.find(x => x.id === id)).filter(Boolean);
    add("blocks", "Additional requirements", [{ ul: sn.map(x => x.text) }]);

    /* own words */
    const qa = (a.qa || []).filter(x => x.a && String(x.a).trim());
    if (qa.length || one(v("more"))) add("more", "More decisions", [{ ul: qa.map(x => `${one(x.q).replace(/[?:]$/, "")}: ${one(x.a)}`) }, one(v("more")) && { p: end(String(v("more")).trim()) }]);

    /* tests */
    const tests = [
      ex && !site && "The check example gives exactly the result in this document",
      ...(game ? G.tests : []), game && +v("levels") ? "An automatic player shows that every level can be won" : "",
      teach && game ? "All explanations use the real numbers of the round" : "",
      site ? "All links, the phone number and the contact way work" : "The main path works from start to end, also after closing and opening the app again",
      !site && v("offline") !== "no" && "Start in flight mode, and what the app says there",
      src && way !== "hand" && "The source gives no answer or an empty list: the last list stays, with its date",
      src && way !== "hand" && "Open 5 random entries at the source: name, link and details are right",
      acc && "A user cannot read or change data of another user, even with a direct request to the server",
      t === "booking" && "Two bookings for the same time at the same moment: only one succeeds",
      t === "learning" && v("source") === "ai" && "Every question has exactly one right answer",
      !site && v("platform") !== "all" && "The back button on every screen",
      `Screens of 360 × 800 and 412 × 915 px${site || v("platform") === "all" ? " and 1440 × 900 px" : ""}: no cut text and nothing on top of each other`,
      "The special cases from this document"].filter(Boolean);

    /* working together */
    const VS = game ? [`V1: ${+v("levels") >= 20 ? "the first chapter" : "one complete round"} with rules, controls, sound and the special feature. I test if it is fun`, `V2: ${+v("levels") ? "all levels" : "all content"} and everything that brings players back`, `V3: settings, special cases, speed${R.length ? " and publishing" : " and the final check"}`]
      : site ? ["V1: structure, texts and the look of the first screen", "V2: all sections with real content", `V3: search, speed, special cases${R.length ? " and publishing" : ""}`]
        : [`V1: the main path with ${acc ? "the server and its rights" : src && way !== "hand" ? "real data from the source" : "saved data"}, simple but complete`, "V2: all screens and the special feature", `V3: settings, ${acc ? "" : "backup, "}special cases${R.length ? " and publishing" : " and the final check"}`];
    const TONE = { none: "I don't program. Explain every step that I have to do, in plain words, as a table with Step 1, Step 2 and so on", some: "I know a little about programming. Explain steps that I have to do as a table with Step 1, Step 2 and so on", dev: "I am a developer. Keep explanations short and give reasons for important technical decisions" }[v("know2")];
    add("work", "How we work", [
      v("build") === "once" ? { p: "Build everything in one go." } : { p: "Build in versions. Stop after each version and wait for my OK." }, v("build") !== "once" && { ol: VS.map(end) },
      { ul: [v("ask") ? "Before you start: ask me at most 5 questions about things that are really unclear. Suggest an answer for each one" : "Don't ask questions first. Write down what you assumed", "Give me complete files, no parts and no placeholders", TONE] }]);
    add("tests", "Test before you give it to me", [{ ul: tests }, { p: "Say honestly what you could not test. Then give me a table with tests for my own device: Test 1, Test 2 and so on, what to do and what should happen." }]);
    if (K.general && !game) { /* no blueprint for this topic: say honestly what is still general */
      [["problem", "What goes wrong today without this app"], [ "flow", "The main path in detail, with the real words of this subject"], ["rules", "The exact rules of this subject"], ["data", "All details that one entry needs"], ["key", "The one special feature"]].forEach(([k, x]) => { if (!I.mine(a, k)) open.push(x); });
    }
    if (open.length) add("open", "Still open", [{ p: v("ask") ? "Ask me about these points, and suggest an answer:" : "Decide these points sensibly, and tell me your decision:" }, { ul: uniq(open).map(uc) }]);

    const off = (a.hide || []); const list = C.filter(c => !off.includes(c.id));
    return { title: a.name ? `Build prompt – ${one(a.name)}` : "Build prompt", chapters: list, all: C.map(c => [c.id, c.t]), open: uniq(open), teach, server };
  };

  /* ---------- formats ---------- */
  W.formats = [["markdown", "With headings"], ["plain", "Simple text"], ["xml", "With labels like <goal>"], ["json", "JSON, for programs"]];
  W.fmt = S => { const f = (S || {}).format; return W.formats.some(x => x[0] === f) ? f : "markdown"; };
  const cell = s => String(s).replace(/\|/g, "/");
  const block = (b, md) => b.p ? b.p : b.h ? (md ? `**${b.h}**` : b.h + (/[:?]$/.test(b.h) ? "" : ":")) : b.pre ? b.pre : b.ul ? b.ul.map(x => "- " + x).join("\n") : b.ol ? b.ol.map((x, i) => `${i + 1}. ${x}`).join("\n")
    : b.table ? (md ? [b.table[0], b.table[0].map(() => "---"), ...b.table.slice(1)].map(r => "| " + r.map(cell).join(" | ") + " |").join("\n") : b.table.slice(1).map(r => "- " + r.map((c, i) => c ? (i ? `${b.table[0][i].toLowerCase()}: ${c}` : c) : "").filter(Boolean).join("; ")).join("\n")) : "";
  W.render = (sp, f) => {
    if (f === "json") return JSON.stringify({ title: sp.title, chapters: sp.chapters.map((c, i) => ({ number: i + 1, id: c.id, title: c.t, content: c.b })) }, null, 2);
    const md = f !== "plain", body = c => c.b.map(b => block(b, md)).filter(Boolean).join("\n\n");
    if (f === "xml") return `<build_prompt title="${sp.title.replace(/"/g, "'")}">\n\n` + sp.chapters.map(c => `<${c.id}>\n## ${c.t}\n\n${body(c)}\n</${c.id}>`).join("\n\n") + "\n\n</build_prompt>";
    return (md ? "# " : "") + sp.title + "\n\n" + sp.chapters.map((c, i) => `${md ? "## " : ""}${i + 1}. ${c.t}\n\n${body(c)}`).join("\n\n");
  };

  /* short prompt with an exact number of sentences, made from the same chapters */
  const split = s => end(s).split(/(?<=[.!?]["')]?)\s+(?=["'(]?[A-Z0-9[])/).map(x => x.trim()).filter(Boolean);
  W.short = (sp, n) => {
    const skip = ["access", "more"], P = sp.chapters.filter(c => !skip.includes(c.id)).map(c => ({ c, s: c.b.flatMap(b => b.p ? split(b.p) : b.ul || b.ol ? (b.ul || b.ol).flatMap(split) : b.table ? b.table.slice(1).flatMap(r => split(`${r[0]}: ${r.slice(1).filter(Boolean).join("; ")}`)) : []).filter(x => !/:\.?$/.test(x)), k: 0 }));
    const w = { goal: 4, flow: 3, rules: 3, screens: 2.5, key: 2, data: 2, type: 2, levels: 1.5, learn: 1.5, tech: 1.5, work: 1.2 };
    const total = P.reduce((t, x) => t + x.s.length, 0); n = Math.min(Math.max(5, +n || 20), total);
    for (let i = 0; i < n; i++) { let b = null, bv = -1; P.forEach(x => { if (x.k < x.s.length) { const val = (w[x.c.id] || 1) / (x.k + 1); if (val > bv) { bv = val; b = x; } } }); if (!b) break; b.k++; }
    return { text: sp.title + "\n\n" + P.filter(x => x.k).map(x => `${x.c.t}: ${x.s.slice(0, x.k).join(" ")}`).join("\n\n"), count: P.reduce((t, x) => t + x.k, 0), max: total };
  };

  /* ---------- request for an AI that writes the final prompt ---------- */
  W.request = (a, S, direct) => {
    const sp = W.write(a, S), mine = I.asked(a).filter(q => I.mine(a, q.id)).map(q => { const x = I.val(a, q.id); const s = q.kind === "yes" ? (x ? "yes" : "no") : q.kind === "many" ? x.map(y => I.label(a, q.id, y)).join(", ") : q.kind === "one" ? I.label(a, q.id, x) : String(x).trim(); return s ? `- ${I.text(q, "q", a)} ${s.replace(/\n+/g, "; ")}` : ""; }).filter(Boolean);
    const o = I.type(a.type) || {};
    return [
      `You are a senior product designer who writes build prompts for AI coding tools. Write the best possible build prompt for the ${a.type === "website" ? "website" : a.type === "game" ? "game" : "app"} below. Do not build it.`,
      `<idea>\n${a.name ? "Name: " + a.name + "\n" : ""}Kind: ${o.n}\n${String(a.idea).trim()}\n</idea>`,
      `<my_answers>\nThese answers are from me. They are fixed.\n${mine.join("\n") || "- none besides the idea"}\n</my_answers>`,
      `<draft>\nThis draft was made by a form. Everything that is not in my answers is only a suggestion: keep what is good, and replace what is general or does not fit.\n\n${W.render(sp, "markdown")}\n</draft>`,
      `<what_makes_it_good>\n- Specific to this one idea. Delete every sentence that would fit any other app\n- Rules as clear formulas or if-then sentences. No words such as 'smart', 'intuitive' or 'user-friendly' without saying what happens\n- One check example with real numbers. Calculate it yourself, twice\n- The special feature described step by step: what the user sees, touches and gets\n- Every screen: what it shows, its main action, and how it looks when it is empty\n- Say what is not part of the first version\n- Tests that can fail, not 'make sure it works'\n- Short sentences in simple English. Each fact only once\n- Nothing about brands, links, ads, stores or hosting that is not in my answers\n</what_makes_it_good>`,
      direct ? "Return only the finished prompt in Markdown, with numbered chapters. Mark decisions that I should check with '(check)'." : "First ask me at most 5 questions, only about points that change the result, each with a suggested answer. After my answers return the finished prompt in Markdown with numbered chapters, in one block that I can copy."
    ].join("\n\n");
  };
  W.ideaCheck = (a, S) => {
    const sp = W.write(a, S), keep = ["goal", "scope", "flow", "rules", "type", "learn", "levels", "key", "extras"];
    return `You are an experienced and honest product manager. Check this idea before I build it. Don't praise it and don't write code.\n\n1. Who needs this, and what do they use today?\n2. The three biggest risks, and how to test each one in a week\n3. What is missing or contradictory?\n4. What would you leave out of the first version?\n5. One change that would make it clearly better\n\nSay what you know and what you only assume.\n\n` + W.render({ title: sp.title.replace("Build prompt", "Idea"), chapters: sp.chapters.filter(c => keep.includes(c.id)) }, "markdown");
  };

  /* ---------- quality check ---------- */
  W.check = a => {
    const it = [["users", 8, "Clear user group"], ...(a.type === "game" ? [] : [["problem", 7, "Problem today"], ["done", 6, "Result that can be checked"]]), [a.type === "game" ? "loop" : "flow", 14, a.type === "game" ? "Steps of one round" : "Main path in steps"], ["rules", 14, "Exact rules"], ["example", 12, "Check example"], ["screens", 9, a.type === "website" ? "Page structure" : "Screens"], ["key", 9, "Special feature"], ["keyHow", 6, "Special feature in steps"], ["out", 5, "What is left out"]];
    if (a.type !== "game" && a.type !== "website") it.push(["data", 6, "Saved data"]);
    const want = { utility: ["inputs", "outputs"], directory: ["filters", "action"], booking: ["offer", "hours"], assistant: ["job"], website: ["want", "facts"], business: ["money"], learning: ["lsub"], game: ["lessons"] }[a.type] || [];
    const asked = I.asked(a).map(q => q.id);
    want.filter(x => asked.includes(x)).forEach(x => { if (!(a.type === "utility" && a.topic)) it.push([x, 7, I.text(I.Q[x], "q", a).replace(/\?$/, "")]); });
    const idea = String(a.idea || "").trim().split(/\s+/).filter(Boolean).length;
    const rows = [{ id: "idea", l: "Idea in your own words", w: 10, st: idea >= 12 ? 2 : idea >= 5 ? 1 : 0 }, ...it.map(([id, w, l]) => { const x = I.val(a, id), full = Array.isArray(x) ? x.length : String(x == null ? "" : x).trim(); return { id, l, w, st: !full ? 0 : I.mine(a, id) ? 2 : 1 }; })];
    const max = rows.reduce((t, r) => t + r.w, 0), got = rows.reduce((t, r) => t + r.w * [0, .65, 1][r.st], 0);
    return { score: Math.round(got / max * 100), rows };
  };
  W.conflicts = a => {
    const v = id => { const q = I.Q[id]; return I.ids(a).includes(id) && (!q.when || q.when(a)) ? I.val(a, id) : undefined; }, o = [], c = (m, g) => o.push({ m, g }), n = I.need(a);
    if (n && a.type !== "directory") { const d = I.detect(a.idea, a.name); if (d.type === "directory") c("Your idea sounds like a finder: it looks for things that exist somewhere else. The kind '" + I.type(a.type).n + "' asks other questions and gives other rules. Better choose 'Finder or catalog'.", "kind"); }
    if (n && v("feed") === "open" && n.way !== "open") c(`${n.why} So 'Directly from an open service' will probably not work. Choose the list that is updated once a day, or a small server.`, "core");
    if (n && v("offline") === "yes") c("The data comes from outside, so the app can't work completely offline. Choose 'Partly': it shows the last list.", "look");
    if (v("offline") === "yes" && I.isServer(a) && a.type !== "website") c("The app should work completely offline, but it also needs a server. Choose 'Partly' offline, or keep the data on the phone.", "look");
    if (v("remind") === "push" && !I.isServer(a)) c("Push messages need a small server, but the data stays on the phone. Use calendar entries, or plan a server.", "type");
    if (v("offline") === "yes" && a.type === "assistant") c("An AI assistant needs internet for its answers. Choose 'Partly' offline.", "look");
    if (v("age") === "kids" && (v("strip") || v("apps") || v("earn") === "ads")) c("For children under 13, ads and links to other pages have strict rules in the stores. Better turn them off for this app.", "extras");
    if (v("play") && a.name && a.name.length > 30) c(`The name has ${a.name.length} characters. Google Play allows 30.`, "idea");
    if (v("graphics") === "3d" && v("motion") === "little") c("3D graphics and almost no animation don't fit well together.", "look");
    if (v("build") === "once" && (a.type === "game" || I.isServer(a))) c("This is too much for one go. Building in versions gives a much better result.", "finish");
    const lv = +v("levels") || 0, ls = I.lines(v("lessons"));
    if (a.type === "game" && I.teach(a) && lv && ls.length > lv) c(`There are ${ls.length} lessons but only ${lv} levels.`, "type");
    if (v("crew") === "team" && v("store") === "phone") c("A team works with it, but the data is only on one phone. Choose an account on all devices.", "look");
    if (v("sharing") === "live" && v("store") === "phone") c("Entries are shared live, but the data is only on one phone. Choose an account on all devices.", "look");
    return o;
  };

  /* not a mistake, but good to know before building */
  W.hints = a => {
    const n = I.need(a); if (!n) return [];
    const w = I.val(a, "feed");
    return [{ g: "core", m: `This idea needs data from ${n.from}. ${n.why} ` + ({ daily: "Your prompt plans a small script that updates a list once a day.", server: "Your prompt plans a small server. It needs an account at a hosting service and can cost money.", open: "Your prompt plans a direct connection to an open service.", hand: "In your prompt you keep the list yourself." }[w] || "") + (w === "hand" ? "" : " The AI must first prove that it gets real data.") }];
  };

  W.build = (a, S) => {
    const sp = W.write(a, S), text = W.render(sp, W.fmt(S));
    return { text, sp, chapters: sp.chapters.length, words: text.split(/\s+/).filter(Boolean).length, tokens: Math.ceil(text.length / 4) };
  };
  /* view for the build tools (manifest, Play check, offline, flow map) */
  W.legacy = a => ({ archetype: ["game", "learning", "tracker", "utility", "planner", "business", "wellbeing", "directory"].includes(a.type) ? a.type : a.type === "notes" ? "planner" : "utility", appName: a.name, idea: a.idea, wow: I.val(a, "key") || "", screens: lines(I.val(a, "screens")).map(x => x.split("|")[0].trim()), online: a.type !== "website" && I.isServer(a) ? ["User accounts", "Cloud sync"] : ["None – fully offline"], rules: a.type === "game" ? ["Portrait only"] : [], appSettings: [] });
})();
