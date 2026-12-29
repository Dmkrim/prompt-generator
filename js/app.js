/* =========================================================
   PWA App Idea to Prompt Builder – app UI (V1+V2)
   ========================================================= */
(function () {
  "use strict";
  const VERSION = "2.1.0", BUILD = "2026-12-29", I = window.Interview;
  const CHANGELOG = ["V2.1: your own AI buttons, for example for an AI on your computer", "Choose how the prompt is written: with headings, simple text or with labels", "Ideas that find or scout something are recognized, with their own know-how", "If an idea needs data from another website, the app says so and asks how the data should get in", "V2.0: the questions now depend on what you create. 13 kinds, from game to website, each with its own questions", "New data bank with know-how for 39 topics, 12 kinds of games and 8 learning subjects, with checked examples", "Links, brand, product strip, store and hosting are added only after you say Yes", "Let an AI finish the prompt: a request with your answers and strict quality rules"];
  const PLAY = { productpath: "https://play.google.com/store/apps/details?id=com.hiprogress.productpath", warfare: "https://play.google.com/store/apps/details?id=com.hiprogress.promotionwarfare" };
  const $ = s => document.querySelector(s);
  const esc = Engine.esc;
  const ic = (n, cls) => `<img class="i3d ${cls || ""}" src="icons3d/${n}.webp" alt="" aria-hidden="true" draggable="false">`;
  const PULSE = ["bulb", "pencil", "brain", "magic", "phone", "rocket"];
  const pulseLine = () => `<div class="pulse-line" aria-hidden="true"><span class="track"><span class="run"><i class="dot"></i></span></span>${PULSE.map((n, k) => `<span class="pl-i" style="--d:${(k * 0.72).toFixed(2)}s">${ic(n, "pl")}</span>`).join("")}</div>`;
  const ICON_NAMES = ["art", "back", "bags", "bell", "books", "brain", "bricks", "briefcase", "bulb", "calendar", "chart", "chat", "check", "clipboard", "cloud", "dice", "dividers", "eye", "game", "gear", "globe", "grad", "grid", "hammer", "herb", "home", "inbox", "info", "key", "link", "list", "lock", "magic", "memo", "money", "outbox", "palette", "party", "pencil", "phone", "pin", "plant", "puzzle", "robot", "rocket", "ruler", "saved", "scroll", "search", "shield", "sparkles", "speak", "star", "target", "toolbox", "trash", "trophy", "warning"];
  const STATUSES = ["Idea", "Draft", "In Build", "Shipped"];
  const ucf = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  const attr = s => esc(s);
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast("Storage is full – export and clear history"); } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };

  /* ---------------- state ---------------- */
  const DEF = {
    theme: "system", accent: "sage", size: "m", reduce: false, contrast: false, card: "soft", sentences: 22, format: "markdown", ais: [],
    onlineGrammar: true, autoApply: false, autoCopy: false, haptics: true, historyLimit: 50, savedView: "list", preserve: "", prof: {}, geminiKey: "", geminiModel: "gemini-2.5-flash"
  };
  const merge = (d, s) => { const o = JSON.parse(JSON.stringify(d)); Object.keys(s || {}).forEach(k => { if (s[k] && typeof s[k] === "object" && !Array.isArray(s[k]) && o[k] && typeof o[k] === "object") o[k] = Object.assign(o[k], s[k]); else o[k] = s[k]; }); return o; };
  let S = merge(DEF, LS.get("pg.settings", {}));
  if (S.pub && !Object.keys(S.prof || {}).length) { /* details from V1.x become an offer. They are never added to a prompt by themselves */
    const p = S.pub, o = { brand: p.brand, url: p.products, email: p.email, pkg: p.pkg, host: p.repoBase, apps: p.apps }; S.prof = {}; Object.keys(o).forEach(k => { if (o[k]) S.prof[k] = o[k]; });
  }
  ["pub", "sections", "slots", "customTpl", "budget", "style", "tone", "framework", "roleLine", "selfCheck", "pwa", "snippets", "focusLock", "progress"].forEach(k => delete S[k]);
  if (!Writer.formats.some(f => f[0] === S.format)) S.format = "markdown";
  if (!Array.isArray(S.ais)) S.ais = [];
  delete S.model;
  const pickD = d => ({ type: d.type, topic: d.topic, genre: d.genre, lesson: d.lesson });
  let D = LS.get("pg.draft", null) || {};
  if (!D.a || D.a.v !== 2) D = { a: D.a && D.a.idea ? I.migrate(D.a) : I.blank(), page: "idea", hid: D.hid || null, seen: {}, fixed: !!(D.a && D.a.idea) };
  let H = LS.get("pg.history", []);
  let BANK = LS.get("pg.bank", []);
  let NAME = LS.get("pg.name", { name: "", cards: [] });
  const saveS = () => LS.set("pg.settings", S);
  const saveD = () => LS.set("pg.draft", D);
  const saveH = () => { const lim = +S.historyLimit || 0; if (lim) { const pinned = H.filter(h => h.pin), rest = H.filter(h => !h.pin); H = [...pinned, ...rest.slice(0, Math.max(0, lim - pinned.length))]; } LS.set("pg.history", H); };

  /* ---------------- helpers ---------------- */
  const vib = ms => { if (S.haptics && navigator.vibrate) try { navigator.vibrate(ms || 10); } catch (e) { } };
  let toastT;
  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2200); }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (e2) { } ta.remove(); return ok;
    }
  }
  function download(name, text, type) { const b = new Blob([text], { type: type || "text/plain" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  const online = () => navigator.onLine !== false;
  const fileSafe = s => (String(s || "prompt").replace(/[^A-Za-z0-9 _.-]/g, "").trim().replace(/\s+/g, "-").slice(0, 40) || "prompt");
  const fmtDate = ts => new Date(ts).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* ---------------- theme ---------------- */
  function applyTheme() {
    const r = document.documentElement;
    if (S.theme === "system") delete r.dataset.theme; else r.dataset.theme = S.theme;
    if (S.accent === "sage") delete r.dataset.accent; else r.dataset.accent = S.accent;
    r.dataset.size = S.size; r.dataset.card = S.card;
    if (S.contrast) r.dataset.contrast = "high"; else delete r.dataset.contrast;
    document.body.classList.toggle("reduce", !!S.reduce);
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = getComputedStyle(r).getPropertyValue("--accent").trim() || "#5f7f6d";
  }
  const reduced = () => S.reduce || matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- router (Android Back aware) ---------------- */
  const stack = [];
  let dir = 1;
  function go(view, params, opts) {
    opts = opts || {};
    if (opts.root) stack.length = 1;
    if (opts.replace && stack.length) stack[stack.length - 1] = { view, params: params || {} };
    else { stack.push({ view, params: params || {} }); history.pushState({ d: stack.length }, ""); }
    dir = 1; render();
  }
  let ignorePop = 0, jumpHome = false;
  function goHome() { const n = stack.length - 1; if (sheetOpen) { sheetOpen = false; $("#sheet").classList.remove("on"); $("#sheet-backdrop").classList.remove("on"); setTimeout(() => { $("#sheet").hidden = true; $("#sheet-backdrop").hidden = true; }, 260); }
    if (n <= 0) { render(); return; } jumpHome = true; history.go(-n); }
  window.addEventListener("popstate", () => {
    if (ignorePop > 0) { ignorePop--; return; }
    if (jumpHome) { jumpHome = false; stack.length = 1; dir = -1; render(); return; }
    if (sheetOpen) { closeSheet(true); return; }
    if (stack.length > 1) { stack.pop(); dir = -1; render(); }
    else { history.back(); }
  });
  function back() { if (stack.length > 1) history.back(); }

  const TITLES = { tools: "Build tools", home: "Idea to Prompt", wizard: "New prompt", review: "Check", result: "Your prompt", coach: "Prompt Coach", name: "Name & Market Check", history: "Saved Prompts", settings: "Settings", samples: "Examples" };
  function render() {
    const cur = stack[stack.length - 1];
    $("#back-btn").hidden = stack.length <= 1;
    $("#title").textContent = TITLES[cur.view] || "Idea to Prompt";
    const fn = VIEWS[cur.view] || VIEWS.home;
    const html = fn(cur.params);
    const v = $("#view");
    document.body.classList.remove("kbd-open");
    if (dir) $("#toast").classList.remove("on");
    v.innerHTML = `<div class="page ${reduced() ? "" : dir > 0 ? "enter" : "enter-back"}">${pulseLine()}${html}</div>`;
    const navKey = { tools: "new", home: "home", wizard: "new", review: "new", result: "new", history: "history", name: "name", coach: "coach", settings: "settings", samples: "home" }[cur.view];
    document.querySelectorAll("#bnav button").forEach(b => { const on = b.dataset.nav === navKey; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "page" : "false"); });
    v.scrollTop = 0;
    (AFTER[cur.view] || (() => { }))(cur.params);
    promo.show(cur.view + (cur.params.p || ""));
  }

  /* ---------------- sheet ---------------- */
  let sheetOpen = false;
  function openSheet(title, html, after) {
    $("#sheet-title").textContent = title; $("#sheet-body").innerHTML = html;
    const sh = $("#sheet"), bd = $("#sheet-backdrop");
    sh.hidden = false; bd.hidden = false;
    requestAnimationFrame(() => { sh.classList.add("on"); bd.classList.add("on"); });
    if (!sheetOpen) history.pushState({ sheet: 1 }, "");
    sheetOpen = true; if (after) after();
  }
  function closeSheet(fromPop) {
    if (!sheetOpen) return;
    const sh = $("#sheet"), bd = $("#sheet-backdrop");
    sh.classList.remove("on"); bd.classList.remove("on");
    setTimeout(() => { sh.hidden = true; bd.hidden = true; }, 260);
    sheetOpen = false; if (!fromPop) { ignorePop++; history.back(); }
  }

  /* =========================================================
     Product strip (HiProgress)
     ========================================================= */
  const promo = (function () {
    let list = (window.HP_PRODUCTS || []).slice(); const bad = new Set(); let timer = null, offset = 0, key = "";
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    const per = () => innerWidth >= 640 ? 4 : 3;
    const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
    function draw() {
      const good = list.filter(p => !bad.has(p.u)); const tr = $("#promo-track"); if (!good.length) { $("#promo").hidden = true; clearTimeout(draw._r); draw._r = setTimeout(() => { bad.clear(); $("#promo").hidden = false; draw(); }, 60000); return; }
      const n = Math.min(per(), good.length); let html = "";
      for (let k = 0; k < n; k++) { const p = good[(offset + k) % good.length]; html += `<a class="promo-item" href="${attr(p.u)}" target="_blank" rel="noopener" title="${attr(p.n)}"><img src="${attr(p.i)}" data-f="${attr(p.f)}" data-u="${attr(p.u)}" alt="" loading="lazy" width="44" height="44"><span>${esc(p.n)}</span></a>`; }
      tr.innerHTML = html;
      tr.querySelectorAll("img").forEach(img => img.addEventListener("error", () => {
        if (img.dataset.f && img.src !== img.dataset.f) { img.src = img.dataset.f; img.dataset.f = ""; }
        else { bad.add(img.dataset.u); clearTimeout(draw._t); draw._t = setTimeout(draw, 50); }
      }));
    }
    function next() {
      if (document.body.classList.contains("kbd-open") || document.hidden) return;
      const el = $("#promo"); if (reduced()) { offset += per(); draw(); return; }
      el.classList.add("fading"); setTimeout(() => { offset += per(); draw(); el.classList.remove("fading"); }, 400);
    }
    return {
      retry() { bad.clear(); $("#promo").hidden = false; draw(); },
      show(k) {
        if (k === key) return; key = k;
        const good = list.length || 1; offset = (hash(k) * 7) % good; draw();
        clearInterval(timer); timer = setInterval(next, 10000);
      }
    };
  })();
  document.addEventListener("focusin", e => { if (e.target.matches("input[type=text],input[type=search],input[type=password],input[type=number],textarea")) document.body.classList.add("kbd-open"); });
  document.addEventListener("focusout", () => setTimeout(() => { if (!document.activeElement || !document.activeElement.matches("input,textarea")) document.body.classList.remove("kbd-open"); }, 100));
  /* swipe on strip pauses auto-rotation for one cycle automatically because it is scroll-snapped */

  /* =========================================================
     Online helpers: Gemini (user key), Wikipedia, LanguageTool
     ========================================================= */
  async function gemini(prompt, opt) {
    opt = opt || {};
    if (!S.geminiKey) throw new Error("Add your free Gemini key in Settings first.");
    if (!online()) throw new Error("You are offline.");
    const body = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
    if (opt.search) body.tools = [{ google_search: {} }];
    else if (opt.json) body.generationConfig = { responseMimeType: "application/json" };
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(S.geminiModel || DEF.geminiModel)}:generateContent?key=${encodeURIComponent(S.geminiKey)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || ("Gemini error " + r.status));
    const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
    return parts.map(p => p.text || "").join("").trim();
  }
  const parseJSON = t => { try { return JSON.parse(t); } catch (e) { } const a = t.indexOf("{"), b = t.lastIndexOf("}"); if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { } } return null; };
  async function testKey() {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${encodeURIComponent(S.geminiKey)}`);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || "Key not accepted");
    const ms = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes("generateContent")).map(m => m.name.replace("models/", ""))
      .filter(n => /flash/.test(n) && !/(lite|image|tts|live|audio|exp|preview|thinking|embedding)/.test(n));
    const ver = n => parseFloat((n.match(/gemini-(\d+(\.\d+)?)/) || [0, 0])[1]);
    ms.sort((a, b) => ver(b) - ver(a) || a.length - b.length);
    if (ms[0]) { S.geminiModel = ms[0]; saveS(); }
    return S.geminiModel;
  }
  async function wiki(q) {
    const s = await fetch(`https://en.wikipedia.org/w/api.php?action=opensearch&format=json&origin=*&limit=1&namespace=0&search=${encodeURIComponent(q)}`).then(r => r.json());
    const title = s && s[1] && s[1][0]; if (!title) return null;
    const p = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`).then(r => r.json());
    if (!p || !p.extract) return null;
    return { title, text: p.extract, url: p.content_urls && p.content_urls.desktop && p.content_urls.desktop.page };
  }
  async function langTool(text) {
    if (!text || text.length < 3) return { text, n: 0 };
    const r = await fetch("https://api.languagetool.org/v2/check", { method: "POST", body: new URLSearchParams({ text, language: "en-US" }) });
    if (!r.ok) throw new Error("grammar service busy");
    const j = await r.json(); let t = text, n = 0;
    (j.matches || []).slice().sort((a, b) => b.offset - a.offset).forEach(m => {
      const rep = m.replacements && m.replacements[0] && m.replacements[0].value; if (rep == null) return;
      const orig = t.substr(m.offset, m.length);
      const type = m.rule && m.rule.issueType;
      if (!/misspelling|grammar|typographical|whitespace|duplication/.test(type || "")) return;
      if (type === "misspelling" && (/^[A-Z]/.test(orig) || KB.terms[orig.toLowerCase()])) return;
      t = t.slice(0, m.offset) + rep + t.slice(m.offset + m.length); n++;
    });
    return { text: t, n };
  }

  /* =========================================================
     VIEWS – V2.0
     ========================================================= */
  const VIEWS = {}, AFTER = {};
  const typeIcon = id => (I.type(id) || {}).ic || "sparkles";

  VIEWS.home = () => {
    const hasDraft = D.a.idea && D.a.idea.trim();
    return `<div class="welcome">
      <div class="hero-art"><img class="app-hero" src="img/app-icon.webp" alt="" width="112" height="112"></div>
      <h1>From idea to a professional build prompt</h1>
      <p class="lead">Describe your app, game or website. Answer the questions that fit it. Get a complete prompt for Claude, ChatGPT, Gemini or any AI that builds apps.</p>
      <div class="grid">
        <button class="tile hero flip" data-act="newPrompt">${ic("sparkles", "ti3d")}<div><b>Create a prompt</b><br><span>About 5 minutes, with suggestions for every answer</span></div></button>
        ${hasDraft ? `<button class="tile flip wide" data-act="continue">${ic("pencil", "ti3d")}<b>Continue</b><span>${esc(D.a.name || D.a.idea).slice(0, 70)}</span></button>` : ""}
        <button class="tile flip" data-go="samples">${ic("books", "ti3d")}<b>Examples</b><span>5 finished prompts</span></button>
        <button class="tile flip" data-go="history">${ic("saved", "ti3d")}<b>Saved Prompts</b><span>${H.length} saved</span></button>
        <button class="tile flip" data-go="name">${ic("search", "ti3d")}<b>Name & Market Check</b><span>Is the name still free?</span></button>
        <button class="tile flip" data-go="coach">${ic("chat", "ti3d")}<b>Prompt Coach</b><span>Ask about apps and prompts</span></button>
      </div>
      <p class="center"><span class="privacy-badge">${ic("lock")} Works offline. Your answers stay on this device</span></p></div>`;
  };

  /* ---------------- examples ---------------- */
  const SAMPLES = [
    { t: "Business game", ic: "game", name: "Corner Shop", idea: "A business game where the player runs a small corner shop, sets prices and learns how supply and demand work", ans: { levels: 60, lesson: "pricing" } },
    { t: "Plant care app", ic: "plant", name: "Leafy", idea: "An app that reminds me to water my plants, with a photo and a care history for each plant", ans: {} },
    { t: "Price calculator", ic: "briefcase", name: "Fair Price", idea: "A price calculator for people who sell handmade products online. It includes material, time and shop fees and shows the real profit", ans: { money: "US dollars. No sales tax. The user can change fees" } },
    { t: "Language flashcards", ic: "speak", name: "Ten Words", idea: "Flashcards for learning Spanish words, about 10 minutes a day, with my own word lists", ans: { lsub: "Spanish words that the user adds, with a translation and one example sentence" } },
    { t: "Business website", ic: "globe", name: "Miller Bike Repair", idea: "A website for a small bicycle repair shop, so that people see the services and call", ans: { want: "Call the shop", facts: "Miller Bike Repair (invented example)\nRepairs for all bicycles, also e-bikes\nMost repairs are ready on the next working day", seo: "bike repair near me" } }
  ];
  VIEWS.samples = () => `<h2>Examples</h2><p class="muted">Open one to read the full prompt. You can change every answer and make it your own.</p>
    ${SAMPLES.map((s, i) => `<button class="card tile flip sample" style="animation-delay:${i * 50}ms" data-act="openSample" data-i="${i}">${ic(s.ic, "ti3d")}<b>${esc(s.t)}</b><span>${esc(s.idea)}</span></button>`).join("")}`;

  /* ---------------- interview ---------------- */
  let lastProg = 0;
  const pageIx = id => Math.max(0, I.pages(D.a).findIndex(p => p.id === id));
  const filled = x => Array.isArray(x) ? x.length > 0 : String(x == null ? "" : x).trim() !== "";
  const pageDone = p => p.id === "idea" ? !!D.a.idea.trim() : p.id === "type" ? !!D.a.type : !!(D.seen || {})[p.id];
  const tagOf = q => q.extra || ["yes", "one", "many", "num"].includes(q.kind) ? "" : I.mine(D.a, q.id) ? `<span class="tag mine">Your answer</span>` : filled(I.val(D.a, q.id)) ? `<span class="tag">Suggestion</span>` : "";
  function control(q) {
    const a = D.a, val = I.val(a, q.id), ph = attr(I.text(q, "ph", a)), id = "q-" + q.id;
    if (q.kind === "yes") return `<div class="seg" role="group" aria-labelledby="l-${q.id}"><button class="${val ? "" : "on"}" aria-pressed="${!val}" data-act="setA" data-q="${q.id}" data-v="0">No</button><button class="${val ? "on" : ""}" aria-pressed="${!!val}" data-act="setA" data-q="${q.id}" data-v="1">Yes</button></div>`;
    if (q.kind === "one" || q.kind === "many") return `<div class="picks" role="group" aria-labelledby="l-${q.id}">${I.opts(a, q).map(([v, l, d]) => { const on = q.kind === "one" ? val === v : (val || []).includes(v); return `<button class="pick ${on ? "on" : ""}" aria-pressed="${on}" data-act="${q.kind === "one" ? "setA" : "togA"}" data-q="${q.id}" data-v="${attr(v)}"><b>${esc(l)}</b>${d ? `<small>${esc(d)}</small>` : ""}</button>`; }).join("")}</div>`;
    if (q.kind === "num") return `<input id="${id}" class="num-in" type="number" min="0" inputmode="numeric" data-ans="${q.id}" value="${attr(val)}" placeholder="${ph}">`;
    if (q.kind === "text") { const t = String(val || ""); return t.length > 44 || !["pkg", "mail", "host", "brand", "url"].some(x => q.id.toLowerCase().includes(x)) ? `<textarea id="${id}" class="auto one" rows="1" data-ans="${q.id}" placeholder="${ph}">${esc(t)}</textarea>` : `<input id="${id}" type="text" data-ans="${q.id}" value="${attr(t)}" placeholder="${ph}" autocapitalize="none">`; }
    return `<textarea id="${id}" class="auto" rows="3" data-ans="${q.id}" placeholder="${ph}">${esc(val || "")}</textarea>`;
  }
  function savedFor(q) {
    if (!q.prof || filled(I.val(D.a, q.id)) || !(S.prof || {})[q.prof]) return "";
    const p = S.prof[q.prof], v = q.make ? q.make(p, D.a) : p;
    return `<button class="chip" data-act="useProf" data-q="${q.id}" data-v="${attr(v)}">Use my details: ${esc(v.split("\n")[0].slice(0, 44))}${v.includes("\n") ? " …" : ""}</button>`;
  }
  function question(q) {
    const a = D.a, val = I.val(a, q.id), txt = q.kind === "text" || q.kind === "list" || q.kind === "area";
    const sug = q.sug ? (I.text(q, "sug", a) || []).filter(x => x && x !== val) : [], ai = ((D.sug || {})[q.id] || []).filter(x => x !== val);
    const help = I.text(q, "help", a), canAI = S.geminiKey && txt && !q.prof && !["brandUrl", "stripUrl", "colors", "lang"].includes(q.id);
    return `<section class="card qq ${q.extra ? "extra" : ""}" id="card-${q.id}"><div class="qq-h"><h3 id="l-${q.id}">${txt || q.kind === "num" ? `<label for="q-${q.id}">${esc(I.text(q, "q", a))}</label>` : esc(I.text(q, "q", a))}</h3>${tagOf(q)}</div>
      ${help ? `<p class="hint">${esc(help)}</p>` : ""}${control(q)}
      ${savedFor(q) ? `<div class="chips">${savedFor(q)}</div>` : ""}
      ${sug.length || ai.length ? `<div class="sugs">${[...ai, ...sug].slice(0, 12).map((c, k) => `<button class="sug ${k < ai.length ? "ai" : ""}" data-act="useSug" data-q="${q.id}" data-v="${attr(c)}">${k < ai.length ? ic("robot", "sm") : ic("bulb", "sm")}<span>${esc(ucf(c))}</span></button>`).join("")}</div>` : ""}
      ${canAI || (txt && I.mine(a, q.id) && filled(I.def(a, q)) && I.def(a, q) !== val) ? `<div class="btn-row tight">${canAI ? `<button class="btn small ghost" data-act="aiSug" data-q="${q.id}">${ic("robot", "sm")} Suggest with Gemini</button>` : ""}${I.mine(a, q.id) && filled(I.def(a, q)) && I.def(a, q) !== val ? `<button class="btn small ghost" data-act="resetA" data-q="${q.id}">Back to the suggestion</button>` : ""}</div>` : ""}</section>`;
  }
  const PAGE_INTRO = {
    "q-people": "Suggestions are already filled in. Keep what fits, and change the rest.",
    "q-core": "This part decides how good the result will be. Take your time here.",
    "q-extras": "Nothing on this page gets into your prompt unless you choose Yes.",
    "q-finish": "Last step: how the AI should work with you."
  };
  VIEWS.wizard = p => {
    const a = D.a, P = I.pages(a), i = pageIx(p.p || D.page), pg = P[i]; D.page = pg.id; const total = a.type ? P.length : 9;
    let body = "";
    if (pg.id === "idea") {
      body = `<h2 class="q">What do you want to create?</h2>
        <section class="card qq"><div class="qq-h"><h3><label for="i-idea">Describe it in your own words</label></h3></div><p class="hint">Say what it does and for whom. Two or three sentences are ideal.</p>
          <textarea id="i-idea" class="auto" rows="4" data-own="idea" placeholder="An app that … It helps … The most important thing is …">${esc(a.idea)}</textarea></section>
        <section class="card qq"><div class="qq-h"><h3><label for="i-name">Name</label></h3><span class="tag">Optional</span></div><input id="i-name" type="text" data-own="name" maxlength="60" value="${attr(a.name)}" placeholder="You can add it later"><div class="counter" id="name-count"></div></section>
        <p class="small muted">No idea yet? Start with one of these:</p>
        <div class="chips">${I.types.slice(0, 13).map(t => `<button class="chip" data-act="exIdea" data-id="${t.id}">${ic(t.ic, "sm")} ${esc(t.n)}</button>`).join("")}</div>`;
    } else if (pg.id === "type") {
      const t = I.type(a.type), b = I.topic(a.topic), alt = BANK2.topics.filter(x => x.t === a.type), dt = I.detect(a.idea, a.name), better = dt.type === "directory" && a.type !== "directory" && I.need(a) ? "directory" : "";
      const facts = b ? `It knows ${b.f.length} main steps, ${b.r.length} rules, ${b.s.length} screens and a check example for this kind of project.` : a.type === "game" ? "The next pages ask about rounds, rules, controls and levels." : "The next questions fit this kind. Because the subject is special, your own answers matter most.";
      body = `<h2 class="q">What kind is it?</h2><p class="hint">All further questions depend on this choice.</p>
        ${t ? `<section class="card found">${ic(t.ic, "ti3d")}<div><b>${esc(t.n)}${b && b.n ? " · " + esc(b.n) : a.type === "game" ? " · " + esc(I.G(a).n) : ""}</b><p class="small muted">${esc(facts)}</p></div></section>` : ""}
        ${better ? `<section class="card conflict"><p>${ic("bulb")} Your idea sounds more like <b>${esc(I.type(better).n)}</b>: it looks for things that exist somewhere else.</p><button class="btn small" data-act="setType" data-id="${better}">Use this kind</button></section>` : ""}
        ${alt.length && !["booking", "community", "assistant", "website"].includes(a.type) ? `<label class="lbl" for="i-topic">Closest know-how in the data bank</label><select id="i-topic" data-own="topic"><option value="">None of these, my idea is different</option>${alt.map(x => `<option value="${x.id}" ${x.id === a.topic ? "selected" : ""}>${esc(ucf(x.n))}</option>`).join("")}</select>` : ""}
        <p class="lbl">Change the kind</p><div class="types">${I.types.map(x => `<button class="type ${x.id === a.type ? "on" : ""}" aria-pressed="${x.id === a.type}" data-act="setType" data-id="${x.id}">${ic(x.ic, "ti3d")}<b>${esc(x.n)}</b><small>${esc(x.d)}</small></button>`).join("")}</div>`;
    } else {
      const qs = I.page(a, pg.g);
      body = `<h2 class="q">${esc(pg.t)}</h2>${PAGE_INTRO[pg.id] ? `<p class="hint">${esc(PAGE_INTRO[pg.id])}</p>` : ""}${qs.map(question).join("")}`;
    }
    const last = i === P.length - 1 && a.type;
    return `<div class="progress"><div class="bar"><i id="pbar" style="transform:scaleX(${lastProg})"></i></div><div class="step-meta"><span class="num">${i + 1} of ${total}</span><button class="linkish" data-act="preview">All answers</button></div>
        ${a.type && i > 0 ? `<div class="choice-bar">${P.map(x => `<button class="chip ${x.id === pg.id ? "cur" : ""}" data-act="goPage" data-p="${x.id}">${pageDone(x) && x.id !== pg.id ? "✓ " : ""}${esc(x.t)}</button>`).join("")}</div>` : ""}</div>
      <div class="wstep">${body}</div>
      <div class="sticky-actions">${i ? `<button class="btn" data-act="prevStep">Back</button>` : ""}<button class="btn primary" data-act="nextStep">${last ? "Check my prompt" : "Next"}</button></div>`;
  };
  const grow = t => { t.style.height = "auto"; t.style.height = Math.min(520, t.scrollHeight + 2) + "px"; };
  AFTER.wizard = () => {
    const P = I.pages(D.a), f = (pageIx(D.page) + 1) / (D.a.type ? P.length : 9), pb = $("#pbar");
    if (pb) requestAnimationFrame(() => requestAnimationFrame(() => { pb.style.transform = `scaleX(${f})`; })); lastProg = f;
    document.querySelectorAll("textarea.auto").forEach(grow); updateNameCount(); saveD();
    const cb = document.querySelector(".choice-bar .cur"); if (cb) { const bar = cb.parentElement; bar.scrollLeft = cb.offsetLeft - bar.clientWidth / 2 + cb.clientWidth / 2; }
  };
  function updateNameCount() { const el = $("#name-count"); if (!el) return; const n = (D.a.name || "").length; el.textContent = n > 20 ? n + " of 30 characters for Google Play" : ""; el.classList.toggle("bad", n > 30); }
  function redetect() { const a = D.a; if (D.fixed) return; const d = I.detect(a.idea, a.name); a.type = d.type; a.topic = d.topic; a.genre = d.genre; a.lesson = d.lesson; }

  /* ---------------- check ---------------- */
  let REV = null;
  const REV_FIELDS = [["name", "Name"], ["idea", "Idea"], ["users", "Users"], ["problem", "Problem"], ["done", "Result"], ["diff", "What is better"], ["key", "Special feature"], ["keyHow", "Special feature in steps"], ["rules", "Rules"], ["flow", "Main path"], ["more", "More"]];
  const getF = f => f === "name" || f === "idea" ? D.a[f] : I.mine(D.a, f) ? D.a.ans[f] : "";
  const setF = (f, v) => { if (f === "name" || f === "idea") D.a[f] = v; else D.a.ans[f] = v; RES = null; };
  VIEWS.review = () => {
    const a = D.a, c = Writer.check(a), con = Writer.conflicts(a), items = REV ? REV.items : [], pending = items.filter(x => x.status === "pending"), sp = Writer.write(a, S);
    const weak = c.rows.filter(r => r.st < 2).sort((x, y) => x.st - y.st || y.w - x.w);
    const st = ["Open", "Suggestion", "Your answer"];
    return `<h2 class="q">Check your prompt</h2>
      <section class="card"><div class="score">${ring(c.score)}<div><b>How exact is it?</b><p class="small muted">${c.score >= 90 ? "Very exact. The AI has little to guess." : c.score >= 70 ? "Good. Your own words in the points below make it better." : "The AI must still guess a lot. Fill in the open points."}</p></div></div>
        ${weak.length ? `<div class="checks">${weak.slice(0, 6).map(r => `<button data-act="goQ" data-q="${r.id}"><span class="dot s${r.st}"></span><span class="grow">${esc(r.l)}</span><small>${st[r.st]}</small></button>`).join("")}</div>` : ""}</section>
      ${con.map(x => `<section class="card conflict"><p>${ic("warning")} ${esc(x.m)}</p><button class="btn small" data-act="goPage" data-p="${x.g === "idea" ? "idea" : x.g === "kind" ? "type" : "q-" + x.g}">Change it</button></section>`).join("")}
      ${Writer.hints(a).map(x => `<section class="card"><p>${ic("bulb")} ${esc(x.m)}</p><button class="btn small" data-act="goPage" data-p="q-${x.g}">Change it</button></section>`).join("")}
      ${sp.open.length ? `<section class="card"><h3>Still open</h3><p class="small muted">${I.val(a, "ask") ? "The AI will ask you about these points." : "The AI will decide these points and tell you."}</p><ul class="tips">${sp.open.map(x => `<li>${esc(ucf(x))}</li>`).join("")}</ul></section>` : ""}
      ${S.geminiKey ? `<section class="card"><h3>${ic("robot")} Questions only for your idea</h3><p class="small muted">Gemini asks 5 questions that no form can know.</p>${(a.qa || []).map((q, k) => `<label class="lbl" for="qa-${k}">${esc(q.q)}</label><textarea id="qa-${k}" class="auto one" rows="1" data-qa="${k}">${esc(q.a || "")}</textarea>`).join("")}<div class="btn-row"><button class="btn small" data-act="aiQs">${(a.qa || []).length ? "Ask 5 others" : "Ask me 5 questions"}</button></div></section>` : ""}
      <section class="card"><h3>Spelling</h3>${!REV ? `<p class="muted"><span class="spin">◌</span> Checking…</p>` : items.length ? "" : `<p class="muted">No mistakes found in your own texts.</p>`}
        ${items.map((x, k) => `<div class="rv"><b class="small">${esc(x.label)}</b><div class="diff"><div class="b">${x.d.a}</div><div class="a">${x.d.b}</div></div>${x.status === "pending" ? `<div class="btn-row tight"><button class="btn small primary" data-act="rvAccept" data-k="${k}">Use the correction</button><button class="btn small" data-act="rvKeep" data-k="${k}">Keep mine</button></div>` : `<p class="small muted">${x.status === "accepted" ? "Corrected" : "Kept as it was"}</p>`}</div>`).join("")}
        ${pending.length > 1 ? `<button class="btn small" data-act="rvAcceptAll">Use all ${pending.length} corrections</button>` : ""}</section>
      <details class="adv card"><summary>Chapters in the prompt (${sp.chapters.length})</summary><p class="small muted">Turn off what you don't need.</p>${sp.all.map(([id, t]) => `<label class="switch"><span>${esc(t)}</span><input type="checkbox" data-chap="${id}" ${(a.hide || []).includes(id) ? "" : "checked"}></label>`).join("")}</details>
      <div class="sticky-actions"><button class="btn" data-act="goPage" data-p="q-finish">Back</button><button class="btn primary" data-act="generate">Create the prompt</button></div>`;
  };
  AFTER.review = () => { if (!REV) runCleanup(); animateRings(); document.querySelectorAll("textarea.auto").forEach(grow); };
  const preserveList = () => String(S.preserve || "").split(/[,\n]/).map(x => x.trim()).filter(Boolean);
  async function runCleanup() {
    const items = [], tok = REV = { items: [], busy: true };
    for (const [f, label] of REV_FIELDS) {
      const before = String(getF(f) || ""); if (!before.trim()) continue;
      const fix = async s => { let t = s; if (S.onlineGrammar && online() && f !== "name") { try { t = (await langTool(s)).text; } catch (e) { } } const c = Engine.clean(t, preserveList()); return c.after; };
      const ls = before.split("\n"), out = []; for (const l of ls) out.push(l.trim() ? await fix(l) : l);
      const after = out.join("\n");
      if (after.trim() !== before.trim()) items.push({ field: f, label, before, after, d: Engine.diff(before, after), status: S.autoApply ? "accepted" : "pending" });
    }
    if (REV !== tok) return; REV = { items }; if (S.autoApply) items.forEach(x => setF(x.field, x.after)); saveD();
    if (stack[stack.length - 1].view === "review") rerender(true);
  }
  function ring(score) { const C = 2 * Math.PI * 36; return `<div class="ring"><svg viewBox="0 0 84 84" aria-hidden="true"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C * (1 - score / 100)}"/></svg><div class="score-num">${score}%</div></div>`; }
  function animateRings() { document.querySelectorAll(".ring .fg").forEach(c => requestAnimationFrame(() => requestAnimationFrame(() => { c.style.strokeDashoffset = c.dataset.off; }))); }

  /* ---------------- result ---------------- */
  let RES = null, resTab = "prompt";
  const build = () => Writer.build(D.a, S);
  function curText() {
    if (!RES) RES = build();
    if (resTab === "ai" && D.gem) return D.gem;
    if (resTab === "short") return Writer.short(Writer.write(D.a, S), S.sentences).text;
    if (resTab === "idea") return Writer.ideaCheck(D.a, S);
    return RES.text;
  }
  const TABS = () => [["prompt", "Full prompt"], ...(D.gem ? [["ai", "Written by Gemini"]] : []), ["short", "Short"], ["idea", "Idea check"], ["sum", "Answers"]];
  const TAB_NOTE = { short: "The same content in fewer sentences. Good for small tools and for models with little memory.", idea: "Send this first if you want an honest opinion before you build.", ai: "Written by Gemini from your answers. Read it before you use it.", sum: "Tap a line to change it." };
  const answerRows = () => [["idea", "Idea", D.a.idea], ["name", "Name", D.a.name], ["type", "Kind", (I.type(D.a.type) || {}).n], ...I.asked(D.a).map(q => { const v = I.val(D.a, q.id); return [q.id, I.text(q, "q", D.a), q.kind === "yes" ? (v ? "Yes" : "No") : q.kind === "one" ? I.label(D.a, q.id, v) : q.kind === "many" ? v.map(x => I.label(D.a, q.id, x)).join(", ") : v, I.mine(D.a, q.id)]; })];
  const answersTable = act => `<table class="sum-table">${answerRows().map(([id, l, v, m]) => `<tr data-act="${act}" data-q="${id}"><td>${esc(l)}</td><td class="${filled(v) ? "" : "muted"}">${filled(v) ? esc(v).replace(/\n/g, "<br>") : "Open"}</td></tr>`).join("")}</table>`;
  const LAYOUTS = [["markdown", "Headings"], ["plain", "Simple text"], ["xml", "Labels"]];
  const LAY_NOTE = { markdown: "Good for every AI. The signs # and ** mark headings.", plain: "Easy to read, without special signs.", xml: "Each part stands between labels such as <goal>. This is not HTML. Claude and many other AIs read it well.".replace("<goal>", "&lt;goal&gt;"), json: "For programs." };
  const layoutNow = () => { const t = (RES && RES.text || "").trim(); return t[0] === "<" ? "xml" : t[0] === "{" ? "json" : /^#{1,3} /m.test(t) ? "markdown" : "plain"; };
  const AIS = [["claude", "Claude", "https://claude.ai/new"], ["chatgpt", "ChatGPT", "https://chatgpt.com/"], ["gemini", "Gemini", "https://gemini.google.com/app"]];
  const allAIs = () => [...AIS, ...S.ais.map((x, k) => ["my" + k, x.n, x.u])];
  const aiRow = req => `<div class="ai-row">${allAIs().map(([k, l]) => `<button class="btn" data-act="openAI" data-ai="${k}" ${req ? 'data-req="1"' : ""}>${esc(l)}</button>`).join("")}${!req && S.ais.length < 6 ? `<button class="btn ghost" data-act="aiEdit">+ Add AI</button>` : ""}</div>`;
  /* name.example → https, an address in the home network → http. Only web addresses are accepted */
  const isLocal = h => /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(h) || /\.local$/.test(h) || (!h.includes(".") && !!h);
  function webUrl(s) { s = String(s || "").trim(); if (!s) return ""; if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = (isLocal(s.split(/[/:]/)[0]) ? "http://" : "https://") + s; try { const u = new URL(s); return /^https?:$/.test(u.protocol) && !/\s/.test(s) ? u.href : ""; } catch (e) { return ""; } }
  VIEWS.result = p => {
    if (!RES) RES = build();
    const txt = resTab === "sum" ? "" : curText(), sh = resTab === "short" ? Writer.short(Writer.write(D.a, S), S.sentences) : null, words = txt.split(/\s+/).filter(Boolean).length;
    return `<h2 class="q">${esc(D.a.name || "Your prompt")}</h2>
      <div class="tabs scroll" role="tablist">${TABS().map(([k, l]) => `<button class="tab ${resTab === k ? "on" : ""}" role="tab" aria-selected="${resTab === k}" data-act="tab" data-t="${k}">${l}</button>`).join("")}</div>
      ${TAB_NOTE[resTab] ? `<p class="small muted">${TAB_NOTE[resTab]}</p>` : ""}
      ${sh ? `<section class="card"><label class="lbl" for="q-len" style="margin-top:0"><span id="q-len-v" class="num">${sh.count}</span> sentences</label><input id="q-len" type="range" min="5" max="${sh.max}" value="${sh.count}"></section>` : ""}
      ${resTab === "prompt" ? `<div class="layout"><span class="small muted" id="lay-l">Written as</span><div class="seg" role="group" aria-labelledby="lay-l">${LAYOUTS.map(([k, l]) => `<button class="${layoutNow() === k ? "on" : ""}" aria-pressed="${layoutNow() === k}" data-act="setLayout" data-v="${k}">${l}</button>`).join("")}</div><p class="small muted">${LAY_NOTE[layoutNow()] || ""}</p></div>` : ""}
      ${resTab === "sum" ? `<section class="card">${answersTable("goQ")}</section>` : `<div class="btn-row"><button class="btn primary copy-btn" data-act="copyPrompt">${ic("clipboard")} Copy</button><button class="btn" data-act="share">${ic("outbox")} Share</button><button class="btn" data-act="exportSheet">${ic("inbox")} Save</button><button class="btn" data-act="shareLink">${ic("link")} Link</button></div>
      <div id="pbox" class="prompt-box" tabindex="0" aria-label="Prompt text"></div><div class="stats"><span class="stat">${words.toLocaleString("en-US")} words</span>${resTab === "prompt" && RES.chapters ? `<span class="stat">${RES.chapters} chapters</span>` : ""}<button class="stat linkish" data-act="tokens">about ${Math.ceil(txt.length / 4).toLocaleString("en-US")} tokens</button></div>
      <h3>Use it now</h3><p class="small muted">Copies the text and opens the AI. Paste it there.</p>
      ${aiRow(false)}`}
      ${resTab === "prompt" || resTab === "ai" ? `<section class="card best-q"><h3>${ic("magic")} Best quality: let an AI finish it</h3><p class="small">A form knows your answers, but it can't think about your idea. This request gives an AI your answers, this draft and strict quality rules. It asks you up to 5 questions and then writes the final prompt.</p>
        ${aiRow(true)}
        <div class="btn-row tight"><button class="btn small ghost" data-act="copyReq">Copy the request</button>${S.geminiKey ? `<button class="btn small primary" data-act="gemWrite">${ic("robot", "sm")} Write it here with Gemini</button>` : ""}</div></section>` : ""}
      <div class="btn-row"><button class="btn" data-act="goPage" data-p="q-core">${ic("pencil")} Change answers</button>${D.a.type === "website" ? "" : `<button class="btn" data-act="openTools">${ic("hammer")} Build tools</button>`}${S.geminiKey && resTab !== "sum" ? `<button class="btn" data-act="aiPolish">${ic("robot")} Review with Gemini</button>` : ""}<button class="btn" data-act="newPrompt">${ic("sparkles")} New prompt</button></div>`;
  };
  AFTER.result = p => {
    const tb = document.querySelector(".tabs.scroll .tab.on"); if (tb) tb.parentElement.scrollLeft = tb.offsetLeft - tb.parentElement.clientWidth / 2 + tb.clientWidth / 2;
    const box = $("#pbox"); if (!box) return; const text = curText();
    if (reduced() || p.instant) { box.textContent = text; return; }
    p.instant = true; box.classList.add("typing"); let n = 0; const step = Math.max(60, Math.ceil(text.length / 40));
    const stop = () => { clearInterval(t); box.textContent = text; box.classList.remove("typing"); }, t = setInterval(() => { n += step; if (n >= text.length) stop(); else box.textContent = text.slice(0, n); }, 16);
    box.addEventListener("click", stop, { once: true });
  };
  function rememberDetails() { /* own details are remembered as an offer for the next prompt, never added by themselves */
    const pr = S.prof = S.prof || {}; I.asked(D.a).forEach(q => { if (!q.prof || !I.mine(D.a, q.id)) return; let v = String(D.a.ans[q.id] || "").trim(); if (!v) return; if (q.id === "pkg") v = v.split(".").slice(0, -1).join("."); if (q.id === "hostAt") v = v.replace(/\/$/, "").split("/").slice(0, -1).join("/"); if (q.id === "stripUrl" && pr.url) return; if (v) pr[q.prof] = v; }); saveS();
  }
  function saveToHistory() {
    const t = I.type(D.a.type) || {}, item = { id: D.hid || uid(), ts: Date.now(), title: D.a.name || (D.a.idea || "Untitled").slice(0, 50), prompt: RES.text, a: JSON.parse(JSON.stringify(D.a)), gem: D.gem || "", score: Writer.check(D.a).score, pin: false, tags: [t.n || "App"] };
    const ix = H.findIndex(h => h.id === item.id);
    if (ix >= 0) { const o = H[ix]; item.pin = o.pin; item.icon = o.icon; item.status = o.status; item.tags = o.tags || item.tags; H.splice(ix, 1); }
    H.unshift(item); D.hid = item.id; saveD(); saveH();
  }

  /* ---------------- build tools (V3) ---------------- */
  let toolTab = "manifest";
  VIEWS.tools = () => {
    const A = Writer.legacy(D.a); const T = [["manifest", "Manifest"], ["play", "Play check"], ["offline", "Offline"], ["flow", "Flow map"], ["snip", "Extra blocks"]];
    let body = "";
    if (toolTab === "manifest") { const m = Engine.manifest(A);
      body = `<p class="small muted">A starter manifest.json for ${esc(A.appName || "your app")}, made from your answers. Short name: <b>${esc(m.short)}</b> (max 12 characters, shown under the icon).</p>
        <div class="prompt-box" style="max-height:44vh">${esc(m.json)}</div>
        <div class="btn-row"><button class="btn small primary" data-act="copyText" data-t="${attr(m.json)}">${ic("clipboard")} Copy</button><button class="btn small" data-act="dlManifest">${ic("inbox")} Download manifest.json</button></div>
        <h3>Icon & asset checklist</h3><div class="opts">${m.checklist.map(c => `<div class="opt"><span class="box"></span><span>${esc(c)}</span></div>`).join("")}</div>`; }
    if (toolTab === "play") { const a = Engine.audit(A);
      body = `<div class="card ${a.bad ? "conflict" : ""}"><b>${ic(a.bad ? "warning" : "check")} ${esc(a.verdict)}</b><p class="small muted" style="margin:4px 0 0">Checks whether your planned features fit a Google Play web-app package (Trusted Web Activity).</p></div>
        ${a.items.length ? `<h3>Your features</h3><div class="opts">${a.items.map(x => `<div class="opt audit ${x.lvl}"><span class="box">${x.lvl === "ok" ? "✓" : x.lvl === "warn" ? "!" : "✕"}</span><span>${esc(x.t)}</span></div>`).join("")}</div>` : `<p class="muted">No special device features found – a standard PWA package works.</p>`}
        <h3>Required for every Google Play release</h3><div class="opts">${a.req.map(x => `<div class="opt"><span class="box"></span><span>${esc(x.t)}</span></div>`).join("")}</div>`; }
    if (toolTab === "offline") { const o = Engine.offline(A); const sim = !!D.simOff;
      body = `<p class="small muted">See which screens work without internet.</p>
        <label class="switch"><span>${ic("cloud")} Simulate offline</span><input type="checkbox" data-act-change="simOff" ${sim ? "checked" : ""}></label>
        <div class="phone ${sim ? "off" : ""}">${o.map(x => `<div class="ph-row ${x.st}"><b>${esc(x.n)}</b><span class="badge ${x.st === "ok" ? "Open" : x.st === "partly" ? "Some" : "Crowded"}">${x.st === "ok" ? "Works offline" : x.st === "partly" ? "Partly" : "Needs internet"}</span><small>${esc(x.why)}</small></div>`).join("")}</div>`; }
    if (toolTab === "flow") { const f = Engine.flow(A);
      body = `<p class="small muted">How users move between your ${f.nodes.length} screens. The Back button always returns.</p>${flowSVG(f)}
        <h3>Checks</h3>${f.notes.map(n => `<div class="note">${esc(n)}</div>`).join("")}
        <h3>Text view</h3><ul class="small">${f.edges.map(e => `<li>${esc(e[0])} → ${esc(e[1])}</li>`).join("")}</ul>`; }
    if (toolTab === "snip") {
      body = `<p class="small muted">Add ready-made blocks from open prompt patterns and public standards. They are added only to this prompt.</p>
        <div class="opts">${KB.snippets.map(x => { const on = (D.a.snip || []).includes(x.id); return `<button class="opt ${on ? "on" : ""}" data-act="toggleSnip" data-id="${x.id}"><span class="box"></span><span><b>${esc(x.label)}</b><small>${esc(x.text)}</small><small class="src-tag">Source: ${esc(x.src)}</small></span></button>`; }).join("")}</div>`; }
    return `<div class="tabs scroll" role="tablist">${T.map(([k, l]) => `<button class="tab ${toolTab === k ? "on" : ""}" data-act="toolTab" data-t="${k}">${esc(l)}</button>`).join("")}</div>${body}
      <div class="btn-row"><button class="btn" data-act="backToResult">${ic("clipboard")} Back to my prompt</button></div>`;
  };
  AFTER.tools = () => { document.querySelectorAll(".flow .edge").forEach((e, i) => { e.style.animationDelay = (i * 80) + "ms"; }); };
  function flowSVG(f) {
    if (!f.nodes.length) return `<p class="muted">Add screens first.</p>`;
    const depth = {}; depth[f.hub] = 0; let changed = true, g = 0;
    while (changed && g++ < 20) { changed = false; f.edges.forEach(([a, b]) => { if (depth[a] != null && depth[b] == null) { depth[b] = depth[a] + 1; changed = true; } }); }
    f.nodes.forEach(n => { if (depth[n] == null) depth[n] = 1; });
    const levels = []; f.nodes.forEach(n => (levels[depth[n]] = levels[depth[n]] || []).push(n));
    const W = 340, bw = 96, bh = 34, gapY = 74; const pos = {};
    levels.forEach((row, d) => { const per = Math.min(row.length, 3); row.forEach((n, i) => { const r = Math.floor(i / 3), c = i % 3; const cnt = Math.min(row.length - r * 3, 3); const x = (W / (cnt + 1)) * (c + 1); pos[n] = { x, y: 24 + (levels.slice(0, d).reduce((t, rw) => t + Math.ceil(rw.length / 3), 0) + r) * gapY }; }); });
    const H = Math.max(...Object.values(pos).map(p => p.y)) + 50;
    const short = t => t.length > 13 ? t.slice(0, 12) + "…" : t;
    return `<svg class="flow" viewBox="0 0 ${W} ${H}" role="img" aria-label="Screen flow map">
      ${f.edges.map(([a, b]) => { const p = pos[a], q = pos[b]; return `<path class="edge" d="M${p.x} ${p.y + bh / 2} C ${p.x} ${(p.y + q.y) / 2 + 10}, ${q.x} ${(p.y + q.y) / 2 - 10}, ${q.x} ${q.y - bh / 2}"/>`; }).join("")}
      ${f.nodes.map((n, i) => { const p = pos[n]; return `<g class="node ${n === f.hub ? "hub" : ""}" style="animation-delay:${i * 60}ms"><rect x="${p.x - bw / 2}" y="${p.y - bh / 2}" width="${bw}" height="${bh}" rx="10"/><text x="${p.x}" y="${p.y + 4}" text-anchor="middle">${esc(short(n))}</text></g>`; }).join("")}
    </svg>`;
  }

  /* ---------------- coach ---------------- */
  let CHAT = LS.get("pg.chat", []);
  VIEWS.coach = () => `<p class="muted small">Ask anything about app prompts, PWAs, Android or Google Play. Answers come from the built-in knowledge bank${S.geminiKey ? ", Gemini" : ""} and Wikipedia when online.</p>
    <div class="chat" id="chat">${CHAT.length ? CHAT.map(msgHTML).join("") : `<div class="msg">Hi! I'm your Prompt Coach. Try one of these questions 👇</div>`}</div>
    <div class="chips">${["What is a PWA?", "How many screens do I need?", "What is a wow feature?", "How do I publish on Google Play?", "What is assetlinks.json?", "Which AI format is best?"].map(q => `<button class="chip" data-act="ask" data-q="${attr(q)}">${esc(q)}</button>`).join("")}</div>
    <div class="chat-input"><input id="chat-in" type="text" placeholder="Ask the coach…" enterkeyhint="send"><button class="btn primary" data-act="askInput" aria-label="Send">➤</button></div>
    ${CHAT.length ? `<div class="btn-row"><button class="btn small ghost" data-act="clearChat">Clear chat</button></div>` : ""}`;
  function msgHTML(m, k) { return `<div class="msg ${m.me ? "me" : ""}">${esc(m.t).replace(/\n/g, "<br>")}${m.src ? `<div class="src">${m.url ? `<a href="${attr(m.url)}" target="_blank" rel="noopener">${esc(m.src)}</a>` : esc(m.src)}</div>` : ""}${m.canSave ? `<div class="btn-row" style="margin:6px 0 0"><button class="btn small" data-act="saveBank" data-k="${k}">＋ Add to my bank</button></div>` : ""}</div>`; }
  AFTER.coach = () => { const v = $("#view"); v.scrollTop = v.scrollHeight; };
  function localAnswer(q) {
    const words = q.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !/^(what|how|the|and|for|does|can|with|are|why|you|this|that|should|need|which|best|about|into|from|have|when|where|do|is|my|i)$/.test(w));
    let best = null, bs = 0;
    [...BANK.map(b => ({ k: b.q, a: b.a, mine: true })), ...KB.coach].forEach(e => {
      const kk = e.k.toLowerCase(), aa = e.a.toLowerCase(); let s = 0;
      words.forEach(w => { if (kk.split(/\s+/).some(x => x === w || (w.length > 4 && x.startsWith(w.slice(0, 5))))) s += 3; else if (aa.includes(w)) s += 0.6; });
      if (s > bs) { bs = s; best = e; }
    });
    return bs >= 3 ? best : null;
  }
  async function ask(q) {
    q = String(q || "").trim(); if (!q) return;
    CHAT.push({ me: true, t: q }); CHAT = CHAT.slice(-40); LS.set("pg.chat", CHAT); render();
    const chat = $("#chat"); chat.insertAdjacentHTML("beforeend", `<div class="msg" id="typing"><span class="typing-dots"><span></span><span></span><span></span></span></div>`); $("#view").scrollTop = 1e6;
    let ans = null; const loc = localAnswer(q);
    await new Promise(r => setTimeout(r, reduced() ? 0 : 450));
    if (loc) ans = { t: loc.a, src: loc.mine ? "From my bank" : "Built-in knowledge" };
    else if (S.geminiKey && online()) { try { const t = await gemini("You are a friendly expert coach for people who build Android PWAs with AI prompts. Answer in plain English in at most 5 short sentences.\nQuestion: " + q); ans = { t, src: "Gemini", canSave: true, q }; } catch (e) { ans = null; } }
    if (!ans && online()) { try { const query = q.replace(/^(what|who|how|why)\s+(is|are|does|do)\s+(a|an|the)?\s*/i, "").replace(/[?.!]/g, ""); const w = await wiki(query); if (w) ans = { t: w.text, src: "Wikipedia: " + w.title, url: w.url, canSave: true, q }; } catch (e) { } }
    if (!ans) ans = { t: online() ? "I don't have a good answer for that yet. Try different words, or add a free Gemini key in Settings for smarter answers." : "I couldn't find that in the offline knowledge bank. Connect to the internet for Wikipedia answers.", src: "" };
    CHAT.push(ans); LS.set("pg.chat", CHAT); render();
  }

  /* ---------------- name & market check ---------------- */
  const RANK = { Open: 0, Some: 1, Crowded: 2 };
  VIEWS.name = () => {
    const n = NAME.name || "";
    const notes = n ? Engine.nameNotes(n) : [];
    const cards = NAME.cards || [];
    const rated = cards.filter(c => c.rate || c.crowd);
    let best = null;
    if (rated.length) best = rated.slice().sort((a, b) => (RANK[a.rate || a.crowd] - RANK[b.rate || b.crowd]) || (Engine.nameNotes(a.name).filter(x => x.bad).length - Engine.nameNotes(b.name).filter(x => x.bad).length) || a.name.length - b.name.length)[0];
    return `<p class="muted small">Check how crowded your app name is on Google Play, and find 5 similar names to compare. This is quick marketing research before you build.</p>
      <label class="lbl" for="nm">Your app name</label><input id="nm" type="text" value="${attr(n)}" placeholder="for example Habit Tracker" maxlength="60"><div id="nm-count" class="counter ${n.length > 30 ? "bad" : ""}">${n.length} / 30</div>
      <div id="nm-notes">${notes.map(x => `<div class="note ${x.bad ? "bad" : ""}">${x.bad ? "⚠" : "✓"} ${esc(x.t)}</div>`).join("")}</div>
      <div class="btn-row"><button class="btn primary" data-act="nameFind">🔎 Find 5 similar names</button>${D.a.name && D.a.name !== n ? `<button class="btn" data-act="nameFromDraft">Use draft name</button>` : ""}</div>
      ${cards.length ? `<div class="btn-row">${S.geminiKey ? `<button class="btn" data-act="nameGemini" ${online() ? "" : "disabled"}>✨ Auto-check all on Google Play (Gemini)</button>` : `<p class="small muted">Rate each name after searching, or add a free Gemini key in Settings to check automatically.</p>`}</div>` : ""}
      ${cards.map((c, k) => { const crowd = c.rate || c.crowd; const isBest = best && best.name === c.name; return `<div class="card name-card flip ${isBest ? "best" : ""}" style="animation-delay:${k * 40}ms">
        <h3><span>${k === 0 ? "Your name: " : ""}${esc(c.name)} <span class="muted small num">${c.name.length}/30</span></span><span class="badge ${crowd || "none"}">${isBest ? "★ " : ""}${crowd || "Not checked"}</span></h3>
        ${Engine.nameNotes(c.name).filter(x => x.bad).map(x => `<div class="note bad">⚠ ${esc(x.t)}</div>`).join("")}
        <div class="btn-row"><a class="btn small" href="https://play.google.com/store/search?q=${encodeURIComponent(c.name)}&c=apps" target="_blank" rel="noopener">▶ Google Play</a><a class="btn small" href="https://www.google.com/search?q=${encodeURIComponent('site:apps.apple.com "' + c.name + '"')}" target="_blank" rel="noopener"> App Store</a><a class="btn small" href="https://github.com/search?q=${encodeURIComponent(c.name)}&type=repositories" target="_blank" rel="noopener">GitHub</a><a class="btn small" href="https://branddb.wipo.int/en/quicksearch?by=brandName&v=${encodeURIComponent(c.name)}&rows=30" target="_blank" rel="noopener">™ Trademark</a></div>
        ${c.apps ? (c.apps.length ? `<div class="small"><b>${c.apps.length} similar app${c.apps.length === 1 ? "" : "s"} found${c.exact ? " – including an exact match ⚠" : ""}:</b></div><ul class="applist">${c.apps.slice(0, 8).map(a => `<li>${esc(a.title)}${a.developer ? ` <span class="muted">– ${esc(a.developer)}</span>` : ""}${a.similarity ? ` <span class="muted">(${esc(a.similarity)})</span>` : ""}</li>`).join("")}</ul>` : `<div class="small">No similar apps found ✓</div>`) : ""}
        <div class="small muted" style="margin-top:8px">Your rating after looking:</div>
        <div class="seg">${["Open", "Some", "Crowded"].map(r => `<button class="${c.rate === r ? "on" : ""}" data-act="nameRate" data-k="${k}" data-r="${r}">${r}</button>`).join("")}</div>
      </div>`; }).join("")}
      ${best ? `<div class="card best"><b>★ Best name so far: ${esc(best.name)}</b><p class="small muted" style="margin:4px 0 0">Least crowded, with no rule warnings.</p><div class="btn-row"><button class="btn primary" data-act="nameUse" data-n="${attr(best.name)}">Use in my prompt</button></div></div>` : ""}
      ${cards.length ? `<div class="btn-row"><button class="btn small ghost" data-act="nameClear">Clear research</button></div>` : ""}`;
  };
  function saveName() { LS.set("pg.name", NAME); }
  async function nameGemini() {
    const names = NAME.cards.map(c => c.name);
    toast("Searching Google Play with Gemini…");
    const btn = document.querySelector('[data-act="nameGemini"]'); if (btn) { btn.disabled = true; btn.innerHTML = `<span class="spin">◌</span> Checking…`; }
    try {
      const prompt = `Use Google Search to look for Android apps on Google Play (play.google.com/store/apps) whose titles are the same as, or very close to, each of these app names: ${names.map(n => '"' + n + '"').join(", ")}.
For each name list up to 10 real apps you found (title and developer) and rate similarity as exact, close or loose. Do not invent apps.
Reply with ONLY this JSON and nothing else: {"results":[{"name":"...","apps":[{"title":"...","developer":"...","similarity":"exact|close|loose"}]}]}`;
      const t = await gemini(prompt, { search: true }); const j = parseJSON(t);
      if (!j || !j.results) throw new Error("Gemini did not return results. Try again.");
      NAME.cards.forEach(c => { const r = j.results.find(x => String(x.name).toLowerCase() === c.name.toLowerCase()) || { apps: [] }; c.apps = (r.apps || []).filter(a => a && a.title); c.exact = c.apps.some(a => a.title.toLowerCase().trim() === c.name.toLowerCase() || a.similarity === "exact"); c.crowd = Engine.crowd(c.apps.filter(a => a.similarity !== "loose")); });
      NAME.checked = Date.now(); saveName(); render(); toast("Done – results are estimates from Google Search");
    } catch (e) { toast(e.message || "Check failed"); render(); }
  }

  /* ---------------- history ---------------- */
  let hq = "", hf = "All";
  VIEWS.history = () => {
    const list = H.filter(h => (hf === "All" || (h.status || "Idea") === hf || (h.tags || []).includes(hf)) && (!hq || (h.title + " " + (h.tags || []).join(" ") + " " + h.prompt).toLowerCase().includes(hq.toLowerCase()))).sort((a, b) => (b.pin - a.pin) || b.ts - a.ts);
    const grid = S.savedView === "grid";
    const allTags = [...new Set(H.flatMap(h => h.tags || []))];
    const folderBar = `<div class="choice-bar">${["All", ...STATUSES].map(f => `<button class="chip ${hf === f ? "on" : ""}" data-act="hFilter" data-f="${attr(f)}">${esc(f)} <span class="muted num">${f === "All" ? H.length : H.filter(h => (h.status || "Idea") === f).length}</span></button>`).join("")}${allTags.map(t => `<button class="chip ${hf === t ? "on" : ""}" data-act="hFilter" data-f="${attr(t)}"># ${esc(t)}</button>`).join("")}</div>`;
    const archIc = h => h.icon || typeIcon((I.migrate(h.a) || {}).type);
    return `<div class="row"><input id="hq" class="grow" type="search" placeholder="Search saved prompts" value="${attr(hq)}">
        <div class="seg" style="flex:0 0 auto" role="group" aria-label="View"><button class="${!grid ? "on" : ""}" data-act="savedView" data-v="list" aria-label="List view">${ic("list", "sm")}</button><button class="${grid ? "on" : ""}" data-act="savedView" data-v="grid" aria-label="Grid view">${ic("grid", "sm")}</button></div></div>
      ${folderBar}
      <div class="btn-row"><button class="btn small" data-act="exportAll">${ic("inbox")} Export backup</button><button class="btn small" data-act="importAll">${ic("outbox")} Import backup</button></div>
      ${!list.length ? `<div class="empty">No saved prompts${hq ? " match your search" : " yet"}.<br><br><button class="btn primary" data-act="newPrompt">${ic("sparkles")} Create your first prompt</button></div>`
      : grid ? `<div class="saved-grid">${list.map((h, k) => `<div class="s-card flip" style="animation-delay:${k * 30}ms"><button class="pick-ic" data-act="pickIcon" data-id="${h.id}" aria-label="Change icon">${ic(archIc(h), "ti3d")}<i>✎</i></button><span class="badge st">${esc(h.status || "Idea")}</span><button class="s-open" data-act="hOpen" data-id="${h.id}"><b>${h.pin ? "📌 " : ""}${esc(h.title)}</b><span class="d">${new Date(h.ts).toLocaleDateString()} · ${h.score || "–"}%</span></button>
          <div class="s-act"><button class="icon-btn" data-act="hCopy" data-id="${h.id}" aria-label="Copy">${ic("clipboard", "sm")}</button><button class="icon-btn" data-act="hPin" data-id="${h.id}" aria-label="${h.pin ? "Unpin" : "Pin"}">${ic("pin", "sm")}</button><button class="icon-btn" data-act="hEdit" data-id="${h.id}" aria-label="Folder and tags">${ic("dividers", "sm")}</button><button class="icon-btn" data-act="hDel" data-id="${h.id}" aria-label="Delete">${ic("trash", "sm")}</button></div></div>`).join("")}</div>`
      : list.map(h => `<div class="card h-item"><button class="pick-ic" data-act="pickIcon" data-id="${h.id}" aria-label="Change icon">${ic(archIc(h), "ti3d")}<i>✎</i></button><div class="grow"><div class="t">${h.pin ? "📌 " : ""}${esc(h.title)}</div><div class="d"><span class="badge st">${esc(h.status || "Idea")}</span> ${fmtDate(h.ts)} · ${esc((h.tags || []).join(", "))} · ${h.score || "–"}%</div>
        <div class="btn-row"><button class="btn small primary" data-act="hOpen" data-id="${h.id}">Open</button><button class="btn small" data-act="hCopy" data-id="${h.id}">Copy</button><button class="btn small" data-act="hPin" data-id="${h.id}">${h.pin ? "Unpin" : "Pin"}</button><button class="btn small" data-act="hEdit" data-id="${h.id}">Folder & tags</button><button class="btn small" data-act="hDel" data-id="${h.id}">Delete</button></div></div></div>`).join("")}`;
  };

  /* ---------------- settings ---------------- */
  const sel = (key, opts, val) => `<select data-set="${key}">${opts.map(([v, l]) => `<option value="${v}" ${String(val) === String(v) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  const sw = (key, label, val, hint) => `<label class="switch"><span>${esc(label)}${hint ? `<br><span class="small muted">${esc(hint)}</span>` : ""}</span><input type="checkbox" data-set="${key}" ${val ? "checked" : ""}></label>`;
  const row = (label, control) => `<div class="switch"><span>${esc(label)}</span>${control}</div>`;
  VIEWS.settings = () => {
    return `<div class="card"><h3>Prompt</h3>
        ${row("Written as", sel("format", Writer.formats, S.format))}
        ${sw("autoCopy", "Copy a new prompt at once", S.autoCopy)}
      </div>
      <div class="card"><h3>My AI buttons</h3><p class="small muted">They appear next to Claude, ChatGPT and Gemini when a prompt is ready.</p>
        ${S.ais.map((x, k) => `<div class="ai-line"><button class="grow linkish2" data-act="aiEdit" data-k="${k}"><b>${esc(x.n)}</b><small>${esc(x.u)}</small></button><button class="btn small" data-act="aiDel" data-k="${k}" aria-label="Delete ${attr(x.n)}">Delete</button></div>`).join("")}
        ${S.ais.length < 6 ? `<button class="btn small" data-act="aiEdit">Add an AI</button>` : ""}</div>
      <div class="card"><h3>My details</h3><p class="small muted">Optional. They are offered when you answer Yes to a question such as "Add your name, logo or website link?". They are never added to a prompt by themselves.</p>
        ${[["brand", "Name or company"], ["url", "Website"], ["email", "Contact email"], ["host", "Web address where your apps are"], ["pkg", "Start of your package names, for example com.yourname"]].map(([k, l]) => `<label class="lbl" for="p-${k}">${esc(l)}</label><input id="p-${k}" type="text" data-set="prof.${k}" value="${attr((S.prof || {})[k] || "")}" autocapitalize="none">`).join("")}
        <label class="lbl" for="p-apps">My published apps, one per line: Name | link</label><textarea id="p-apps" data-set="prof.apps" style="min-height:90px">${esc((S.prof || {}).apps || "")}</textarea></div>
      <div class="card"><h3>Spelling</h3>
        ${sw("onlineGrammar", "Check grammar online", S.onlineGrammar, "Sends your own answers to the free LanguageTool service when you are online")}
        ${sw("autoApply", "Correct without asking", S.autoApply)}
        <label class="lbl" for="p-pres">Words that must never be changed</label><textarea id="p-pres" data-set="preserve" placeholder="Names, separated by commas" style="min-height:70px">${esc(S.preserve || "")}</textarea>
      </div>
      <div class="card"><h3>Gemini (optional)</h3><p class="small muted">A free key from Google AI Studio (aistudio.google.com) adds better suggestions, questions about your idea, a finished prompt inside the app and automatic name checks. The key is saved only on this device.</p>
        <input type="password" id="gkey" value="${attr(S.geminiKey)}" placeholder="Paste your Gemini API key" autocomplete="off">
        <div class="btn-row"><button class="btn small primary" data-act="keySave">Save & test key</button>${S.geminiKey ? `<button class="btn small" data-act="keyDel">Remove key</button>` : ""}</div>
        <p class="small muted" id="key-status">${S.geminiKey ? "Model: " + esc(S.geminiModel) : "No key saved."}</p></div>
      <div class="card"><h3>Appearance</h3>
        ${row("Theme", sel("theme", [["system", "System default"], ["light", "Calm light"], ["dark", "Soft dark"]], S.theme))}
        ${row("Accent color", sel("accent", [["sage", "Sage green"], ["slate", "Slate blue"], ["sand", "Warm sand"], ["lavender", "Lavender"]], S.accent))}
        ${row("Font size", sel("size", [["s", "Small"], ["m", "Default"], ["l", "Large"], ["xl", "Extra large"]], S.size))}
        ${sw("reduce", "Reduced motion", S.reduce, "Turns off animations")}
        ${sw("haptics", "Vibration on tap", S.haptics)}
      </div>
      <details class="adv card"><summary>More settings</summary>
        ${sw("contrast", "High contrast", S.contrast)}
        ${row("Card style", sel("card", [["soft", "Soft shadows"], ["flat", "Flat borders"]], S.card))}
        ${row("History limit", sel("historyLimit", [["10", "Last 10"], ["25", "Last 25"], ["50", "Last 50"], ["0", "Unlimited"]], S.historyLimit))}
      </details>
      <div class="card"><h3>Data & app</h3>
        <div class="stats"><span class="stat">Version ${VERSION} · ${BUILD}</span><span class="stat" id="sw-stat">Service worker: checking…</span><span class="stat" id="store-stat">Storage: …</span></div>
        <div class="btn-row"><button class="btn small" data-act="checkUpdate"><span id="upd-ico">⟳</span> Check for updates</button><button class="btn small" data-act="forceReload">Force clear cache & reload</button></div>
        <div class="btn-row"><button class="btn small" data-act="exportAll">⬇ Export backup</button><button class="btn small" data-act="importAll">⬆ Import backup</button></div>
        <div class="btn-row"><button class="btn small" data-act="resetSettings">Reset settings</button><button class="btn small" data-act="clearHistory">Clear saved prompts</button><button class="btn small" data-act="factory">Full factory reset</button></div>
      </div>`;
  };
  AFTER.settings = async () => {
    let used = 0; try { for (const k in localStorage) if (k.startsWith("pg.")) used += (localStorage.getItem(k) || "").length * 2; } catch (e) { }
    $("#store-stat").textContent = "Storage: " + (used / 1024).toFixed(1) + " KB used";
    const s = $("#sw-stat");
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) { const r = await navigator.serviceWorker.getRegistration(); s.textContent = "Service worker: " + (r && r.active ? "Active · Offline ready" : "Not active yet"); }
    else s.textContent = "Service worker: not available here (open from the website)";
  };

  /* =========================================================
     ACTIONS
     ========================================================= */
  function startWizard() { D = { a: I.blank(), page: "idea", hid: null, seen: {} }; REV = null; RES = null; lastProg = 0; saveD(); go("wizard", { p: "idea" }); }
  function goPage(p, q) { go("wizard", { p }, { replace: stack[stack.length - 1].view === "wizard" }); if (q) { const c = $("#card-" + q); if (c) { c.scrollIntoView({ block: "center" }); c.classList.add("hit"); } } }
  const ACT = {
    newPrompt: () => { if (D.a.idea && D.a.idea.trim() && !D.hid && !confirm("Start a new prompt? The answers you have not finished will be deleted.")) return; startWizard(); },
    continue: () => go("wizard", { p: D.page || "idea" }),
    openSample: el => { const s = SAMPLES[+el.dataset.i], a = I.blank(); a.name = s.name; a.idea = s.idea; Object.assign(a, pickD(I.detect(s.idea, s.name))); a.ans = JSON.parse(JSON.stringify(s.ans)); D = { a, page: "q-finish", hid: null, seen: {} }; REV = null; RES = build(); resTab = "prompt"; saveD(); go("result", {}); },
    exIdea: el => { const t = I.type(el.dataset.id); D.a.idea = t.ex; D.fixed = false; redetect(); if (D.a.type !== t.id) ACT.setTypeQuiet(t.id); saveD(); const f = $("#i-idea"); f.value = t.ex; grow(f); f.scrollIntoView({ block: "center" }); vib(); },
    setType: el => { const a = D.a, id = el.dataset.id; if (a.type !== id) { a.type = id; const m = I.rankTopics([a.idea, a.name].join(" ")).find(x => x.t === id); a.topic = m ? m.id : ""; if (id === "game") { const d = I.detect("game " + a.idea, a.name); a.genre = d.genre || "other"; a.lesson = d.lesson; } } D.fixed = true; RES = null; saveD(); vib(); rerender(); $("#view").scrollTop = 0; },
    setTypeQuiet: id => { D.a.type = id; D.a.topic = ""; D.fixed = true; },
    setA: el => { const q = I.Q[el.dataset.q]; let v = el.dataset.v; if (q.kind === "yes") v = v === "1"; D.a.ans[q.id] = v; RES = null; saveD(); vib(); rerender(true); if (q.extra && v) { const c = $("#card-" + q.id); if (c && c.nextElementSibling) c.nextElementSibling.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" }); } },
    togA: el => { const k = el.dataset.q, cur = (I.val(D.a, k) || []).slice(), i = cur.indexOf(el.dataset.v); if (i >= 0) cur.splice(i, 1); else cur.push(el.dataset.v); const ord = I.opts(D.a, I.Q[k]).map(x => x[0]); D.a.ans[k] = ord.filter(x => cur.includes(x)); RES = null; saveD(); vib(); rerender(true); },
    useSug: el => { D.a.ans[el.dataset.q] = el.dataset.v; RES = null; saveD(); vib(); rerender(true); },
    useProf: el => { D.a.ans[el.dataset.q] = el.dataset.v; RES = null; saveD(); vib(); rerender(true); },
    resetA: el => { delete D.a.ans[el.dataset.q]; RES = null; saveD(); rerender(true); },
    aiSug: async el => {
      const q = I.Q[el.dataset.q], a = D.a, multi = q.kind !== "text"; el.disabled = true; el.innerHTML = `<span class="spin">◌</span> Gemini is thinking…`;
      try {
        const t = await gemini(`You are a senior product designer. For the ${I.type(a.type).n.toLowerCase()} below, answer the question of an interview. Be specific to this idea, use exact rules and numbers where they help, and simple English with short sentences. No marketing words.\n\nQuestion: ${I.text(q, "q", a)}\n${I.text(q, "help", a)}\n${multi ? 'Return JSON {"items":["one complete answer; separate lines with \\n"]} with exactly 1 item.' : 'Return JSON {"items":["..."]} with 6 different answers, each at most 20 words, without a period at the end.'}\n\nCurrent draft:\n${Writer.render(Writer.write(a, S), "markdown").slice(0, 9000)}`, { json: true });
        const j = parseJSON(t), items = ((j && j.items) || []).map(x => (Array.isArray(x) ? x.join("\n") : String(x)).trim()).filter(Boolean); if (!items.length) throw new Error("Gemini sent no answer. Please try again.");
        if (D.a !== a) return; if (multi) { a.ans[q.id] = items[0]; toast("Filled in by Gemini. Please check it"); } else { D.sug = D.sug || {}; D.sug[q.id] = items.slice(0, 6); }
        RES = null; saveD(); rerender(true);
      } catch (e) { toast(e.message); el.disabled = false; el.textContent = "Try again"; }
    },
    aiQs: async el => { const a = D.a; el.disabled = true; el.innerHTML = `<span class="spin">◌</span> Gemini is reading your answers…`;
      try { const t = await gemini(`Read this draft of a build prompt. Ask the 5 questions whose answers would change the result most and that the draft does not answer. Short, in simple English, each answerable in one sentence. Return JSON {"items":["..."]}.\n\n${Writer.render(Writer.write(a, S), "markdown")}`, { json: true });
        const items = ((parseJSON(t) || {}).items || []).slice(0, 5); if (!items.length) throw new Error("Gemini sent no questions. Please try again."); a.qa = [...(a.qa || []).filter(x => (x.a || "").trim()), ...items.map(q => ({ q: String(q), a: "" }))]; saveD(); rerender(true);
      } catch (e) { toast(e.message); el.disabled = false; el.textContent = "Try again"; } },
    goPage: el => goPage(el.dataset.p),
    goQ: el => { const id = el.dataset.q, q = I.Q[id]; const p = id === "idea" || id === "name" ? "idea" : id === "type" || !q ? "type" : "q-" + q.g; if (sheetOpen) { closeSheet(); setTimeout(() => goPage(p, id), 320); } else goPage(p, id); },
    prevStep: () => { const P = I.pages(D.a), i = pageIx(D.page), pv = stack[stack.length - 2]; if (i < 1) return; if (pv && pv.view === "wizard" && pv.params.p === P[i - 1].id) history.back(); else go("wizard", { p: P[i - 1].id }, { replace: true }); },
    nextStep: () => {
      const a = D.a; D.seen = D.seen || {}; D.seen[D.page] = 1;
      if (D.page === "idea") { if (a.idea.trim().split(/\s+/).filter(Boolean).length < 3) { toast("Please describe your idea in a few more words"); $("#i-idea").focus(); return; } redetect(); }
      saveD(); const P = I.pages(a), i = pageIx(D.page);
      if (i >= P.length - 1) { REV = null; RES = null; go("review", {}); } else go("wizard", { p: P[i + 1].id });
    },
    preview: () => openSheet("All answers", answersTable("goQ") + `<p class="small muted">Tap a line to change it.</p>`),
    rvAccept: el => { const x = REV.items[+el.dataset.k]; setF(x.field, x.after); x.status = "accepted"; saveD(); vib(); rerender(true); },
    rvKeep: el => { REV.items[+el.dataset.k].status = "kept"; rerender(true); },
    rvAcceptAll: () => { REV.items.forEach(x => { if (x.status === "pending") { setF(x.field, x.after); x.status = "accepted"; } }); saveD(); rerender(true); },
    generate: () => { D.gem = ""; RES = build(); resTab = "prompt"; rememberDetails(); saveToHistory(); go("result", {}); if (S.autoCopy) copy(RES.text).then(ok => ok && toast("Prompt copied")); },
    tab: el => { resTab = el.dataset.t; stack[stack.length - 1].params.instant = true; rerender(false); },
    copyPrompt: async () => { const ok = await copy(curText()); if (!ok) { toast("Copying did not work. Select the text and copy it"); return; } vib(25); toast("Copied"); document.querySelectorAll(".copy-btn").forEach(b => { const old = b.dataset.old || b.innerHTML; b.dataset.old = old; b.innerHTML = "✓ Copied"; b.classList.add("copied"); setTimeout(() => { b.innerHTML = old; b.classList.remove("copied"); }, 2000); }); },
    copyReq: async () => { if (await copy(Writer.request(D.a, S))) toast("Request copied"); },
    share: async () => { const text = curText(); if (navigator.share) { try { await navigator.share({ title: D.a.name || "Build prompt", text }); } catch (e) { } } else { await copy(text); toast("Sharing is not available here. The text is copied"); } },
    exportSheet: () => openSheet("Save as a file", `<div class="menu-list"><button data-act="dl" data-k="md">${ic("memo", "mi3d")}Markdown (.md)</button><button data-act="dl" data-k="txt">${ic("list", "mi3d")}Text (.txt)</button><button data-act="dl" data-k="json">${ic("saved", "mi3d")}Prompt and answers (.json)</button></div>`),
    dl: el => { const k = el.dataset.k, base = fileSafe(D.a.name || D.a.idea), text = curText();
      if (k === "txt") download(base + "-prompt.txt", text); if (k === "md") download(base + "-prompt.md", text, "text/markdown");
      if (k === "json") download(base + "-prompt.json", JSON.stringify({ app: "PWA App Idea to Prompt Builder", version: VERSION, created: new Date().toISOString(), answers: D.a, prompt: text }, null, 2), "application/json");
      closeSheet(); toast("Saved to Downloads"); },
    openAI: async el => { const ai = el.dataset.ai, txt = el.dataset.req ? Writer.request(D.a, S) : curText(), url = (allAIs().find(x => x[0] === ai) || [])[2]; if (!url) return;
      const ok = await copy(txt); window.open(url, "_blank", "noopener"); toast(ok ? "Copied. Paste it into the chat" : "Copying did not work. Use the Copy button"); vib(); },
    setLayout: el => { const old = RES && !RES.sp; S.format = el.dataset.v; saveS(); RES = build(); resTab = "prompt"; vib(); if (old) toast("Written again from your answers. The saved prompt is unchanged"); rerender(true); },
    aiEdit: el => { const k = el.dataset.k, x = k != null ? S.ais[+k] : { n: "", u: "" };
      openSheet(k != null ? "Change the AI" : "Add an AI", `<label class="lbl" for="ai-n" style="margin-top:0">Name</label><input id="ai-n" type="text" maxlength="24" value="${attr(x.n)}" placeholder="for example: Navon, Copilot, DeepSeek">
        <label class="lbl" for="ai-u">Address in the browser</label><input id="ai-u" type="text" inputmode="url" autocapitalize="none" spellcheck="false" value="${attr(x.u)}" placeholder="copy it from the address line">
        <p class="small muted" id="ai-h">Open the AI in your browser, copy its address and paste it here. An AI on your own computer works too. An address with localhost works only on that computer.</p>
        <button class="btn primary" data-act="aiSave" ${k != null ? `data-k="${k}"` : ""}>Save</button>`); },
    aiSave: el => { const n = $("#ai-n").value.trim(), u = webUrl($("#ai-u").value), h = $("#ai-h"), k = el.dataset.k; if (!n || !u) { h.classList.add("bad"); h.textContent = !n ? "Please enter a name." : "This is not a web address. It looks like https://name.com or localhost:8000."; (n ? $("#ai-u") : $("#ai-n")).focus(); return; }
      if (k != null) S.ais[+k] = { n, u }; else S.ais.push({ n, u }); saveS(); closeSheet(); setTimeout(() => { rerender(true); toast(n + " is ready"); }, 320); },
    aiDel: el => { const x = S.ais[+el.dataset.k]; if (!x || !confirm("Delete the button " + x.n + "?")) return; S.ais.splice(+el.dataset.k, 1); saveS(); rerender(true); },
    gemWrite: async el => { const a = D.a; el.disabled = true; el.innerHTML = `<span class="spin">◌</span> Gemini is writing, about a minute…`;
      try { const t = await gemini(Writer.request(a, S, true)); if (!t) throw new Error("Gemini sent no text. Please try again."); if (D.a !== a) return; D.gem = t.replace(/^```\w*\n|\n```$/g, ""); resTab = "ai"; saveToHistory(); stack[stack.length - 1].params.instant = true; rerender(false); }
      catch (e) { toast(e.message); el.disabled = false; el.textContent = "Try again"; } },
    aiPolish: async el => { el.disabled = true; const old = el.innerHTML; el.innerHTML = `<span class="spin">◌</span> Gemini is reading…`;
      try { const t = await gemini("Review this build prompt. List at most 6 concrete problems: rules that can be misunderstood, missing decisions, contradictions, wrong numbers. For each one write the better sentence. No praise.\n\n" + curText()); openSheet("Review by Gemini", `<div class="prose" style="white-space:pre-wrap">${esc(t)}</div><div class="btn-row"><button class="btn" data-act="copyText" data-t="${attr(t)}">Copy</button></div>`); }
      catch (e) { toast(e.message); } el.disabled = false; el.innerHTML = old; },
    tokens: () => { const t = Engine.tokens(curText()); openSheet("Token estimate", `<p class="small muted">Rough estimate of how much of each AI's memory (context window) this prompt uses. ${t[0].w} words.</p>
        ${t.map(x => `<div class="brow" style="grid-template-columns:9.5em 1fr 5em"><span>${esc(x.m)}</span><span class="bt"><i style="transform:scaleX(${Math.max(0.02, x.pct / 100)})"></i></span><span class="num">${x.t.toLocaleString()}</span></div>`).join("")}
        <p class="small muted">Every model handles this size easily. Very small local models (8K context) should still fit prompts under about 6,000 tokens.</p>`); },
    openTools: () => go("tools", {}),
    toolTab: el => { toolTab = el.dataset.t; rerender(); },
    backToResult: () => { RES = build(); resTab = "prompt"; if (D.hid) saveToHistory(); const prev = stack[stack.length - 2]; if (prev && prev.view === "result") { prev.params.instant = true; history.back(); } else go("result", { instant: true }); },
    toggleSnip: el => { const id = el.dataset.id, L = D.a.snip = D.a.snip || []; const i = L.indexOf(id); if (i >= 0) L.splice(i, 1); else L.push(id); saveD(); RES = null; vib(); rerender(); },
    dlManifest: () => { download("manifest.json", Engine.manifest(Writer.legacy(D.a)).json, "application/json"); toast("Saved to Downloads"); },
    hFilter: el => { hf = el.dataset.f; rerender(); },
    hEdit: el => { const h = H.find(x => x.id === el.dataset.id); if (!h) return; openSheet("Folder & tags", `<p class="small muted">${esc(h.title)}</p><label class="lbl">Folder (build status)</label>
        <div class="seg">${STATUSES.map(st => `<button class="${(h.status || "Idea") === st ? "on" : ""}" data-act="hSetStatus" data-id="${h.id}" data-s="${attr(st)}">${esc(st)}</button>`).join("")}</div>
        <label class="lbl" for="h-tags">Tags (comma separated)</label><input id="h-tags" type="text" value="${attr((h.tags || []).join(", "))}" placeholder="game, Google Play, client">
        <div class="btn-row"><button class="btn primary" data-act="hSaveTags" data-id="${h.id}">Save</button></div>`); },
    hSetStatus: el => { const h = H.find(x => x.id === el.dataset.id); h.status = el.dataset.s; saveH(); el.parentElement.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === el)); vib(); rerender(); },
    hSaveTags: el => { const h = H.find(x => x.id === el.dataset.id); h.tags = [...new Set(($("#h-tags").value || "").split(",").map(x => x.trim()).filter(Boolean))]; saveH(); closeSheet(); setTimeout(() => rerender(), 300); toast("Saved"); },
    pickIcon: el => { const id = el.dataset.id; openSheet("Choose an icon", `<div class="icon-grid">${ICON_NAMES.map(n => `<button data-act="setIcon" data-id="${id}" data-n="${n}" aria-label="${n}">${ic(n)}</button>`).join("")}</div><div class="btn-row"><button class="btn small" data-act="setIcon" data-id="${id}" data-n="">Use automatic icon</button></div>`); },
    setIcon: el => { const h = H.find(x => x.id === el.dataset.id); if (!h) return; h.icon = el.dataset.n || ""; saveH(); vib(20); closeSheet(); setTimeout(() => rerender(), 300); toast("Icon changed"); },
    shareLink: async () => { openSheet("Share as link or QR", `<p class="muted"><span class="spin">◌</span> Preparing…</p>`);
      try { const L = await makeShare(); const qrSvg = makeQR(L.qrUrl);
        $("#sheet-body").innerHTML = `<p class="small muted">A read-only page with the app summary${L.full ? " and the full prompt" : ""}. No account or server – everything is inside the link.</p>
          <div class="qr">${qrSvg}</div>${L.qrUrl !== L.url ? `<p class="small muted" style="text-align:center">The QR code holds the summary only. The link holds the full prompt.</p>` : ""}
          <input type="text" readonly value="${attr(L.url)}" onclick="this.select()">
          <div class="btn-row"><button class="btn primary" data-act="copyText" data-t="${attr(L.url)}">${ic("link")} Copy link</button>${navigator.share ? `<button class="btn" data-act="nativeShareLink" data-u="${attr(L.url)}">${ic("outbox")} Share</button>` : ""}<button class="btn" data-act="dlQR">${ic("inbox")} QR image</button></div>`;
      } catch (e) { $("#sheet-body").innerHTML = `<p>Could not create the link: ${esc(e.message)}</p>`; } },
    nativeShareLink: async el => { try { await navigator.share({ title: D.a.name || "App idea", url: el.dataset.u }); } catch (e) { } },
    dlQR: () => { const svg = document.querySelector(".qr svg"); if (svg) download(fileSafe(D.a.name) + "-qr.svg", svg.outerHTML, "image/svg+xml"); },
    copyText: async el => { await copy(el.dataset.t); toast("Copied!"); },
    ask: el => ask(el.dataset.q),
    askInput: () => { const i = $("#chat-in"); const q = i.value; i.value = ""; ask(q); },
    clearChat: () => { CHAT = []; LS.set("pg.chat", CHAT); rerender(); },
    saveBank: el => { const m = CHAT[+el.dataset.k]; let q = ""; for (let k = +el.dataset.k - 1; k >= 0; k--) if (CHAT[k].me) { q = CHAT[k].t; break; } BANK.push({ q: q.toLowerCase(), a: m.t, src: m.src, ts: Date.now() }); LS.set("pg.bank", BANK); m.canSave = false; LS.set("pg.chat", CHAT); toast("Added to your bank – it now works offline"); rerender(true); },
    nameFind: () => { const n = ($("#nm").value || "").trim(); if (!n) { toast("Type an app name first"); return; } NAME.name = n; NAME.cards = [{ name: n }, ...Engine.nameVariants(n, 5).map(v => ({ name: v }))]; saveName(); vib(); rerender(); if (NAME.cards.length < 6) toast("Only " + (NAME.cards.length - 1) + " variants found – try a 2–3 word name"); },
    nameFromDraft: () => { $("#nm").value = D.a.name; ACT.nameFind(); },
    nameRate: el => { const c = NAME.cards[+el.dataset.k]; c.rate = c.rate === el.dataset.r ? "" : el.dataset.r; saveName(); vib(); rerender(true); },
    nameGemini: () => nameGemini(),
    nameUse: el => { const n = el.dataset.n; D.a.name = n; const parts = NAME.cards.map(c => `${c.name} (${c.rate || c.crowd || "not checked"}${c.apps ? ", " + c.apps.length + " similar apps" : ""})`); D.a.research = `Name research on Google Play: chosen name ${n}; compared ${parts.join("; ")}`; saveD(); RES = null; toast("Name and research added to your prompt"); vib(); },
    nameClear: () => { NAME = { name: "", cards: [] }; saveName(); rerender(); },
    savedView: el => { S.savedView = el.dataset.v; saveS(); vib(); rerender(); },
    hOpen: el => { const h = H.find(x => x.id === el.dataset.id); if (!h) return; D = { a: I.migrate(JSON.parse(JSON.stringify(h.a))), page: "q-core", hid: h.id, seen: {}, fixed: true, gem: h.gem || "" }; REV = null; saveD(); RES = { text: h.prompt }; resTab = "prompt"; go("result", { instant: true }); },
    hCopy: async el => { const h = H.find(x => x.id === el.dataset.id); if (h && await copy(h.prompt)) { toast("Copied!"); vib(); } },
    hPin: el => { const h = H.find(x => x.id === el.dataset.id); h.pin = !h.pin; saveH(); rerender(true); },
    hDel: el => { if (!confirm("Delete this saved prompt?")) return; H = H.filter(x => x.id !== el.dataset.id); saveH(); rerender(true); },
    exportAll: () => download("idea-to-prompt-backup-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify({ app: "PWA App Idea to Prompt Builder", version: VERSION, history: H, bank: BANK, settings: Object.assign({}, S, { geminiKey: "" }), name: NAME }, null, 2), "application/json"),
    importAll: () => { const i = document.createElement("input"); i.type = "file"; i.accept = "application/json,.json"; i.onchange = () => { const f = i.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); if (!j.history) throw 0; const ids = new Set(H.map(h => h.id)); H = [...H, ...j.history.filter(h => !ids.has(h.id))]; BANK = [...BANK, ...(j.bank || [])]; LS.set("pg.bank", BANK); saveH(); toast("Imported " + j.history.length + " prompts"); rerender(); } catch (e) { toast("This is not a valid backup file"); } }; r.readAsText(f); }; i.click(); },
    keySave: async () => { S.geminiKey = ($("#gkey").value || "").trim(); saveS(); const st = $("#key-status"); if (!S.geminiKey) { st.textContent = "No key saved."; return; } st.innerHTML = `<span class="spin">◌</span> Testing key…`; try { const m = await testKey(); st.textContent = "✓ Key works. Model: " + m; toast("Gemini key saved"); } catch (e) { st.textContent = "⚠ " + e.message; } },
    keyDel: () => { S.geminiKey = ""; saveS(); rerender(); toast("Key removed"); },
    checkUpdate: async () => { const ico = $("#upd-ico"); ico.classList.add("spin"); try { const r = await navigator.serviceWorker.getRegistration(); if (r) { await r.update(); setTimeout(() => { ico.classList.remove("spin"); if (!r.waiting && !r.installing) toast("You have the latest version"); }, 1200); } else { ico.classList.remove("spin"); toast("Updates work when the app is opened from its website"); } } catch (e) { ico.classList.remove("spin"); toast("Could not check now"); } },
    forceReload: async () => { if (!confirm("Clear the app cache and reload? Your saved prompts stay.")) return; try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); const r = await navigator.serviceWorker.getRegistration(); if (r) await r.unregister(); } catch (e) { } location.reload(); },
    resetSettings: () => { if (!confirm("Reset all settings to default? Saved prompts stay.")) return; const key = S.geminiKey, prof = S.prof; S = merge(DEF, {}); S.geminiKey = key; S.prof = prof; saveS(); applyTheme(); rerender(); toast("Settings reset"); },
    clearHistory: () => { if (!confirm("Delete ALL saved prompts? This cannot be undone.")) return; H = []; saveH(); toast("Saved prompts cleared"); rerender(); },
    factory: () => { if (!confirm("Full factory reset: delete settings, drafts, history, chat and your Gemini key? This cannot be undone.")) return; Object.keys(localStorage).filter(k => k.startsWith("pg.")).forEach(k => localStorage.removeItem(k)); location.reload(); },
    menu: () => openSheet("Menu", `<div class="menu-list">
        <button data-act="m" data-v="home">${ic("home", "mi3d")}Home</button>
        <button data-act="m" data-v="new">${ic("sparkles", "mi3d")}New prompt</button>
        <button data-act="m" data-v="samples">${ic("books", "mi3d")}Examples</button>
        <button data-act="m" data-v="name">${ic("search", "mi3d")}Name & Market Check</button>
        <button data-act="m" data-v="coach">${ic("chat", "mi3d")}Prompt Coach</button>
        <button data-act="m" data-v="history">${ic("saved", "mi3d")}Saved Prompts</button>
        <button data-act="m" data-v="tools">${ic("hammer", "mi3d")}Build tools</button>
        <button data-act="m" data-v="settings">${ic("gear", "mi3d")}Settings</button>
        <button data-act="moreApps">${ic("phone", "mi3d")}More apps by HiProgress</button>
        <a href="https://products.hiprogress.com" target="_blank" rel="noopener">${ic("bags", "mi3d")}HiProgress products</a>
        <button data-act="about">${ic("info", "mi3d")}About & privacy</button></div>`),
    m: el => { const v = el.dataset.v; closeSheet(); setTimeout(() => { if (v === "home") goHome(); else if (v === "new") ACT.newPrompt(); else go(v, {}, { root: true }); }, 280); },
    moreApps: () => openSheet("More apps by HiProgress", `
        <a class="card tile" style="width:100%;min-height:0" href="${PLAY.productpath}" target="_blank" rel="noopener">${ic("puzzle", "ti3d")}<b>Create Your New Product</b><span>Product Path – 14 guided steps to create, price and sell a new product. Free.</span></a>
        <a class="card tile" style="width:100%;min-height:0" href="${PLAY.warfare}" target="_blank" rel="noopener">${ic("trophy", "ti3d")}<b>Promotion Warfare</b><span>Career strategy cards with real examples to help you get promoted. Free.</span></a>`),
    about: () => openSheet("About", `<div style="text-align:center"><img class="app-hero" src="img/app-icon.webp" alt="" width="96" height="96"> <img src="img/hiprogress-logo.jpg" alt="HiProgress" width="64" height="64" style="border-radius:50%"><h3>PWA App Idea to Prompt Builder</h3><p class="small muted">Version ${VERSION} · ${BUILD}<br>Made by HiProgress</p></div>
        <p class="small"><b>Privacy:</b> everything you type is stored only on this phone. The app has no account and no server. When you choose online features, text is sent only to the service you use: LanguageTool (grammar check), Wikipedia (coach answers) or Google Gemini with your own key. Product pictures load from Etsy.</p>
        <div class="btn-row"><a class="btn small" href="privacy-policy.html" target="_blank" rel="noopener">Privacy policy</a><a class="btn small" href="https://products.hiprogress.com" target="_blank" rel="noopener">HiProgress products</a></div>
        <h3>What's new</h3><ul class="small">${CHANGELOG.map(c => `<li>${esc(c)}</li>`).join("")}</ul>`)
  };
  function rerender(keep) { const v = $("#view"), y = v.scrollTop, cur = stack[stack.length - 1]; if (cur.view === "result") cur.params.instant = true; dir = 0; render(); const pg = v.firstElementChild; if (pg) pg.classList.remove("enter", "enter-back"); if (keep !== false) v.scrollTop = y; }

  /* ---------------- share link + QR (V4) ---------------- */
  const SHARE_BASE = () => location.protocol.startsWith("http") ? location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "") : "https://dmkrim.github.io/prompt-generator/";
  async function pack(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let out = bytes, z = "0";
    if (window.CompressionStream) { const cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw")); out = new Uint8Array(await new Response(cs).arrayBuffer()); z = "1"; }
    let bin = ""; out.forEach(b => bin += String.fromCharCode(b));
    return z + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  async function makeShare() {
    const a = D.a, g = k => I.asked(a).some(q => q.id === k) ? I.val(a, k) : "", names = I.lines(g("screens")).map(x => x.split("|")[0].trim());
    const sum = { t: a.name || "App idea", i: a.idea, u: g("users"), p: g("problem"), w: g("key"), s: names, h: I.lines(g("rules")), k: (I.type(a.type) || {}).n };
    const url = SHARE_BASE() + "share.html#" + await pack(Object.assign({ pr: curText() }, sum));
    let qrUrl = url; if (url.length > 1000) qrUrl = SHARE_BASE() + "share.html#" + await pack(sum);
    if (qrUrl.length > 1000) qrUrl = SHARE_BASE() + "share.html#" + await pack({ t: sum.t, i: sum.i, u: sum.u, p: sum.p, w: sum.w, s: sum.s });
    return { url, qrUrl, full: !!RES };
  }
  function makeQR(text) {
    if (!window.qrcode) return "";
    try { const q = qrcode(0, "L"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 3, margin: 3, scalable: true }); } catch (e) { return `<p class="small muted">The text is too long for a QR code – use the link.</p>`; }
  }

  /* ---------------- global events ---------------- */
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-act]"); if (a && !a.disabled) { e.preventDefault(); const f = ACT[a.dataset.act]; if (f) f(a); return; }
    const g = e.target.closest("[data-go]"); if (g) { go(g.dataset.go, {}); return; }
    if (e.target.closest("[data-go-home]")) { goHome(); return; }
  });
  $("#back-btn").addEventListener("click", back);
  document.querySelectorAll("#bnav button").forEach(b => b.addEventListener("click", () => {
    const v = b.dataset.nav; vib(); const cur = stack[stack.length - 1].view;
    if (sheetOpen) closeSheet();
    if (v === "home") { goHome(); return; }
    if (v === "new") { if (["wizard", "review", "result"].includes(cur)) return; if (D.a.idea && D.a.idea.trim()) go("wizard", { p: D.page || "idea" }, { root: true }); else startWizard(); return; }
    if (cur === v) return; go(v, {}, { root: true });
  }));
  $("#menu-btn").addEventListener("click", () => ACT.menu());
  $("#sheet-close").addEventListener("click", () => closeSheet());
  $("#sheet-backdrop").addEventListener("click", () => closeSheet());
  document.addEventListener("input", e => {
    const t = e.target;
    if (t.classList.contains("auto")) grow(t);
    if (t.dataset.own === "idea" || t.dataset.own === "name") { D.a[t.dataset.own] = t.value; RES = null; saveD(); updateNameCount(); return; }
    if (t.dataset.ans) { const k = t.dataset.ans; D.a.ans[k] = I.Q[k].kind === "num" ? (t.value === "" ? "" : +t.value) : t.value; RES = null; saveD(); const c = t.closest(".qq"), g = c && c.querySelector(".tag"); if (g) { g.textContent = "Your answer"; g.classList.add("mine"); } return; }
    if (t.dataset.qa != null) { D.a.qa[+t.dataset.qa].a = t.value; RES = null; saveD(); return; }
    if (t.id === "q-len") { S.sentences = +t.value; const r = Writer.short(Writer.write(D.a, S), S.sentences); $("#q-len-v").textContent = r.count; const b = $("#pbox"); if (b) b.textContent = r.text; return; }
    if (t.id === "nm") { const n = t.value.length; const c = $("#nm-count"); c.textContent = n + " / 30"; c.classList.toggle("bad", n > 30); $("#nm-notes").innerHTML = t.value.trim() ? Engine.nameNotes(t.value).map(x => `<div class="note ${x.bad ? "bad" : ""}">${x.bad ? "⚠" : "✓"} ${esc(x.t)}</div>`).join("") : ""; return; }
    if (t.id === "hq") { hq = t.value; const pos = t.selectionStart; rerender(); const n = $("#hq"); n.focus(); n.setSelectionRange(pos, pos); return; }
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "q-len") { saveS(); rerender(true); return; }
    if (t.dataset.own === "topic") { D.a.topic = t.value; D.fixed = true; RES = null; saveD(); rerender(true); return; }
    if (t.dataset.chap) { const L = D.a.hide = D.a.hide || [], i = L.indexOf(t.dataset.chap); if (i >= 0) L.splice(i, 1); else L.push(t.dataset.chap); RES = null; saveD(); return; }
    if (t.dataset.actChange === "simOff") { D.simOff = t.checked; saveD(); rerender(true); return; }
    if (t.dataset.set) {
      const key = t.dataset.set, v = t.type === "checkbox" ? t.checked : t.value;
      if (key.includes(".")) { const [a, b] = key.split("."); S[a] = S[a] || {}; S[a][b] = v; } else S[key] = v;
      saveS(); applyTheme(); RES = null; vib();
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.id === "chat-in") { e.preventDefault(); ACT.askInput(); }
    if (e.key === "Enter" && e.target.id === "nm") { e.preventDefault(); ACT.nameFind(); }
  });
  function netBadge() { const b = $("#net-badge"); b.classList.toggle("off", !online()); b.title = online() ? "Online" : "Offline – everything still works except web helpers"; }
  addEventListener("online", () => { netBadge(); toast("Back online"); promo.retry(); });
  addEventListener("offline", () => { netBadge(); toast("Offline – the app keeps working"); });

  /* ---------------- service worker & updates ---------------- */
  function initSW() {
    if (!("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
    navigator.serviceWorker.register("sw.js").then(reg => {
      const pill = $("#update-pill");
      const showPill = () => { pill.hidden = false; requestAnimationFrame(() => pill.classList.add("on")); };
      if (reg.waiting && navigator.serviceWorker.controller) showPill();
      reg.addEventListener("updatefound", () => { const nw = reg.installing; nw && nw.addEventListener("statechange", () => { if (nw.state === "installed" && navigator.serviceWorker.controller) showPill(); }); });
      $("#update-btn").addEventListener("click", () => { if (reg.waiting) reg.waiting.postMessage("skipWaiting"); else location.reload(); });
    }).catch(() => { });
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (reloaded) return; reloaded = true; LS.set("pg.justUpdated", true); location.reload(); });
  }

  /* ---------------- start ---------------- */
  applyTheme(); netBadge();
  stack.push({ view: "home", params: {} }); history.replaceState({ d: 1 }, "");
  render();
  const q = new URLSearchParams(location.search);
  if (q.get("view") && VIEWS[q.get("view")]) go(q.get("view"), {});
  else if (q.get("new")) startWizard();
  const lastV = LS.get("pg.version", null);
  if (lastV && lastV !== VERSION) setTimeout(() => ACT.about(), 600);
  LS.set("pg.version", VERSION);
  initSW();
  window.__pg = { S: () => S, D: () => D, H: () => H, go, ACT };
})();
