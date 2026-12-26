/* =========================================================
   Knowledge bank part 4 (V1.5): project questions, Play
   categories, publisher defaults, topic guards
   ========================================================= */
KB.sections.forEach(x => { if (x[0] === "output") x[1] = "Copy & share"; });

/* Google Play categories */
KB.playCats = {
  App: ["Education", "Productivity", "Tools", "Business", "Lifestyle", "Health & Fitness", "Finance", "Food & Drink", "Travel & Local", "Entertainment", "Books & Reference", "Personalization"],
  Game: ["Word", "Trivia", "Puzzle", "Casual", "Arcade", "Educational", "Board", "Card", "Simulation"]
};
KB.catReason = {
  "Game · Word": "Words are the core of the gameplay, and word-game players search this category.",
  "Game · Trivia": "Answering questions for points is the main activity.",
  "Game · Puzzle": "Solving puzzles level by level is the main activity.",
  "Game · Educational": "It is a game first, but players learn while they play.",
  "Game · Casual": "Short, easy sessions for a wide audience.",
  "Game · Arcade": "Fast reaction gameplay with scores.",
  "Game · Simulation": "The player runs and grows a business or world, and simulation players search this category.",
  "App · Education": "Users mainly come to learn, so Education reaches learners and schools.",
  "App · Productivity": "It helps users get daily tasks done faster.",
  "App · Tools": "It is a utility that solves one task quickly.",
  "App · Business": "It is used for work and small-business tasks.",
  "App · Health & Fitness": "It supports a healthy habit or routine.",
  "App · Lifestyle": "It fits into everyday personal life and hobbies.",
  "App · Finance": "It deals with money, budgets or prices."
};

/* age groups */
KB.ages = [["everyone", "Everyone (all ages)"], ["13", "13+ (teens and adults)"], ["18", "18+ (adults only)"], ["kids", "Under 13 (children)"]];

/* product types that don't fit younger audiences (HiProgress strip) */
KB.adultProducts = /\b(wine|olive oil|sword|axe|lightsaber|battle|replica|bar)\b/i;

/* publisher defaults (editable in Settings → Publisher details) */
KB.pubDefault = {
  brand: "HiProgress", email: "dmkrim@gmail.com", repoBase: "dmkrim.github.io", pkg: "com.hiprogress",
  products: "https://products.hiprogress.com",
  apps: "Create Your New Product | https://play.google.com/store/apps/details?id=com.hiprogress.productpath\nPromotion Warfare | https://play.google.com/store/apps/details?id=com.hiprogress.promotionwarfare"
};

/* topic guards: a template line that contains these words is used only when the user's own
   answers mention them, or when the app type fits */
KB.guards = [
  { re: /\b(profit|pricing|prices?|platform fees|fees|invoices?|tax rate|tax|currency|costs?)\b/i, ok: ["business"] },
  { re: /\b(stock|inventory|warehouse|barcodes?)\b/i, ok: ["business"] },
  { re: /\bplatform fees\b/i, ok: [] },
  { re: /\b(doses?|medicines?|pills?)\b/i, ok: [] },
  { re: /\b(watering|thirsty|plants?)\b/i, ok: [] },
  { re: /\b(weights|rest timer|workouts?)\b/i, ok: [] },
  { re: /\b(water goal|glass that fills|drink)\b/i, ok: [] },
  { re: /\b(sitter|pets?|vet)\b/i, ok: [] },
  { re: /\b(recipes?|ingredients|servings)\b/i, ok: [] },
  { re: /\b(weather|umbrella|forecast)\b/i, ok: [] },
  { re: /\b(high scores?|player|levels?)\b/i, ok: ["game", "learning"] }
];

/* screens that features usually need */
KB.needScreens = [
  { re: /\b(word bank|dictionary|glossary|vocabulary|word list|\d{2,}\s*(?:words|terms|buzzwords))\b/i, s: "Word Bank", why: "the word bank needs a screen to browse and search the words" },
  { re: /\b(\d+\s*levels?|levels?)\b/i, s: "Level select", why: "players need to pick or see their level" },
  { re: /\b(game|bingo|quiz|trivia|puzzle|challenge)\b/i, s: "Results", why: "players need to see their score after each round" },
  { re: /\b(new employees|beginners|first[- ]time|onboarding|tutorial|learn)\b/i, s: "Onboarding", why: "first-time users need a short introduction" },
  { re: /\b(favou?rites?|saved|bookmarks?)\b/i, s: "Favorites", why: "saved items need their own list" },
  { re: /\b(progress|statistics|stats|streaks?)\b/i, s: "Progress", why: "progress needs a place to be shown" },
  { re: /\b(achievements?|badges?|stickers?|rewards?)\b/i, s: "Achievements", why: "rewards need a place to be collected" }
];

/* copy & share wording by app type */
KB.shareByType = {
  game: ["A Share button on the Results screen shares the score or a word card through the Android share sheet.", "There is no separate copy screen; copying makes sense only for words or results."],
  learning: ["Each word or lesson card can be copied or shared with one tap.", "The Results screen shares the score through the Android share sheet."],
  utility: ["The result is shown in a clean box with a large one-tap Copy button that changes to a check mark for two seconds.", "A Share button opens the Android share sheet."],
  business: ["Results and reports can be copied as text or shared as a PDF with one tap.", "A Share button opens the Android share sheet for email and messaging apps."],
  tracker: ["A Share button sends a short progress summary through the Android share sheet.", "Entries can be exported as a file from Settings."],
  planner: ["A plan or task list can be copied as text or shared with one tap.", "A Share button opens the Android share sheet."],
  directory: ["Each item can be shared as a short text with its link.", "Favorites can be exported as a list."],
  wellbeing: ["A finished session can be shared as a calm summary card.", "Journal entries can be copied with one tap."]
};

/* simple grammar fixes the offline cleanup can do safely */
KB.grammar = [
  [/\b(it|this app|the app|the game) learns (people|players|users|kids|students|them)\b/gi, "$1 teaches $2", "learns people → teaches people"],
  [/\blearn (people|players|users|kids|students|them) (to|how)\b/gi, "teach $1 $2", "learn people → teach people"],
  [/\bthe felling\b/gi, "the feeling", "felling → feeling"],
  [/\bfelling like\b/gi, "feeling like", "felling → feeling"],
  [/\bwill give an? s a\b/gi, "will give them a", "an s → them"],
  [/\bcould of\b/gi, "could have", "could of → could have"],
  [/\bshould of\b/gi, "should have", "should of → should have"],
  [/\bwould of\b/gi, "would have", "would of → would have"],
  [/\bmore easier\b/gi, "easier", "more easier → easier"],
  [/\ba (app|apple|idea|easy|offline|online|AI)\b/g, "an $1", "a → an"]
];
