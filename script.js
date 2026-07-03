// ============================================================
// CONFIGURAÇÃO — troque aqui quando reaproveitar o projeto
// ============================================================
const CONFIG = {
  // Data/hora de abertura, no horário de Brasília (UTC-3, fixo, sem horário
  // de verão desde 2019). Formato: 'AAAA-MM-DDTHH:mm:ss-03:00'.
  unlockDateISO: '2027-07-03T00:00:00-03:00',
};

// ============================================================
// MODO PREVIEW
// ------------------------------------------------------------
// Se a URL tiver ?preview=true, a checagem de data é ignorada e a
// Tela 2 (cápsula aberta) é exibida direto, para você validar a
// experiência antes do dia real.
//
// >>> REMOVER ANTES DE "LACRAR" DEFINITIVAMENTE <<<
// Depois de validar tudo, apague o bloco `isPreviewMode()` abaixo
// (ou simplesmente troque seu `return` para `return false;`) para
// que ninguém possa usar ?preview=true para ver a cápsula antes da hora.
// ============================================================
function isPreviewMode() {
  const params = new URLSearchParams(window.location.search);
  return params.get('preview') === 'true';
}

function isUnlocked() {
  return Date.now() >= new Date(CONFIG.unlockDateISO).getTime();
}

// ============================================================
// Elementos
// ============================================================
const lockedScreen = document.getElementById('locked-screen');
const openScreen = document.getElementById('open-screen');
const previewBanner = document.getElementById('preview-banner');
const openIntro = document.getElementById('open-intro');
const reveal = document.getElementById('reveal');
const openBtn = document.getElementById('open-btn');
const audio = document.getElementById('capsule-audio');

const cdDays = document.getElementById('cd-days');
const cdHours = document.getElementById('cd-hours');
const cdMinutes = document.getElementById('cd-minutes');
const cdSeconds = document.getElementById('cd-seconds');

// ============================================================
// Contagem regressiva
// ============================================================
let countdownTimer = null;

function pad(n) {
  return String(n).padStart(2, '0');
}

function updateCountdown() {
  const diff = new Date(CONFIG.unlockDateISO).getTime() - Date.now();

  if (diff <= 0) {
    clearInterval(countdownTimer);
    showOpenScreen();
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  cdDays.textContent = pad(days);
  cdHours.textContent = pad(hours);
  cdMinutes.textContent = pad(minutes);
  cdSeconds.textContent = pad(seconds);
}

function showLockedScreen() {
  lockedScreen.classList.remove('hidden');
  openScreen.classList.add('hidden');
  updateCountdown();
  countdownTimer = setInterval(updateCountdown, 1000);
}

function showOpenScreen() {
  lockedScreen.classList.add('hidden');
  openScreen.classList.remove('hidden');
}

// ============================================================
// Abertura da cápsula (animação + áudio + partículas)
// ============================================================
openBtn.addEventListener('click', () => {
  openIntro.classList.add('hidden');
  reveal.classList.remove('hidden');

  audio.play().catch(() => {
    // Autoplay pode falhar em navegadores mais restritivos mesmo com
    // gesto do usuário (raro); o player continua visível para play manual.
  });
});

audio.addEventListener('play', startParticles);
audio.addEventListener('pause', stopParticles);
audio.addEventListener('ended', stopParticles);

// ============================================================
// Partículas — sensação de "memórias sendo reveladas"
// ============================================================
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');
let particles = [];
let animationFrame = null;

const PARTICLE_COLORS = ['#e8a84c', '#e8603c', '#f4c542', '#fbe9d0'];

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function makeParticle() {
  const rect = canvas.getBoundingClientRect();
  return {
    x: rect.width / 2 + (Math.random() - 0.5) * 60,
    y: rect.height - 20,
    radius: 2 + Math.random() * 4,
    speed: 0.3 + Math.random() * 0.8,
    drift: (Math.random() - 0.5) * 0.6,
    opacity: 0.4 + Math.random() * 0.5,
    color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
    life: 0,
    maxLife: 200 + Math.random() * 150,
  };
}

function startParticles() {
  resizeCanvas();
  if (particles.length === 0) {
    for (let i = 0; i < 18; i++) particles.push(makeParticle());
  }
  if (!animationFrame) animateParticles();
}

function stopParticles() {
  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
}

function animateParticles() {
  const rect = canvas.getBoundingClientRect();
  ctx.clearRect(0, 0, rect.width, rect.height);

  particles.forEach((p, i) => {
    p.y -= p.speed;
    p.x += p.drift;
    p.life++;

    const fade = 1 - p.life / p.maxLife;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.opacity * fade);
    ctx.shadowBlur = 8;
    ctx.shadowColor = p.color;
    ctx.fill();

    if (p.life >= p.maxLife || p.y < -10) {
      particles[i] = makeParticle();
    }
  });

  ctx.globalAlpha = 1;
  animationFrame = requestAnimationFrame(animateParticles);
}

window.addEventListener('resize', () => {
  if (!canvas.classList.contains('hidden')) resizeCanvas();
});

// ============================================================
// Inicialização
// ============================================================
function init() {
  const preview = isPreviewMode();

  if (preview) {
    previewBanner.classList.remove('hidden');
  }

  if (preview || isUnlocked()) {
    showOpenScreen();
  } else {
    showLockedScreen();
  }
}

init();
