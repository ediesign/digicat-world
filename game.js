const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const SAVE_KEY = "digicat_world_save_v1";
const WORLD_W = 1024;
const WORLD_H = 1024;
const ZOOM = 1.65; // Zoom in map ikut player

let lang = "bm";
let mode = "title"; // title, world, battle
let selectedPlayerIdx = 0;
let selectedCatIdx = 0;
let showDpad = false;
let dpadDir = null;

// Game state
let state = {
  player: null,
  cat: null,
  px: 512, py: 540,
  cx: 486, cy: 556,
  tx: 512, ty: 540, // tap-to-move target
  hp: 120, maxHp: 120,
  mp: 40, maxMp: 40,
  mood: 100,
  shards: 0,
  chapter: 0, // 0=Bab 1, 1=Bab 2, 2=Bab 3
  coins: 50
};

// Map interactive spots (NPC, Crystal Shards, Wild Cat)
const objects = [
  { id: "elder", type: "npc", x: 512, y: 470, color: "#38bdf8", label: "Elder" },
  { id: "tent",  type: "tent", x: 420, y: 560, color: "#f59e0b", label: "Tent" },
  { id: "shard1", type: "shard", x: 260, y: 310, color: "#22d3ee", taken: false },
  { id: "shard2", type: "shard", x: 760, y: 290, color: "#22d3ee", taken: false },
  { id: "shard3", type: "shard", x: 720, y: 740, color: "#22d3ee", taken: false },
  { id: "wild1",  type: "enemy", x: 640, y: 420, name: "Wild Stray", hp: 70, maxHp: 70, color: "#ef4444" }
];

// Dialogue queue
let dialogueQueue = [];
let activeBattleEnemy = null;

// ===== UI HELPERS =====
function applyLanguage() {
  const t = UI_TEXT[lang];
  document.getElementById("txt-subtitle").textContent = t.subtitle;
  document.getElementById("btn-new-game").textContent = t.newGame;
  document.getElementById("btn-continue").textContent = t.cont;
  document.getElementById("txt-select-title").textContent = t.selectTitle;
  document.getElementById("txt-label-player").textContent = t.labelPlayer;
  document.getElementById("txt-label-cat").textContent = t.labelCat;
  document.getElementById("btn-start-world").textContent = t.enterWorld;
  document.getElementById("txt-menu-title").textContent = t.menuTitle;
  document.getElementById("btn-feed").textContent = t.feed;
  document.getElementById("btn-rest").textContent = t.rest;
  document.getElementById("btn-story-next").textContent = t.storyNext;
  document.getElementById("btn-save").textContent = t.save;
  document.getElementById("btn-close-menu").textContent = t.close;
  document.getElementById("btn-interact").textContent = t.interact;
  document.getElementById("btn-battle-atk").textContent = t.atk;
  document.getElementById("btn-battle-skl").textContent = t.skl;
  document.getElementById("btn-battle-heal").textContent = t.heal;
  document.getElementById("btn-lang-top").textContent = lang.toUpperCase();
}

function buildSelectUI() {
  const pg = document.getElementById("player-grid");
  const cg = document.getElementById("cat-grid");
  pg.innerHTML = "";
  cg.innerHTML = "";

  PLAYERS.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "pick-btn" + (i === selectedPlayerIdx ? " active" : "");
    b.textContent = p.name;
    b.onclick = () => { selectedPlayerIdx = i; SoundEngine.playClick(); buildSelectUI(); };
    pg.appendChild(b);
  });

  CATS.forEach((c, i) => {
    const b = document.createElement("button");
    b.className = "pick-btn" + (i === selectedCatIdx ? " active" : "");
    b.textContent = c.name.split(" ")[0];
    b.onclick = () => { selectedCatIdx = i; SoundEngine.playMeow(); buildSelectUI(); };
    cg.appendChild(b);
  });

  const p = PLAYERS[selectedPlayerIdx];
  document.getElementById("player-stats-box").innerHTML =
    `<b>${p.name}</b> — ${p.role} (${p.passive})<br/>SPD:${p.walkSpd} | Bag:${p.bag} | Bond:+${p.bond}% | Train:+${p.train}% | Luck:+${p.luck}%`;

  const c = CATS[selectedCatIdx];
  document.getElementById("cat-stats-box").innerHTML =
    `<b>${c.name}</b> — ${c.cls} [${c.el}]<br/>HP:${c.hp} MP:${c.mp} ATK:${c.atk} DEF:${c.def} SPD:${c.spd} | Skill: ${c.skill}`;
}

function openDialogue(lines) {
  dialogueQueue = [...lines];
  nextDialogue();
}

function nextDialogue() {
  const box = document.getElementById("dialogue-box");
  if (dialogueQueue.length === 0) {
    box.classList.add("hidden");
    return;
  }
  const line = dialogueQueue.shift();
  document.getElementById("dialogue-speaker").textContent = line.s;
  document.getElementById("dialogue-text").textContent = line.t;
  box.classList.remove("hidden");
  SoundEngine.playClick();
}

function updateHUD() {
  if (!state.player || !state.cat) return;
  document.getElementById("hud-name").textContent = `${state.player.name}`;
  document.getElementById("hud-cat").textContent = `${state.cat.name.split(" ")[0]} HP:${state.hp}/${state.maxHp}`;
}

function saveGame() {
  localStorage.setItem(SAVE_KEY, JSON.stringify({ state, objects, lang }));
  document.getElementById("save-status").textContent = UI_TEXT[lang].savedMsg;
  SoundEngine.playHeal();
}

function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return false;
  const parsed = JSON.parse(raw);
  state = parsed.state;
  if (parsed.lang) lang = parsed.lang;
  parsed.objects.forEach((savedObj, i) => {
    if (objects[i]) Object.assign(objects[i], savedObj);
  });
  return true;
}

// ===== EVENT LISTENERS =====
document.querySelectorAll(".pill-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    lang = btn.dataset.lang;
    applyLanguage();
  };
});

document.getElementById("btn-lang-top").onclick = () => {
  lang = lang === "bm" ? "en" : "bm";
  applyLanguage();
};

document.getElementById("btn-audio").onclick = (e) => {
  SoundEngine.init();
  const on = SoundEngine.toggle();
  e.target.textContent = on ? "🔊" : "🔇";
  if (on) SoundEngine.startBGM();
};

document.getElementById("btn-controls-toggle").onclick = () => {
  showDpad = !showDpad;
  document.getElementById("dpad").classList.toggle("hidden", !showDpad);
};

document.querySelectorAll("#dpad .dp").forEach(b => {
  const start = (e) => { e.preventDefault(); dpadDir = b.dataset.dir; };
  const stop = () => { dpadDir = null; };
  b.addEventListener("pointerdown", start);
  b.addEventListener("pointerup", stop);
  b.addEventListener("pointerleave", stop);
});

document.getElementById("btn-new-game").onclick = () => {
  SoundEngine.init();
  SoundEngine.playClick();
  document.getElementById("screen-title").classList.add("hidden");
  document.getElementById("screen-select").classList.remove("hidden");
  buildSelectUI();
};

document.getElementById("btn-continue").onclick = () => {
  if (loadGame()) {
    SoundEngine.init();
    SoundEngine.startBGM();
    startWorld(false);
  }
};

document.getElementById("btn-start-world").onclick = () => {
  const p = PLAYERS[selectedPlayerIdx];
  const c = CATS[selectedCatIdx];
  state = {
    player: p, cat: c,
    px: 512, py: 540, cx: 486, cy: 556, tx: 512, ty: 540,
    hp: c.hp, maxHp: c.hp, mp: c.mp, maxMp: c.mp,
    mood: 100, shards: 0, chapter: 0, coins: 50
  };
  SoundEngine.playMeow();
  SoundEngine.startBGM();
  startWorld(true);
};

function startWorld(playIntro) {
  mode = "world";
  document.getElementById("screen-title").classList.add("hidden");
  document.getElementById("screen-select").classList.add("hidden");
  document.getElementById("top-hud").classList.remove("hidden");
  document.getElementById("context-bar").classList.remove("hidden");
  applyLanguage();
  updateHUD();
  if (playIntro) openDialogue(STORY_CHAPTERS[lang][0]);
}

document.getElementById("dialogue-box").onclick = nextDialogue;

// TAP-TO-MOVE on canvas
canvas.addEventListener("pointerdown", (e) => {
  if (mode !== "world") return;
  if (!document.getElementById("dialogue-box").classList.contains("hidden")) return;
  const rect = canvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
  const camX = state.px - canvas.width / (2 * ZOOM);
  const camY = state.py - canvas.height / (2 * ZOOM);
  state.tx = Math.max(40, Math.min(WORLD_W - 40, camX + sx / ZOOM));
  state.ty = Math.max(40, Math.min(WORLD_H - 40, camY + sy / ZOOM));
  SoundEngine.playStep();
});

// MENU
document.getElementById("btn-menu").onclick = () => {
  document.getElementById("save-status").textContent = "";
  document.getElementById("menu-stats").innerHTML =
    `<b>${state.player.name} & ${state.cat.name}</b><br/>HP: ${state.hp}/${state.maxHp} | MP: ${state.mp}/${state.maxMp} | Mood: ${state.mood}%<br/>Shards: ${state.shards}/3 | Coins: ${state.coins}`;
  document.getElementById("screen-menu").classList.remove("hidden");
};
document.getElementById("btn-close-menu").onclick = () => document.getElementById("screen-menu").classList.add("hidden");
document.getElementById("btn-save").onclick = saveGame;
document.getElementById("btn-feed").onclick = () => {
  state.hp = Math.min(state.maxHp, state.hp + 25);
  state.mood = Math.min(100, state.mood + 15);
  SoundEngine.playMeow(); SoundEngine.playHeal(); updateHUD();
};
document.getElementById("btn-rest").onclick = () => {
  state.hp = state.maxHp; state.mp = state.maxMp;
  SoundEngine.playHeal(); updateHUD();
};
document.getElementById("btn-story-next").onclick = () => {
  document.getElementById("screen-menu").classList.add("hidden");
  state.chapter = (state.chapter + 1) % 3;
  openDialogue(STORY_CHAPTERS[lang][state.chapter]);
};

// INTERACT & BATTLE
let nearestObj = null;
document.getElementById("btn-interact").onclick = () => {
  if (!nearestObj) return;
  if (nearestObj.type === "npc") {
    openDialogue(STORY_CHAPTERS[lang][state.chapter]);
    state.chapter = Math.min(2, state.chapter + 1);
  } else if (nearestObj.type === "tent") {
    state.hp = state.maxHp; state.mp = state.maxMp;
    SoundEngine.playHeal();
    openDialogue([{ s: state.cat.name, t: lang === "bm" ? "Meow! HP & MP dah penuh semula!" : "Meow! HP & MP fully restored!" }]);
  } else if (nearestObj.type === "shard" && !nearestObj.taken) {
    nearestObj.taken = true;
    state.shards++;
    SoundEngine.playHeal();
    openDialogue([{ s: "System", t: lang === "bm" ? `Jumpa Serpihan Kristal! (${state.shards}/3)` : `Found a Crystal Shard! (${state.shards}/3)` }]);
  } else if (nearestObj.type === "enemy") {
    activeBattleEnemy = nearestObj;
    mode = "battle";
    SoundEngine.playMeow();
    toggleBattleButtons(true);
  }
  updateHUD();
};

function toggleBattleButtons(inBattle) {
  document.getElementById("btn-interact").classList.toggle("hidden", inBattle);
  document.getElementById("btn-battle-atk").classList.toggle("hidden", !inBattle);
  document.getElementById("btn-battle-skl").classList.toggle("hidden", !inBattle);
  document.getElementById("btn-battle-heal").classList.toggle("hidden", !inBattle);
}

function doBattleTurn(dmg, mpCost = 0, isHeal = false) {
  if (!activeBattleEnemy) return;
  if (isHeal) {
    state.hp = Math.min(state.maxHp, state.hp + 30);
    SoundEngine.playHeal();
  } else {
    if (state.mp < mpCost) return;
    state.mp -= mpCost;
    activeBattleEnemy.hp = Math.max(0, activeBattleEnemy.hp - dmg);
    SoundEngine.playHit();
  }
  if (activeBattleEnemy.hp <= 0) {
    activeBattleEnemy.hp = activeBattleEnemy.maxHp; // respawn later
    state.coins += 25;
    mode = "world";
    toggleBattleButtons(false);
    openDialogue([{ s: "Victory!", t: lang === "bm" ? `Menang! Dapat 25 Crystal Coins.` : `You won! Earned 25 Crystal Coins.` }]);
    activeBattleEnemy = null;
  } else {
    // Enemy counter
    state.hp = Math.max(1, state.hp - Math.max(4, 14 - Math.floor(state.cat.def / 2)));
  }
  updateHUD();
}

document.getElementById("btn-battle-atk").onclick = () => doBattleTurn(state.cat.atk, 0, false);
document.getElementById("btn-battle-skl").onclick = () => doBattleTurn(Math.round(state.cat.atk * 1.7), 12, false);
document.getElementById("btn-battle-heal").onclick = () => doBattleTurn(0, 0, true);

// ===== GAME LOOP =====
function update() {
  if (mode !== "world" || !state.player) return;

  const spd = state.player.walkSpd / 45;
  if (dpadDir === "up")    state.ty = state.py - 12;
  if (dpadDir === "down")  state.ty = state.py + 12;
  if (dpadDir === "left")  state.tx = state.px - 12;
  if (dpadDir === "right") state.tx = state.px + 12;

  const dx = state.tx - state.px;
  const dy = state.ty - state.py;
  const dist = Math.hypot(dx, dy);
  if (dist > 2) {
    state.px += (dx / dist) * spd;
    state.py += (dy / dist) * spd;
  }

  // Cat follows player smoothly
  const cdx = state.px - 22 - state.cx;
  const cdy = state.py + 14 - state.cy;
  const cdist = Math.hypot(cdx, cdy);
  if (cdist > 10) {
    state.cx += (cdx / cdist) * (spd * 0.92);
    state.cy += (cdy / cdist) * (spd * 0.92);
  }

  // Check nearest interactable
  nearestObj = null;
  for (const o of objects) {
    if (o.taken) continue;
    if (Math.hypot(state.px - o.x, state.py - o.y) < 42) {
      nearestObj = o;
      break;
    }
  }
  const btnInt = document.getElementById("btn-interact");
  if (mode === "world") {
    btnInt.classList.toggle("hidden", !nearestObj);
  }
}

function drawWorld() {
  ctx.fillStyle = "#0ea5e9"; // Sky ocean
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.scale(ZOOM, ZOOM);
  const camX = state.px - canvas.width / (2 * ZOOM);
  const camY = state.py - canvas.height / (2 * ZOOM);
  ctx.translate(-camX, -camY);

  // Floating Crystal Island Grass Grid
  ctx.fillStyle = "#16a34a";
  ctx.fillRect(100, 100, WORLD_W - 200, WORLD_H - 200);
  ctx.strokeStyle = "#15803d";
  ctx.lineWidth = 1;
  for (let x = 100; x <= WORLD_W - 100; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x, WORLD_H - 100); ctx.stroke();
  }
  for (let y = 100; y <= WORLD_H - 100; y += 32) {
    ctx.beginPath(); ctx.moveTo(100, y); ctx.lineTo(WORLD_W - 100, y); ctx.stroke();
  }

  // Tap target marker
  if (Math.hypot(state.tx - state.px, state.ty - state.py) > 6) {
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.strokeRect(state.tx - 5, state.ty - 5, 10, 10);
  }

  // Draw Objects
  for (const o of objects) {
    if (o.taken) continue;
    ctx.fillStyle = o.color;
    ctx.fillRect(o.x - 10, o.y - 10, 20, 20);
    ctx.strokeStyle = "#0f172a";
    ctx.strokeRect(o.x - 10, o.y - 10, 20, 20);
  }

  // Draw Partner Cat (pixel placeholder)
  ctx.fillStyle = state.cat.color;
  ctx.fillRect(Math.round(state.cx - 6), Math.round(state.cy - 6), 12, 10);
  ctx.fillRect(Math.round(state.cx - 6), Math.round(state.cy - 9), 3, 3); // ear
  ctx.fillRect(Math.round(state.cx + 3), Math.round(state.cy - 9), 3, 3); // ear

  // Draw Player (pixel placeholder)
  ctx.fillStyle = state.player.color;
  ctx.fillRect(Math.round(state.px - 7), Math.round(state.py - 12), 14, 18);
  ctx.fillStyle = "#fde68a"; // head
  ctx.fillRect(Math.round(state.px - 5), Math.round(state.py - 18), 10, 8);

  ctx.restore();
}

function drawBattle() {
  ctx.fillStyle = "#1e1b4b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Enemy Cat
  ctx.fillStyle = activeBattleEnemy.color;
  ctx.fillRect(140, 150, 80, 70);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 14px Courier New";
  ctx.fillText(`${activeBattleEnemy.name} HP: ${activeBattleEnemy.hp}/${activeBattleEnemy.maxHp}`, 90, 130);

  // Player Cat
  ctx.fillStyle = state.cat.color;
  ctx.fillRect(140, 390, 80, 70);
  ctx.fillStyle = "#38bdf8";
  ctx.fillText(`${state.cat.name} HP:${state.hp} MP:${state.mp}`, 75, 370);
}

function loop() {
  update();
  if (mode === "world") drawWorld();
  else if (mode === "battle") drawBattle();
  requestAnimationFrame(loop);
}

// Init
if (localStorage.getItem(SAVE_KEY)) {
  document.getElementById("btn-continue").classList.remove("hidden");
}
applyLanguage();
loop();