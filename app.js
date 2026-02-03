/*
EDIT CONFIG BELOW
- herName
- emotionLabels
- letter text
- WhatsApp message template
Open index.html in a browser to run locally.
*/
const CONFIG = {
  herName: "Sara",
  messages: [
    "El primer café que nos dejó sonrojados ☕",
    "Nuestro humor negro peruano 🤫",
    "Tu risa que arregla mi día 😄",
    "Mis galletas sorpresa del Gazteka 🍪",
    "La cita del MOP con miraditas 🎨",
    "Atardecer + fotos + besito 🌇",
    "La caminata bajo la lluvia 🌧️",
    "Tus sustos cuando te abrazo sin hacer ruido 🙈",
    "Tus mini‑bailes en la cocina 💃",
    "Abrazo panda nivel pro 🐼"
  ],
  letterTitle: "Feliz 2º aniversario ❤️",
  letterBody:
    "Mi amor,\n" +
    "Si me preguntas qué es el amor, te diría que es querer a alguien.\n" +
    "Pero si me preguntas qué es amar…amar es el cada día.\n\n" +
    "Es despertarte y pensar: ¿cómo puedo hacer que hoy se sienta querida?\n" +
    "Es cuidar de esa persona sin hacer ruido.\n" +
    "Es apoyarla en cada etapa: cuando crece, cuando duda, cuando todo va bien y cuando no.\n" +
    "Cuando está fuerte, y también cuando se rompe un poquito y llora.\n\n" +
    "Amar es elegirte incluso en los días normales.\n" +
    "Es mirarte y seguir sintiendo que eres mi lugar.\n\n" +
    "Gracias por estos dos años, por ser mi compañera, mi calma y mi casa.\n" +
    "Yo te elijo. Hoy, mañana, y en todas nuestras versiones.\n\n" +
    "Feliz aniversario, mi vida.\n" +
    "Unai SM\n" +
    "Firmado atentamente, el gato.",
  signature: "— Unai",
  emotionLabels: ["REÍR", "AMOR", "COMPARTIR"],
  emotionCodes: {
    "REÍR": "PANDA-FUN",
    "AMOR": "PANDA-LOVE",
    "COMPARTIR": "PANDA-SHARE"
  },
  whatsappTemplate: "Elegí [EMOCION] 💘. Mi código es [CODE]",
  noClickJokes: [
    "Ese NO te manda a farmear hojas en Octopath 🎮",
    "¿NO? Te tocan burpees extra, entrenadora 💪",
    "Ese NO tiene mal CTR… hagamos A/B test con un SÍ 📈",
    "El NO activó “ruta alterna” en Octopath 🗺️",
    "Ese NO no pasa el funnel, cambia a SÍ ✔️",
    "NO = 10 sentadillas más 😅",
    "En Octopath, ese NO es un boss final 🐙",
    "Ese NO tiene mala conversión… optimicemos 😏",
    "El NO se fue al cooldown del gym ⏳",
    "Ese NO necesita warm‑up primero 🔥",
    "NO detectado: recalculando estrategia 📊",
    "Ese NO se pierde en el mapa de Octopath ✨",
    "Sugerencia de la entrenadora: elige SÍ 💯",
    "NO cancelado por altas KPI de amor 💖",
    "Octopath dice: camino bloqueado, elige SÍ 🚪",
    "NO registrado… y enviado a la papelera 🗑️",
    "Ese NO tiene menos vida que un slime 😬",
    "NO rechazado por el comité del caos 🤡",
    "Lo siento, ese NO está en la build de hoy 🧪",
    "Ese NO va al banco de suplentes 🏋️‍♀️",
    "NO detectado: protocolo “te quiero” activado ❤️‍🔥",
    "Ese NO no llega al mínimo de marketing 😅",
    "NO bloqueado por exceso de ternura 🐾",
    "Ese NO se quedó sin stamina 🎮",
    "Error 404: NO no encontrado 😇",
    "Ese NO fue nerfeado en el último parche 🛠️",
    "NO = cardio extra y una sonrisa 😈",
    "NO en revisión por la entrenadora ✅",
    "Nope… digo, NOPE 🌪️"
  ],

  targetScore: 10,
  baseSpawnPerSec: 1.2,
  maxSpawnPerSec: 4.8,
  baseFallSpeed: 180,
  maxFallSpeed: 560,
  brokenHeartBaseProb: 0.32,
  brokenHeartMaxProb: 0.6,
  playAreaPadding: 18,
  pandaSize: 56,
  itemSize: 34,
  failRestartDelayMs: 650
};

const TEST_MODE = new URLSearchParams(window.location.search).has("test");
if (TEST_MODE) {
  CONFIG.targetScore = 3;
  CONFIG.brokenHeartBaseProb = 0;
  CONFIG.brokenHeartMaxProb = 0;
  CONFIG.baseSpawnPerSec = 4;
  CONFIG.maxSpawnPerSec = 4;
  CONFIG.baseFallSpeed = 160;
  CONFIG.maxFallSpeed = 160;
}

const state = {
  screen: "intro",
  lastDodgeTime: 0
};

let choiceLocked = false;
let currentEmotion = null;
let currentCode = null;

const screens = {
  intro: document.getElementById("screen-intro"),
  game: document.getElementById("screen-game"),
  final: document.getElementById("screen-final"),
  choose: document.getElementById("screen-choose"),
  code: document.getElementById("screen-code")
};

const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const buttonArea = document.getElementById("button-area");
const captionEl = document.getElementById("caption");
const toastEl = document.getElementById("toast");
const introHeadline = document.getElementById("intro-headline");
const letterTitle = document.getElementById("letter-title");
const letterBody = document.getElementById("letter-body");
const signatureEl = document.getElementById("signature");
const revealBtn = document.getElementById("reveal-btn");
const resetLink = document.querySelector(".reset");
const choiceButtons = Array.from(document.querySelectorAll(".choice-card"));
const codePill = document.getElementById("secret-code");
const copyBtn = document.getElementById("copy-code");
const sendBtn = document.getElementById("send-whatsapp");
const fallbackWrap = document.getElementById("copy-fallback");
const fallbackInput = document.getElementById("fallback-input");

const heartCountEl = document.getElementById("heart-count");
const heartTargetEl = document.getElementById("heart-target");
const progressBar = document.getElementById("progress-bar");
const playArea = document.getElementById("play-area");
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const pandaSprite = new Image();
pandaSprite.src = "game.png";
let pandaReady = false;
pandaSprite.decoding = "async";
let pandaAspect = 1;
pandaSprite.onload = () => {
  pandaReady = true;
  pandaAspect = pandaSprite.naturalHeight / pandaSprite.naturalWidth || 1;
  resizeCanvas();
};
const dragHint = document.getElementById("drag-hint");
const messageEl = document.getElementById("game-message");
const messageListEl = document.getElementById("message-list");
const unlockBtn = document.getElementById("unlock-btn");
const flashEl = document.getElementById("flash");
const helpBtn = document.getElementById("help-btn");
const overlay = document.getElementById("controls-overlay");
const closeOverlay = document.getElementById("close-overlay");

let captionTimer = null;

const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const eyes = Array.from(document.querySelectorAll(".eye"));
const pupils = Array.from(document.querySelectorAll(".pupil"));

function setIntroText() {
  introHeadline.innerHTML = `👀 <span class="name">${CONFIG.herName}</span>, ¿quieres ser mi cita de aniversario?`;
  letterTitle.textContent = CONFIG.letterTitle;
  letterBody.textContent = CONFIG.letterBody.split("[HerName]").join(CONFIG.herName);
  signatureEl.textContent = CONFIG.signature;
  heartTargetEl.textContent = String(CONFIG.targetScore);
  choiceButtons.forEach((btn, index) => {
    const label = CONFIG.emotionLabels[index] || btn.dataset.emotion;
    btn.dataset.emotion = label;
    const title = btn.querySelector(".choice-title");
    if (title) title.textContent = label;
  });
}

function startCaptionCycle() {
  if (captionTimer) {
    clearInterval(captionTimer);
  }
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  window.setTimeout(() => toastEl.classList.remove("show"), 5000);
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function setCaptionFromJoke(joke) {
  captionEl.textContent = `↗ ${joke}`;
}

function lockChoiceUI(selectedEmotion) {
  choiceButtons.forEach((btn) => {
    const emotion = btn.dataset.emotion;
    if (emotion === selectedEmotion) {
      btn.classList.add("selected");
    } else {
      btn.classList.add("disabled");
    }
  });
}

function resetChoiceUI() {
  choiceButtons.forEach((btn) => {
    btn.classList.remove("selected", "disabled");
  });
}

function showCodeScreen(emotion, code) {
  codePill.textContent = code;
  fallbackInput.value = code;
  fallbackWrap.hidden = true;
  showScreen("code");
}

function showScreen(name) {
  state.screen = name;
  Object.entries(screens).forEach(([key, node]) => {
    const isActive = key === name;
    node.classList.toggle("active", isActive);
    node.setAttribute("aria-hidden", String(!isActive));
  });
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

const STORAGE_KEYS = {
  emotion: "anniversaryEmotion",
  code: "anniversaryCode"
};

function getStoredSelection() {
  return {
    emotion: localStorage.getItem(STORAGE_KEYS.emotion),
    code: localStorage.getItem(STORAGE_KEYS.code)
  };
}

function storeSelection(emotion, code) {
  localStorage.setItem(STORAGE_KEYS.emotion, emotion);
  localStorage.setItem(STORAGE_KEYS.code, code);
}

function clearSelection() {
  localStorage.removeItem(STORAGE_KEYS.emotion);
  localStorage.removeItem(STORAGE_KEYS.code);
}

function buildCode(emotion) {
  return CONFIG.emotionCodes[emotion] || `${CONFIG.codePrefix}-${emotion}`;
}

function buildWhatsappMessage(emotion, code) {
  return CONFIG.whatsappTemplate
    .replace("[EMOCION]", emotion)
    .replace("[CODE]", code);
}

function getPandaDims() {
  const width = CONFIG.pandaSize;
  const height = pandaReady ? width * pandaAspect : width;
  return {
    width,
    height,
    halfW: width / 2,
    halfH: height / 2,
    r: Math.min(width, height) / 2
  };
}

function rectsOverlap(a, b) {
  return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

let dodgeTimer = null;
function moveNoButton(isInitial = false) {
  const areaRect = buttonArea.getBoundingClientRect();
  const yesRect = yesBtn.getBoundingClientRect();
  const noWidth = noBtn.offsetWidth || 70;
  const noHeight = noBtn.offsetHeight || 34;
  const padding = 6;

  const areaXMin = padding;
  const areaYMin = padding;
  const areaXMax = Math.max(padding, areaRect.width - noWidth - padding);
  const areaYMax = Math.max(padding, areaRect.height - noHeight - padding);

  let x = areaXMin;
  let y = areaYMin;

  if (isInitial) {
    x = clamp(areaRect.width * 0.64, areaXMin, areaXMax);
    y = clamp(areaRect.height * 0.55, areaYMin, areaYMax);
  } else {
    const yesLeft = yesRect.left - areaRect.left;
    const yesTop = yesRect.top - areaRect.top;
    const yesRight = yesLeft + yesRect.width;
    const yesBottom = yesTop + yesRect.height;

    const forbidden = {
      left: yesLeft - noWidth,
      right: yesRight,
      top: yesTop - noHeight,
      bottom: yesBottom
    };

    const zones = [];
    const leftZone = {
      xMin: areaXMin,
      xMax: Math.min(forbidden.left - padding, areaXMax),
      yMin: areaYMin,
      yMax: areaYMax
    };
    if (leftZone.xMax > leftZone.xMin) zones.push(leftZone);

    const rightZone = {
      xMin: Math.max(forbidden.right + padding, areaXMin),
      xMax: areaXMax,
      yMin: areaYMin,
      yMax: areaYMax
    };
    if (rightZone.xMax > rightZone.xMin) zones.push(rightZone);

    const topZone = {
      xMin: areaXMin,
      xMax: areaXMax,
      yMin: areaYMin,
      yMax: Math.min(forbidden.top - padding, areaYMax)
    };
    if (topZone.yMax > topZone.yMin) zones.push(topZone);

    const bottomZone = {
      xMin: areaXMin,
      xMax: areaXMax,
      yMin: Math.max(forbidden.bottom + padding, areaYMin),
      yMax: areaYMax
    };
    if (bottomZone.yMax > bottomZone.yMin) zones.push(bottomZone);

    if (zones.length) {
      const areas = zones.map((z) => Math.max(1, (z.xMax - z.xMin) * (z.yMax - z.yMin)));
      const total = areas.reduce((a, b) => a + b, 0);
      let pick = Math.random() * total;
      let chosen = zones[0];
      for (let i = 0; i < zones.length; i += 1) {
        pick -= areas[i];
        if (pick <= 0) {
          chosen = zones[i];
          break;
        }
      }
      x = chosen.xMin + Math.random() * (chosen.xMax - chosen.xMin);
      y = chosen.yMin + Math.random() * (chosen.yMax - chosen.yMin);
    } else {
      x = areaXMin + Math.random() * (areaXMax - areaXMin);
      y = areaYMin + Math.random() * (areaYMax - areaYMin);
    }
  }

  noBtn.style.setProperty("--x", `${x}px`);
  noBtn.style.setProperty("--y", `${y}px`);
  if (!isInitial) {
    noBtn.classList.add("dodging");
    if (dodgeTimer) {
      clearTimeout(dodgeTimer);
    }
    dodgeTimer = setTimeout(() => noBtn.classList.remove("dodging"), 180);
  }
}

function handleDodge(clientX, clientY) {
  if (state.screen !== "intro") return;
  const now = Date.now();
  if (now - state.lastDodgeTime < 120) return;
  const noRect = noBtn.getBoundingClientRect();
  const centerX = noRect.left + noRect.width / 2;
  const centerY = noRect.top + noRect.height / 2;
  const distance = Math.hypot(clientX - centerX, clientY - centerY);
  if (distance < 70) {
    state.lastDodgeTime = now;
    moveNoButton();
  }
}

function updatePointer(clientX, clientY) {
  pointer.x = clientX;
  pointer.y = clientY;
  handleDodge(clientX, clientY);
}

function updateEyes() {
  eyes.forEach((eye, index) => {
    const pupil = pupils[index];
    if (!pupil) return;
    const rect = eye.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = pointer.x - centerX;
    const dy = pointer.y - centerY;
    const dist = Math.hypot(dx, dy) || 1;
    const maxMove = 6;
    const moveX = (dx / dist) * Math.min(maxMove, dist / 10);
    const moveY = (dy / dist) * Math.min(maxMove, dist / 10);
    pupil.style.transform = `translate(${moveX}px, ${moveY}px)`;
  });
}

const game = {
  width: 0,
  height: 0,
  score: 0,
  items: [],
  particles: [],
  confetti: [],
  emojiBursts: [],
  accumulator: 0,
  panda: {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    r: CONFIG.pandaSize / 2
  },
  dragging: false,
  pointerId: null,
  fail: false,
  complete: false
};

function resizeCanvas() {
  const rect = playArea.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  game.width = rect.width;
  game.height = rect.height;
  const dims = getPandaDims();
  game.panda.r = dims.r;
  game.panda.x = clamp(game.panda.x || rect.width / 2, dims.halfW, rect.width - dims.halfW);
  game.panda.y = clamp(game.panda.y || rect.height * 0.7, dims.halfH, rect.height - dims.halfH);
  game.panda.targetX = clamp(game.panda.targetX || game.panda.x, dims.halfW, rect.width - dims.halfW);
  game.panda.targetY = clamp(game.panda.targetY || game.panda.y, dims.halfH, rect.height - dims.halfH);
}

function resetGame() {
  game.score = 0;
  game.items = [];
  game.particles = [];
  game.confetti = [];
  game.emojiBursts = [];
  game.accumulator = 0;
  game.fail = false;
  game.complete = false;
  game.panda.x = game.width / 2;
  game.panda.y = game.height * 0.7;
  game.panda.targetX = game.panda.x;
  game.panda.targetY = game.panda.y;
  unlockBtn.classList.add("hidden");
  messageListEl.classList.add("hidden");
  dragHint.classList.remove("hidden");
  updateHud();
  hideMessage();
}

function updateHud() {
  heartCountEl.textContent = String(game.score);
  const progress = clamp(game.score / CONFIG.targetScore, 0, 1);
  progressBar.style.width = `${Math.round(progress * 100)}%`;
}

let messageTimer = null;
function showMessage(text) {
  messageEl.textContent = text;
  messageEl.classList.add("show");
  if (messageTimer) {
    clearTimeout(messageTimer);
  }
  messageTimer = setTimeout(() => hideMessage(), 4000);
}

function hideMessage() {
  messageEl.classList.remove("show");
}

function renderMessageList() {
  const items = CONFIG.messages.map((msg) => `<li>${msg}</li>`).join("");
  messageListEl.innerHTML = `<ul>${items}</ul>`;
}

function spawnParticles(x, y, color = "#ff5b7a") {
  const count = 10;
  for (let i = 0; i < count; i += 1) {
    game.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 140,
      vy: (Math.random() - 0.6) * 140,
      life: 0.4 + Math.random() * 0.2,
      size: 2 + Math.random() * 2,
      color
    });
  }
}

function spawnConfetti() {
  const colors = ["#ffd166", "#ff9db4", "#9bf6ff", "#bdb2ff", "#ffe0b5"];
  const count = 70;
  for (let i = 0; i < count; i += 1) {
    game.confetti.push({
      x: Math.random() * game.width,
      y: -20 - Math.random() * 120,
      vx: (Math.random() - 0.5) * 40,
      vy: 40 + Math.random() * 80,
      size: 4 + Math.random() * 4,
      life: 1.2 + Math.random() * 0.8,
      color: colors[i % colors.length]
    });
  }
}

function spawnEmojiBurst() {
  const emojis = ["🧤", "🎉", "✨", "💪", "🥊", "💖", "⭐", "🎊", "🌟"];
  for (let i = 0; i < 18; i += 1) {
    game.emojiBursts.push({
      x: Math.random() * game.width,
      y: game.height * 0.2 + Math.random() * game.height * 0.5,
      vx: (Math.random() - 0.5) * 20,
      vy: -10 - Math.random() * 20,
      life: 1.8 + Math.random() * 0.6,
      size: 18 + Math.random() * 10,
      emoji: emojis[i % emojis.length]
    });
  }
}

function spawnItem(progress) {
  const padding = CONFIG.playAreaPadding;
  const size = CONFIG.itemSize;
  let x = padding + Math.random() * (game.width - padding * 2 - size);
  const y = -size;
  let pBroken = lerp(
    CONFIG.brokenHeartBaseProb,
    CONFIG.brokenHeartMaxProb,
    Math.pow(progress, 1.2)
  );
  if (TEST_MODE) {
    pBroken = 0;
    x = clamp(game.panda.x - size / 2, padding, game.width - padding - size);
  }
  const isBroken = TEST_MODE ? false : Math.random() < pBroken;
  const fallSpeed = lerp(CONFIG.baseFallSpeed, CONFIG.maxFallSpeed, Math.pow(progress, 1.8));
  game.items.push({
    x,
    y,
    size,
    r: size * 0.45,
    vy: fallSpeed * (0.9 + Math.random() * 0.25),
    type: isBroken ? "broken" : "good"
  });
}

function completeGame() {
  if (game.complete) return;
  game.complete = true;
  game.items = [];
  spawnConfetti();
  spawnEmojiBurst();
  renderMessageList();
  messageListEl.classList.remove("hidden");
  unlockBtn.classList.remove("hidden");
}

function triggerFail() {
  if (game.fail || game.complete) return;
  game.fail = true;
  playArea.classList.add("shake");
  flashEl.classList.add("show");
  showMessage("¡Oh no! Corazón roto 💔 — reiniciando!");
  spawnParticles(game.panda.x, game.panda.y, "#ff9db4");

  setTimeout(() => {
    playArea.classList.remove("shake");
    flashEl.classList.remove("show");
    resetGame();
  }, CONFIG.failRestartDelayMs);
}

function updateGame(dt) {
  if (state.screen !== "game") return;

  const progress = clamp(game.score / CONFIG.targetScore, 0, 1);
  const spawnRate = game.complete ? 0 : lerp(CONFIG.baseSpawnPerSec, CONFIG.maxSpawnPerSec, Math.pow(progress, 1.6));

  game.accumulator += dt * spawnRate;
  while (game.accumulator >= 1) {
    spawnItem(progress);
    game.accumulator -= 1;
  }

  game.items = game.items.filter((item) => {
    item.y += item.vy * dt;
    return item.y < game.height + item.size;
  });

  if (!game.fail && !game.complete) {
    for (let i = game.items.length - 1; i >= 0; i -= 1) {
      const item = game.items[i];
      const dx = game.panda.x - (item.x + item.size / 2);
      const dy = game.panda.y - (item.y + item.size / 2);
      if (Math.hypot(dx, dy) < game.panda.r + item.r) {
        game.items.splice(i, 1);
        if (item.type === "good") {
          game.score += 1;
          updateHud();
          spawnParticles(item.x + item.size / 2, item.y + item.size / 2);
          const msg = CONFIG.messages[game.score - 1] || "You got one!";
          showMessage(msg);
          if (game.score >= CONFIG.targetScore) {
            completeGame();
          }
        } else {
          triggerFail();
        }
        break;
      }
    }
  }

  game.particles = game.particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 60 * dt;
    return p.life > 0;
  });

  game.confetti = game.confetti.filter((c) => {
    c.life -= dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vy += 30 * dt;
    return c.life > 0 && c.y < game.height + 20;
  });

  game.emojiBursts = game.emojiBursts.filter((e) => {
    e.life -= dt;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    return e.life > 0;
  });

  const dims = getPandaDims();
  game.panda.targetX = clamp(game.panda.targetX, dims.halfW, game.width - dims.halfW);
  game.panda.targetY = clamp(game.panda.targetY, dims.halfH, game.height - dims.halfH);
  const ease = 1 - Math.pow(0.001, dt);
  game.panda.x += (game.panda.targetX - game.panda.x) * ease;
  game.panda.y += (game.panda.targetY - game.panda.y) * ease;
}

function drawEmoji(emoji, x, y, size) {
  ctx.save();
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(emoji, x, y);
  ctx.restore();
}

function drawPanda() {
  const x = game.panda.x;
  const y = game.panda.y;
  const dims = getPandaDims();
  const sizeW = dims.width;
  const sizeH = dims.height;
  const halfW = sizeW / 2;
  const halfH = sizeH / 2;
  ctx.save();
  ctx.shadowColor = "rgba(20, 10, 20, 0.2)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  if (pandaReady) {
    ctx.drawImage(pandaSprite, x - halfW, y - halfH, sizeW, sizeH);
  } else {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(x, y, dims.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGame() {
  ctx.clearRect(0, 0, game.width, game.height);

  game.items.forEach((item) => {
    const cx = item.x + item.size / 2;
    const cy = item.y + item.size / 2;
    ctx.save();
    ctx.shadowColor = "rgba(20, 10, 20, 0.2)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    drawEmoji(item.type === "good" ? "❤️" : "💔", cx, cy + 1, item.size);
    ctx.restore();
  });

  game.particles.forEach((p) => {
    ctx.globalAlpha = Math.max(p.life, 0);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  drawPanda();

  game.confetti.forEach((c) => {
    ctx.fillStyle = c.color;
    ctx.fillRect(c.x, c.y, c.size, c.size * 1.4);
  });

  game.emojiBursts.forEach((e) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, e.life / 1.8));
    ctx.font = `${e.size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(e.emoji, e.x, e.y);
    ctx.restore();
  });
}

let rafId = null;
let lastTime = performance.now();
function loop(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.033);
  lastTime = time;
  updateEyes();
  if (state.screen === "game") {
    updateGame(dt);
    drawGame();
  }
  rafId = requestAnimationFrame(loop);
}

function isTouchPointer(event) {
  return event.pointerType === "touch";
}

function bindEvents() {
  screens.intro.addEventListener("pointerdown", (event) => {
    if (!isTouchPointer(event)) return;
    updatePointer(event.clientX, event.clientY);
  });

  screens.intro.addEventListener("pointermove", (event) => {
    if (!isTouchPointer(event)) return;
    updatePointer(event.clientX, event.clientY);
  });

  yesBtn.addEventListener("pointerup", (event) => {
    if (!isTouchPointer(event)) return;
    showScreen("game");
    resizeCanvas();
    resetGame();
  });

  noBtn.addEventListener("pointerup", (event) => {
    if (!isTouchPointer(event)) return;
    const joke = randomFrom(CONFIG.noClickJokes);
    setCaptionFromJoke(joke);
  });

  noBtn.addEventListener("pointerdown", (event) => {
    if (!isTouchPointer(event)) return;
    moveNoButton();
  });

  playArea.addEventListener("pointerdown", (event) => {
    if (!isTouchPointer(event)) return;
    const rect = playArea.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const distance = Math.hypot(x - game.panda.x, y - game.panda.y);
    if (distance <= game.panda.r * 1.2) {
      playArea.setPointerCapture(event.pointerId);
      game.dragging = true;
      game.pointerId = event.pointerId;
      dragHint.classList.add("hidden");
      const dims = getPandaDims();
      game.panda.targetX = clamp(x, dims.halfW, game.width - dims.halfW);
      game.panda.targetY = clamp(y, dims.halfH, game.height - dims.halfH);
    }
  });

  playArea.addEventListener("pointermove", (event) => {
    if (!isTouchPointer(event)) return;
    if (!game.dragging || event.pointerId !== game.pointerId) return;
    const rect = playArea.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const dims = getPandaDims();
    game.panda.targetX = clamp(x, dims.halfW, game.width - dims.halfW);
    game.panda.targetY = clamp(y, dims.halfH, game.height - dims.halfH);
  });

  playArea.addEventListener("pointerup", (event) => {
    if (!isTouchPointer(event)) return;
    if (event.pointerId === game.pointerId) {
      playArea.releasePointerCapture(event.pointerId);
      game.dragging = false;
      game.pointerId = null;
    }
  });

  playArea.addEventListener("pointercancel", (event) => {
    if (!isTouchPointer(event)) return;
    if (event.pointerId === game.pointerId) {
      playArea.releasePointerCapture(event.pointerId);
      game.dragging = false;
      game.pointerId = null;
    }
  });

  unlockBtn.addEventListener("pointerup", (event) => {
    if (!isTouchPointer(event)) return;
    showScreen("final");
  });

  revealBtn.addEventListener("pointerup", (event) => {
    if (!isTouchPointer(event)) return;
    const stored = getStoredSelection();
    if (stored.emotion && stored.code) {
      currentEmotion = stored.emotion;
      currentCode = stored.code || buildCode(stored.emotion);
      lockChoiceUI(currentEmotion);
      showCodeScreen(currentEmotion, currentCode);
    } else {
      resetChoiceUI();
      choiceLocked = false;
      showScreen("choose");
    }
  });

  choiceButtons.forEach((btn) => {
    btn.addEventListener("pointerup", (event) => {
      if (!isTouchPointer(event)) return;
      if (choiceLocked) return;
      choiceLocked = true;
      const emotion = btn.dataset.emotion;
      const stored = getStoredSelection();
      const code = stored.code || buildCode(emotion);
      currentEmotion = emotion;
      currentCode = code;
      storeSelection(emotion, code);
      lockChoiceUI(emotion);
      setTimeout(() => showCodeScreen(emotion, code), 350);
    });
  });

  copyBtn.addEventListener("pointerup", async (event) => {
    if (!isTouchPointer(event)) return;
    if (!currentCode) return;
    try {
      await navigator.clipboard.writeText(currentCode);
    } catch (err) {
      fallbackWrap.hidden = false;
      fallbackInput.focus();
      fallbackInput.select();
    }
  });

  sendBtn.addEventListener("pointerup", async (event) => {
    if (!isTouchPointer(event)) return;
    if (!currentEmotion || !currentCode) return;
    const message = buildWhatsappMessage(currentEmotion, currentCode);
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    if (navigator.share) {
      try {
        await navigator.share({ text: message });
        return;
      } catch (err) {
        window.location.href = url;
        return;
      }
    }
    window.location.href = url;
  });

  resetLink.addEventListener("pointerup", (event) => {
    if (!isTouchPointer(event)) return;
    event.preventDefault();
    clearSelection();
    currentEmotion = null;
    currentCode = null;
    choiceLocked = false;
    resetChoiceUI();
    resetGame();
    moveNoButton(true);
    showScreen("intro");
  });

  helpBtn.addEventListener("pointerup", (event) => {
    if (!isTouchPointer(event)) return;
    overlay.classList.remove("hidden");
  });

  closeOverlay.addEventListener("pointerup", (event) => {
    if (!isTouchPointer(event)) return;
    overlay.classList.add("hidden");
  });

  overlay.addEventListener("pointerup", (event) => {
    if (!isTouchPointer(event)) return;
    if (event.target === overlay) {
      overlay.classList.add("hidden");
    }
  });

  window.addEventListener("resize", () => {
    resizeCanvas();
    if (state.screen === "intro") {
      moveNoButton(true);
    }
  });
}

function boot() {
  setIntroText();
  startCaptionCycle();
  setCaptionFromJoke(randomFrom(CONFIG.noClickJokes));
  moveNoButton(true);
  resizeCanvas();
  resetGame();
  bindEvents();
  const stored = getStoredSelection();
  if (stored.emotion && stored.code) {
    currentEmotion = stored.emotion;
    currentCode = stored.code;
    choiceLocked = true;
    lockChoiceUI(currentEmotion);
    showCodeScreen(currentEmotion, currentCode);
  }
  if (TEST_MODE) {
    window.__test = {
      moveNoButton: () => moveNoButton(false),
      getNoPos: () => {
        const style = getComputedStyle(noBtn);
        return {
          x: style.getPropertyValue("--x").trim(),
          y: style.getPropertyValue("--y").trim()
        };
      }
    };
  }
  if (!rafId) {
    rafId = requestAnimationFrame(loop);
  }
}

boot();
