/* =========================================================
   Knowledge bank part 2 – sentence suggestions, option
   explanations, icon bank (V1.3)
   ========================================================= */

/* 15th section: icons */
KB.sections.push(["icons", "App icon & icons"]);

/* topic words used to build full-sentence suggestions (key = first keyword of a pattern) */
KB.topic = {
  water: "drinking enough water", habit: "daily habits", budget: "their monthly budget", split: "shared bills", recipe: "cooking and meal planning",
  workout: "their workouts", quiz: "learning with quizzes", flashcard: "learning new words", timer: "focused work time", note: "journaling",
  todo: "daily tasks", shop: "finding the right product", price: "pricing their products", plant: "plant care", pet: "pet care", sleep: "their sleep",
  meditat: "stress and relaxation", read: "reading books", calendar: "appointments and events", invoice: "invoices and clients", inventory: "stock levels",
  map: "trips and places", photo: "their photos", music: "their music", weather: "the weather", tetris: "a quick puzzle game", snake: "a retro arcade game",
  kid: "family activities", chat: "keeping in touch", sync: "their data on all devices", ai: "everyday questions", car: "car costs and service",
  baby: "baby care", medicine: "their medicines", "shopping list": "grocery shopping", password: "their passwords", qr: "scanning codes",
  converter: "unit conversions", calculator: "everyday calculations", event: "event planning", prompt: "writing AI prompts", product: "new product ideas",
  career: "their career", school: "studying"
};
KB.archTopic = { utility: "a daily task", tracker: "their progress", game: "a quick game break", learning: "learning something new", directory: "finding information", planner: "planning their day", business: "their small business", wellbeing: "their wellbeing" };

/* idea examples per app type (shown as sentence suggestions on the Idea step) */
KB.archIdeas = {
  utility: ["A unit converter that shows results instantly while you type, with your favorite conversions one tap away", "A tip and bill calculator that splits the total between friends and rounds it nicely", "A packing list app for trips that remembers what you always forget"],
  tracker: ["A water reminder app that sets a daily goal and fills a glass animation as you drink", "A habit tracker where you tick off up to 10 habits a day and see your streaks", "A mood journal that logs how you feel in one tap and shows weekly patterns"],
  game: ["A retro falling-block puzzle game with smooth touch controls and a local high score table", "A one-thumb endless runner with short 2-minute rounds and a daily challenge", "A word puzzle game with a new 5-letter puzzle every day"],
  learning: ["A flashcards app for learning words in a new language with spaced repetition", "A daily 5-question quiz about history with explanations for every answer", "A times-tables trainer for kids with stickers and a parent progress page"],
  directory: ["A searchable recipe catalog with filters for time, diet and ingredients", "A local guide app that lists free activities for families with maps and favorites", "A catalog of houseplants with care tips and a light-and-water filter"],
  planner: ["A daily planner that turns one big goal into small tasks for each day", "A meal planner that builds the week's menu and a shopping list", "A study planner that schedules revision before each exam"],
  business: ["A pricing calculator for handmade sellers that shows profit after platform fees", "An invoice maker for freelancers that creates a PDF and tracks unpaid invoices", "A simple stock tracker for a small shop with low-stock alerts"],
  wellbeing: ["A calm breathing app with a guiding circle animation and 1, 3 and 5-minute sessions", "A gratitude journal with one gentle question per day", "A focus timer that grows a little tree while you work"]
};

/* explanations shown under every option */
KB.onlineDesc = {
  "None – fully offline": "Everything works without internet. The simplest and cheapest build.",
  "Backup and restore file": "The user can save all data to a file and load it on a new phone.",
  "Cloud sync": "Data stays the same on phone and computer. Needs a server and accounts.",
  "Live data from an API": "Fresh data (weather, prices, news) loads from a free online service.",
  "Share via messaging apps": "One tap opens the Android share sheet for WhatsApp, Telegram or email.",
  "User accounts": "Users sign in with email or Google. Adds a backend and privacy duties.",
  "AI assistant (user key)": "Smart answers from an AI model using the user's own free API key.",
  "Community features": "Users see and share content with other users. Needs moderation.",
  "Push notifications": "Reminders arrive even when the app is closed. Needs a push service."
};
KB.ruleDesc = {
  "Offline-first": "The app opens and works without internet after the first visit.",
  "No account required": "People can use everything right away, with no sign-up.",
  "No ads": "No banners or pop-ups, so the app stays calm and fast.",
  "Portrait only": "The layout is locked upright, which keeps the design simple.",
  "Touch targets at least 48 × 48 px": "Every button is big enough for a thumb (Android standard).",
  "Body text at least 16 px": "Text is easy to read and inputs do not zoom on Android.",
  "Works on screens from 360 px wide": "Fits small and older phones without sideways scrolling.",
  "Loads in under 2 seconds": "Fast first screen, even on a mid-range phone.",
  "Data stays on the phone": "Nothing is uploaded, which is great for privacy and Google Play forms.",
  "Dark and light mode": "Follows the phone's theme and can be switched in Settings.",
  "Accessible colors (WCAG AA)": "Text has enough contrast for people with low vision.",
  "No external libraries": "Plain HTML, CSS and JavaScript only, so it is small and easy to maintain."
};
KB.settingsDesc = {
  "Dark / light theme": "Lets the user choose a light, dark or system theme.",
  "Font size": "Makes text bigger or smaller for easier reading.",
  "Language": "Lets the user pick the app language.",
  "Reminders": "Turns reminders on or off and sets their time.",
  "Sounds on / off": "Mutes or plays sound effects.",
  "Vibration on / off": "Turns haptic feedback on or off.",
  "Units": "Switches between metric and imperial units.",
  "Export data": "Saves all user data to a backup file.",
  "Import data": "Loads data from a backup file.",
  "Reset app": "Clears all data after a confirmation.",
  "Reduced motion": "Turns off animations for comfort.",
  "About & version": "Shows the version, privacy policy and contact link.",
  "Currency": "Sets the currency symbol used in prices.", "Daily goal": "Sets the target the user wants to reach each day.",
  "Reminder interval": "Sets how often reminders appear.", "Reminder time": "Sets when the daily reminder appears.",
  "Week start day": "Chooses Sunday or Monday as the first day of the week.", "Sound": "Turns sound on or off.", "Vibration": "Turns vibration on or off."
};

/* screen → Material Symbols icon name (used in the prompt) */
KB.screenSym = { home: "home", today: "today", dashboard: "dashboard", start: "play_circle", game: "sports_esports", pause: "pause_circle", "game over": "replay",
  "high scores": "emoji_events", settings: "settings", about: "info", history: "history", statistics: "bar_chart", stats: "bar_chart", progress: "trending_up",
  "add entry": "add_circle", "add task": "add_task", "add habit": "add_circle", "add plant": "add_circle", "add card": "add_card", "add expense": "add_card",
  result: "check_circle", results: "fact_check", search: "search", favorites: "favorite", onboarding: "waving_hand", quiz: "quiz", lesson: "menu_book",
  calendar: "calendar_month", reminders: "notifications", timer: "timer", report: "description", "item detail": "article", "product detail": "storefront",
  browse: "grid_view", catalog: "grid_view", calculator: "calculate", "saved items": "bookmarks", journal: "edit_note", session: "self_improvement",
  plan: "checklist", review: "rate_review", profile: "person", help: "help", groups: "groups", balances: "account_balance_wallet", "settle up": "handshake",
  decks: "style", study: "school", "my plants": "potted_plant", "plant detail": "local_florist", "care calendar": "event_repeat", habits: "checklist",
  "group detail": "group", recipes: "restaurant_menu", "shopping list": "shopping_cart", "meal plan": "lunch_dining", workouts: "fitness_center", map: "map",
  places: "place", gallery: "photo_library", capture: "photo_camera", player: "play_circle", library: "local_library", scan: "qr_code_scanner" };

/* icon bank: keywords | Material Symbol | emoji preview | launcher icon concept */
KB.iconBank = [
  "water,hydrat,drink|water_drop|💧|a single water drop with a small check mark inside",
  "habit,routine,streak|local_fire_department|🔥|a small flame above a check mark",
  "budget,expense,money,spend|savings|🐷|a piggy bank with a coin dropping in",
  "split,bill,group expense|call_split|💸|two coins splitting along a curved arrow",
  "recipe,cook,meal,food|restaurant|🍲|a cooking pot with three lines of steam",
  "workout,fitness,gym,exercise|fitness_center|🏋️|a dumbbell tilted at an angle",
  "quiz,trivia,test|quiz|❓|a speech bubble with a bold question mark",
  "flashcard,vocabulary,language,words|translate|🗣️|two overlapping cards with the letters A and あ",
  "timer,pomodoro,focus|timer|⏱️|a round stopwatch with one bold hand",
  "note,journal,diary|edit_note|📝|an open notebook with a pen",
  "todo,to-do,task,checklist|checklist|✅|a check box with a bold check mark",
  "shop,store,catalog,etsy|storefront|🛍️|a small shopping bag with a heart",
  "price,pricing,profit,cost|sell|🏷️|a price tag with an upward arrow",
  "plant,garden|potted_plant|🪴|a potted plant with two leaves",
  "pet,dog,cat|pets|🐾|a single paw print",
  "sleep,bedtime|bedtime|🌙|a crescent moon with a small star",
  "meditat,breath,calm,relax,stress|self_improvement|🧘|a soft circle with a lotus leaf",
  "read,book|menu_book|📖|an open book with a bookmark ribbon",
  "calendar,event,schedule,appointment,booking|calendar_month|🗓️|a calendar page with one highlighted day",
  "invoice,client,freelanc|receipt_long|🧾|a receipt with a check mark",
  "inventory,stock,warehouse|inventory_2|📦|a cardboard box with a counter badge",
  "map,location,place,travel,trip|map|🗺️|a folded map with a location pin",
  "photo,camera,image,picture|photo_camera|📷|a simple camera with a round lens",
  "music,sound,audio,song|music_note|🎵|a double music note",
  "weather,forecast|partly_cloudy_day|⛅|a sun partly behind a cloud",
  "tetris,block,puzzle,brick|grid_view|🧱|four stacked blocks forming an L shape",
  "snake,arcade,retro,pac|sports_esports|🎮|a pixel-art game controller",
  "kid,child,children,family|family_restroom|👨‍👩‍👧|a small star sticker with a smile",
  "chat,message,community,social|forum|💬|two overlapping speech bubbles",
  "sync,cloud,account,login|cloud_sync|☁️|a cloud with two circular arrows",
  "ai,gpt,gemini,assistant|smart_toy|🤖|a friendly round robot head",
  "car,fuel,vehicle,mileage|directions_car|🚗|a side view of a small car with a fuel drop",
  "baby,feeding|child_care|🍼|a baby bottle with a heart",
  "medicine,pill,medication|medication|💊|a capsule with a small clock",
  "shopping list,grocery,groceries|shopping_cart|🛒|a shopping cart with a check mark",
  "password,secret,vault|lock|🔒|a padlock with a key hole",
  "qr,barcode,scan|qr_code_scanner|🔳|a QR code inside scanner corners",
  "converter,convert,unit|swap_horiz|🔁|two arrows pointing in opposite directions",
  "calculator,calculate|calculate|🧮|a calculator with plus and equals keys",
  "wedding,party,event|celebration|🎉|a party popper with confetti",
  "prompt,llm,chatgpt|auto_awesome|✨|a speech bubble with three sparkles",
  "product,idea,invent|lightbulb|💡|a light bulb with short light rays",
  "career,job,promotion,interview|work|💼|a briefcase with an upward arrow",
  "school,homework,student,study|school|🎓|a graduation cap",
  "health,wellness,care|favorite|❤️|a heart with a pulse line",
  "run,walk,steps|directions_run|🏃|a running figure with motion lines",
  "bike,cycling|directions_bike|🚲|a simple bicycle",
  "coffee,cafe|local_cafe|☕|a coffee cup with steam",
  "clean,chore,home|cleaning_services|🧹|a broom with sparkles",
  "save,saving,goal|savings|🎯|a target with an arrow in the center",
  "news,article,blog|newspaper|📰|a folded newspaper",
  "video,movie,film|movie|🎬|a film clapperboard",
  "podcast,radio|podcasts|🎙️|a studio microphone",
  "fishing,fish|set_meal|🐟|a simple fish outline",
  "garden,vegetable,grow|yard|🥕|a carrot with green leaves",
  "game,play,score|emoji_events|🏆|a trophy cup",
  "draw,paint,art,design|palette|🎨|a paint palette with a brush",
  "language,translate|translate|🌐|a globe with letters",
  "clock,time,alarm|alarm|⏰|an alarm clock",
  "sport,ball,football,soccer|sports_soccer|⚽|a football",
  "home,house,real estate|home|🏠|a small house with a heart window",
  "tool,utility,fix|build|🛠️|a wrench crossed with a screwdriver",
  "security,privacy,safe|shield|🛡️|a shield with a check mark",
  "chart,stat,analytics,report|insights|📈|a line chart going up",
  "list,catalog,directory|list_alt|🗂️|stacked index cards",
  "star,favorite,rating|star|⭐|a five-point star",
  "gift,present|redeem|🎁|a gift box with a bow",
  "pray,faith,bible|auto_stories|🕯️|a candle with a soft glow",
  "emergency,first aid|medical_services|🩹|a first-aid kit",
  "water plant,watering|water|🚿|a watering can with drops"
].map(l => { const [k, sym, e, launch] = l.split("|"); return { k: k.split(","), sym, e, launch }; });

KB.archIcon = { utility: "a wrench crossed with a screwdriver", tracker: "a check mark inside a circular progress ring", game: "a pixel-art game controller", learning: "a graduation cap", directory: "stacked index cards", planner: "a calendar page with one highlighted day", business: "a price tag with an upward arrow", wellbeing: "a soft circle with a lotus leaf" };
KB.archColor = { utility: "slate blue", tracker: "sage green", game: "deep purple", learning: "warm orange", directory: "teal", planner: "indigo", business: "navy blue", wellbeing: "soft lavender" };
KB.symEmoji = { home: "🏠", settings: "⚙️", info: "ℹ️", history: "🕘", bar_chart: "📊", search: "🔍", favorite: "❤️", calendar_month: "🗓️", notifications: "🔔", timer: "⏱️", add_circle: "➕", person: "👤", help: "❓", share: "↗️", emoji_events: "🏆", play_circle: "▶️", pause_circle: "⏸️", replay: "🔁", check_circle: "✅", today: "📅", dashboard: "🧭", trending_up: "📈", quiz: "❓", menu_book: "📖", description: "📄", grid_view: "🔲", calculate: "🧮", bookmarks: "🔖", edit_note: "📝", checklist: "☑️", map: "🗺️", sports_esports: "🎮", fact_check: "🧾", article: "📄", storefront: "🏪", style: "🃏", school: "🎓", potted_plant: "🪴", groups: "👥", restaurant_menu: "🍽️", shopping_cart: "🛒", fitness_center: "🏋️", photo_camera: "📷", qr_code_scanner: "🔳", add_task: "➕", add_card: "➕", self_improvement: "🧘", rate_review: "⭐", waving_hand: "👋", account_balance_wallet: "👛", handshake: "🤝", local_florist: "🌸", event_repeat: "🔁", group: "👥", lunch_dining: "🍔", place: "📍", photo_library: "🖼️", local_library: "📚" };
