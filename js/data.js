/* =========================================================
   PWA App Idea to Prompt Builder – knowledge bank (offline brain)
   ========================================================= */
window.KB = {};

/* ---------- 1. App archetypes (one-tap starters) ---------- */
KB.archetypes = [
  { id: "utility", icon: "🧰", label: "Utility tool",
    idea: "A simple tool that does one job fast, like a converter or calculator",
    users: "busy adults who want a quick answer on their phone",
    problem: "the built-in tools are hidden, slow, or full of ads",
    screens: ["Home", "Result", "History", "Settings", "About"],
    smart: "remembers the last inputs and suggests the most used options first",
    wow: "the answer appears instantly while typing, with no button press",
    retention: "it becomes the fastest way to do a daily task",
    online: [], difficulty: "Beginner" },
  { id: "tracker", icon: "📈", label: "Tracker",
    idea: "An app that tracks a daily habit or number and shows progress",
    users: "people who want to build a better routine",
    problem: "they forget to log and lose motivation without visible progress",
    screens: ["Today", "Add entry", "History", "Statistics", "Settings"],
    smart: "calculates streaks and weekly averages and spots the best time of day",
    wow: "a growing visual streak that reacts with a small celebration",
    retention: "a gentle daily reminder and a streak they do not want to break",
    online: ["Backup and restore file"], difficulty: "Beginner" },
  { id: "game", icon: "🎮", label: "Casual game",
    idea: "A short-session casual game that is easy to learn and hard to master",
    users: "people who want a 2 to 5 minute break",
    problem: "most mobile games are full of ads, timers and pay-to-win tricks",
    screens: ["Start", "Game", "Pause", "Game over", "High scores", "Settings"],
    smart: "difficulty rises smoothly based on the player's skill",
    wow: "satisfying touch controls with crisp sound and haptic feedback",
    retention: "a personal best score and a daily challenge",
    online: [], difficulty: "Intermediate" },
  { id: "learning", icon: "🎓", label: "Learning / quiz",
    idea: "A learning app with short lessons and quizzes",
    users: "students and adults learning in short daily sessions",
    problem: "learning materials are long and boring on a phone",
    screens: ["Home", "Lesson", "Quiz", "Results", "Progress", "Settings"],
    smart: "spaced repetition shows weak items more often",
    wow: "instant explanations for every wrong answer",
    retention: "a daily 5-minute goal and visible mastery levels",
    online: ["Downloadable content packs"], difficulty: "Intermediate" },
  { id: "directory", icon: "🗂️", label: "Directory / catalog",
    idea: "A searchable catalog of items with filters and favorites",
    users: "people looking for the right item quickly",
    problem: "information is scattered across many websites",
    screens: ["Browse", "Search", "Item detail", "Favorites", "Settings"],
    smart: "search understands typos and similar words",
    wow: "filters that update results instantly as you tap",
    retention: "favorites and new items added every month",
    online: ["Live data updates file"], difficulty: "Beginner" },
  { id: "planner", icon: "🗓️", label: "Planner / productivity",
    idea: "A planner that turns goals into small daily tasks",
    users: "people who feel overwhelmed by big goals",
    problem: "to-do apps are cluttered and do not help with priorities",
    screens: ["Today", "Plan", "Add task", "Calendar", "Review", "Settings"],
    smart: "suggests what to do next based on deadline and effort",
    wow: "one-tap plan that breaks a goal into steps",
    retention: "a calm morning plan and an evening review",
    online: ["Calendar export"], difficulty: "Intermediate" },
  { id: "business", icon: "💼", label: "Small-business tool",
    idea: "A tool that helps a small seller price, plan or track work",
    users: "small online sellers and makers",
    problem: "spreadsheets are hard to use on a phone",
    screens: ["Dashboard", "New item", "Calculator", "Saved items", "Report", "Settings"],
    smart: "calculates prices, costs and profit automatically",
    wow: "a one-tap report that can be shared as a PDF",
    retention: "every new product or order starts in the app",
    online: ["Share via email and messaging apps"], difficulty: "Intermediate" },
  { id: "wellbeing", icon: "🌿", label: "Wellbeing / calm",
    idea: "A calm app for breathing, focus or relaxation",
    users: "stressed people who want a quick reset",
    problem: "most wellbeing apps push subscriptions and long sessions",
    screens: ["Home", "Session", "Timer", "Journal", "Settings"],
    smart: "suggests a session length based on available time",
    wow: "a soft animated guide that breathes with the user",
    retention: "a short daily ritual with a gentle reminder",
    online: [], difficulty: "Beginner" }
];

/* ---------- 2. Feature patterns (detected from the idea text) ---------- */
/* k = keywords, s = extra screens, c = smart core, w = wow, r = retention, o = online extra, t = settings */
KB.patterns = [
  { k: ["water", "hydrat", "drink"], s: ["Today", "Reminders"], c: "calculates a daily water goal from body weight and weather", w: "a glass that fills with a gentle wave animation", r: "smart reminders that stop when the goal is reached", t: ["Daily goal", "Reminder interval", "Cup size"] },
  { k: ["habit", "routine", "streak"], s: ["Today", "Habits", "Statistics"], c: "counts streaks and finds the days when habits break", w: "a streak flame that grows every day", r: "streaks and a weekly review", t: ["Reminder time", "Week start day"] },
  { k: ["budget", "expense", "money", "spend"], s: ["Dashboard", "Add expense", "Categories", "Reports"], c: "groups spending by category and warns before the budget runs out", w: "a one-tap 'Can I afford it?' check", r: "a monthly summary and budget alerts", t: ["Currency", "Monthly budget", "Categories"] },
  { k: ["split", "share bill", "group expense"], s: ["Groups", "Add expense", "Balances"], c: "calculates who owes whom with the fewest payments", w: "settle-up plan in one tap", r: "every trip or dinner starts a new group", t: ["Currency", "Rounding"] },
  { k: ["recipe", "cook", "meal", "food"], s: ["Recipes", "Recipe detail", "Shopping list", "Meal plan"], c: "scales ingredients by servings and builds a shopping list", w: "cooking mode with big steps and timers", r: "a weekly meal plan", t: ["Units (metric or imperial)", "Diet filters"] },
  { k: ["workout", "fitness", "gym", "exercise", "training"], s: ["Workouts", "Active workout", "History", "Progress"], c: "suggests weights and rest times from past sessions", w: "a big rest timer with voice countdown", r: "personal records and weekly goals", t: ["Units", "Rest time", "Sounds"] },
  { k: ["quiz", "trivia", "test"], s: ["Categories", "Quiz", "Results", "Review mistakes"], c: "picks questions the user got wrong before", w: "instant explanation after every answer", r: "a daily quiz and a best score", t: ["Questions per round", "Timer on or off"] },
  { k: ["flashcard", "vocabulary", "language", "learn words"], s: ["Decks", "Study", "Add card", "Progress"], c: "spaced repetition schedules each card", w: "swipe-to-answer cards with audio pronunciation", r: "a daily review count that stays small", t: ["Cards per day", "Card direction"] },
  { k: ["timer", "pomodoro", "focus"], s: ["Timer", "Sessions", "Statistics"], c: "adapts session length to the user's focus history", w: "a calm full-screen focus mode", r: "daily focus minutes and streaks", t: ["Focus length", "Break length", "Sounds"] },
  { k: ["note", "journal", "diary"], s: ["Entries", "Write", "Search", "Calendar"], c: "finds entries by mood, tag or date", w: "a 'one year ago today' memory card", r: "a short daily writing prompt", t: ["Daily prompt", "Lock with PIN"] },
  { k: ["todo", "to-do", "task", "checklist"], s: ["Today", "All tasks", "Add task", "Completed"], c: "sorts tasks by priority, due date and effort", w: "swipe to complete with a satisfying animation", r: "a clean daily list each morning", t: ["Default list", "Sort order"] },
  { k: ["shop", "store", "product", "catalog", "etsy"], s: ["Catalog", "Product detail", "Favorites", "Contact"], c: "filters products by use, size and price range", w: "visual search by category pictures", r: "new products and saved favorites", o: "Product data file updated from a website", t: ["Currency", "Sort order"] },
  { k: ["price", "pricing", "profit", "cost"], s: ["Calculator", "Saved items", "Report"], c: "calculates cost, price and profit with platform fees", w: "a live profit gauge that moves while typing", r: "every new product is priced in the app", t: ["Currency", "Default fees", "Tax rate"] },
  { k: ["plant", "garden", "water plant"], s: ["My plants", "Plant detail", "Care calendar"], c: "plans watering based on plant type and season", w: "a plant that looks happier when cared for", r: "care reminders for each plant", t: ["Reminder time", "Units"] },
  { k: ["pet", "dog", "cat"], s: ["Pets", "Pet profile", "Care log", "Reminders"], c: "tracks feeding, walks and vet dates", w: "a pet profile card to share with a sitter", r: "daily care reminders", t: ["Reminder time", "Weight units"] },
  { k: ["sleep", "bedtime"], s: ["Tonight", "Sleep log", "Statistics"], c: "finds the best bedtime from logged sleep", w: "a calm wind-down mode", r: "bedtime reminder and weekly sleep score", t: ["Bedtime", "Wake time"] },
  { k: ["meditat", "breath", "calm", "relax", "stress"], s: ["Home", "Session", "Journal"], c: "suggests a session based on mood and time", w: "a breathing circle that guides inhale and exhale", r: "a short daily ritual", t: ["Session length", "Sounds", "Vibration"] },
  { k: ["read", "book"], s: ["Library", "Reading now", "Add book", "Stats"], c: "estimates finish date from reading speed", w: "a yearly reading goal ring", r: "daily pages goal", t: ["Yearly goal", "Pages or minutes"] },
  { k: ["calendar", "event", "schedule", "appointment", "booking"], s: ["Calendar", "Day view", "Add event", "Reminders"], c: "detects conflicts and suggests free slots", w: "natural text input like 'lunch Friday 1pm'", r: "a morning agenda", o: "Export to the phone calendar (.ics file)", t: ["Week start", "Default reminder"] },
  { k: ["invoice", "client", "freelanc"], s: ["Clients", "New invoice", "Invoices", "Reports"], c: "fills invoice numbers, totals and tax automatically", w: "a PDF invoice shared in one tap", r: "unpaid invoice reminders", t: ["Business details", "Currency", "Tax rate"] },
  { k: ["inventory", "stock", "warehouse"], s: ["Items", "Add item", "Low stock", "Reports"], c: "warns when stock falls below a set level", w: "barcode scanning with the camera", r: "low-stock alerts", t: ["Low stock level", "Units"] },
  { k: ["map", "location", "place", "travel", "trip"], s: ["Map", "Places", "Place detail", "Trips"], c: "groups saved places by trip and distance", w: "offline saved places with notes", r: "plan the next trip", o: "Live maps and location (when online)", t: ["Distance units", "Default map"] },
  { k: ["photo", "camera", "image", "picture"], s: ["Gallery", "Capture", "Edit", "Album"], c: "organizes photos by tag and date automatically", w: "before and after slider", r: "photo challenges", t: ["Image quality", "Save location"] },
  { k: ["music", "sound", "audio", "song"], s: ["Library", "Player", "Playlists"], c: "builds playlists by mood and tempo", w: "a visual sound wave that reacts to playback", r: "daily mix", t: ["Audio quality", "Sleep timer"] },
  { k: ["weather", "forecast"], s: ["Today", "Week", "Locations"], c: "turns the forecast into simple advice", w: "'Do I need an umbrella?' answer card", r: "morning weather summary", o: "Live weather data from a free weather API", t: ["Units", "Locations"] },
  { k: ["tetris", "block", "puzzle", "brick"], s: ["Start", "Game", "Pause", "Game over", "High scores"], c: "falling speed and scoring increase level by level", w: "smooth line-clear animation with combo bonus", r: "beat your own high score", t: ["Sound", "Vibration", "Controls style"] },
  { k: ["snake", "arcade", "retro", "pac"], s: ["Start", "Game", "Game over", "High scores"], c: "speed rises as the player grows", w: "retro pixel style with modern smooth controls", r: "high score table", t: ["Sound", "Speed", "Controls style"] },
  { k: ["kid", "child", "children", "family"], s: ["Home", "Activity", "Rewards", "Parent area"], c: "adapts difficulty to the child's level", w: "sticker rewards", r: "daily activity", t: ["Parent PIN", "Sound"] },
  { k: ["chat", "message", "community", "social"], s: ["Feed", "Chat", "Profile", "Notifications"], c: "orders content by relevance", w: "real-time messages", r: "notifications", o: "Accounts, cloud database and real-time sync", t: ["Notifications", "Privacy"] },
  { k: ["sync", "cloud", "account", "login"], s: ["Sign in", "Account"], c: "keeps data the same on all devices", w: "seamless sync between phone and computer", r: "data always available", o: "Cloud sync and user accounts", t: ["Account", "Sync on or off"] },
  { k: ["ai", "gpt", "gemini", "smart assistant"], s: ["Assistant"], c: "sends the user's question to an AI model and formats the answer", w: "answers written in the user's own style", r: "a helpful assistant always at hand", o: "AI model API (user's own key)", t: ["AI model", "API key"] },
  { k: ["car", "fuel", "vehicle", "mileage"], s: ["Vehicles", "Fuel log", "Service", "Statistics"], c: "calculates fuel use and cost per kilometer", w: "service due reminders", r: "every refuel is logged", t: ["Distance units", "Currency"] },
  { k: ["baby", "pregnan", "feeding"], s: ["Today", "Log", "History"], c: "shows feeding and sleep patterns", w: "one-hand big buttons for night use", r: "daily log", t: ["Units", "Night mode"] },
  { k: ["medicine", "pill", "medication"], s: ["Today", "Medicines", "History"], c: "schedules doses and shows missed ones", w: "clear 'taken' check with time stamp", r: "dose reminders", t: ["Reminder sound", "Times"] },
  { k: ["shopping list", "grocery", "groceries"], s: ["Lists", "List", "Add item"], c: "sorts items by store aisle", w: "check off items with one tap", r: "lists reused every week", t: ["Default list", "Sort by aisle"] },
  { k: ["password", "secret", "vault"], s: ["Vault", "Item", "Generator"], c: "generates strong passwords locally", w: "strength meter", r: "always at hand", t: ["Lock timeout", "PIN"] },
  { k: ["qr", "barcode", "scan"], s: ["Scan", "Result", "History"], c: "reads QR and barcodes with the camera", w: "instant scan result actions", r: "scan history", t: ["Sound on scan", "Auto open links"] },
  { k: ["converter", "convert", "unit"], s: ["Converter", "Favorites"], c: "converts units instantly with smart defaults", w: "results update while typing", r: "favorite conversions", t: ["Decimal places", "Default units"] },
  { k: ["calculator", "calculate"], s: ["Calculator", "History"], c: "shows the formula step by step", w: "live result while typing", r: "saved calculations", t: ["Decimal places", "Theme"] },
  { k: ["event", "wedding", "party"], s: ["Event", "Guests", "Tasks", "Budget"], c: "counts down and tracks guests and costs", w: "a countdown card to share", r: "planning checklist", t: ["Event date", "Currency"] },
  { k: ["prompt", "llm", "chatgpt"], s: ["Wizard", "Result", "Library"], c: "turns short answers into a structured prompt", w: "one-tap copy into any AI", r: "a library of reusable prompts", t: ["Target AI", "Prompt length"] },
  { k: ["product", "idea", "invent"], s: ["Ideas", "Idea detail", "Plan"], c: "scores each idea by cost, demand and effort", w: "idea of the day", r: "an idea inbox", t: ["Categories"] },
  { k: ["career", "job", "promotion", "interview"], s: ["Plan", "Tips", "Progress"], c: "builds a step-by-step plan for the next career goal", w: "situation cards with example answers", r: "weekly career task", t: ["Goal", "Reminder"] },
  { k: ["school", "homework", "student", "study"], s: ["Subjects", "Tasks", "Timetable", "Grades"], c: "plans study time before tests", w: "exam countdown", r: "daily study plan", t: ["Timetable", "Reminder"] },
  { k: ["offline"], s: [], c: "stores all data on the phone so it works without internet", w: "works in airplane mode", r: "always available" }
];

/* ---------- 3. Suggestions for wizard chips ---------- */
KB.userChips = ["Busy parents", "Students", "Small online sellers", "Beginners with no tech skills", "Freelancers", "Older adults", "Teenagers", "Gym beginners", "Remote workers", "Small shop owners"];
KB.problemChips = ["They forget to do it", "Existing apps are full of ads", "It takes too many steps", "Spreadsheets are hard on a phone", "They lose motivation", "Information is scattered", "Apps need an account to start"];
KB.wowChips = ["Instant result while typing", "One-tap share as PDF", "Smart daily suggestion", "Beautiful progress animation", "Works fully offline", "Voice input", "Before / after comparison"];
KB.retentionChips = ["Daily streak", "Gentle reminder", "Weekly progress review", "New content every month", "Personal best score", "Saved favorites"];
KB.onlineChips = ["None – fully offline", "Backup and restore file", "Cloud sync", "Live data from an API", "Share via messaging apps", "User accounts", "AI assistant (user key)", "Community features", "Push notifications"];
KB.ruleChips = ["Offline-first", "No account required", "No ads", "Portrait only", "Touch targets at least 48 × 48 px", "Body text at least 16 px", "Works on screens from 360 px wide", "Loads in under 2 seconds", "Data stays on the phone", "Dark and light mode", "Accessible colors (WCAG AA)", "No external libraries"];
KB.settingsChips = ["Dark / light theme", "Font size", "Language", "Reminders", "Sounds on / off", "Vibration on / off", "Units", "Export data", "Import data", "Reset app", "Reduced motion", "About & version"];

/* ---------- 4. Screen descriptions ---------- */
KB.screenDesc = {
  "home": "shows the main action first and a short summary of the user's progress",
  "today": "shows what matters right now with one large primary button",
  "dashboard": "summarises key numbers in simple cards",
  "start": "shows the title, a big Play button and the best score",
  "game": "runs the gameplay full-screen with clear touch controls",
  "pause": "freezes the game with Resume, Restart and Settings buttons",
  "game over": "shows the score, the best score and a Play again button",
  "high scores": "lists the top local scores with dates",
  "settings": "groups preferences into clear sections with safe defaults",
  "about": "shows the version, privacy note and contact link",
  "history": "lists past entries newest first with search and delete",
  "statistics": "shows simple charts for the week and month",
  "stats": "shows simple charts for the week and month",
  "progress": "shows progress over time with simple charts",
  "add entry": "lets the user add a record in under five seconds",
  "add task": "lets the user add a task with title, date and priority",
  "result": "shows the answer clearly with copy and share buttons",
  "results": "shows the score and what to improve",
  "search": "finds anything as the user types",
  "favorites": "keeps saved items one tap away",
  "onboarding": "explains the app in three short slides that can be skipped",
  "quiz": "shows one question at a time with large answer buttons",
  "lesson": "shows short content cards that can be swiped",
  "calendar": "shows a month view with dots on busy days",
  "reminders": "lists reminders with on and off switches",
  "timer": "shows a large countdown that is easy to read from a distance",
  "report": "summarises data and can be shared as a PDF",
  "item detail": "shows all information about one item with actions",
  "product detail": "shows pictures, details and a link to buy",
  "browse": "shows categories as large picture cards",
  "catalog": "shows items in a grid with filters",
  "calculator": "updates the result live while the user types",
  "saved items": "lists saved work with search and sort",
  "journal": "lets the user write a short note with a mood tag",
  "session": "guides the user through the activity step by step",
  "plan": "breaks a goal into small dated steps",
  "review": "shows what was done and what moves to tomorrow"
};

/* ---------- 5. Coach answers (Prompt Coach chat) ---------- */
KB.coach = [
  { k: "pwa progressive web app what is", a: "A PWA (Progressive Web App) is a website that can be installed like an app. It needs a manifest.json file, a service worker for offline use, and HTTPS hosting. On Android it can be packaged for Google Play as a Trusted Web Activity (TWA)." },
  { k: "service worker offline cache", a: "A service worker is a small script that runs in the background. It caches your app files so the app opens without internet, and it can update files in the background. Start with a cache-first strategy for the app shell." },
  { k: "manifest json icons", a: "manifest.json tells the phone the app name, icons, colors and start page. Include icons of 192 × 192 px and 512 × 512 px, plus a maskable icon with safe padding, and set display to standalone." },
  { k: "twa trusted web activity bubblewrap pwabuilder play store", a: "A Trusted Web Activity wraps your PWA so it can be published on Google Play. PWABuilder (pwabuilder.com) or Bubblewrap create the Android package for you. You also need a Digital Asset Links file (assetlinks.json) on your site so the address bar is hidden." },
  { k: "assetlinks digital asset links address bar", a: "assetlinks.json proves that your website and your Android app belong together. It must be at https://yourdomain/.well-known/assetlinks.json and contain your app's package name and signing-key SHA-256 fingerprint. If it is wrong, the app shows a browser address bar." },
  { k: "how many sentences length prompt", a: "With all 14 sections on, use at least 14 sentences. 20 to 30 sentences is a good balance for most apps. Very short prompts give the AI too much freedom; very long prompts can hide the important rules." },
  { k: "screens how many number", a: "Most small apps need 4 to 8 screens. Start with the home screen, the main task screen, a results or history screen, settings and about. Every extra screen adds build time." },
  { k: "wow feature differentiator", a: "A wow feature is the one thing people remember and tell friends about. It should be small enough to build well: an instant result, a beautiful animation, a smart suggestion or a one-tap share." },
  { k: "retention come back habit", a: "People come back when the app gives them a reason every day or week: a streak, a reminder, new content, progress they can see, or saved work they need again." },
  { k: "hard rules constraints", a: "Hard rules are things the AI must never break, for example: offline-first, no account, no ads, touch targets at least 48 × 48 px, body text 16 px, works on 360 px wide screens. Short, clear rules work best." },
  { k: "difficulty beginner intermediate advanced", a: "Beginner: static app with local storage. Intermediate: offline caching, APIs, charts, PDF export. Advanced: user accounts, cloud sync, real-time data, payments or native device features." },
  { k: "claude xml tags format", a: "Claude follows prompts very well when sections are wrapped in clear XML-style tags such as <screens> or <rules>, and when rules are explicit." },
  { k: "gemini markdown format", a: "Gemini works well with clean Markdown: headings for each section, short bullet points and bold labels." },
  { k: "chatgpt format steps", a: "ChatGPT responds well to numbered, step-by-step instructions with a clear role at the start." },
  { k: "localstorage indexeddb storage data", a: "localStorage is simple and good for settings and small data (a few MB). IndexedDB stores larger data such as many records or pictures. Both keep data on the phone." },
  { k: "api key gemini free", a: "You can create a free Gemini API key in Google AI Studio (aistudio.google.com). Paste it in Settings. It is stored only on your phone and is used only when you press an AI button." },
  { k: "token tokens context", a: "A token is a piece of text that AI models count, roughly 4 characters of English. A 30-sentence prompt is usually around 600 to 900 tokens, which every modern model handles easily." },
  { k: "contradiction conflict", a: "A contradiction is when two answers cannot both be true, for example 'fully offline' and 'real-time multi-user chat'. Fix it before generating, or the AI will guess." },
  { k: "framework rtf rise care", a: "RTF = Role, Task, Format. RISE = Role, Input, Steps, Execution. CARE = Context, Action, Result, Example. Spec-Driven reads like a technical product spec and is the best default for app building." },
  { k: "icon size maskable 512 192", a: "Google Play and Android need a 512 × 512 px icon and a 192 × 192 px launcher icon. A maskable icon keeps the important part inside the central 80% safe zone so it is not cut by round masks." },
  { k: "github pages hosting free", a: "GitHub Pages hosts static sites for free with HTTPS. Upload index.html and your files to a repository and enable Pages in Settings. A custom domain like app.yoursite.com is possible." },
  { k: "google play publish release", a: "To publish: build the Android App Bundle (AAB) with PWABuilder, create the app in Play Console, fill in the store listing, data safety, content rating and privacy policy, then upload the AAB to a release track." },
  { k: "privacy policy", a: "Google Play requires a privacy policy URL. If your app stores data only on the phone, say that clearly and list any online services it calls." },
  { k: "touch target button size", a: "Android recommends touch targets of at least 48 × 48 dp with 8 px between them. Put the main button in the bottom third of the screen for thumb reach." },
  { k: "dark mode theme", a: "Support dark mode with CSS variables and color-scheme: light dark. Avoid pure black backgrounds; a soft charcoal is easier on the eyes." },
  { k: "animation motion reduced", a: "Animate only transform and opacity for smooth 60 fps on phones, and respect prefers-reduced-motion so people who get dizzy can turn animations off." },
  { k: "vibe coding cursor bolt lovable v0", a: "Vibe coding means describing an app in plain language and letting an AI coding tool build it. A structured prompt with screens, rules and build steps gives much better first results." },
  { k: "name app title store", a: "A Google Play title can have up to 30 characters. Put the most important search words first, avoid trademarked names, and use the Name & Market Check to see how crowded a name is." },
  { k: "what is a prompt good prompt", a: "A good prompt gives the AI a role, the goal, the user, clear constraints and the exact output you want. Specific beats long: one clear sentence per idea." },
  { k: "test testing check", a: "Test on a real phone: install, go offline, rotate, use large font size, and try every button with one thumb. Lighthouse in Chrome DevTools checks PWA basics." }
];

/* ---------- 6. Glossary / term casing ---------- */
KB.terms = { pwa: "PWA", pwas: "PWAs", android: "Android", ios: "iOS", api: "API", apis: "APIs", json: "JSON", html: "HTML", css: "CSS", javascript: "JavaScript", js: "JS", ui: "UI", ux: "UX", ai: "AI", github: "GitHub", google: "Google", gemini: "Gemini", chatgpt: "ChatGPT", claude: "Claude", wifi: "Wi-Fi", pdf: "PDF", qr: "QR", url: "URL", sms: "SMS", gps: "GPS", twa: "TWA", sdk: "SDK", indexeddb: "IndexedDB", localstorage: "localStorage", etsy: "Etsy", amazon: "Amazon", ebay: "eBay", whatsapp: "WhatsApp", telegram: "Telegram", youtube: "YouTube", iphone: "iPhone", ipad: "iPad", mvp: "MVP", faq: "FAQ", csv: "CSV", seo: "SEO", aso: "ASO", ok: "OK" };

/* ---------- 7. Common misspellings ---------- */
KB.misspell = { evry: "every", evrey: "every", everyting: "everything", somthing: "something", reminde: "remind", excelent: "excellent", beautifull: "beautiful", usefull: "useful", helpfull: "helpful", hapy: "happy", becouse: "because", wiht: "with", whith: "with", peopel: "people", poeple: "people", pepole: "people", acount: "account", aswer: "answer", befor: "before", afer: "after", dayly: "daily", dialy: "daily", weekley: "weekly", montly: "monthly", veiw: "view", lisence: "license", teh: "the", recieve: "receive", aplication: "application", applicaton: "application", appliction: "application", aap: "app", ofline: "offline", offlin: "offline", onlin: "online", notifcation: "notification", notificaton: "notification", notifications: "notifications", reminer: "reminder", remider: "reminder", calender: "calendar", seperate: "separate", definately: "definitely", acheive: "achieve", adress: "address", untill: "until", wich: "which", whitch: "which", becuase: "because", beacuse: "because", becasue: "because", thier: "their", freind: "friend", buisness: "business", bussiness: "business", busness: "business", sucess: "success", succes: "success", managment: "management", enviroment: "environment", goverment: "government", occured: "occurred", tommorow: "tomorrow", tomorow: "tomorrow", wierd: "weird", truely: "truly", begining: "beginning", beggining: "beginning", existance: "existence", experiance: "experience", expirience: "experience", feautre: "feature", featrue: "feature", fetaure: "feature", screeen: "screen", scren: "screen", settigns: "settings", setings: "settings", seting: "setting", userr: "user", usres: "users", progres: "progress", progess: "progress", tracer: "tracker", trakcer: "tracker", traker: "tracker", calcualtor: "calculator", calculater: "calculator", calulator: "calculator", databse: "database", datbase: "database", interntet: "internet", internt: "internet", languge: "language", langauge: "language", lenght: "length", widht: "width", heigth: "height", hieght: "height", recomend: "recommend", reccomend: "recommend", neccessary: "necessary", necesary: "necessary", posible: "possible", possibe: "possible", simpel: "simple", simle: "simple", desing: "design", disign: "design", buton: "button", buttton: "button", clik: "click", choise: "choice", chose: "choose", accesible: "accessible", accessable: "accessible", anwser: "answer", answr: "answer", questoin: "question", qustion: "question", improvment: "improvement", developement: "development", devloper: "developer", programer: "programmer", interfase: "interface", resposive: "responsive", responsiv: "responsive", minumum: "minimum", maximun: "maximum", automaticly: "automatically", automaticaly: "automatically", basicly: "basically", realy: "really", alot: "a lot", everytime: "every time", infomation: "information", informaton: "information", diffrent: "different", diferent: "different", favourit: "favourite", favorit: "favorite", pictre: "picture", picutre: "picture", vidoe: "video", gaem: "game", plyer: "player", scroe: "score", levle: "level", qiuz: "quiz", recipie: "recipe", excercise: "exercise", excersize: "exercise", workot: "workout", hydartion: "hydration", budjet: "budget", expence: "expense", expenses: "expenses", invoce: "invoice", shoping: "shopping", grocerys: "groceries", sinc: "sync", sycn: "sync", andriod: "Android", androd: "Android", anroid: "Android", gogle: "Google", googel: "Google" };

/* ---------- 8. Synonyms for the Name & Market Check ---------- */
KB.syn = {
  app: ["tool", "kit", "helper", "studio"], tracker: ["log", "keeper", "journal", "monitor", "counter"], habit: ["routine", "daily", "streak", "goal"],
  builder: ["maker", "creator", "generator", "studio", "designer"], maker: ["builder", "creator", "studio", "generator"], generator: ["maker", "builder", "creator", "wizard"],
  prompt: ["AI prompt", "brief", "spec", "instructions"], idea: ["concept", "plan", "vision", "spark"], planner: ["organizer", "scheduler", "plan", "agenda"],
  water: ["hydration", "drink", "aqua"], reminder: ["alert", "nudge", "notify", "alarm"], budget: ["money", "expense", "spending", "finance"],
  expense: ["spending", "cost", "money", "budget"], recipe: ["cookbook", "meal", "kitchen", "dish"], workout: ["fitness", "training", "gym", "exercise"],
  game: ["puzzle", "challenge", "arcade", "play"], quiz: ["trivia", "test", "challenge", "brain"], notes: ["journal", "notebook", "memo", "diary"],
  note: ["memo", "journal", "notebook"], timer: ["clock", "countdown", "focus", "stopwatch"], focus: ["deep work", "timer", "flow", "pomodoro"],
  calculator: ["calc", "estimator", "counter", "price tool"], price: ["pricing", "cost", "profit", "value"], product: ["item", "creation", "goods", "design"],
  plant: ["garden", "green", "flora", "leaf"], pet: ["dog", "cat", "animal", "paw"], sleep: ["rest", "bedtime", "dream", "night"],
  learn: ["study", "master", "practice", "school"], language: ["words", "vocab", "lingo", "speak"], cards: ["flashcards", "deck", "memo cards"],
  list: ["checklist", "to-do", "tasks", "lineup"], task: ["to-do", "job", "action", "chore"], daily: ["everyday", "today", "day", "routine"],
  smart: ["clever", "simple", "easy", "quick"], easy: ["simple", "quick", "smart", "handy"], simple: ["easy", "clean", "minimal", "quick"],
  pro: ["plus", "expert", "studio", "master"], my: ["your", "the", "daily"], new: ["fresh", "next", "first"], money: ["cash", "budget", "finance", "wallet"],
  shop: ["store", "market", "boutique"], store: ["shop", "market"], photo: ["picture", "camera", "snap", "image"], music: ["sound", "tunes", "audio"],
  travel: ["trip", "journey", "explore"], trip: ["travel", "journey", "tour"], book: ["reading", "library", "story"], health: ["wellness", "care", "body"],
  calm: ["relax", "breathe", "peace", "zen"], business: ["seller", "shop", "work", "trade"], invoice: ["billing", "receipt", "bill"], scanner: ["scan", "reader", "QR"],
  converter: ["convert", "units", "calc"], career: ["job", "work", "promotion"], kids: ["children", "family", "junior"], pwa: ["web app", "app"]
};

/* ---------- 9. Surprise-me idea seeds ---------- */
KB.surprise = [
  "A plant care app that reminds you to water each plant and shows a happy or sad plant face",
  "A retro block puzzle game with smooth touch controls and a high score table",
  "A habit tracker with streaks, gentle reminders and a weekly review",
  "A bill splitter for trips that shows who owes whom with the fewest payments",
  "A language flashcards app with spaced repetition and audio",
  "A small-business pricing calculator for handmade sellers with profit after fees",
  "A calm breathing app with a guiding circle animation",
  "A packing list app for trips that remembers what you always forget",
  "A kids chores app with stickers and a parent area",
  "A recipe scaler that builds a shopping list from chosen recipes",
  "A car fuel and service log with cost per kilometer",
  "A daily gratitude journal with one question per day",
  "A focus timer that grows a little pixel tree while you work",
  "A board-game score keeper for families",
  "A home inventory app for insurance with photos of each item"
];

/* ---------- 10. Five sample projects (the engine builds the full prompt) ---------- */
KB.samples = [
  { title: "Retro Block Puzzle Game", icon: "🧱", a: {
      archetype: "game",
      idea: "A retro falling-block puzzle game for Android with smooth touch controls, levels and a local high score table",
      users: "adults and teenagers who want a 3 to 5 minute break on their phone",
      problem: "most puzzle games are full of ads, energy timers and in-app purchases",
      wow: "satisfying line-clear animation with combo bonus, crisp sound and haptic feedback",
      retention: "beating their own high score and a daily challenge seed",
      screens: ["Start", "Game", "Pause", "Game over", "High scores", "Settings", "About"],
      online: ["None – fully offline"],
      rules: ["Offline-first", "No account required", "No ads", "Portrait only", "Touch targets at least 48 × 48 px", "No external libraries"],
      appSettings: ["Sounds on / off", "Vibration on / off", "Reduced motion", "Reset app", "About & version"] } },
  { title: "Daily Habit Tracker", icon: "✅", a: {
      archetype: "tracker",
      idea: "A habit tracker where users add up to 10 daily habits, tick them off with one tap and see streaks and weekly progress",
      users: "busy adults who want to build better routines without a complicated app",
      problem: "they forget to log habits and lose motivation because progress is not visible",
      wow: "a streak flame that grows every day and a calm weekly review card",
      retention: "a gentle daily reminder and a streak they do not want to break",
      screens: ["Today", "Habits", "Add habit", "Statistics", "Settings", "About"],
      online: ["Backup and restore file"],
      rules: ["Offline-first", "No account required", "No ads", "Data stays on the phone", "Dark and light mode", "Touch targets at least 48 × 48 px"],
      appSettings: ["Dark / light theme", "Reminders", "Export data", "Import data", "Reset app"] } },
  { title: "Plant Care Reminder", icon: "🪴", a: {
      archetype: "tracker",
      idea: "A plant care app where users add their plants with a photo, get watering reminders and keep a simple care log",
      users: "home plant owners who keep forgetting when they last watered",
      problem: "plants die because watering is forgotten or overdone",
      wow: "each plant card shows a happy or thirsty face based on its watering schedule",
      retention: "care reminders for each plant and a monthly plant health summary",
      screens: ["My plants", "Add plant", "Plant detail", "Care calendar", "Settings"],
      online: ["Backup and restore file"],
      rules: ["Offline-first", "No account required", "No ads", "Data stays on the phone", "Portrait only"],
      appSettings: ["Reminders", "Units", "Dark / light theme", "Export data", "Reset app"] } },
  { title: "Trip Bill Splitter", icon: "💸", a: {
      archetype: "utility",
      idea: "A bill splitter for trips and dinners that records who paid what and calculates who owes whom with the fewest payments",
      users: "groups of friends traveling or eating out together",
      problem: "splitting shared costs by hand causes mistakes and awkward conversations",
      wow: "a one-tap settle-up plan that can be shared to WhatsApp",
      retention: "every new trip or dinner starts a new group in the app",
      screens: ["Groups", "Group detail", "Add expense", "Balances", "Settle up", "Settings"],
      online: ["Share via messaging apps"],
      rules: ["Offline-first", "No account required", "No ads", "Data stays on the phone", "Works on screens from 360 px wide"],
      appSettings: ["Units", "Dark / light theme", "Export data", "Reset app"] } },
  { title: "Language Flashcards", icon: "🗣️", a: {
      archetype: "learning",
      idea: "A flashcards app for learning words in a new language with spaced repetition, decks and audio pronunciation",
      users: "adult language learners with 5 to 10 minutes a day",
      problem: "word lists are boring and people forget words without smart review",
      wow: "swipe-to-answer cards with pronunciation using the phone's speech voice",
      retention: "a small daily review count and visible mastery level per deck",
      screens: ["Decks", "Study", "Add card", "Progress", "Settings", "About"],
      online: ["Backup and restore file"],
      rules: ["Offline-first", "No account required", "No ads", "Body text at least 16 px", "Accessible colors (WCAG AA)"],
      appSettings: ["Language", "Reminders", "Sounds on / off", "Font size", "Export data"] } }
];

/* ---------- 11. Contradiction rules ---------- */
KB.conflicts = [
  { a: /\b(fully offline|no internet|offline only|no backend|no server|zero backend)\b/i, b: /\b(sync|real-?time|multi-?user|community|chat|accounts?|log ?in|cloud|push notification)/i, msg: "You asked for a fully offline app with no server, but also for online features (sync, accounts, chat or push). Choose one, or say the online part is optional." },
  { a: /\bno account/i, b: /\b(user accounts?|log ?in|sign ?in|profile sync)\b/i, msg: "'No account required' conflicts with user accounts or sign-in." },
  { a: /\bportrait only\b/i, b: /\b(landscape|rotate|tablet layout)\b/i, msg: "'Portrait only' conflicts with landscape or tablet layouts." },
  { a: /\bno ads\b/i, b: /\b(admob|banner ads?|ad network|interstitial)\b/i, msg: "'No ads' conflicts with ad networks or banner ads." },
  { a: /\bno external libraries\b/i, b: /\b(react|vue|angular|firebase|supabase|chart\.js|tailwind)\b/i, msg: "'No external libraries' conflicts with a framework or library you named." },
  { a: /\bdata stays on the phone\b/i, b: /\b(cloud sync|cloud database|upload to server)\b/i, msg: "'Data stays on the phone' conflicts with cloud sync or uploading data." }
];

/* ---------- 12. AI targets ---------- */
KB.models = [
  { id: "universal", label: "Any AI (plain)", fmt: "plain" },
  { id: "gemini", label: "Gemini", fmt: "markdown" },
  { id: "claude", label: "Claude", fmt: "xml" },
  { id: "chatgpt", label: "ChatGPT", fmt: "numbered" },
  { id: "coder", label: "Cursor / AI code editor", fmt: "markdown" },
  { id: "v0", label: "v0 / Bolt / Lovable", fmt: "markdown" },
  { id: "local", label: "Local LLM (compact)", fmt: "plain" },
  { id: "windsurf", label: "Windsurf / Copilot", fmt: "markdown" },
  { id: "deepseek", label: "DeepSeek / Qwen", fmt: "markdown" }
];
KB.formats = [["auto", "Auto (best for the AI)"], ["plain", "Plain text"], ["markdown", "Markdown"], ["xml", "XML tags"], ["numbered", "Numbered checklist"], ["json", "JSON"], ["yaml", "YAML"], ["table", "Markdown table"], ["oneline", "Single line (minified)"], ["custom", "My custom template"]];
KB.tones = [["standard", "Standard developer"], ["beginner", "Complete beginner"], ["senior", "Senior architect"], ["strict", "Strict (MUST / NEVER)"], ["designer", "UI/UX designer-first"], ["mvp", "MVP / speed to launch"]];
KB.frameworks = [["spec", "Spec-Driven (product spec)"], ["rtf", "RTF (Role, Task, Format)"], ["rise", "RISE (Role, Input, Steps, Execution)"], ["care", "CARE (Context, Action, Result, Example)"], ["cot", "Chain-of-Thought"], ["story", "User-Story"]];

KB.sections = [
  ["screens", "Screens"], ["problem", "Problem the app solves"], ["users", "For whom the app is"], ["what", "What it does"],
  ["smart", "Smart core"], ["wow", "Wow feature"], ["retention", "People will come back because"], ["online", "Online extras"],
  ["difficulty", "Build difficulty"], ["rules", "Hard rules"], ["count", "Number of screens"], ["steps", "Build steps"],
  ["output", "Output & copy screen"], ["settings", "Settings"]
];
