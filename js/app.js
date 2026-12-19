/* =========================================================
   PWA App Idea to Prompt Builder – app UI (V1+V2)
   ========================================================= */
(function () {
  "use strict";
  const VERSION = "1.3.0", BUILD = "2026-12-19";
  const CHANGELOG = ["V1.3: new app icon, 3D animated icons, running pulse line, bottom navigator", "Full-sentence suggestions on every step, icon step with an icon bank, Saved Prompts with grid / list view", "First release: wizard, smart engine, 14-section prompt builder", "Cleanup & spell-check with Before/After view, contradiction checker, quality score", "Prompt Coach chat, Name & Market Check, 5 sample projects", "Finish in Gemini, ChatGPT or Claude, optional Gemini key"];
  const PLAY = { productpath: "https://play.google.com/store/apps/details?id=com.hiprogress.productpath", warfare: "https://play.google.com/store/apps/details?id=com.hiprogress.promotionwarfare" };
  const $ = s => document.querySelector(s);
  const esc = Engine.esc;
  const ic = (n, cls) => `<img class="i3d ${cls || ""}" src="icons3d/${n}.webp" alt="" aria-hidden="true" draggable="false">`;
  const ARCH_IC = { utility: "toolbox", tracker: "chart", game: "game", learning: "grad", directory: "dividers", planner: "calendar", business: "briefcase", wellbeing: "herb" };
  const SAMPLE_IC = ["bricks", "check", "plant", "money", "speak"];
  const PULSE = ["bulb", "pencil", "brain", "magic", "phone", "rocket"];
  const pulseLine = () => `<div class="pulse-line" aria-hidden="true"><span class="track"><span class="run"><i class="dot"></i></span></span>${PULSE.map((n, k) => `<span class="pl-i" style="--d:${(k * 0.72).toFixed(2)}s">${ic(n, "pl")}</span>`).join("")}</div>`;
  const ucf = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  const attr = s => esc(s);
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast("Storage is full – export and clear history"); } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };

  /* ---------------- state ---------------- */
  const DEF = {
    theme: "system", accent: "sage", size: "m", reduce: false, contrast: false, card: "soft", progress: "bar", focusLock: false,
    sentences: 22, model: "universal", format: "auto", tone: "standard", framework: "spec", roleLine: true, selfCheck: true, sections: {},
    onlineGrammar: true, autoApply: false, pwa: { platform: "android", cache: "cache", touch: "48", orientation: "portrait" },
    autoCopy: false, haptics: true, historyLimit: 50, savedView: "list", geminiKey: "", geminiModel: "gemini-2.5-flash"
  };
  const merge = (d, s) => { const o = JSON.parse(JSON.stringify(d)); Object.keys(s || {}).forEach(k => { if (s[k] && typeof s[k] === "object" && !Array.isArray(s[k]) && o[k] && typeof o[k] === "object") o[k] = Object.assign(o[k], s[k]); else o[k] = s[k]; }); return o; };
  let S = merge(DEF, LS.get("pg.settings", {}));
  const newAnswers = () => ({ archetype: "", appName: "", idea: "", users: "", problem: "", wow: "", retention: "", screens: [], online: [], rules: ["Offline-first", "No account required", "No ads", "Touch targets at least 48 × 48 px", "Body text at least 16 px"], appSettings: [], icon: "", icons: [], sentences: S.sentences, research: "" });
  let D = LS.get("pg.draft", null) || { a: newAnswers(), step: 0, cleaned: false, hid: null };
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

  const TITLES = { home: "Idea to Prompt", wizard: "New prompt", review: "Check & clean", result: "Your prompt", coach: "Prompt Coach", name: "Name & Market Check", history: "Saved Prompts", settings: "Settings", samples: "Sample projects" };
  function render() {
    const cur = stack[stack.length - 1];
    $("#back-btn").hidden = stack.length <= 1;
    $("#title").textContent = TITLES[cur.view] || "Idea to Prompt";
    const fn = VIEWS[cur.view] || VIEWS.home;
    const html = fn(cur.params);
    const v = $("#view");
    document.body.classList.remove("kbd-open");
    v.innerHTML = `<div class="page ${reduced() ? "" : dir > 0 ? "enter" : "enter-back"}${S.focusLock && cur.view === "wizard" ? " focus-lock" : ""}">${pulseLine()}${html}</div>`;
    const navKey = { home: "home", wizard: "new", review: "new", result: "new", history: "history", name: "name", coach: "coach", settings: "settings", samples: "home" }[cur.view];
    document.querySelectorAll("#bnav button").forEach(b => { const on = b.dataset.nav === navKey; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "page" : "false"); });
    v.scrollTop = 0;
    (AFTER[cur.view] || (() => { }))(cur.params);
    promo.show(cur.view + (cur.params.step || ""));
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
     VIEWS
     ========================================================= */
  const VIEWS = {}, AFTER = {};
  const bulb = `<svg viewBox="0 0 120 120" aria-hidden="true"><path class="draw" d="M60 18c-18 0-32 14-32 31 0 12 6 20 13 27 4 4 6 8 6 13v5h26v-5c0-5 2-9 6-13 7-7 13-15 13-27 0-17-14-31-32-31z"/><path class="draw" d="M48 100h24M51 108h18M52 60l8 10 8-10"/><path class="draw spark" d="M60 4v6M98 18l-5 5M22 18l5 5M110 50h-6M10 50h6"/></svg>`;

  VIEWS.home = () => {
    const hasDraft = D.a.idea && D.a.idea.trim();
    return `<div class="welcome">
      <div class="hero-art"><img class="app-hero" src="img/app-icon.webp" alt="Prompt Builder app icon" width="132" height="132"></div>
      <h1>PWA App Idea to Prompt Builder</h1>
      <p class="lead">Answer a few short questions and get a complete, structured AI prompt for building your Android app. Then finish it in Gemini, ChatGPT or Claude.</p>
      <p style="text-align:center"><span class="privacy-badge">${ic("lock")} Works offline · your data stays on this phone</span></p>
      <div class="grid">
        <button class="tile hero flip" data-act="newPrompt">${ic("sparkles", "ti3d")}<div><b>New prompt</b><br><span>Idea → 14-section prompt in about 3 minutes</span></div></button>
        ${hasDraft ? `<button class="tile flip" data-act="continue" style="grid-column:1/-1">${ic("pencil", "ti3d")}<b>Continue draft</b><span>${esc(D.a.appName || D.a.idea).slice(0, 70)}</span></button>` : ""}
        <button class="tile flip" data-go="samples" style="animation-delay:40ms">${ic("books", "ti3d")}<b>5 samples</b><span>Finished prompts to learn from</span></button>
        <button class="tile flip" data-go="name" style="animation-delay:80ms">${ic("search", "ti3d")}<b>Name & Market Check</b><span>Is your app name crowded on Google Play?</span></button>
        <button class="tile flip" data-go="coach" style="animation-delay:120ms">${ic("chat", "ti3d")}<b>Prompt Coach</b><span>Ask about PWAs, prompts, Google Play</span></button>
        <button class="tile flip" data-go="history" style="animation-delay:160ms">${ic("saved", "ti3d")}<b>Saved Prompts</b><span>${H.length} saved prompt${H.length === 1 ? "" : "s"}</span></button>
        <button class="tile flip" data-act="surpriseStart" style="animation-delay:200ms">${ic("dice", "ti3d")}<b>Surprise me</b><span>Start from a random app idea</span></button>
        <button class="tile flip" data-go="settings" style="animation-delay:240ms">${ic("gear", "ti3d")}<b>Settings</b><span>AI target, length, theme, Gemini key</span></button>
      </div></div>`;
  };

  VIEWS.samples = () => `<h2>Sample projects</h2><p class="muted">Tap a sample to see its full prompt. You can then edit the answers and make it yours.</p>
    ${KB.samples.map((s, i) => `<button class="card tile flip" style="width:100%;min-height:0;margin-bottom:10px;animation-delay:${i * 50}ms" data-act="openSample" data-i="${i}">${ic(SAMPLE_IC[i] || "sparkles", "ti3d")}<b>${esc(s.title)}</b><span>${esc(s.a.idea)}</span></button>`).join("")}`;

  /* ---------------- wizard ---------------- */
  const STEPS = [
    { id: "start", label: "Type", q: "What kind of app is it?", hint: "Pick a starter to pre-fill smart defaults, or skip this step.", type: "archetype" },
    { id: "idea", label: "Idea", q: "What is your app idea?", hint: "One or two sentences. Example: A plant care app that reminds you to water each plant.", type: "text", field: "idea", ph: "A ... app that helps ... to ..." },
    { id: "users", label: "For whom", q: "Who is it for?", hint: "Be specific. 'Busy parents who…' is better than 'everyone'.", type: "text", field: "users", ph: "busy parents who ...", sen: "users", show: v => ucf(v) + "." },
    { id: "problem", label: "Problem", q: "What problem does it solve?", hint: "The pain your users feel today.", type: "text", field: "problem", ph: "They forget ... / It takes too long to ...", sen: "problem", show: v => ucf(v) + "." },
    { id: "wow", label: "Wow", q: "What is the one wow feature?", hint: "The thing people will remember and tell friends about.", type: "text", field: "wow", ph: "Instant ... / One-tap ...", sen: "wow", show: v => ucf(v) + "." },
    { id: "retention", label: "Comes back", q: "Why will people come back?", hint: "Finish the sentence 'People will come back because…'", type: "text", field: "retention", ph: "they get a gentle daily reminder", sen: "retention", show: v => "Because " + v + "." },
    { id: "screens", label: "Screens", q: "Which screens does it have?", hint: "Smart suggestions are added for you. Tap ✕ to remove, or add your own. 4 to 8 screens is ideal.", type: "list", field: "screens" },
    { id: "online", label: "Online", q: "Any online extras?", hint: "Pick 'None – fully offline' for the simplest build.", type: "multi", field: "online", options: () => KB.onlineChips },
    { id: "rules", label: "Hard rules", q: "Which hard rules must the AI follow?", hint: "Strict rules the future app must never break.", type: "multi", field: "rules", options: () => KB.ruleChips },
    { id: "settings", label: "App settings", q: "Which settings should your app have?", hint: "These go into the 'Settings' section of your prompt.", type: "multi", field: "appSettings", options: s => [...new Set([...s.settings, ...KB.settingsChips])] },
    { id: "icon", label: "Icon", q: "Which icons fit your app?", hint: "Pick a launcher icon idea and the small icons used inside the app. They go into the 'App icon & icons' section.", type: "icon" },
    { id: "length", label: "Length", q: "How many sentences should the prompt have?", hint: "Each switched-on section gets at least one sentence. The bars show how the sentences are shared.", type: "length" },
    { id: "target", label: "AI & style", q: "Which AI will use the prompt?", hint: "The prompt format adapts to the AI you choose.", type: "target" }
  ];
  let lastProg = 0;
  const stepValue = (st, A) => {
    if (st.type === "archetype") return (Engine.archetype(A.archetype) || {}).label || "";
    if (st.type === "text") return A[st.field] || "";
    if (st.type === "list" || st.type === "multi") return (A[st.field] || []).length ? (A[st.field] || []).length + " chosen" : "";
    if (st.type === "length") return A.sentences + " sentences";
    if (st.type === "target") return (KB.models.find(m => m.id === S.model) || {}).label || "";
    if (st.type === "icon") return A.icon ? "chosen" : "";
    return "";
  };
  VIEWS.wizard = p => {
    const i = Math.min(Math.max(p.step || 0, 0), STEPS.length - 1); D.step = i; saveD();
    const st = STEPS[i], A = D.a, sug = Engine.suggest(A), SEN = Engine.sentences(A);
    if (st.type === "list" && !A.screens.length) { A.screens = sug.screens.slice(0, 7); saveD(); }
    let prefilled = false;
    if (st.type === "text" && st.sen && !(A[st.field] || "").trim()) { const first = SEN[st.sen][0]; if (first) { A[st.field] = first; prefilled = true; saveD(); } }
    const ICS = st.type === "icon" ? Engine.icons(A) : null;
    if (ICS && !A.icon) { A.icon = ICS.launcher[0]; prefilled = true; saveD(); }
    if (ICS && !(A.icons || []).length) { A.icons = ICS.symbols.slice(0, 10).map(x => x.sym); saveD(); }
    if (st.id === "online" && !A.online.length && sug.online.length) { A.online = sug.online.slice(0, 2); saveD(); }
    if (st.id === "settings" && !A.appSettings.length) { A.appSettings = sug.settings.slice(0, 6); saveD(); }
    const frac = (i + 1) / STEPS.length;
    const prog = S.progress === "dots" ? `<div class="dots">${STEPS.map((_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>` : S.progress === "numeric" ? "" : `<div class="bar"><i id="pbar" style="transform:scaleX(${lastProg})"></i></div>`;
    const choices = STEPS.map((s, k) => { const v = stepValue(s, A); return v || k === i ? `<button class="chip ${k === i ? "cur" : ""}" data-act="gostep" data-i="${k}">${esc(s.label)}${v ? ": " + esc(String(v).slice(0, 28)) : ""}</button>` : ""; }).join("");
    let body = `<div class="q">${esc(st.q)}</div><div class="hint">${esc(st.hint)}</div>${prefilled ? `<div class="detected">${ic("brain")} Smart suggestion filled in for you – edit it or tap another one below.</div>` : ""}`;
    if (st.type === "archetype") {
      body += `<div class="grid">${KB.archetypes.map((a, k) => `<button class="tile flip ${A.archetype === a.id ? "hero" : ""}" style="animation-delay:${k * 35}ms;${A.archetype === a.id ? "grid-column:auto;flex-direction:column;align-items:flex-start" : ""}" data-act="pickArch" data-id="${a.id}">${ic(ARCH_IC[a.id], "ti3d")}<b>${esc(a.label)}</b><span>${esc(a.idea)}</span></button>`).join("")}</div>`;
    } else if (st.type === "text") {
      if (st.field === "idea") body += `<label class="lbl" for="f-name">App name (optional)</label><input id="f-name" type="text" data-field="appName" value="${attr(A.appName)}" placeholder="My App Name" maxlength="60"><div class="counter" id="name-count"></div>`;
      if (st.field === "idea") body += `<label class="lbl" for="f-idea">Idea</label>`;
      body += `<textarea id="f-${st.field}" data-field="${st.field}" placeholder="${attr(st.ph)}" spellcheck="true" autocapitalize="sentences">${esc(A[st.field] || "")}</textarea>`;
      if (st.field === "idea") body += `<div class="btn-row"><button class="btn small" data-act="surprise">${ic("dice")} Surprise me</button><button class="btn small" data-act="cleanField" data-field="idea">${ic("check")} Quick fix spelling</button></div><div id="detected" class="detected"></div>`;
      const list = st.sen ? SEN[st.sen] : SEN.idea; const show = st.show || (v => v + ".");
      body += `<div class="small muted" style="margin-top:12px">${st.field === "idea" ? "Example ideas for this app type" : "Smart suggestions for your idea"} – tap to use:</div><div class="sugs">${list.map((c, k) => `<button class="sug ${A[st.field] === c ? "on" : ""}" style="animation-delay:${k * 40}ms" data-act="setField" data-field="${st.field}" data-val="${attr(c)}">${ic(k % 2 ? "sparkles" : "bulb", "sm")}<span>${esc(show(c))}</span></button>`).join("")}</div>`;
    } else if (st.type === "list") {
      const sd = n => { const d = KB.screenDesc[n.toLowerCase()]; return d ? "The " + n + " screen " + d + "." : "A screen for " + n.toLowerCase() + " with one clear main action."; };
      body += `<div class="opts">${A.screens.map((s, k) => `<div class="opt on"><span class="num badge none">${k + 1}</span><span class="grow"><b>${esc(s)}</b><small>${esc(sd(s))}</small></span><button class="icon-btn" data-act="rmScreen" data-i="${k}" aria-label="Remove ${attr(s)}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`).join("")}</div>
        <p class="small muted">${A.screens.length} screen${A.screens.length === 1 ? "" : "s"} selected.</p>
        <div class="add-row"><input id="add-screen" type="text" placeholder="Add a screen, for example Profile"><button class="btn" data-act="addScreenInput">Add</button></div>
        <div class="small muted" style="margin-top:12px">Smart suggestions – tap to add:</div><div class="opts">${[...new Set([...sug.screens, "Onboarding", "Search", "Favorites", "History", "Statistics", "Profile", "Help"])].filter(s => !A.screens.includes(s)).map(s => `<button class="opt" data-act="addScreen" data-val="${attr(s)}"><span class="box">+</span><span><b>${esc(s)}</b><small>${esc(sd(s))}</small></span></button>`).join("")}</div>`;
    } else if (st.type === "multi") {
      const opts = [...new Set([...st.options(sug), ...(A[st.field] || [])])];
      const flagged = Engine.conflicts(A, S).filter(c => c.step === st.id).length > 0;
      const dmap = st.id === "online" ? KB.onlineDesc : st.id === "rules" ? KB.ruleDesc : KB.settingsDesc;
      body += `<div class="opts">${opts.map(o => { const on = (A[st.field] || []).includes(o); const d = dmap[o] || (st.id === "settings" ? "Lets the user change " + o.toLowerCase() + "." : "Your own item – added to the prompt as written."); return `<button class="opt ${on ? "on" : ""} ${flagged && on ? "flag" : ""}" data-act="toggleMulti" data-field="${st.field}" data-val="${attr(o)}" aria-pressed="${on}"><span class="box"></span><span><b>${esc(o)}</b><small>${esc(d)}</small></span></button>`; }).join("")}</div>
        <div class="add-row"><input id="add-multi" type="text" placeholder="Add your own"><button class="btn" data-act="addMulti" data-field="${st.field}">Add</button></div>`;
      if (st.id === "online" && sug.online.length) body += `<p class="small muted">The smart engine suggests: ${esc(sug.online.join(", "))}.</p>`;
      if (flagged) body += `<div class="card conflict"><span class="t">${ic("warning")} Conflict:</span> ${Engine.conflicts(A, S).filter(c => c.step === st.id).map(c => esc(c.msg)).join("<br>")}</div>`;
    } else if (st.type === "length") {
      const min = Engine.enabledSections(S).length;
      body += `<div class="row"><input id="f-sent" class="grow" type="range" min="${min}" max="60" value="${Math.min(60, Math.max(min, A.sentences))}"><input id="f-sent-n" type="number" min="${min}" max="100" value="${A.sentences}" style="width:96px" inputmode="numeric"></div>
        <div class="chips">${[["Short", min], ["Standard", 20], ["Detailed", 30], ["Full spec", 45]].map(([l, n]) => `<button class="chip ${A.sentences == n ? "on" : ""}" data-act="setSent" data-n="${n}">${l} · ${n}</button>`).join("")}</div>
        <p class="small muted">Minimum is ${min} (one per switched-on section). Role and final-check lines are added outside the count.</p>
        <div id="budget" class="budget"></div>`;
    } else if (st.type === "icon") {
      body += `<div class="small muted">Launcher icon ideas – tap to use, or write your own:</div>
        <div class="sugs">${ICS.launcher.map((c, k) => `<button class="sug ${A.icon === c ? "on" : ""}" data-act="setField" data-field="icon" data-val="${attr(c)}">${ic(["palette", "art", "magic"][k] || "palette", "sm")}<span>${esc(ucf(c))}.</span></button>`).join("")}</div>
        <textarea id="f-icon" data-field="icon" style="min-height:80px">${esc(A.icon || "")}</textarea>
        <div class="small muted" style="margin-top:12px">Icons inside the app (Material Symbols names, free from Google Fonts):</div>
        <div class="chips">${[...new Set([...(A.icons || []), ...ICS.symbols.map(x => x.sym)])].map(sym => { const on = (A.icons || []).includes(sym); const e = KB.symEmoji[sym] || (KB.iconBank.find(b => b.sym === sym) || {}).e || "◻️"; return `<button class="chip ${on ? "on" : ""}" data-act="toggleIcon" data-val="${attr(sym)}" aria-pressed="${on}">${e} ${esc(sym)}</button>`; }).join("")}</div>
        <details class="adv"><summary>Browse the icon bank (${KB.iconBank.length} icons)</summary><div class="chips">${KB.iconBank.map(b => { const on = (A.icons || []).includes(b.sym); return `<button class="chip ${on ? "on" : ""}" data-act="toggleIcon" data-val="${attr(b.sym)}" title="${attr(b.launch)}">${b.e} ${esc(b.sym)}</button>`; }).join("")}</div>
        <p class="small muted">Tap an icon to add it to your app. Hover or long-press to see its launcher icon idea.</p></details>`;
    } else if (st.type === "target") {
      body += `<div class="chips">${KB.models.map(m => `<button class="chip ${S.model === m.id ? "on" : ""}" data-act="setSetting" data-key="model" data-val="${m.id}">${esc(m.label)}</button>`).join("")}</div>
        <label class="lbl" for="t-fmt">Output format</label><select id="t-fmt" data-set="format">${KB.formats.map(([v, l]) => `<option value="${v}" ${S.format === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>
        <label class="lbl" for="t-tone">Technical depth / tone</label><select id="t-tone" data-set="tone">${KB.tones.map(([v, l]) => `<option value="${v}" ${S.tone === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>
        <label class="lbl" for="t-fw">Prompt framework</label><select id="t-fw" data-set="framework">${KB.frameworks.map(([v, l]) => `<option value="${v}" ${S.framework === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
    }
    const last = i === STEPS.length - 1;
    return `<div class="progress">${prog}<div class="step-meta"><span class="num">Step ${i + 1} of ${STEPS.length}</span><span class="meta-opt"><button class="linkish" data-act="preview">${ic("eye", "sm")} Preview choices</button></span></div><div class="choice-bar">${choices}</div></div>
      <div class="wstep">${body}</div>
      <div class="sticky-actions">${i > 0 ? `<button class="btn" data-act="prevStep">‹ Back</button>` : `<button class="btn" data-go-home>Home</button>`}<button class="btn primary" data-act="nextStep">${last ? "Check & build ›" : "Next ›"}</button></div>`;
  };
  AFTER.wizard = p => {
    const i = D.step, frac = (i + 1) / STEPS.length;
    const pb = $("#pbar"); if (pb) requestAnimationFrame(() => requestAnimationFrame(() => { pb.style.transform = `scaleX(${frac})`; }));
    lastProg = frac;
    const st = STEPS[i];
    if (st.field === "idea") { updateDetected(); updateNameCount(); }
    if (st.type === "length") { drawBudget(); }
    const cb = document.querySelector(".choice-bar .cur"); if (cb) cb.scrollIntoView({ inline: "center", block: "nearest" });
  };
  function updateDetected() {
    const el = $("#detected"); if (!el) return;
    const t = D.a.idea || ""; if (t.trim().length < 4) { el.innerHTML = `${ic("bulb")} Type your idea – the smart engine will detect features and suggest screens.`; return; }
    const pats = Engine.detect(t), arch = Engine.archetype(D.a.archetype) || Engine.archetype(Engine.guessArchetype(t));
    el.innerHTML = `${ic("brain")} Detected: <b>${esc(arch.label)}</b>${pats.length ? " · features: " + pats.slice(0, 3).map(p => esc(p.k[0])).join(", ") : ""}. Smart suggestions are ready in the next steps.`;
  }
  function updateNameCount() { const el = $("#name-count"); if (!el) return; const n = (D.a.appName || "").length; el.textContent = n + " / 30"; el.classList.toggle("bad", n > 30); }
  function drawBudget() {
    const el = $("#budget"); if (!el) return;
    const total = Math.max(Engine.enabledSections(S).length, D.a.sentences);
    const b = Engine.allocate(S, total); const max = Math.max(...Object.values(b), 1);
    if (!el.children.length) el.innerHTML = KB.sections.map(([id, l]) => `<div class="brow ${b[id] ? "" : "off"}" data-id="${id}"><span>${esc(l)}</span><span class="bt"><i style="transform:scaleX(0)"></i></span><span class="num">0</span></div>`).join("");
    KB.sections.forEach(([id]) => { const r = el.querySelector(`[data-id="${id}"]`); const v = b[id] || 0; r.classList.toggle("off", !v); r.querySelector(".num").textContent = v; requestAnimationFrame(() => { r.querySelector("i").style.transform = `scaleX(${v / max})`; }); });
  }

  /* ---------------- review (cleanup + conflicts + score) ---------------- */
  let REV = null;
  const REV_FIELDS = [["appName", "App name"], ["idea", "Idea"], ["users", "For whom"], ["problem", "Problem"], ["wow", "Wow feature"], ["retention", "Comes back because"]];
  VIEWS.review = () => {
    const A = D.a; const conf = Engine.conflicts(A, S); const sc = Engine.score(A, S, { cleaned: true });
    const items = REV ? REV.items : [];
    const pending = items.filter(x => x.status === "pending");
    return `<h2>Check & clean</h2>
      <div class="card"><div class="score">${ring(sc.score)}<div><b>Prompt quality</b><p class="small muted" style="margin:0">${sc.score >= 85 ? "Excellent – ready to build." : sc.score >= 65 ? "Good. A few improvements below." : "Add more detail for a better prompt."}</p></div></div>
        ${sc.tips.length ? `<ul class="tips">${sc.tips.slice(0, 4).map(t => `<li>${esc(t.tip)} <span class="muted">(+${t.pts})</span></li>`).join("")}</ul>` : ""}</div>
      ${conf.map(c => `<div class="card conflict"><div class="t">${ic("warning")} ${esc(c.msg)}</div><div class="btn-row"><button class="btn small" data-act="gostepId" data-id="${c.step}">Fix it</button></div></div>`).join("")}
      <div class="card"><div class="row"><h3 class="grow" style="margin:0">Spelling & clarity</h3><span class="privacy-badge">${REV && REV.online ? "🌐 + online grammar" : "📴 offline rules"}</span></div>
        ${!REV ? `<p class="muted"><span class="spin">◌</span> Checking your answers…</p>` : items.length ? "" : `<p class="muted">✓ No spelling or grammar problems found.</p>`}
        ${items.map((x, k) => `<div class="card" style="margin:10px 0 0" id="rv-${k}"><div class="lab small"><b>${esc(x.label)}</b> ${x.src ? `<span class="muted">· ${esc(x.src)}</span>` : ""}</div>
          ${x.status === "edit" ? `<textarea data-rvedit="${k}">${esc(x.after)}</textarea><div class="btn-row"><button class="btn small primary" data-act="rvSave" data-k="${k}">Save</button></div>` :
          `<div class="diff"><div class="lab">Before</div><div class="b">${x.d.a}</div><div class="lab">After</div><div class="a">${x.d.b}</div></div>
          ${x.notes && x.notes.length ? `<p class="small muted">${esc(x.notes.join(" · "))}</p>` : ""}
          ${x.status === "pending" ? `<div class="btn-row"><button class="btn small primary" data-act="rvAccept" data-k="${k}">Accept</button><button class="btn small" data-act="rvEdit" data-k="${k}">Edit</button><button class="btn small" data-act="rvKeep" data-k="${k}">Keep original</button></div>` : `<p class="small" style="margin:6px 0 0">${x.status === "accepted" ? "✓ Accepted" : "Kept original"}</p>`}`}
        </div>`).join("")}
        ${pending.length > 1 ? `<div class="btn-row"><button class="btn small" data-act="rvAcceptAll">Accept all (${pending.length})</button></div>` : ""}
        ${S.geminiKey ? `<div class="btn-row"><button class="btn small" data-act="rvGemini">✨ Assisted rewrite with Gemini</button></div>` : `<p class="small muted">Tip: add a free Gemini key in Settings for an assisted rewrite.</p>`}
      </div>
      <div class="sticky-actions"><button class="btn" data-act="editAnswers">‹ Edit answers</button><button class="btn primary" data-act="generate">Generate prompt ✨</button></div>`;
  };
  AFTER.review = () => { if (!REV) runCleanup(); animateRings(); };
  async function runCleanup() {
    const A = D.a; const items = []; let usedOnline = false;
    for (const [f, label] of REV_FIELDS) {
      const before = A[f] || ""; if (!before.trim()) continue;
      let t = before, notes = [];
      if (S.onlineGrammar && online()) { try { const r = await langTool(before); if (r.n) { t = r.text; notes.push(r.n + " grammar/spelling fix" + (r.n > 1 ? "es" : "")); } usedOnline = true; } catch (e) { } }
      const c = Engine.clean(t); t = c.after; notes = notes.concat(c.changes.slice(0, 4));
      if (t.trim() !== before.trim()) items.push({ field: f, label, before, after: t, d: Engine.diff(before, t), notes, status: S.autoApply ? "accepted" : "pending" });
    }
    if (S.autoApply) items.forEach(x => { D.a[x.field] = x.after; });
    D.cleaned = true; saveD();
    REV = { items, online: usedOnline };
    if (stack[stack.length - 1].view === "review") { const y = $("#view").scrollTop; render(); $("#view").scrollTop = y; }
  }
  function ring(score) { const C = 2 * Math.PI * 36; return `<div class="ring"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C * (1 - score / 100)}"/></svg><div class="score-num">${score}</div></div>`; }
  function animateRings() { document.querySelectorAll(".ring .fg").forEach(c => requestAnimationFrame(() => requestAnimationFrame(() => { c.style.strokeDashoffset = c.dataset.off; }))); }

  /* ---------------- result ---------------- */
  let RES = null, resTab = "prompt";
  VIEWS.result = p => {
    if (!RES) RES = Engine.build(D.a, S);
    const sc = Engine.score(D.a, S, { cleaned: D.cleaned });
    const fmt = Engine.modelFmt(S);
    const summary = Engine.summary(D.a);
    return `<div class="card"><div class="score">${ring(sc.score)}<div><b>${esc(D.a.appName || "Your app prompt")}</b><div class="stats"><span class="stat">${RES.count} sentences${RES.count !== RES.asked ? ` (asked ${RES.asked})` : ""}</span><span class="stat">${RES.words} words</span><span class="stat">≈ ${RES.tokens} tokens</span><span class="stat">${esc((KB.models.find(m => m.id === S.model) || {}).label)} · ${esc(fmt)}</span></div></div></div></div>
      <div class="btn-row"><button class="btn primary copy-btn" data-act="copyPrompt">${ic("clipboard")} Copy</button><button class="btn" data-act="share">${ic("outbox")} Share</button><button class="btn" data-act="exportSheet">${ic("inbox")} Save</button></div>
      <div class="tabs" role="tablist"><button class="tab ${resTab === "prompt" ? "on" : ""}" data-act="tab" data-t="prompt" role="tab">Compiled prompt</button><button class="tab ${resTab === "sum" ? "on" : ""}" data-act="tab" data-t="sum" role="tab">Choices summary</button></div>
      ${resTab === "prompt" ? `<div id="gen" class="gen-anim" aria-hidden="true">${KB.sections.map(() => "<i></i>").join("")}</div><div id="pbox" class="prompt-box" tabindex="0" aria-label="Generated prompt" hidden></div>`
        : `<div class="card"><table class="sum-table">${summary.map(([k, v]) => `<tr data-act="gostepLabel" data-l="${attr(k)}"><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table><p class="small muted">Tap a row to edit it.</p></div>`}
      <div class="btn-row"><button class="btn primary copy-btn block" data-act="copyPrompt">${ic("clipboard")} Copy prompt</button></div>
      <h3>Finish in a real AI</h3><p class="small muted">Copies the prompt and opens the AI. Paste it if the box is empty.</p>
      <div class="ai-row"><button class="btn" data-act="openAI" data-ai="gemini">${ic("robot")} Gemini</button><button class="btn" data-act="openAI" data-ai="chatgpt">${ic("chat")} ChatGPT</button><button class="btn" data-act="openAI" data-ai="claude">${ic("sparkles")} Claude</button></div>
      ${S.geminiKey ? `<div class="btn-row"><button class="btn" data-act="aiPolish">✨ Ask Gemini to review this prompt</button></div>` : ""}
      <div class="card" style="margin-top:16px"><label class="lbl" for="q-len" style="margin-top:0">Change length: <span id="q-len-v" class="num">${D.a.sentences}</span> sentences</label><input id="q-len" type="range" min="${Engine.enabledSections(S).length}" max="60" value="${D.a.sentences}">
        <div class="btn-row"><button class="btn small" data-act="editAnswers">${ic("pencil")} Edit answers</button><button class="btn small" data-go="name">${ic("search")} Check app name</button><button class="btn small" data-act="newPrompt">${ic("sparkles")} New prompt</button></div></div>`;
  };
  AFTER.result = p => {
    animateRings();
    if (resTab !== "prompt") return;
    const box = $("#pbox"), gen = $("#gen"); const text = RES.text;
    const show = () => { gen.remove(); box.hidden = false; if (reduced() || p.instant) { box.textContent = text; return; } box.classList.add("typing"); let n = 0; const step = Math.max(40, Math.ceil(text.length / 45)); const t = setInterval(() => { n += step; box.textContent = text.slice(0, n); if (n >= text.length) { clearInterval(t); box.classList.remove("typing"); } }, 16); box.addEventListener("click", () => { clearInterval(t); box.textContent = text; box.classList.remove("typing"); }, { once: true }); };
    if (reduced() || p.instant) { show(); return; }
    const dots = gen.querySelectorAll("i"); let k = 0; const t = setInterval(() => { if (dots[k]) dots[k].classList.add("lit"); k++; if (k > dots.length) { clearInterval(t); show(); } }, 45);
    p.instant = true;
  };
  function saveToHistory() {
    const title = D.a.appName || (D.a.idea || "Untitled").slice(0, 50);
    const item = { id: D.hid || uid(), ts: Date.now(), title, prompt: RES.text, a: JSON.parse(JSON.stringify(D.a)), model: S.model, score: Engine.score(D.a, S, { cleaned: D.cleaned }).score, pin: false, tags: [(Engine.archetype(D.a.archetype) || {}).label || "App"] };
    const ix = H.findIndex(h => h.id === item.id);
    if (ix >= 0) { item.pin = H[ix].pin; H.splice(ix, 1); }
    H.unshift(item); D.hid = item.id; saveD(); saveH();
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
      <div class="btn-row"><button class="btn primary" data-act="nameFind">🔎 Find 5 similar names</button>${D.a.appName && D.a.appName !== n ? `<button class="btn" data-act="nameFromDraft">Use draft name</button>` : ""}</div>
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
  let hq = "";
  VIEWS.history = () => {
    const list = H.filter(h => !hq || (h.title + " " + (h.tags || []).join(" ") + " " + h.prompt).toLowerCase().includes(hq.toLowerCase())).sort((a, b) => (b.pin - a.pin) || b.ts - a.ts);
    const grid = S.savedView === "grid";
    const archIc = h => ARCH_IC[(h.a && h.a.archetype) || Engine.guessArchetype((h.a && h.a.idea) || "")] || "sparkles";
    return `<div class="row"><input id="hq" class="grow" type="search" placeholder="Search saved prompts" value="${attr(hq)}">
        <div class="seg" style="flex:0 0 auto" role="group" aria-label="View"><button class="${!grid ? "on" : ""}" data-act="savedView" data-v="list" aria-label="List view">${ic("list", "sm")}</button><button class="${grid ? "on" : ""}" data-act="savedView" data-v="grid" aria-label="Grid view">${ic("grid", "sm")}</button></div></div>
      <div class="btn-row"><button class="btn small" data-act="exportAll">${ic("inbox")} Export backup</button><button class="btn small" data-act="importAll">${ic("outbox")} Import backup</button></div>
      ${!list.length ? `<div class="empty">No saved prompts${hq ? " match your search" : " yet"}.<br><br><button class="btn primary" data-act="newPrompt">${ic("sparkles")} Create your first prompt</button></div>`
      : grid ? `<div class="saved-grid">${list.map((h, k) => `<div class="s-card flip" style="animation-delay:${k * 30}ms"><button class="s-open" data-act="hOpen" data-id="${h.id}">${ic(archIc(h), "ti3d")}<b>${h.pin ? "📌 " : ""}${esc(h.title)}</b><span class="d">${new Date(h.ts).toLocaleDateString()} · ${h.score || "–"}</span></button>
          <div class="s-act"><button class="icon-btn" data-act="hCopy" data-id="${h.id}" aria-label="Copy">${ic("clipboard", "sm")}</button><button class="icon-btn" data-act="hPin" data-id="${h.id}" aria-label="${h.pin ? "Unpin" : "Pin"}">${ic("pin", "sm")}</button><button class="icon-btn" data-act="hDel" data-id="${h.id}" aria-label="Delete">${ic("trash", "sm")}</button></div></div>`).join("")}</div>`
      : list.map(h => `<div class="card h-item">${ic(archIc(h), "ti3d")}<div class="grow"><div class="t">${h.pin ? "📌 " : ""}${esc(h.title)}</div><div class="d">${fmtDate(h.ts)} · ${esc((h.tags || []).join(", "))} · score ${h.score || "–"}</div>
        <div class="btn-row"><button class="btn small primary" data-act="hOpen" data-id="${h.id}">Open</button><button class="btn small" data-act="hCopy" data-id="${h.id}">Copy</button><button class="btn small" data-act="hPin" data-id="${h.id}">${h.pin ? "Unpin" : "Pin"}</button><button class="btn small" data-act="hDel" data-id="${h.id}">Delete</button></div></div></div>`).join("")}`;
  };

  /* ---------------- settings ---------------- */
  const sel = (key, opts, val) => `<select data-set="${key}">${opts.map(([v, l]) => `<option value="${v}" ${String(val) === String(v) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  const sw = (key, label, val, hint) => `<label class="switch"><span>${esc(label)}${hint ? `<br><span class="small muted">${esc(hint)}</span>` : ""}</span><input type="checkbox" data-set="${key}" ${val ? "checked" : ""}></label>`;
  const row = (label, control) => `<div class="switch"><span>${esc(label)}</span>${control}</div>`;
  VIEWS.settings = () => {
    const allOn = KB.sections.every(([id]) => S.sections[id] !== false);
    return `<div class="card"><h3>Prompt output</h3>
        ${row("Default sentences", `<input type="number" data-set="sentences" min="14" max="100" value="${S.sentences}" style="width:96px">`)}
        ${row("Target AI", sel("model", KB.models.map(m => [m.id, m.label]), S.model))}
        ${row("Output format", sel("format", KB.formats, S.format))}
        ${row("Tone / depth", sel("tone", KB.tones, S.tone))}
        ${row("Framework", sel("framework", KB.frameworks, S.framework))}
        ${sw("roleLine", "Include role line", S.roleLine, "'You are an expert…' at the top")}
        ${sw("selfCheck", "Add self-check line", S.selfCheck, "'Check every section before answering'")}
      </div>
      <div class="card"><h3>Cleanup & checks</h3>
        ${sw("onlineGrammar", "Online grammar check", S.onlineGrammar, "Uses the free LanguageTool service when online")}
        ${sw("autoApply", "Auto-apply safe fixes", S.autoApply, "Skip the Accept / Keep step")}
      </div>
      <div class="card"><h3>Gemini (optional)</h3><p class="small muted">A free key from Google AI Studio (aistudio.google.com) adds assisted rewrite, smarter coach answers and automatic Google Play name checks. The key is stored only on this phone.</p>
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
      <details class="adv card"><summary>Advanced settings</summary>
        <h3>14 prompt sections</h3>${sw("__allSections", "Lock all 14 sections ON", allOn)}
        ${KB.sections.map(([id, l]) => sw("sections." + id, l, S.sections[id] !== false)).join("")}
        <h3 style="margin-top:16px">Future app defaults</h3>
        ${row("Platform", sel("pwa.platform", [["android", "Android-first PWA"], ["cross", "Android + iOS PWA"], ["responsive", "Responsive website + PWA"]], S.pwa.platform))}
        ${row("Caching", sel("pwa.cache", [["cache", "Offline-first (cache-first)"], ["network", "Network-first"], ["swr", "Stale-while-revalidate"]], S.pwa.cache))}
        ${row("Touch targets", sel("pwa.touch", [["48", "48 × 48 px (Android)"], ["44", "44 × 44 px (compact)"]], S.pwa.touch))}
        ${row("Orientation", sel("pwa.orientation", [["portrait", "Portrait first"], ["adaptive", "Portrait & landscape"]], S.pwa.orientation))}
        <h3 style="margin-top:16px">Generator</h3>
        ${sw("autoCopy", "Auto-copy prompt after generating", S.autoCopy)}
        ${sw("focusLock", "Focus mode in the wizard", S.focusLock, "Hides the choices bar")}
        ${sw("contrast", "High contrast", S.contrast)}
        ${row("Card style", sel("card", [["soft", "Soft shadows"], ["flat", "Flat borders"]], S.card))}
        ${row("Progress style", sel("progress", [["bar", "Bar"], ["dots", "Dots"], ["numeric", "Numbers only"]], S.progress))}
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
  function startWizard(a) { D = { a: a || newAnswers(), step: 0, cleaned: false, hid: null }; REV = null; RES = null; saveD(); go("wizard", { step: 0 }); }
  function toStep(i) { stack[stack.length - 1].view === "wizard" ? go("wizard", { step: i }, { replace: true }) : go("wizard", { step: i }); }
  const ACT = {
    newPrompt: () => { if (D.a.idea && D.a.idea.trim() && !confirm("Start a new prompt? Your current draft will be replaced (saved prompts stay in History).")) return; startWizard(); },
    continue: () => go("wizard", { step: D.step || 0 }),
    surpriseStart: () => { const a = newAnswers(); a.idea = KB.surprise[Math.floor(Math.random() * KB.surprise.length)]; a.archetype = Engine.guessArchetype(a.idea); startWizard(a); D.step = 1; go("wizard", { step: 1 }, { replace: true }); },
    surprise: () => { D.a.idea = KB.surprise[Math.floor(Math.random() * KB.surprise.length)]; saveD(); const t = $("#f-idea"); t.value = D.a.idea; updateDetected(); vib(); },
    openSample: el => { const s = KB.samples[+el.dataset.i]; D = { a: Object.assign(newAnswers(), JSON.parse(JSON.stringify(s.a)), { appName: s.title, sentences: S.sentences }), step: STEPS.length - 1, cleaned: true, hid: null }; saveD(); RES = null; REV = null; resTab = "prompt"; RES = Engine.build(D.a, S); saveToHistory(); go("result", {}); },
    pickArch: el => { const a = Engine.archetype(el.dataset.id); const A = D.a; A.archetype = a.id;
      if (!A.online.length) { A.online = a.online.length ? a.online.slice() : ["None – fully offline"]; }
      saveD(); vib(); toast(a.label + " – smart suggestions will be ready in every step"); go("wizard", { step: 1 }); },
    setField: el => { const f = el.dataset.field; D.a[f] = el.dataset.val; saveD(); const t = $("#f-" + f); if (t) { t.value = D.a[f]; t.focus(); } vib(); },
    cleanField: el => { const f = el.dataset.field; const c = Engine.clean(D.a[f]); D.a[f] = c.after; saveD(); const t = $("#f-" + f); if (t) t.value = c.after; toast(c.changes.length ? "Fixed: " + c.changes.slice(0, 3).join(", ") : "Looks good ✓"); },
    rmScreen: el => { D.a.screens.splice(+el.dataset.i, 1); saveD(); rerender(); },
    addScreen: el => { if (!D.a.screens.includes(el.dataset.val)) D.a.screens.push(el.dataset.val); saveD(); rerender(); vib(); },
    addScreenInput: () => { const v = ($("#add-screen").value || "").trim(); if (!v) return; const nice = v.charAt(0).toUpperCase() + v.slice(1); if (!D.a.screens.includes(nice)) D.a.screens.push(nice); saveD(); rerender(); },
    toggleMulti: el => { const f = el.dataset.field, v = el.dataset.val; const arr = D.a[f] || (D.a[f] = []);
      const ix = arr.indexOf(v); if (ix >= 0) arr.splice(ix, 1); else { arr.push(v); if (f === "online") { if (v === "None – fully offline") D.a.online = [v]; else D.a.online = D.a.online.filter(x => x !== "None – fully offline"); } }
      saveD(); vib(); rerender(); },
    toggleIcon: el => { const v = el.dataset.val; const arr = D.a.icons || (D.a.icons = []); const ix = arr.indexOf(v); if (ix >= 0) arr.splice(ix, 1); else arr.push(v); saveD(); vib(); rerender(); },
    addMulti: el => { const f = el.dataset.field; const v = ($("#add-multi").value || "").trim(); if (!v) return; (D.a[f] = D.a[f] || []).push(v); saveD(); rerender(); },
    setSent: el => { D.a.sentences = +el.dataset.n; saveD(); rerender(); },
    setSetting: el => { S[el.dataset.key] = el.dataset.val; saveS(); vib(); rerender(); },
    gostep: el => toStep(+el.dataset.i),
    gostepId: el => { const i = STEPS.findIndex(s => s.id === el.dataset.id); go("wizard", { step: Math.max(0, i) }); },
    gostepLabel: el => { const map = { "App type": "start", "App name": "idea", "Idea": "idea", "For whom": "users", "Problem": "problem", "Wow feature": "wow", "Comes back because": "retention", "Screens": "screens", "Online extras": "online", "Hard rules": "rules", "App settings": "settings", "App icon": "icon", "In-app icons": "icon", "Sentences": "length" }; const i = STEPS.findIndex(s => s.id === map[el.dataset.l]); go("wizard", { step: Math.max(0, i) }); },
    prevStep: () => { const prev = stack[stack.length - 2]; if (prev && prev.view === "wizard" && prev.params.step === D.step - 1) history.back(); else toStep(D.step - 1); },
    nextStep: () => {
      const st = STEPS[D.step];
      if (st.field === "idea" && (D.a.idea || "").trim().length < 8) { toast("Please describe your idea first (or tap Surprise me)"); const t = $("#f-idea"); if (t) t.focus(); return; }
      if (D.step >= STEPS.length - 1) { REV = null; RES = null; go("review", {}); return; }
      go("wizard", { step: D.step + 1 });
    },
    preview: () => openSheet("Your choices", `<table class="sum-table">${Engine.summary(D.a).map(([k, v]) => `<tr data-act="sheetGo" data-l="${attr(k)}"><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table><p class="small muted">Tap a row to jump to it.</p>`),
    sheetGo: el => { closeSheet(); setTimeout(() => ACT.gostepLabel(el), 300); },
    editAnswers: () => go("wizard", { step: 1 }),
    rvAccept: el => { const x = REV.items[+el.dataset.k]; D.a[x.field] = x.after; x.status = "accepted"; saveD(); vib(); rerender(true); },
    rvKeep: el => { const x = REV.items[+el.dataset.k]; D.a[x.field] = x.before; x.status = "kept"; saveD(); rerender(true); },
    rvEdit: el => { REV.items[+el.dataset.k].status = "edit"; rerender(true); },
    rvSave: el => { const k = +el.dataset.k, x = REV.items[k]; const v = document.querySelector(`[data-rvedit="${k}"]`).value; x.after = v; D.a[x.field] = v; x.d = Engine.diff(x.before, v); x.status = "accepted"; saveD(); rerender(true); },
    rvAcceptAll: () => { REV.items.forEach(x => { if (x.status === "pending") { D.a[x.field] = x.after; x.status = "accepted"; } }); saveD(); rerender(true); },
    rvGemini: async el => {
      el.disabled = true; el.innerHTML = `<span class="spin">◌</span> Rewriting…`;
      try {
        const fields = {}; REV_FIELDS.forEach(([f]) => { if (D.a[f]) fields[f] = D.a[f]; });
        const t = await gemini(`Rewrite these answers about an app idea into clear, correct, specific English. Keep the user's meaning and keep them short. Do not invent new features. List any assumptions you made.\nReturn JSON: {"fields":{...same keys...},"assumptions":["..."]}\nAnswers: ${JSON.stringify(fields)}`, { json: true });
        const j = parseJSON(t); if (!j || !j.fields) throw new Error("No rewrite returned");
        Object.keys(j.fields).forEach(f => { const lab = (REV_FIELDS.find(r => r[0] === f) || [f, f])[1]; const before = D.a[f] || ""; const after = String(j.fields[f] || "").trim(); if (after && after !== before) { REV.items = REV.items.filter(x => x.field !== f); REV.items.push({ field: f, label: lab, before, after, d: Engine.diff(before, after), notes: [], src: "Gemini", status: "pending" }); } });
        if (j.assumptions && j.assumptions.length) REV.items.push({ field: "_", label: "Assumptions made by Gemini", before: "", after: "", d: { a: "–", b: esc(j.assumptions.join(" · ")) }, notes: [], src: "Gemini", status: "kept" });
        rerender(true); toast("Gemini suggestions ready – accept or keep each one");
      } catch (e) { toast(e.message); el.disabled = false; el.textContent = "✨ Assisted rewrite with Gemini"; }
    },
    generate: () => { RES = Engine.build(D.a, S); resTab = "prompt"; saveToHistory(); go("result", {}); if (S.autoCopy) copy(RES.text).then(ok => ok && toast("Prompt copied!")); },
    tab: el => { resTab = el.dataset.t; const p = stack[stack.length - 1].params; p.instant = true; rerender(); },
    copyPrompt: async el => { const ok = await copy(RES.text); if (!ok) { toast("Copy failed – select the text and copy"); return; } vib(25); toast("Copied!"); document.querySelectorAll(".copy-btn").forEach(b => { const old = b.dataset.old || b.innerHTML; b.dataset.old = old; b.innerHTML = "✓ Copied"; b.classList.add("copied"); setTimeout(() => { b.innerHTML = old; b.classList.remove("copied"); }, 2000); }); },
    share: async () => { const title = D.a.appName || "App prompt"; if (navigator.share) { try { await navigator.share({ title, text: RES.text }); } catch (e) { } } else { await copy(RES.text); toast("Sharing isn't available here – prompt copied instead"); } },
    exportSheet: () => openSheet("Save / export", `<div class="menu-list">
        <button data-act="dl" data-k="txt"><span class="mi">📄</span>Prompt as .txt</button>
        <button data-act="dl" data-k="md"><span class="mi">📝</span>Prompt as Markdown (.md)</button>
        <button data-act="dl" data-k="json"><span class="mi">🧾</span>Bundle: prompt + answers + settings (.json)</button>
      </div><p class="small muted">Every prompt is also kept automatically in Saved Prompts.</p>`),
    dl: el => { const k = el.dataset.k, base = fileSafe(D.a.appName || D.a.idea);
      if (k === "txt") download(base + "-prompt.txt", RES.text);
      if (k === "md") download(base + "-prompt.md", `# ${D.a.appName || "App prompt"}\n\n` + RES.text, "text/markdown");
      if (k === "json") download(base + "-bundle.json", JSON.stringify({ app: "PWA App Idea to Prompt Builder", version: VERSION, created: new Date().toISOString(), answers: D.a, settings: { model: S.model, format: S.format, tone: S.tone, framework: S.framework, sections: S.sections, pwa: S.pwa }, prompt: RES.text }, null, 2), "application/json");
      closeSheet(); toast("Saved to Downloads"); },
    openAI: async el => { const ai = el.dataset.ai; await copy(RES.text); const enc = encodeURIComponent(RES.text); const short = enc.length < 7000;
      const url = ai === "gemini" ? "https://gemini.google.com/app" : ai === "chatgpt" ? (short ? "https://chatgpt.com/?q=" + enc : "https://chatgpt.com/") : (short ? "https://claude.ai/new?q=" + enc : "https://claude.ai/new");
      toast(ai === "gemini" || !short ? "Prompt copied – paste it in the chat box" : "Prompt copied and opened"); vib(); window.open(url, "_blank", "noopener"); },
    aiPolish: async el => { el.disabled = true; el.innerHTML = `<span class="spin">◌</span> Gemini is reviewing…`;
      try { const t = await gemini("Review this AI prompt for building an Android PWA. List up to 5 short, concrete improvements (missing details, unclear rules, risks). Do not rewrite the whole prompt.\n\n" + RES.text);
        openSheet("Gemini review", `<div class="prose" style="white-space:pre-wrap">${esc(t)}</div><div class="btn-row"><button class="btn" data-act="copyText" data-t="${attr(t)}">📋 Copy review</button></div>`);
      } catch (e) { toast(e.message); } el.disabled = false; el.textContent = "✨ Ask Gemini to review this prompt"; },
    copyText: async el => { await copy(el.dataset.t); toast("Copied!"); },
    ask: el => ask(el.dataset.q),
    askInput: () => { const i = $("#chat-in"); const q = i.value; i.value = ""; ask(q); },
    clearChat: () => { CHAT = []; LS.set("pg.chat", CHAT); rerender(); },
    saveBank: el => { const m = CHAT[+el.dataset.k]; let q = ""; for (let k = +el.dataset.k - 1; k >= 0; k--) if (CHAT[k].me) { q = CHAT[k].t; break; } BANK.push({ q: q.toLowerCase(), a: m.t, src: m.src, ts: Date.now() }); LS.set("pg.bank", BANK); m.canSave = false; LS.set("pg.chat", CHAT); toast("Added to your bank – it now works offline"); rerender(true); },
    nameFind: () => { const n = ($("#nm").value || "").trim(); if (!n) { toast("Type an app name first"); return; } NAME.name = n; NAME.cards = [{ name: n }, ...Engine.nameVariants(n, 5).map(v => ({ name: v }))]; saveName(); vib(); rerender(); if (NAME.cards.length < 6) toast("Only " + (NAME.cards.length - 1) + " variants found – try a 2–3 word name"); },
    nameFromDraft: () => { $("#nm").value = D.a.appName; ACT.nameFind(); },
    nameRate: el => { const c = NAME.cards[+el.dataset.k]; c.rate = c.rate === el.dataset.r ? "" : el.dataset.r; saveName(); vib(); rerender(true); },
    nameGemini: () => nameGemini(),
    nameUse: el => { const n = el.dataset.n; D.a.appName = n; const parts = NAME.cards.map(c => `${c.name} (${c.rate || c.crowd || "not checked"}${c.apps ? ", " + c.apps.length + " similar apps" : ""})`); D.a.research = `Name research on Google Play: chosen name ${n}; compared ${parts.join("; ")}`; saveD(); RES = null; toast("Name and research added to your prompt"); vib(); },
    nameClear: () => { NAME = { name: "", cards: [] }; saveName(); rerender(); },
    savedView: el => { S.savedView = el.dataset.v; saveS(); vib(); rerender(); },
    hOpen: el => { const h = H.find(x => x.id === el.dataset.id); if (!h) return; D = { a: Object.assign(newAnswers(), h.a), step: STEPS.length - 1, cleaned: true, hid: h.id }; saveD(); RES = { text: h.prompt, count: Engine.countSentences(h.prompt), asked: h.a.sentences, words: h.prompt.split(/\s+/).length, tokens: Math.ceil(h.prompt.length / 4) }; resTab = "prompt"; go("result", { instant: true }); },
    hCopy: async el => { const h = H.find(x => x.id === el.dataset.id); if (h && await copy(h.prompt)) { toast("Copied!"); vib(); } },
    hPin: el => { const h = H.find(x => x.id === el.dataset.id); h.pin = !h.pin; saveH(); rerender(true); },
    hDel: el => { if (!confirm("Delete this saved prompt?")) return; H = H.filter(x => x.id !== el.dataset.id); saveH(); rerender(true); },
    exportAll: () => download("idea-to-prompt-backup-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify({ app: "PWA App Idea to Prompt Builder", version: VERSION, history: H, bank: BANK, settings: Object.assign({}, S, { geminiKey: "" }), name: NAME }, null, 2), "application/json"),
    importAll: () => { const i = document.createElement("input"); i.type = "file"; i.accept = "application/json,.json"; i.onchange = () => { const f = i.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); if (!j.history) throw 0; const ids = new Set(H.map(h => h.id)); H = [...H, ...j.history.filter(h => !ids.has(h.id))]; BANK = [...BANK, ...(j.bank || [])]; LS.set("pg.bank", BANK); saveH(); toast("Imported " + j.history.length + " prompts"); rerender(); } catch (e) { toast("This is not a valid backup file"); } }; r.readAsText(f); }; i.click(); },
    keySave: async () => { S.geminiKey = ($("#gkey").value || "").trim(); saveS(); const st = $("#key-status"); if (!S.geminiKey) { st.textContent = "No key saved."; return; } st.innerHTML = `<span class="spin">◌</span> Testing key…`; try { const m = await testKey(); st.textContent = "✓ Key works. Model: " + m; toast("Gemini key saved"); } catch (e) { st.textContent = "⚠ " + e.message; } },
    keyDel: () => { S.geminiKey = ""; saveS(); rerender(); toast("Key removed"); },
    checkUpdate: async () => { const ico = $("#upd-ico"); ico.classList.add("spin"); try { const r = await navigator.serviceWorker.getRegistration(); if (r) { await r.update(); setTimeout(() => { ico.classList.remove("spin"); if (!r.waiting && !r.installing) toast("You have the latest version"); }, 1200); } else { ico.classList.remove("spin"); toast("Updates work when the app is opened from its website"); } } catch (e) { ico.classList.remove("spin"); toast("Could not check now"); } },
    forceReload: async () => { if (!confirm("Clear the app cache and reload? Your saved prompts stay.")) return; try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); const r = await navigator.serviceWorker.getRegistration(); if (r) await r.unregister(); } catch (e) { } location.reload(); },
    resetSettings: () => { if (!confirm("Reset all settings to default? Saved prompts stay.")) return; const key = S.geminiKey; S = merge(DEF, {}); S.geminiKey = key; saveS(); applyTheme(); rerender(); toast("Settings reset"); },
    clearHistory: () => { if (!confirm("Delete ALL saved prompts? This cannot be undone.")) return; H = []; saveH(); toast("Saved prompts cleared"); rerender(); },
    factory: () => { if (!confirm("Full factory reset: delete settings, drafts, history, chat and your Gemini key? This cannot be undone.")) return; Object.keys(localStorage).filter(k => k.startsWith("pg.")).forEach(k => localStorage.removeItem(k)); location.reload(); },
    menu: () => openSheet("Menu", `<div class="menu-list">
        <button data-act="m" data-v="home">${ic("home", "mi3d")}Home</button>
        <button data-act="m" data-v="new">${ic("sparkles", "mi3d")}New prompt</button>
        <button data-act="m" data-v="samples">${ic("books", "mi3d")}Sample projects</button>
        <button data-act="m" data-v="name">${ic("search", "mi3d")}Name & Market Check</button>
        <button data-act="m" data-v="coach">${ic("chat", "mi3d")}Prompt Coach</button>
        <button data-act="m" data-v="history">${ic("saved", "mi3d")}Saved Prompts</button>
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
  function rerender(keepScroll) { const y = $("#view").scrollTop; const cur = stack[stack.length - 1]; if (cur.view === "result" || cur.view === "wizard") cur.params.instant = true; dir = 0; render(); if (keepScroll !== false) $("#view").scrollTop = y; }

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
    if (v === "new") { if (["wizard", "review", "result"].includes(cur)) return; if (D.a.idea && D.a.idea.trim()) go("wizard", { step: D.step || 0 }, { root: true }); else startWizard(); return; }
    if (cur === v) return; go(v, {}, { root: true });
  }));
  $("#menu-btn").addEventListener("click", () => ACT.menu());
  $("#sheet-close").addEventListener("click", () => closeSheet());
  $("#sheet-backdrop").addEventListener("click", () => closeSheet());
  document.addEventListener("input", e => {
    const t = e.target;
    if (t.dataset.field) { D.a[t.dataset.field] = t.value; saveD(); RES = null; if (t.dataset.field === "idea") updateDetected(); if (t.dataset.field === "appName") updateNameCount(); return; }
    if (t.id === "f-sent" || t.id === "f-sent-n") { const v = Math.max(Engine.enabledSections(S).length, Math.min(100, +t.value || 0)); D.a.sentences = v; saveD(); RES = null; const o = t.id === "f-sent" ? $("#f-sent-n") : $("#f-sent"); if (o) o.value = v; document.querySelectorAll('[data-act="setSent"]').forEach(c => c.classList.toggle("on", +c.dataset.n === v)); drawBudget(); return; }
    if (t.id === "q-len") { $("#q-len-v").textContent = t.value; return; }
    if (t.id === "nm") { const n = t.value.length; const c = $("#nm-count"); c.textContent = n + " / 30"; c.classList.toggle("bad", n > 30); $("#nm-notes").innerHTML = t.value.trim() ? Engine.nameNotes(t.value).map(x => `<div class="note ${x.bad ? "bad" : ""}">${x.bad ? "⚠" : "✓"} ${esc(x.t)}</div>`).join("") : ""; return; }
    if (t.id === "hq") { hq = t.value; const pos = t.selectionStart; rerender(); const n = $("#hq"); n.focus(); n.setSelectionRange(pos, pos); return; }
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "q-len") { D.a.sentences = +t.value; saveD(); RES = Engine.build(D.a, S); saveToHistory(); stack[stack.length - 1].params.instant = true; rerender(); toast(RES.count + " sentences"); return; }
    if (t.dataset.set) {
      const key = t.dataset.set; let v = t.type === "checkbox" ? t.checked : t.value;
      if (key === "__allSections") { KB.sections.forEach(([id]) => S.sections[id] = v ? true : (id === "screens" || id === "what")); }
      else if (key.includes(".")) { const [a, b] = key.split("."); S[a] = S[a] || {}; S[a][b] = v; }
      else { if (key === "sentences") v = Math.max(14, Math.min(100, +v || 22)); S[key] = v; }
      if (key.startsWith("sections") || key === "__allSections") { const min = Engine.enabledSections(S).length; if (min < 1) { S.sections.what = true; } }
      saveS(); applyTheme(); RES = null; vib();
      const cur = stack[stack.length - 1].view; if (cur === "settings" && (key.startsWith("sections") || key === "__allSections")) rerender();
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.id === "chat-in") { e.preventDefault(); ACT.askInput(); }
    if (e.key === "Enter" && e.target.id === "add-screen") { e.preventDefault(); ACT.addScreenInput(); }
    if (e.key === "Enter" && e.target.id === "add-multi") { e.preventDefault(); ACT.addMulti(document.querySelector('[data-act="addMulti"]')); }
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
  window.__pg = { Engine, S: () => S, D: () => D, H: () => H, go, ACT };
})();
