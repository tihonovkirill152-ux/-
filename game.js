const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");

let asteroids = [];
let score = 0;
let timeLeft = 30;
let running = false;
let lastSpawn = 0;
let timerId = null;

const GAME_TIME = 30;
const SPAWN_INTERVAL = 550;

function spawnAsteroid() {
  const r = 20 + Math.random() * 25;
  asteroids.push({
    x: r + Math.random() * (canvas.width - r * 2),
    y: -r,
    r,
    vy: 1.2 + Math.random() * 2,
    vx: (Math.random() - 0.5) * 0.8,
    rot: 0,
    vr: (Math.random() - 0.5) * 0.05,
    hue: 200 + Math.random() * 140,
  });
}

function drawAsteroid(a) {
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const rad = a.r * (0.8 + Math.random() * 0.002);
    ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = `hsl(${a.hue}, 70%, 55%)`;
  ctx.shadowColor = `hsl(${a.hue}, 90%, 60%)`;
  ctx.shadowBlur = 18;
  ctx.fill();
  ctx.restore();
}

function loop(ts) {
  if (!running) return;
  if (ts - lastSpawn > SPAWN_INTERVAL) {
    spawnAsteroid();
    lastSpawn = ts;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const a of asteroids) {
    a.y += a.vy;
    a.x += a.vx;
    a.rot += a.vr;
    drawAsteroid(a);
  }

  // убираем улетевшие
  const before = asteroids.length;
  asteroids = asteroids.filter((a) => a.y - a.r < canvas.height + 60);

  requestAnimationFrame(loop);
}

function endGame() {
  running = false;
  clearInterval(timerId);
  asteroids = [];
  overlay.classList.remove("hidden");
  overlay.innerHTML = `
    <h1>Игра окончена!</h1>
    <p>Твой счёт: <strong>${score}</strong></p>
    <button id="startBtn">Ещё раз</button>
  `;
  document.getElementById("startBtn").addEventListener("click", startGame);
}

function startGame() {
  score = 0;
  timeLeft = GAME_TIME;
  asteroids = [];
  running = true;
  lastSpawn = performance.now();
  scoreEl.textContent = "0";
  timeEl.textContent = String(timeLeft);
  overlay.classList.add("hidden");

  clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft--;
    timeEl.textContent = String(Math.max(0, timeLeft));
    if (timeLeft <= 0) endGame();
  }, 1000);

  requestAnimationFrame(loop);
}

canvas.addEventListener("pointerdown", (e) => {
  if (!running) return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  for (let i = asteroids.length - 1; i >= 0; i--) {
    const a = asteroids[i];
    const dx = mx - a.x;
    const dy = my - a.y;
    if (dx * dx + dy * dy <= a.r * a.r) {
      asteroids.splice(i, 1);
      score += Math.round(30 - a.r);
      scoreEl.textContent = String(score);
      break;
    }
  }
});

startBtn.addEventListener("click", startGame);