const GAME_PHASES = { INTRO: 'intro', CREATE: 'create', HUNT: 'hunt', BOSS: 'boss', VICTORY: 'victory' };
const MICE_GOAL = [15, 20, 25, 30, 35]; // Mice catches needed for each of the 5 bosses
const BOSS_HP_PER_CAT = [40, 60, 200, 120, 180]; // Buffed Wizard (200) and Zombie (120) HP
const BOSS_DEFS = [
  { name: 'The Rat King', icon: '🐀', loot: { name: "Rat King's Crown", icon: '👑', stats: { hunting: 3, agility: 1 } }, color: '#4a3a3a' },
  { name: 'Skeleton Warrior', icon: '💀', loot: { name: "Fire Axe", icon: '🪓', stats: { stealth: -1, hunting: 5, speed: 2 } }, color: '#ddd' },
  { name: 'Upside-Down Wizard', icon: '🧙‍♂️', loot: { name: "Magic Hat", icon: '🎩', stats: { agility: 4, speed: 4, stealth: 2 } }, color: '#6b2fa0' },
  { name: 'Burning Zombie', icon: '🧟‍♂️', loot: { name: "Burning Cape", icon: '🦸', stats: { speed: 5, hunting: 4 } }, color: '#3a7a40' },
  { name: 'The Blood Wolf', icon: '🐺', loot: { name: "Blood Fang", icon: '🦷', stats: { hunting: 10, speed: 5, agility: 5, stealth: 5 } }, color: '#1a0505' }
];

let gameState = {
  phase: GAME_PHASES.INTRO,
  currentBossIndex: 0,
  cats: [],
  mice: [],
  bossRat: null,
  totalCaught: 0,
  particles: [],
  sparkles: [],
  loot: [],
  floatingTexts: []
};

// ===== INTRO SCREEN =====
const introCanvas = document.getElementById('intro-canvas');
const introCtx = introCanvas.getContext('2d');
let chestHover = false;
let introAnimFrame;

function resizeIntroCanvas() {
  introCanvas.width = window.innerWidth;
  introCanvas.height = window.innerHeight;
}
resizeIntroCanvas();
window.addEventListener('resize', resizeIntroCanvas);

// Floating particles for intro
let introParticles = [];
for (let i = 0; i < 60; i++) {
  introParticles.push({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: Math.random() * 3 + 1,
    speedY: -Math.random() * 0.5 - 0.2,
    speedX: (Math.random() - 0.5) * 0.3,
    opacity: Math.random() * 0.6 + 0.2,
    hue: Math.random() > 0.5 ? 300 : 200 // pink or blue
  });
}

function drawTreasureChest(cx, cy, scale) {
  const ctx = introCtx;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // Chest body
  ctx.fillStyle = '#8B4513';
  ctx.strokeStyle = '#5a2d0c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-60, -10, 120, 70, 8);
  ctx.fill(); ctx.stroke();
  // Chest lid
  ctx.fillStyle = '#a0522d';
  ctx.beginPath();
  ctx.ellipse(0, -10, 65, 35, 0, Math.PI, 0);
  ctx.fill(); ctx.stroke();
  // Metal bands
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(-62, 10, 124, 8);
  ctx.fillRect(-62, 35, 124, 8);
  // Lock
  ctx.beginPath();
  ctx.arc(0, 18, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd700';
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Keyhole
  ctx.fillStyle = '#5a2d0c';
  ctx.beginPath();
  ctx.arc(0, 16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-1.5, 16, 3, 6);
  // Glow effect
  if (chestHover) {
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 40;
    ctx.beginPath();
    ctx.arc(0, 15, 50, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 215, 0, 0.1)';
    ctx.fill();
  }
  // Sparkles from chest
  const t = Date.now() / 1000;
  for (let i = 0; i < 5; i++) {
    const angle = t * 2 + i * 1.25;
    const dist = 50 + Math.sin(t * 3 + i) * 15;
    const sx = Math.cos(angle) * dist;
    const sy = -30 + Math.sin(angle * 1.5) * dist * 0.4;
    ctx.fillStyle = `hsla(${45 + i * 30}, 100%, 70%, ${0.4 + Math.sin(t * 4 + i) * 0.3})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 2 + Math.sin(t * 5 + i) * 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawIntro() {
  const ctx = introCtx;
  ctx.clearRect(0, 0, introCanvas.width, introCanvas.height);
  // Draw particles
  introParticles.forEach(p => {
    ctx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${p.opacity})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    p.x += p.speedX;
    p.y += p.speedY;
    if (p.y < -10) { p.y = introCanvas.height + 10; p.x = Math.random() * introCanvas.width; }
  });
  drawTreasureChest(introCanvas.width / 2, introCanvas.height / 2 + 60, chestHover ? 1.1 : 1);
  introAnimFrame = requestAnimationFrame(drawIntro);
}

drawIntro();

// Chest interaction
introCanvas.addEventListener('mousemove', (e) => {
  const cx = introCanvas.width / 2, cy = introCanvas.height / 2 + 60;
  const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
  chestHover = dist < 80;
  introCanvas.style.cursor = chestHover ? 'pointer' : 'default';
});

document.getElementById('intro-screen').addEventListener('click', (e) => {
  const cx = introCanvas.width / 2, cy = introCanvas.height / 2 + 60;
  const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
  if (dist < 100) startZoomTransition();
});

function startZoomTransition() {
  cancelAnimationFrame(introAnimFrame);
  const introText = document.getElementById('intro-text');
  introText.style.transition = 'opacity 0.5s';
  introText.style.opacity = '0';
  let zoomLevel = 1;
  let opacity = 1;
  const cx = introCanvas.width / 2, cy = introCanvas.height / 2 + 60;
  function zoomFrame() {
    const ctx = introCtx;
    ctx.clearRect(0, 0, introCanvas.width, introCanvas.height);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoomLevel, zoomLevel);
    ctx.translate(-cx, -cy);
    // Draw magical forest colors emerging
    const progress = Math.min((zoomLevel - 1) / 8, 1);
    if (progress > 0.2) {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 400);
      grad.addColorStop(0, `rgba(255, 150, 200, ${progress * 0.8})`);
      grad.addColorStop(0.5, `rgba(150, 150, 255, ${progress * 0.6})`);
      grad.addColorStop(1, `rgba(100, 200, 255, ${progress * 0.4})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, introCanvas.width, introCanvas.height);
    }
    drawTreasureChest(cx, cy, 1);
    ctx.restore();
    zoomLevel += zoomLevel * 0.04;
    opacity -= 0.008;
    if (zoomLevel < 12) {
      requestAnimationFrame(zoomFrame);
    } else {
      switchToCreator();
    }
  }
  zoomFrame();
}

function switchToCreator() {
  document.getElementById('intro-screen').classList.remove('active');
  document.getElementById('creator-screen').classList.add('active');
  gameState.phase = GAME_PHASES.CREATE;
}

// ===== CAT CREATOR =====
let selectedColor = 'white';

document.getElementById('btn-white').addEventListener('click', () => {
  selectedColor = 'white';
  document.getElementById('btn-white').classList.add('selected');
  document.getElementById('btn-orange').classList.remove('selected');
});

document.getElementById('btn-orange').addEventListener('click', () => {
  selectedColor = 'orange';
  document.getElementById('btn-orange').classList.add('selected');
  document.getElementById('btn-white').classList.remove('selected');
});

function generateStats() {
  return {
    speed: Math.floor(Math.random() * 3) + 1,      // 1-3 base
    agility: Math.floor(Math.random() * 3) + 1,    // 1-3 base
    hunting: Math.floor(Math.random() * 3) + 1,    // 1-3 base
    stealth: Math.floor(Math.random() * 3) + 1     // 1-3 base
  };
}

document.getElementById('create-cat-btn').addEventListener('click', () => {
  const nameInput = document.getElementById('cat-name');
  const name = nameInput.value.trim();
  if (!name) { nameInput.focus(); nameInput.style.borderColor = '#ff4444'; return; }
  nameInput.style.borderColor = '';
  const stats = generateStats();
  const cat = {
    id: Date.now() + Math.random(),
    name,
    color: selectedColor,
    stats,
    level: 1,
    xp: 0,
    maxXp: 10,
    gear: [],
    catches: 0,
    x: 0, y: 0, vx: 0, vy: 0,
    targetMouse: null, state: 'wander', stateTimer: 0, animFrame: 0, facing: 1
  };
  gameState.cats.push(cat);
  showStatsReveal(cat);
  updateRoster();
  nameInput.value = '';
});

function showStatsReveal(cat) {
  const reveal = document.getElementById('cat-stats-reveal');
  reveal.classList.remove('hidden');
  const display = document.getElementById('stats-display');
  display.innerHTML = '';
  const statNames = [
    { key: 'speed', label: '⚡ Speed', cls: 'speed' },
    { key: 'agility', label: '🌀 Agility', cls: 'agility' },
    { key: 'hunting', label: '🎯 Hunting', cls: 'hunting' },
    { key: 'stealth', label: '👻 Stealth', cls: 'stealth' }
  ];
  statNames.forEach(s => {
    const val = cat.stats[s.key];
    const bar = document.createElement('div');
    bar.className = 'stat-bar';
    bar.innerHTML = `<span class="stat-label">${s.label}</span><div class="stat-track"><div class="stat-fill ${s.cls}" style="width:0%"></div></div><span class="stat-value">${val}</span>`;
    display.appendChild(bar);
    setTimeout(() => bar.querySelector('.stat-fill').style.width = `${val * 10}%`, 50);
  });
  document.getElementById('start-game-btn').style.display = gameState.cats.length >= 1 ? 'block' : 'none';
}

function updateRoster() {
  const roster = document.getElementById('cats-roster');
  roster.innerHTML = '';
  gameState.cats.forEach(cat => {
    const div = document.createElement('div');
    div.className = 'roster-cat';
    const bgColor = cat.color === 'white' ? '#fff' : '#ff9a3c';
    div.innerHTML = `<div class="roster-cat-icon" style="background:${bgColor}"></div><span class="roster-cat-name">${cat.name}</span><span class="roster-cat-stats">SPD:${cat.stats.speed} AGI:${cat.stats.agility} HNT:${cat.stats.hunting} STL:${cat.stats.stealth}</span>`;
    roster.appendChild(div);
  });
}

document.getElementById('add-another-btn').addEventListener('click', () => {
  document.getElementById('cat-stats-reveal').classList.add('hidden');
  document.getElementById('cat-name').focus();
});

document.getElementById('start-game-btn').addEventListener('click', startGame);
document.getElementById('add-mouse-btn').addEventListener('click', () => spawnMice(1));
document.getElementById('add-5-mice-btn').addEventListener('click', () => spawnMice(5));
document.getElementById('play-again-btn').addEventListener('click', () => location.reload());
// Set initial goal
document.getElementById('mice-until-boss').textContent = MICE_GOAL[0];

// ===== GAME WORLD =====
const gameCanvas = document.getElementById('game-canvas');
const gameCtx = gameCanvas.getContext('2d');

function resizeGameCanvas() {
  gameCanvas.width = window.innerWidth;
  gameCanvas.height = window.innerHeight;
}

// Forest elements
let trees = [], flowers = [], mushrooms = [];

function generateForest() {
  trees = []; flowers = []; mushrooms = [];
  const w = gameCanvas.width, h = gameCanvas.height;
  for (let i = 0; i < 18; i++) trees.push({ x: Math.random() * w, y: Math.random() * h * 0.85 + h * 0.1, size: Math.random() * 30 + 40, hue: Math.random() > 0.5 ? 300 : 220 });
  for (let i = 0; i < 35; i++) flowers.push({ x: Math.random() * w, y: Math.random() * h * 0.7 + h * 0.25, size: Math.random() * 6 + 3, hue: Math.random() * 60 + 280 });
  for (let i = 0; i < 10; i++) mushrooms.push({ x: Math.random() * w, y: Math.random() * h * 0.6 + h * 0.35, size: Math.random() * 10 + 8 });
}

function startGame() {
  document.getElementById('creator-screen').classList.remove('active');
  document.getElementById('game-screen').classList.add('active');
  gameState.phase = GAME_PHASES.HUNT;
  resizeGameCanvas();
  window.addEventListener('resize', resizeGameCanvas);
  generateForest();
  // Place cats
  gameState.cats.forEach((cat, i) => {
    cat.x = gameCanvas.width / 2 + (i - gameState.cats.length / 2) * 80;
    cat.y = gameCanvas.height / 2;
  });
  updateScoreboard();
  gameLoop();
}

function spawnMice(count) {
  if (gameState.phase !== GAME_PHASES.HUNT) return;
  for (let i = 0; i < count; i++) {
    gameState.mice.push({
      x: Math.random() * (gameCanvas.width - 100) + 50,
      y: Math.random() * (gameCanvas.height - 100) + 50,
      vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3,
      alive: true, scared: false, scareTimer: 0, animFrame: 0, size: 8
    });
  }
  updateHUD();
}

function drawForest() {
  const ctx = gameCtx;
  const t = Date.now() / 1000;

  // Blood Moon check (Boss 5 is index 4)
  const isBloodMoon = gameState.phase === GAME_PHASES.BOSS && gameState.bossRat && gameState.bossRat.defIndex === 4;

  // Sky gradient
  const grad = ctx.createLinearGradient(0, 0, gameCanvas.width, gameCanvas.height);
  if (isBloodMoon) {
    grad.addColorStop(0, '#3a0000');
    grad.addColorStop(0.3, '#5a0000');
    grad.addColorStop(0.5, '#7a0000');
    grad.addColorStop(0.7, '#2a0000');
    grad.addColorStop(1, '#110000');
  } else {
    grad.addColorStop(0, '#2a0845');
    grad.addColorStop(0.3, '#4a1a6b');
    grad.addColorStop(0.5, '#6b2fa0');
    grad.addColorStop(0.7, '#3a5a9f');
    grad.addColorStop(1, '#1a3a6a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

  if (isBloodMoon) {
    // Draw the Blood Moon itself
    ctx.fillStyle = '#ff0000';
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 40;
    ctx.beginPath();
    ctx.arc(gameCanvas.width * 0.8, gameCanvas.height * 0.2, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Ground
  const groundGrad = ctx.createLinearGradient(0, gameCanvas.height * 0.7, 0, gameCanvas.height);
  if (isBloodMoon) {
    groundGrad.addColorStop(0, 'rgba(80, 0, 0, 0.4)');
    groundGrad.addColorStop(1, 'rgba(40, 0, 0, 0.6)');
  } else {
    groundGrad.addColorStop(0, 'rgba(100, 50, 150, 0.3)');
    groundGrad.addColorStop(1, 'rgba(50, 100, 80, 0.5)');
  }
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, gameCanvas.height * 0.7, gameCanvas.width, gameCanvas.height * 0.3);
  // Trees
  trees.forEach(tree => {
    const sway = Math.sin(t + tree.x * 0.01) * 3;
    if (isBloodMoon) {
      ctx.fillStyle = '#0a0000'; // Dead black trees
      ctx.fillRect(tree.x - 5, tree.y, 10, tree.size);
      // No leaves during blood moon
    } else {
      ctx.fillStyle = `hsla(${tree.hue}, 40%, 20%, 0.8)`;
      ctx.fillRect(tree.x - 5, tree.y, 10, tree.size);
      ctx.fillStyle = `hsla(${tree.hue}, 60%, 45%, 0.7)`;
      ctx.beginPath();
      ctx.arc(tree.x + sway, tree.y - tree.size * 0.3, tree.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `hsla(${tree.hue + 30}, 70%, 55%, 0.5)`;
      ctx.beginPath();
      ctx.arc(tree.x + sway + 10, tree.y - tree.size * 0.5, tree.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  if (!isBloodMoon) {
    // Mushrooms
    mushrooms.forEach(m => {
      ctx.fillStyle = '#e8d8c8';
      ctx.fillRect(m.x - 2, m.y, 4, m.size * 0.6);
      ctx.fillStyle = '#ff6b9d';
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.size, m.size * 0.6, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath(); ctx.arc(m.x - 3, m.y - 3, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(m.x + 4, m.y - 5, 1.5, 0, Math.PI * 2); ctx.fill();
    });
    // Flowers
    flowers.forEach(f => {
      ctx.fillStyle = `hsla(${f.hue}, 80%, 70%, 0.8)`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  // Floating sparkles
  for (let i = 0; i < 20; i++) {
    const sx = (Math.sin(t * 0.7 + i * 47) * 0.5 + 0.5) * gameCanvas.width;
    const sy = (Math.cos(t * 0.5 + i * 31) * 0.5 + 0.5) * gameCanvas.height;
    ctx.fillStyle = `hsla(${(i * 40 + t * 20) % 360}, 80%, 80%, ${0.3 + Math.sin(t * 3 + i) * 0.2})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.5 + Math.sin(t * 4 + i) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCat(ctx, cat) {
  const t = Date.now() / 1000;
  const bodyColor = cat.color === 'white' ? '#f0e8f5' : '#ff9a3c';
  const darkColor = cat.color === 'white' ? '#d0c8d8' : '#e07020';
  const x = cat.x, y = cat.y;
  const bobY = Math.sin(t * 4 + cat.x) * (cat.state === 'chase' ? 3 : 1);
  ctx.save();
  ctx.translate(x, y + bobY);
  if (cat.facing < 0) ctx.scale(-1, 1);
  // Tail
  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -5);
  const tailWag = Math.sin(t * 5 + cat.x) * 8;
  ctx.quadraticCurveTo(-28, -20 + tailWag, -22, -30 + tailWag);
  ctx.stroke();
  // Body
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.beginPath();
  ctx.arc(14, -8, 11, 0, Math.PI * 2);
  ctx.fill();
  // Ears
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.moveTo(8, -18); ctx.lineTo(6, -28); ctx.lineTo(14, -20);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -18); ctx.lineTo(22, -28); ctx.lineTo(22, -18);
  ctx.fill();
  // Inner ears
  ctx.fillStyle = '#ffb0c0';
  ctx.beginPath();
  ctx.moveTo(9, -19); ctx.lineTo(8, -25); ctx.lineTo(13, -20);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(19, -18); ctx.lineTo(21, -25); ctx.lineTo(21, -18);
  ctx.fill();
  // Eyes
  ctx.fillStyle = '#2a2a4a';
  const blink = Math.sin(t * 2 + cat.y) > 0.95;
  if (blink) {
    ctx.fillRect(10, -10, 4, 1);
    ctx.fillRect(17, -10, 4, 1);
  } else {
    ctx.beginPath(); ctx.arc(12, -9, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(19, -9, 2.5, 0, Math.PI * 2); ctx.fill();
    // Pupils
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.ellipse(12, -9, 1, 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(19, -9, 1, 2, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Nose
  ctx.fillStyle = '#ffb0c0';
  ctx.beginPath();
  ctx.moveTo(24, -6); ctx.lineTo(22, -4); ctx.lineTo(26, -4);
  ctx.fill();
  // Whiskers
  ctx.strokeStyle = darkColor;
  ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(24, -5); ctx.lineTo(34, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, -4); ctx.lineTo(34, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, -3); ctx.lineTo(34, 0); ctx.stroke();
  // Legs (simple)
  ctx.fillStyle = bodyColor;
  const legAnim = cat.state === 'chase' ? Math.sin(t * 12) * 4 : Math.sin(t * 3) * 2;
  ctx.fillRect(-8, 8, 5, 8 + legAnim);
  ctx.fillRect(4, 8, 5, 8 - legAnim);

  // Draw equipped gear
  if (cat.gear && cat.gear.length > 0) {
    cat.gear.forEach(item => {
      ctx.save();
      if (item.name === "Rat King's Crown") {
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.moveTo(11, -16); ctx.lineTo(9, -24); ctx.lineTo(14, -19); ctx.lineTo(18, -26); ctx.lineTo(22, -19); ctx.lineTo(27, -24); ctx.lineTo(25, -16);
        ctx.fill();
        ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 1; ctx.stroke();
      } else if (item.name === "Fire Axe") {
        ctx.translate(15, 5);
        ctx.rotate(-Math.PI / 4 + (cat.state === 'chase' ? Math.sin(t * 15) * 0.5 : 0));
        ctx.fillStyle = '#5c4033'; ctx.fillRect(-2, -15, 3, 20); // Handle
        ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(4, -10, 6, 0, Math.PI * 2); ctx.fill(); // Blade
        ctx.fillStyle = 'rgba(255, 100, 0, 0.7)';
        ctx.beginPath(); ctx.arc(6, -10 - Math.random() * 3, 3 + Math.random() * 3, 0, Math.PI * 2); ctx.fill();
      } else if (item.name === "Magic Hat") {
        ctx.fillStyle = '#4a1a8b';
        ctx.beginPath(); ctx.moveTo(4, -16); ctx.lineTo(24, -16); ctx.lineTo(14, -33); ctx.fill();
        ctx.fillStyle = '#ffd700';
        ctx.beginPath(); ctx.arc(14, -23, 2, 0, Math.PI * 2); ctx.fill();
      } else if (item.name === "Burning Cape") {
        ctx.fillStyle = 'rgba(255, 50, 0, 0.8)';
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(-20, 5 + Math.sin(t * 10) * 3);
        ctx.lineTo(-10, 10 + Math.cos(t * 8) * 3);
        ctx.lineTo(0, 5);
        ctx.fill();
      } else if (item.name === "Blood Fang") {
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.moveTo(22, -3); ctx.lineTo(20, 3); ctx.lineTo(24, -3); ctx.fill();
        ctx.fillStyle = '#ff0000';
        ctx.beginPath(); ctx.moveTo(20, 3); ctx.arc(20, 3, 1.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });
  }

  ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.font = 'bold 11px Nunito';
  ctx.textAlign = 'center';
  ctx.fillText(cat.name, x, y + 28);
  ctx.fillStyle = '#fff';
  ctx.fillText(cat.name, x - 1, y + 27);
}

function drawMouse(ctx, mouse) {
  if (!mouse.alive) return;
  const t = Date.now() / 1000;
  const x = mouse.x, y = mouse.y;
  ctx.save();
  ctx.translate(x, y);
  if (mouse.vx < 0) ctx.scale(-1, 1);
  // Body
  ctx.fillStyle = '#888';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.beginPath();
  ctx.ellipse(7, -1, 5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ears
  ctx.fillStyle = '#ffb0c0';
  ctx.beginPath(); ctx.arc(5, -5, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -5, 3, 0, Math.PI * 2); ctx.fill();
  // Eye
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(9, -2, 1.5, 0, Math.PI * 2); ctx.fill();
  // Tail
  ctx.strokeStyle = '#aa8888';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.quadraticCurveTo(-14, -6 + Math.sin(t * 8) * 3, -18, -2 + Math.sin(t * 6) * 2);
  ctx.stroke();
  // Scared effect
  if (mouse.scared) {
    ctx.fillStyle = 'rgba(255,255,0,0.3)';
    ctx.font = 'bold 10px Nunito';
    ctx.fillText('!', 0, -12);
  }
  ctx.restore();
}

function drawBoss(ctx) {
  const boss = gameState.bossRat;
  if (!boss) return;
  const t = Date.now() / 1000;
  const x = boss.x, y = boss.y;
  const shake = boss.hp < boss.maxHp * 0.3 ? Math.sin(t * 20) * 2 : 0;
  ctx.save();
  ctx.translate(x + shake, y);
  if (boss.vx < 0) ctx.scale(-1, 1);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (boss.defIndex === 0) {
    // RAT KING
    ctx.fillStyle = boss.color;
    ctx.beginPath(); ctx.ellipse(0, 0, 28, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a2a';
    ctx.beginPath(); ctx.ellipse(22, -4, 16, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3a3a';
    ctx.beginPath(); ctx.arc(18, -16, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(28, -16, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff0000';
    ctx.beginPath(); ctx.arc(28, -6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(34, -6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(36, 2); ctx.lineTo(34, 8); ctx.lineTo(38, 8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(38, 1); ctx.lineTo(36, 8); ctx.lineTo(40, 8); ctx.fill();
    ctx.strokeStyle = '#5a4a4a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.quadraticCurveTo(-45, -15 + Math.sin(t * 3) * 10, -55, 5 + Math.sin(t * 2) * 8); ctx.stroke();
    // Crown
    ctx.fillStyle = '#ffd700';
    ctx.beginPath(); ctx.moveTo(16, -22); ctx.lineTo(14, -32); ctx.lineTo(19, -26); ctx.lineTo(23, -35); ctx.lineTo(27, -26); ctx.lineTo(32, -32); ctx.lineTo(30, -22); ctx.fill();
  } else if (boss.defIndex === 1) {
    // SKELETON
    ctx.fillStyle = '#ddd';
    ctx.fillRect(-8, -10, 16, 20); // Ribcage rough
    ctx.beginPath(); ctx.arc(0, -20, 12, 0, Math.PI * 2); ctx.fill(); // Skull
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(-4, -22, 3, 0, Math.PI * 2); ctx.fill(); // Left eye
    ctx.beginPath(); ctx.arc(4, -22, 3, 0, Math.PI * 2); ctx.fill(); // Right eye
    ctx.fillStyle = '#ff4400';
    ctx.beginPath(); ctx.arc(4, -22, 1, 0, Math.PI * 2); ctx.fill(); // Glowing red eye
    // Fire Axe
    ctx.save();
    ctx.translate(15, 0);
    ctx.rotate(Math.sin(t * 5) * 0.5);
    ctx.fillStyle = '#5c4033'; ctx.fillRect(-2, -20, 4, 30); // Handle
    ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(6, -15, 8, 0, Math.PI * 2); ctx.fill(); // Blade
    // Fire on axe
    ctx.fillStyle = 'rgba(255, 100, 0, 0.7)';
    ctx.beginPath(); ctx.arc(10, -15 - Math.random() * 5, 5 + Math.random() * 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 200, 0, 0.7)';
    ctx.beginPath(); ctx.arc(10, -15 - Math.random() * 3, 3 + Math.random() * 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (boss.defIndex === 2) {
    // UPSIDE-DOWN WIZARD
    ctx.save();
    ctx.scale(1, -1); // UPSIDE DOWN!
    ctx.translate(0, 10);
    ctx.fillStyle = '#6b2fa0'; // Robe
    ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(-15, 15); ctx.lineTo(15, 15); ctx.fill();
    ctx.fillStyle = '#f0c0a0'; // Face
    ctx.beginPath(); ctx.arc(0, -25, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; // Beard
    ctx.beginPath(); ctx.moveTo(-10, -25); ctx.lineTo(0, -5); ctx.lineTo(10, -25); ctx.fill();
    ctx.fillStyle = '#4a1a8b'; // Hat
    ctx.beginPath(); ctx.moveTo(-15, -30); ctx.lineTo(15, -30); ctx.lineTo(0, -60); ctx.fill();
    ctx.fillStyle = '#ffd700'; // Stars on hat
    ctx.beginPath(); ctx.arc(0, -45, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-5, -35, 1.5, 0, Math.PI * 2); ctx.fill();
    // Magic orb
    ctx.fillStyle = 'rgba(0, 255, 255, ' + (0.5 + Math.sin(t * 10) * 0.5) + ')';
    ctx.beginPath(); ctx.arc(25, -10, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (boss.defIndex === 3) {
    // BURNING ZOMBIE
    ctx.fillStyle = '#3a7a40'; // Green skin
    ctx.fillRect(-10, -15, 20, 25); // Body
    ctx.beginPath(); ctx.arc(0, -22, 12, 0, Math.PI * 2); ctx.fill(); // Head
    ctx.fillStyle = '#111'; // Dead eyes
    ctx.fillRect(-6, -26, 4, 3);
    ctx.fillRect(2, -26, 4, 3);
    // Burning cape
    ctx.fillStyle = 'rgba(255, 50, 0, 0.8)';
    ctx.beginPath();
    ctx.moveTo(-10, -15);
    ctx.lineTo(-40, 10 + Math.sin(t * 10) * 5);
    ctx.lineTo(-30, 15 + Math.cos(t * 8) * 5);
    ctx.lineTo(-10, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 200, 0, 0.8)';
    ctx.beginPath();
    ctx.moveTo(-10, -15);
    ctx.lineTo(-30, 5 + Math.sin(t * 12) * 5);
    ctx.lineTo(-20, 10 + Math.cos(t * 9) * 5);
    ctx.lineTo(-10, 5);
    ctx.fill();
    // Arms out
    ctx.fillStyle = '#3a7a40';
    ctx.fillRect(10, -12, 15, 5);
  } else if (boss.defIndex === 4) {
    // BLOOD WOLF
    ctx.fillStyle = '#1a0505'; // Super dark fur
    ctx.beginPath(); ctx.ellipse(0, 0, 32, 20, 0, 0, Math.PI * 2); ctx.fill();
    // Fur spikes
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(-20 + i * 10, -15); ctx.lineTo(-15 + i * 10, -25); ctx.lineTo(-10 + i * 10, -15); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(25, -10, 18, 14, 0, 0, Math.PI * 2); ctx.fill(); // Head
    ctx.fillStyle = '#ff0000'; // Pure red blood eyes
    ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 15;
    ctx.beginPath(); ctx.arc(32, -12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    // Fangs
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(38, -2); ctx.lineTo(36, 6); ctx.lineTo(40, -2); ctx.fill();
    ctx.fillStyle = '#ff0000'; // Blood on fangs
    ctx.beginPath(); ctx.moveTo(36, 6); ctx.arc(36, 6, 2, 0, Math.PI * 2); ctx.fill();
    // Big tail
    ctx.strokeStyle = '#1a0505'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-50, -20 + Math.sin(t * 5) * 15, -60, -10); ctx.stroke();
  }

  ctx.restore();

  // HP bar
  const hpPct = boss.hp / boss.maxHp;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(x - 40, y - 50, 80, 10);
  ctx.fillStyle = hpPct > 0.5 ? '#4f4' : hpPct > 0.25 ? '#fa4' : '#f44';
  ctx.fillRect(x - 39, y - 49, 78 * hpPct, 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.strokeRect(x - 40, y - 50, 80, 10);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px Nunito';
  ctx.textAlign = 'center';
  ctx.fillText(boss.name.toUpperCase(), x, y - 54);
}

// ===== GAME LOGIC =====
function updateCats() {
  gameState.cats.forEach(cat => {
    if (gameState.phase === GAME_PHASES.BOSS && gameState.bossRat) {
      // Chase boss rat
      const boss = gameState.bossRat;
      const dx = boss.x - cat.x, dy = boss.y - cat.y;
      const dist = Math.hypot(dx, dy);
      const speed = cat.stats.speed * 0.3 + 0.5;
      if (dist > 30) {
        cat.vx += (dx / dist) * speed * 0.15;
        cat.vy += (dy / dist) * speed * 0.15;
      }
      if (dist < 35) {
        // Attack boss
        if (Math.random() < 0.03 * (cat.stats.hunting / 5)) {
          const dmg = cat.stats.hunting * 0.5 + cat.stats.speed * 0.2 + cat.level;
          boss.hp -= dmg;
          gainXP(cat, 3); // 3 XP per hit on boss
          spawnHitParticles(boss.x, boss.y);
          if (boss.hp <= 0) {
            boss.hp = 0;
            defeatBoss();
          }
        }
      }
      cat.state = 'chase';
    } else if (gameState.phase === GAME_PHASES.HUNT) {
      // Find closest alive mouse
      let closestMouse = null, closestDist = Infinity;
      const detectionRange = cat.stats.hunting * 40 + 100;
      gameState.mice.forEach(mouse => {
        if (!mouse.alive) return;
        const d = Math.hypot(mouse.x - cat.x, mouse.y - cat.y);
        if (d < detectionRange && d < closestDist) { closestDist = d; closestMouse = mouse; }
      });
      if (closestMouse) {
        cat.state = 'chase';
        cat.targetMouse = closestMouse;
        const dx = closestMouse.x - cat.x, dy = closestMouse.y - cat.y;
        const dist = Math.hypot(dx, dy);
        const speed = cat.stats.speed * 0.35 + 0.8;
        // Stealth approach modifies mouse awareness
        if (dist < cat.stats.stealth * 15) closestMouse.scared = true;
        cat.vx += (dx / dist) * speed * 0.12;
        cat.vy += (dy / dist) * speed * 0.12;
        // Catch check
        if (dist < 20) {
          const catchChance = (cat.stats.hunting * 0.08 + cat.stats.agility * 0.05);
          if (Math.random() < catchChance) {
            closestMouse.alive = false;
            cat.catches++;
            gameState.totalCaught++;
            gainXP(cat, 5); // 5 XP per mouse
            spawnCatchParticles(closestMouse.x, closestMouse.y);
            updateScoreboard();
            updateHUD();

            // Check boss trigger
            const currentGoal = MICE_GOAL[gameState.currentBossIndex];
            if (gameState.phase === GAME_PHASES.HUNT && gameState.totalCaught >= currentGoal) {
              triggerBoss();
            }
          }
        }
      } else {
        // Wander
        cat.state = 'wander';
        cat.stateTimer--;
        if (cat.stateTimer <= 0) {
          cat.vx += (Math.random() - 0.5) * 1.5;
          cat.vy += (Math.random() - 0.5) * 1.5;
          cat.stateTimer = Math.random() * 120 + 60;
        }
      }
    }
    // Apply velocity with friction
    cat.vx *= 0.92;
    cat.vy *= 0.92;
    cat.x += cat.vx;
    cat.y += cat.vy;
    // Bounds
    cat.x = Math.max(30, Math.min(gameCanvas.width - 30, cat.x));
    cat.y = Math.max(30, Math.min(gameCanvas.height - 30, cat.y));
    // Facing direction
    if (Math.abs(cat.vx) > 0.2) cat.facing = cat.vx > 0 ? 1 : -1;
  });
}

function updateMice() {
  gameState.mice.forEach(mouse => {
    if (!mouse.alive) return;
    // Check if any cat is near
    let nearestCatDist = Infinity;
    gameState.cats.forEach(cat => {
      const d = Math.hypot(cat.x - mouse.x, cat.y - mouse.y);
      if (d < nearestCatDist) nearestCatDist = d;
      // Run away from cats
      if (d < 120) {
        mouse.scared = true;
        const angle = Math.atan2(mouse.y - cat.y, mouse.x - cat.x);
        const flee = 2 + (1 - Math.min(d, 120) / 120) * 3;
        mouse.vx += Math.cos(angle) * flee * 0.08;
        mouse.vy += Math.sin(angle) * flee * 0.08;
      }
    });
    if (nearestCatDist > 150) mouse.scared = false;
    // Random movement
    mouse.vx += (Math.random() - 0.5) * 0.4;
    mouse.vy += (Math.random() - 0.5) * 0.4;
    // Speed limit
    const maxSpeed = mouse.scared ? 4 : 2;
    const speed = Math.hypot(mouse.vx, mouse.vy);
    if (speed > maxSpeed) { mouse.vx = (mouse.vx / speed) * maxSpeed; mouse.vy = (mouse.vy / speed) * maxSpeed; }
    mouse.vx *= 0.95;
    mouse.vy *= 0.95;
    mouse.x += mouse.vx;
    mouse.y += mouse.vy;
    // Bounds
    if (mouse.x < 20 || mouse.x > gameCanvas.width - 20) mouse.vx *= -1;
    if (mouse.y < 20 || mouse.y > gameCanvas.height - 20) mouse.vy *= -1;
    mouse.x = Math.max(20, Math.min(gameCanvas.width - 20, mouse.x));
    mouse.y = Math.max(20, Math.min(gameCanvas.height - 20, mouse.y));
  });
  // Clean up dead mice
  gameState.mice = gameState.mice.filter(m => m.alive);
}

function updateBossRat() {
  const boss = gameState.bossRat;
  if (!boss || boss.hp <= 0) return;
  // Boss moves around menacingly
  boss.moveTimer--;
  if (boss.moveTimer <= 0) {
    boss.targetX = Math.random() * (gameCanvas.width - 200) + 100;
    boss.targetY = Math.random() * (gameCanvas.height - 200) + 100;
    boss.moveTimer = Math.random() * 120 + 60;
  }
  const dx = boss.targetX - boss.x, dy = boss.targetY - boss.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 5) {
    boss.vx += (dx / dist) * 0.8;
    boss.vy += (dy / dist) * 0.8;
  }
  boss.vx *= 0.95;
  boss.vy *= 0.95;
  boss.x += boss.vx;
  boss.y += boss.vy;
  if (Math.abs(boss.vx) > 0.3) boss.facing = boss.vx > 0 ? 1 : -1;

  // Boss specific mechanics (cooldowns)
  boss.cooldowns.ability--;

  // BURNING ZOMBIE FIRE TRAIL
  if (boss.defIndex === 3) {
    if (Math.random() < 0.2) {
      spawnHitParticles(boss.x - boss.facing * 20, boss.y + 10); // leave fire trail
    }
  }

  // UPSIDE DOWN WIZARD MOON TELEPORT
  if (boss.defIndex === 2 && boss.cooldowns.ability <= 0) {
    boss.cooldowns.ability = 400; // Reset cool down
    // find lowest stat cat
    if (gameState.cats.length > 0) {
      const lowestCat = [...gameState.cats].sort((a, b) => (a.stats.speed + a.stats.agility + a.stats.hunting + a.stats.stealth) - (b.stats.speed + b.stats.agility + b.stats.hunting + b.stats.stealth))[0];

      gameState.floatingTexts.push({ text: 'TELEPORTED TO MOON!', x: lowestCat.x, y: lowestCat.y, life: 3, color: '#f44' });

      // Temporary moon buff + teleport away
      const oldX = lowestCat.x;
      lowestCat.x = -1000; // hide

      setTimeout(() => {
        if (!gameState.bossRat || gameState.bossRat.defIndex !== 2) return;
        lowestCat.x = oldX;
        // MASSIVE STAT BUFF from surviving the moon
        lowestCat.stats.speed += 3; lowestCat.stats.hunting += 3;
        gameState.floatingTexts.push({ text: 'MOON POWER AURA!', x: lowestCat.x, y: lowestCat.y, life: 3, color: '#0ff' });
        spawnCatchParticles(lowestCat.x, lowestCat.y);
      }, 5000); // 5 seconds on the moon
    }
  }
}

function spawnCatchParticles(x, y) {
  for (let i = 0; i < 12; i++) {
    gameState.particles.push({
      x, y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6 - 2,
      life: 1, decay: 0.02 + Math.random() * 0.02,
      color: `hsl(${45 + Math.random() * 20}, 100%, 60%)`, size: Math.random() * 4 + 2
    });
  }
}

function spawnHitParticles(x, y) {
  for (let i = 0; i < 8; i++) {
    gameState.particles.push({
      x, y, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8,
      life: 1, decay: 0.03, color: `hsl(0, 100%, ${50 + Math.random() * 30}%)`, size: Math.random() * 3 + 1
    });
  }
}

function updateParticles() {
  gameState.particles.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.life -= p.decay;
  });
  gameState.particles = gameState.particles.filter(p => p.life > 0);
}

function drawParticles(ctx) {
  gameState.particles.forEach(p => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function updateFloatingTexts() {
  gameState.floatingTexts.forEach(ft => {
    ft.y -= 0.5;
    ft.life -= 0.02;
  });
  gameState.floatingTexts = gameState.floatingTexts.filter(ft => ft.life > 0);
}

function drawFloatingTexts(ctx) {
  gameState.floatingTexts.forEach(ft => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ft.life);
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 16px Fredoka One';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 4;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  });
}

function dropLoot(item) {
  gameState.loot.push(item);
  renderInventoryHUD();
}

function renderInventoryHUD() {
  const list = document.getElementById('hud-loot-list');
  list.innerHTML = gameState.loot.map((item, idx) => `
    <div class="loot-item" onclick="equipLootToMVP(${idx})">
      <span class="loot-name">${item.icon} ${item.name}</span>
      <span class="loot-stats">${formatStats(item.stats)}</span>
    </div>
  `).join('');
  if (gameState.loot.length === 0) list.innerHTML = '<div style="color: #aaa; font-style: italic; font-size: 0.8rem;">Empty</div>';
}

function formatStats(stats) {
  let s = [];
  if (stats.speed) s.push(`+${stats.speed} SPD`);
  if (stats.agility) s.push(`+${stats.agility} AGI`);
  if (stats.hunting) s.push(`+${stats.hunting} HNT`);
  if (stats.stealth) s.push(`+${stats.stealth} STL`);
  return s.join(' | ');
}

// Ensure equip function is globally available
window.equipLootToMVP = function (index) {
  if (gameState.cats.length === 0) return;
  const item = gameState.loot[index];
  gameState.loot.splice(index, 1);

  // Equip to MVP (highest catches)
  const mvp = [...gameState.cats].sort((a, b) => b.catches - a.catches)[0];

  // Apply new gear to the array
  mvp.gear.push(item);
  for (let key in item.stats) mvp.stats[key] += item.stats[key];

  gameState.floatingTexts.push({
    text: `Equipped ${item.name}!`, x: mvp.x, y: mvp.y - 30, life: 2, color: '#ff6bac'
  });

  renderInventoryHUD();
  updateScoreboard();
};

function updateScoreboard() {
  const scores = document.getElementById('scores');
  const sorted = [...gameState.cats].sort((a, b) => b.catches - a.catches);
  scores.innerHTML = sorted.map((cat, i) => {
    const icon = cat.color === 'white' ? '⬜' : '🟧';
    const xpPct = (cat.xp / cat.maxXp) * 100;

    // Support multiple gear items
    const gearHtml = cat.gear.map(g => `<div class="equipped-gear">⚔️ ${g.name}</div>`).join('');

    return `
      <div class="score-entry" style="flex-direction: column; align-items: stretch; gap: 0.2rem;">
        <div style="display: flex; justify-content: space-between;">
          <span class="score-name">${icon} ${cat.name} (Lv.${cat.level})</span>
          <span class="score-count">${cat.catches} 🐭</span>
        </div>
        <div class="cat-level-info">
          <span>XP</span>
          <div class="xp-bar"><div class="xp-fill" style="width: ${xpPct}%"></div></div>
        </div>
        ${gearHtml}
      </div>`;
  }).join('');
}

function gainXP(cat, amount) {
  cat.xp += amount;
  while (cat.xp >= cat.maxXp) {
    cat.xp -= cat.maxXp;
    cat.level++;
    cat.maxXp = Math.floor(cat.maxXp * 1.5);
    // Level up stats!
    cat.stats.speed += 1;
    cat.stats.agility += 1;
    cat.stats.hunting += 1;
    cat.stats.stealth += 1;

    // Spawn floating text
    gameState.floatingTexts.push({
      text: 'Level Up!', x: cat.x, y: cat.y - 20, life: 1.5, color: '#ffd700'
    });
    spawnHitParticles(cat.x, cat.y);
  }
}

function updateHUD() {
  const aliveMice = gameState.mice.filter(m => m.alive).length;
  document.getElementById('mice-left').textContent = aliveMice;
  document.getElementById('total-caught-count').textContent = gameState.totalCaught;
  const toBoss = Math.max(0, (MICE_GOAL[gameState.currentBossIndex] || 0) - gameState.totalCaught);
  document.getElementById('mice-until-boss').textContent = toBoss;
}

function triggerBoss() {
  if (gameState.currentBossIndex >= BOSS_DEFS.length) return;
  const def = BOSS_DEFS[gameState.currentBossIndex];

  gameState.phase = GAME_PHASES.BOSS;
  const overlay = document.getElementById('boss-overlay');
  document.getElementById('boss-overlay-title').textContent = `⚠️ ${def.name.toUpperCase()} APPEARS! ⚠️`;
  overlay.classList.remove('hidden');
  document.getElementById('boss-warning').classList.remove('hidden');
  document.getElementById('boss-warning').textContent = `🚨 ${def.name}! 🚨`;
  document.getElementById('add-mouse-btn').style.display = 'none';
  document.getElementById('add-5-mice-btn').style.display = 'none';

  // Spawn boss
  const maxHp = BOSS_HP_PER_CAT[gameState.currentBossIndex] * gameState.cats.length;
  gameState.bossRat = {
    defIndex: gameState.currentBossIndex,
    name: def.name,
    x: gameCanvas.width / 2, y: gameCanvas.height / 3,
    vx: 0, vy: 0, hp: maxHp, maxHp,
    targetX: gameCanvas.width / 2, targetY: gameCanvas.height / 2,
    moveTimer: 0, facing: 1, color: def.color,
    cooldowns: { minion: 120, ability: gameState.currentBossIndex === 2 ? 60 : 300 } // Wizard casts fast
  };
  setTimeout(() => overlay.classList.add('hidden'), 2500);
}

function defeatBoss() {
  const def = BOSS_DEFS[gameState.currentBossIndex];
  // Massive XP drop for all cats
  gameState.cats.forEach(c => gainXP(c, 50 * (gameState.currentBossIndex + 1)));

  // Drop loot
  dropLoot(def.loot);

  // Confetti explosion at boss location
  for (let i = 0; i < 30; i++) spawnCatchParticles(gameState.bossRat.x, gameState.bossRat.y);

  gameState.currentBossIndex++;
  gameState.bossRat = null;

  // Any mice left? Kill them.
  gameState.mice.forEach(m => m.alive = false);
  gameState.totalCaught = 0; // Reset mice count for next phase

  document.getElementById('boss-warning').classList.add('hidden');
  document.getElementById('add-mouse-btn').style.display = 'block';
  document.getElementById('add-5-mice-btn').style.display = 'block';
  updateHUD();

  // Check if won game
  if (gameState.currentBossIndex >= BOSS_DEFS.length) {
    triggerVictory();
  } else {
    gameState.phase = GAME_PHASES.HUNT;
  }
}

function triggerVictory() {
  gameState.phase = GAME_PHASES.VICTORY;
  setTimeout(showVictoryScreen, 1500);
}

function showVictoryScreen() {
  document.getElementById('game-screen').classList.remove('active');
  document.getElementById('victory-screen').classList.add('active');
  // Victory canvas - confetti
  const vc = document.getElementById('victory-canvas');
  const vctx = vc.getContext('2d');
  vc.width = window.innerWidth;
  vc.height = window.innerHeight;
  const confetti = [];
  for (let i = 0; i < 150; i++) {
    confetti.push({
      x: Math.random() * vc.width, y: Math.random() * vc.height - vc.height,
      vx: (Math.random() - 0.5) * 3, vy: Math.random() * 3 + 2,
      size: Math.random() * 8 + 4, rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      color: `hsl(${Math.random() * 360}, 80%, 60%)`
    });
  }
  function drawConfetti() {
    vctx.clearRect(0, 0, vc.width, vc.height);
    confetti.forEach(c => {
      vctx.save();
      vctx.translate(c.x, c.y);
      vctx.rotate(c.rotation * Math.PI / 180);
      vctx.fillStyle = c.color;
      vctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
      vctx.restore();
      c.x += c.vx; c.y += c.vy; c.rotation += c.rotSpeed;
      if (c.y > vc.height + 10) { c.y = -10; c.x = Math.random() * vc.width; }
    });
    requestAnimationFrame(drawConfetti);
  }
  drawConfetti();
  // Show content
  setTimeout(() => {
    document.getElementById('victory-content').classList.remove('hidden');
    // Final scoreboard
    const sorted = [...gameState.cats].sort((a, b) => b.catches - a.catches);
    const fsb = document.getElementById('final-scoreboard');
    fsb.innerHTML = '<h3 style="color:#ffd700;margin-bottom:0.8rem">🏆 Final Scores 🏆</h3>' +
      sorted.map((cat, i) => {
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '🐱';
        return `<div class="final-score-entry"><span class="final-rank">${medal}</span><span class="final-name">${cat.name}</span><span class="final-catches">${cat.catches} mice</span></div>`;
      }).join('');
    // MVP
    const mvp = sorted[0];
    const mvpDiv = document.getElementById('mvp-display');
    mvpDiv.innerHTML = `<h3>👑 MVP: ${mvp.name}!</h3><p>Caught ${mvp.catches} mice with stats — SPD: ${mvp.stats.speed} | AGI: ${mvp.stats.agility} | HNT: ${mvp.stats.hunting} | STL: ${mvp.stats.stealth}</p>`;
  }, 500);
}

// ===== GAME LOOP =====
function gameLoop() {
  if (gameState.phase !== GAME_PHASES.HUNT && gameState.phase !== GAME_PHASES.BOSS) return;
  const ctx = gameCtx;
  ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
  drawForest();
  updateMice();
  updateCats();
  if (gameState.phase === GAME_PHASES.BOSS) updateBossRat();
  updateParticles();
  updateFloatingTexts();

  // Draw mice
  gameState.mice.forEach(mouse => drawMouse(ctx, mouse));
  // Draw boss rat
  if (gameState.bossRat && gameState.bossRat.hp > 0) drawBoss(ctx);
  // Draw cats
  gameState.cats.forEach(cat => drawCat(ctx, cat));
  // Draw particles
  drawParticles(ctx);
  // Draw floating text
  drawFloatingTexts(ctx);

  requestAnimationFrame(gameLoop);
}
