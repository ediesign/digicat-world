const PLAYERS = [
  { id: "khai",   name: "Khai",   role: "Junior Runner",   walkSpd: 100, bag: 12, stamina: 90,  bond: 10, train: 5,  luck: 10, color: "#dc2626", passive: "Quick Dash" },
  { id: "luna",   name: "Luna",   role: "Cat Whisperer",   walkSpd: 90,  bag: 12, stamina: 85,  bond: 25, train: 5,  luck: 15, color: "#c084fc", passive: "Purr Harmony" },
  { id: "danial", name: "Danial", role: "Speed Trainer",   walkSpd: 95,  bag: 16, stamina: 100, bond: 10, train: 20, luck: 5,  color: "#2563eb", passive: "Pro Drill" },
  { id: "laura",  name: "Laura",  role: "Crystal Seeker",  walkSpd: 90,  bag: 18, stamina: 95,  bond: 15, train: 10, luck: 25, color: "#10b981", passive: "Crystal Sense" },
  { id: "eddie",  name: "Eddie",  role: "Field Veteran",   walkSpd: 80,  bag: 25, stamina: 125, bond: 5,  train: 15, luck: 10, color: "#0f766e", passive: "Heavy Pack" },
  { id: "leenda", name: "Leenda", role: "Tactician",       walkSpd: 85,  bag: 22, stamina: 110, bond: 15, train: 15, luck: 15, color: "#9f1239", passive: "Tactical Link" }
];

const CATS = [
  { id: "bara",   name: "Bara (Oyen)",     cls: "Flame Brawler",  el: "Fire",  weak: "Water/Ice",   hp: 120, mp: 40, atk: 18, def: 10, spd: 14, color: "#f97316", skill: "Fire Claw Slash" },
  { id: "nyx",    name: "Nyx (Hitam)",     cls: "Shadow Mage",    el: "Dark",  weak: "Light",       hp: 85,  mp: 95, atk: 16, def: 8,  spd: 16, color: "#334155", skill: "Ghost Flame" },
  { id: "mori",   name: "Mori (Tompok)",   cls: "Forest Druid",   el: "Nature",weak: "Fire/Poison", hp: 110, mp: 75, atk: 10, def: 12, spd: 12, color: "#84cc16", skill: "Leaf Swirl" },
  { id: "crysta", name: "Crysta (Parsi)",  cls: "Royal Ice Noble",el: "Ice",   weak: "Fire/Steel",  hp: 95,  mp: 90, atk: 15, def: 11, spd: 10, color: "#e0f2fe", skill: "Ice Shard Burst" },
  { id: "chrono", name: "Chrono (Siam)",   cls: "Chrono-Scholar", el: "Wind",  weak: "Earth/Dark",  hp: 90,  mp: 85, atk: 14, def: 9,  spd: 18, color: "#d6d3d1", skill: "Sonic Meow Wave" },
  { id: "vex",    name: "Vex (Tuksedo)",   cls: "Phantom Thief",  el: "Volt",  weak: "Earth",       hp: 95,  mp: 65, atk: 17, def: 9,  spd: 19, color: "#0f172a", skill: "Lightning Pounce" },
  { id: "batu",   name: "Batu (Kelabu)",   cls: "Rune Knight",    el: "Earth", weak: "Water/Nature",hp: 150, mp: 35, atk: 12, def: 20, spd: 7,  color: "#64748b", skill: "Earth Rock Wall" },
  { id: "taufan", name: "Taufan (Harimau)",cls: "Wind Ranger",    el: "Wind",  weak: "Ice/Volt",    hp: 105, mp: 55, atk: 16, def: 10, spd: 17, color: "#a16207", skill: "Wind Aura Ring" },
  { id: "rimau",  name: "Rimau (Bengal)",  cls: "Wild Scout",     el: "Nature",weak: "Fire/Poison", hp: 115, mp: 50, atk: 19, def: 11, spd: 16, color: "#d97706", skill: "Lightning Pounce" },
  { id: "awan",   name: "Awan (Scottish)", cls: "Astral Healer",  el: "Light", weak: "Dark/Volt",   hp: 130, mp: 80, atk: 9,  def: 14, spd: 11, color: "#bae6fd", skill: "Starlight Beam" }
];

const UI_TEXT = {
  bm: {
    subtitle: "Pulau Kristal Terapung",
    newGame: "MULA BARU",
    cont: "SAMBUNG",
    selectTitle: "PILIH WATAK & KUCING",
    labelPlayer: "Pemain (Tamer)",
    labelCat: "Kucing Permulaan",
    enterWorld: "MASUK DUNIA",
    menuTitle: "MENU & PENJAGAAN",
    feed: "Bagi Makan Ikan (+HP/Mood)",
    rest: "Rehat di Khemah (+HP/MP)",
    storyNext: "Sambung Cerita (Bab 1–3)",
    save: "Simpan (Local Save)",
    close: "Tutup",
    savedMsg: "Berjaya disimpan ke peranti!",
    interact: "PERIKSA",
    atk: "SERANG",
    skl: "KUASA",
    heal: "MAKAN"
  },
  en: {
    subtitle: "Floating Crystal Island",
    newGame: "NEW GAME",
    cont: "CONTINUE",
    selectTitle: "CHOOSE TAMER & CAT",
    labelPlayer: "Player (Tamer)",
    labelCat: "Starter Cat",
    enterWorld: "ENTER WORLD",
    menuTitle: "MENU & CARE",
    feed: "Feed Fish (+HP/Mood)",
    rest: "Rest at Tent (+HP/MP)",
    storyNext: "Play Story (Ch 1–3)",
    save: "Save Game (Local)",
    close: "Close",
    savedMsg: "Saved to local storage!",
    interact: "CHECK",
    atk: "ATTACK",
    skl: "SKILL",
    heal: "FEED"
  }
};

// STORY SCRIPTS: BAB 1, BAB 2, BAB 3 (Bilingual BM / EN)
const STORY_CHAPTERS = {
  bm: [
    // BAB 1: Pengenalan & Gameplay
    [
      { s: "Tetua Kristal", t: "Selamat datang ke DIGICAT WORLD! Kau kini berada di Pulau Kristal Terapung." },
      { s: "Tetua Kristal", t: "Kucing peliharaanmu akan sentiasa mengekori setiap langkahmu. Sentuh mana-mana tempat di atas peta untuk bergerak." },
      { s: "Tetua Kristal", t: "Jangan lupa jaga kebajikan kucingmu—tekan Menu (☰) untuk bagi makan atau rehat di khemah supaya Mood & HP sentiasa penuh." }
    ],
    // BAB 2: Misi Game
    [
      { s: "Tetua Kristal", t: "BAB 2: Misi Utama — Krystal Teras di pulau ini mulai retak dan hilang cahayanya." },
      { s: "Tetua Kristal", t: "Kucing-kucing liar menjadi gelisah. Tugasmu adalah mengumpul 3 Serpihan Kristal sambil melatih kucingmu menjadi lebih kuat." },
      { s: "Tetua Kristal", t: "Hampiri Kucing Liar atau Kristal Biru di peta dan tekan butang PERIKSA bila ia muncul." }
    ],
    // BAB 3: Teroka Peta
    [
      { s: "Tetua Kristal", t: "BAB 3: Menjelajah Pulau — Utara pulau terletaknya Taman Cendawan, manakala di Timur ada Kuil Kuno." },
      { s: "Tetua Kristal", t: "Kamera akan mengikut pergerakanmu. Terokai setiap sudut pulau untuk mencari rahsia dan menguji kuasa kucingmu!" },
      { s: "Kucingmu", t: "Meow~! Jom kita mula pengembaraan kita sekarang!" }
    ]
  ],
  en: [
    // CHAPTER 1: Intro & Gameplay
    [
      { s: "Crystal Elder", t: "Welcome to DIGICAT WORLD! You have arrived on the Floating Crystal Island." },
      { s: "Crystal Elder", t: "Your partner cat will always follow your steps. Simply tap anywhere on the map to walk." },
      { s: "Crystal Elder", t: "Take good care of your cat—open the Menu (☰) to feed fish or rest at the tent to keep HP & Mood high." }
    ],
    // CHAPTER 2: The Mission
    [
      { s: "Crystal Elder", t: "CHAPTER 2: The Mission — The island's Core Crystal is cracking and losing its light." },
      { s: "Crystal Elder", t: "Wild cats have grown restless. Your quest is to gather 3 Crystal Shards while training your partner cat." },
      { s: "Crystal Elder", t: "Walk near a Wild Cat or Glowing Crystal and tap the CHECK button when it appears." }
    ],
    // CHAPTER 3: Explore the Map
    [
      { s: "Crystal Elder", t: "CHAPTER 3: Exploring the Island — To the North lies the Mushroom Grove, and to the East stands the Ancient Shrine." },
      { s: "Crystal Elder", t: "The camera follows your movement closely. Explore every corner to uncover secrets and test your cat's skills!" },
      { s: "Your Cat", t: "Meow~! Let's begin our adventure right now!" }
    ]
  ]
};