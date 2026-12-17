// game.js — the puzzle engine: state, input, timer, scoring and rendering.
import { LEVELS } from './levels.js';
import { SCENE_W, SCENE_H, renderScene } from './scenes.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class LanternGame {
  constructor() {
    this.left = $('panel-left');
    this.right = $('panel-right');
    this.ctxL = this.left.getContext('2d');
    this.ctxR = this.right.getContext('2d');
    this.overlay = $('overlay');
    this.screens = {
      title: $('screen-title'),
      levelComplete: $('screen-level-complete'),
      failed: $('screen-failed'),
      final: $('screen-final'),
    };
    this.audio = null;
    this.state = 'title';
    this.levelIndex = 0;
    this.totalScore = 0;
    this.totalFinds = 0;
    this.totalMistakes = 0;
    this.found = new Set();
    this.hintsLeft = 2;
    this.hintSpot = null;
    this.mistakes = 0;
    this.combo = 0;
    this.score = 0;
    this.timeLeft = 0;
    this.crosshair = { x: SCENE_W / 2, y: SCENE_H / 2 };
    this.keyboardActive = false;
    this.flash = null;
    this.shakeUntil = 0;
    this.lastTick = performance.now();
    this.lastFindAt = 0;
    this.bindEvents();
    this.showScreen('title');
    this.renderLoop();
  }

  // ------------------------------------------------------------ level lifecycle

  startGame() {
    this.totalScore = 0;
    this.totalFinds = 0;
    this.totalMistakes = 0;
    this.levelIndex = 0;
    this.beginLevel();
  }

  beginLevel() {
    const level = LEVELS[this.levelIndex];
    this.found = new Set();
    this.hintsLeft = 2;
    this.hintSpot = null;
    this.mistakes = 0;
    this.combo = 0;
    this.score = 0;
    this.timeLeft = level.seconds;
    this.lastFindAt = 0;
    this.flash = null;
    this.keyboardActive = false;
    this.state = 'playing';
    this.hideOverlay();
    this.announce(`Level ${this.levelIndex + 1} — ${level.name}`);
    this.updateHud();
  }

  finishLevel() {
    const bonus = Math.floor(this.timeLeft) * 5;
    this.score += bonus;
    this.totalScore += this.score;
    this.totalFinds += LEVELS[this.levelIndex].differences.length;
    this.totalMistakes += this.mistakes;
    this.state = 'levelComplete';
    $('lc-level').textContent = `Level ${this.levelIndex + 1} — ${LEVELS[this.levelIndex].name}`;
    $('lc-found').textContent = LEVELS[this.levelIndex].differences.length;
    $('lc-time').textContent = `${Math.floor(this.timeLeft)}s`;
    $('lc-bonus').textContent = `+${bonus}`;
    $('lc-score').textContent = this.score;
    $('lc-total').textContent = this.totalScore;
    $('next-btn').textContent = this.levelIndex === LEVELS.length - 1 ? 'See final results' : 'Next level →';
    this.showScreen('levelComplete');
    this.chime([660, 880, 1100]);
  }

  nextLevel() {
    if (this.levelIndex === LEVELS.length - 1) {
      this.showFinal();
    } else {
      this.levelIndex++;
      this.beginLevel();
    }
  }

  showFinal() {
    this.state = 'final';
    $('final-score').textContent = this.totalScore;
    $('final-finds').textContent = this.totalFinds;
    $('final-mistakes').textContent = this.totalMistakes;
    const accuracy = this.totalFinds + this.totalMistakes === 0
      ? 100
      : Math.round((this.totalFinds / (this.totalFinds + this.totalMistakes)) * 100);
    $('final-accuracy').textContent = `${accuracy}%`;
    this.showScreen('final');
    this.chime([523, 659, 784, 1047]);
  }

  failLevel() {
    this.state = 'failed';
    $('fail-level').textContent = `Level ${this.levelIndex + 1} — ${LEVELS[this.levelIndex].name}`;
    $('fail-remaining').textContent = LEVELS[this.levelIndex].differences.length - this.found.size;
    this.showScreen('failed');
    this.chime([300, 220, 160]);
  }

  restartLevel() {
    this.beginLevel();
  }

  // ------------------------------------------------------------ interaction

  checkAt(x, y) {
    if (this.state !== 'playing') return;
    x = clamp(x, 12, SCENE_W - 12);
    y = clamp(y, 12, SCENE_H - 12);
    const level = LEVELS[this.levelIndex];
    for (let i = 0; i < level.differences.length; i++) {
      if (this.found.has(i)) continue;
      const d = level.differences[i];
      if (Math.hypot(x - d.x, y - d.y) <= d.r) {
        this.registerFind(i);
        return;
      }
    }
    this.registerMiss(x, y);
  }

  registerFind(i) {
    const now = performance.now();
    this.found.add(i);
    this.combo = now - this.lastFindAt < 5000 ? this.combo + 1 : 1;
    this.lastFindAt = now;
    const gained = 100 + (this.combo - 1) * 25;
    this.score += gained;
    const d = LEVELS[this.levelIndex].differences[i];
    this.flash = { x: d.x, y: d.y, text: `+${gained}`, until: now + 850 };
    if (this.hintSpot === i) this.hintSpot = null;
    this.chime([700 + i * 40, 980 + i * 40], 0.09);
    this.announce(this.combo > 1 ? `Nice! ${this.combo}× streak  +${gained}` : `Found it!  +${gained}`);
    this.updateHud();
    if (this.found.size === LEVELS[this.levelIndex].differences.length) {
      setTimeout(() => this.finishLevel(), 520);
    }
  }

  registerMiss(x, y) {
    this.mistakes++;
    this.combo = 0;
    this.timeLeft = Math.max(0, this.timeLeft - 3);
    const now = performance.now();
    this.flash = { x, y, text: 'Miss −3s', bad: true, until: now + 850 };
    this.shakeUntil = now + 380;
    for (const panel of document.querySelectorAll('.panel')) {
      panel.classList.remove('shake');
      void panel.offsetWidth;
      panel.classList.add('shake');
    }
    this.chime([180, 130], 0.12, 'sawtooth');
    this.announce('Not quite — look closer!');
    this.updateHud();
    if (this.timeLeft <= 0) setTimeout(() => this.failLevel(), 300);
  }

  useHint() {
    if (this.state !== 'playing' || this.hintsLeft <= 0) return;
    const level = LEVELS[this.levelIndex];
    const candidates = [];
    for (let i = 0; i < level.differences.length; i++) if (!this.found.has(i)) candidates.push(i);
    if (candidates.length === 0) return;
    this.hintsLeft--;
    this.hintSpot = candidates[Math.floor(Math.random() * candidates.length)];
    this.hintUntil = performance.now() + 2600;
    this.announce('Hint: watch the pulsing ring');
    this.chime([880, 1100], 0.08);
    this.updateHud();
  }

  // ------------------------------------------------------------ wiring

  bindEvents() {
    const panelClick = (panel) => (event) => {
      const rect = panel.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * SCENE_W;
      const y = ((event.clientY - rect.top) / rect.height) * SCENE_H;
      this.crosshair = { x, y };
      this.checkAt(x, y);
      this.initAudio();
    };
    this.left.addEventListener('click', panelClick(this.left));
    this.right.addEventListener('click', panelClick(this.right));

    $('hint-btn').addEventListener('click', () => { this.initAudio(); this.useHint(); });
    $('restart-btn').addEventListener('click', () => { this.initAudio(); this.restartLevel(); });
    $('start-btn').addEventListener('click', () => { this.initAudio(); this.startGame(); });
    $('next-btn').addEventListener('click', () => { this.initAudio(); this.nextLevel(); });
    $('retry-btn').addEventListener('click', () => { this.initAudio(); this.restartLevel(); });
    $('again-btn').addEventListener('click', () => { this.initAudio(); this.startGame(); });
    $('menu-btn').addEventListener('click', () => { this.initAudio(); this.state = 'title'; this.showScreen('title'); });

    window.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 26 : 11;
      let handled = true;
      switch (e.key) {
        case 'ArrowUp': this.crosshair.y = clamp(this.crosshair.y - step, 10, SCENE_H - 10); break;
        case 'ArrowDown': this.crosshair.y = clamp(this.crosshair.y + step, 10, SCENE_H - 10); break;
        case 'ArrowLeft': this.crosshair.x = clamp(this.crosshair.x - step, 10, SCENE_W - 10); break;
        case 'ArrowRight': this.crosshair.x = clamp(this.crosshair.x + step, 10, SCENE_W - 10); break;
        case 'Enter':
        case ' ':
          this.initAudio();
          if (this.state === 'title') this.startGame();
          else if (this.state === 'levelComplete') this.nextLevel();
          else if (this.state === 'failed') this.restartLevel();
          else if (this.state === 'final') this.startGame();
          else this.checkAt(this.crosshair.x, this.crosshair.y);
          break;
        case 'h': case 'H': this.initAudio(); this.useHint(); break;
        case 'r': case 'R': this.initAudio(); this.restartLevel(); break;
        default: handled = false;
      }
      if (handled) {
        e.preventDefault();
        this.keyboardActive = true;
      }
    });
  }

  // ------------------------------------------------------------ HUD + overlays

  updateHud() {
    const level = LEVELS[this.levelIndex];
    const total = level.differences.length;
    const remaining = total - this.found.size;
    $('hud-level').textContent = `${this.levelIndex + 1}/${LEVELS.length}`;
    $('hud-name').textContent = level.name;
    $('hud-score').textContent = this.score;
    $('hud-remaining').textContent = remaining;
    $('hud-combo').textContent = this.combo > 1 ? `${this.combo}×` : '—';
    $('hud-hints').textContent = this.hintsLeft;
    $('hint-btn').disabled = this.hintsLeft === 0 || this.state !== 'playing';
  }

  showScreen(name) {
    this.hideOverlay();
    this.overlay.classList.remove('hidden');
    this.screens[name].classList.remove('hidden');
  }

  hideOverlay() {
    this.overlay.classList.add('hidden');
    for (const s of Object.values(this.screens)) s.classList.add('hidden');
  }

  announce(text) {
    const el = $('toast');
    el.textContent = text;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
  }

  // ------------------------------------------------------------ sound + loop

  initAudio() {
    if (this.audio) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.audio = new Ctx();
    } catch (_) { /* audio is a nice-to-have */ }
  }

  chime(notes, duration = 0.13, type = 'sine') {
    if (!this.audio) return;
    notes.forEach((freq, i) => {
      const osc = this.audio.createOscillator();
      const gain = this.audio.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      const t = this.audio.currentTime + i * 0.075;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain).connect(this.audio.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    });
  }

  renderLoop() {
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.lastTick) / 1000);
    this.lastTick = now;
    if (this.state === 'playing') {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      $('hud-time').textContent = Math.ceil(this.timeLeft);
      const fraction = this.timeLeft / LEVELS[this.levelIndex].seconds;
      $('timer-fill').style.width = `${fraction * 100}%`;
      $('timer-fill').classList.toggle('low', fraction < 0.2);
      if (this.timeLeft <= 0) this.failLevel();
    }
    this.drawPanel(this.ctxL, this.left, 0, now);
    this.drawPanel(this.ctxR, this.right, 1, now);
    requestAnimationFrame(() => this.renderLoop());
  }

  drawPanel(ctx, canvas, side, now) {
    renderScene(ctx, canvas, this.levelIndex, side);
    ctx.save();
    ctx.scale(canvas.width / SCENE_W, canvas.height / SCENE_H);

    // Frame corners give each picture a storybook-card feel.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, SCENE_W - 12, SCENE_H - 12);

    const level = LEVELS[this.levelIndex];

    // Hint ring pulses on both pictures.
    if (this.hintSpot !== null && now < this.hintUntil && this.state === 'playing') {
      const d = level.differences[this.hintSpot];
      const pulse = 20 + Math.sin(now / 130) * 7;
      ctx.beginPath();
      ctx.arc(d.x, d.y, pulse + 12, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,214,102,0.85)';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Numbered marker rings on every difference already found.
    let label = 1;
    for (let i = 0; i < level.differences.length; i++) {
      if (!this.found.has(i)) continue;
      const d = level.differences[i];
      const age = Math.min(1, (now - (this.lastFindAt || now)) / 260);
      const radius = 18 + (1 - age) * 10;
      ctx.beginPath();
      ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(28,32,54,0.72)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffd166';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(d.x, d.y, radius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,209,102,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fffdf4';
      ctx.font = 'bold 19px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label++, d.x, d.y + 1);
    }

    // Incorrect-click feedback.
    if (this.flash && now < this.flash.until) {
      const alpha = (this.flash.until - now) / 850;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (this.flash.bad) {
        ctx.strokeStyle = '#ff5d73';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(this.flash.x - 14, this.flash.y - 14);
        ctx.lineTo(this.flash.x + 14, this.flash.y + 14);
        ctx.moveTo(this.flash.x + 14, this.flash.y - 14);
        ctx.lineTo(this.flash.x - 14, this.flash.y + 14);
        ctx.stroke();
      }
      ctx.font = 'bold 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.flash.bad ? '#ff8a9c' : '#fff6cf';
      ctx.strokeStyle = 'rgba(20,24,40,0.8)';
      ctx.lineWidth = 4;
      ctx.strokeText(this.flash.text, this.flash.x, this.flash.y - 28);
      ctx.fillText(this.flash.text, this.flash.x, this.flash.y - 28);
      ctx.restore();
    }

    // Keyboard crosshair, mirrored on both pictures.
    if (this.keyboardActive && this.state === 'playing') {
      const { x, y } = this.crosshair;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(x, y, 17, 0, Math.PI * 2);
      ctx.moveTo(x - 30, y); ctx.lineTo(x - 21, y);
      ctx.moveTo(x + 21, y); ctx.lineTo(x + 30, y);
      ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 21);
      ctx.moveTo(x, y + 21); ctx.lineTo(x, y + 30);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
}

// Keep a reference for automated play-tests and screenshots.
window.__lantern = { game: null, levels: LEVELS, sceneSize: { w: SCENE_W, h: SCENE_H } };
window.addEventListener('DOMContentLoaded', () => {
  window.__lantern.game = new LanternGame();
});
