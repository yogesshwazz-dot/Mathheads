'use strict';

 const Storage = {
  KEY_HIGH: 'yogzz_mathheads_highscore',
  KEY_SETTINGS: 'yogzz_mathheads_settings',

  getHighScore() {
    return parseInt(localStorage.getItem(this.KEY_HIGH) || '0', 10);
  },
  setHighScore(v) {
    localStorage.setItem(this.KEY_HIGH, String(v));
  },
  getSettings() {
    const defaults = { music: true, sfx: true, crt: true, shake: true, difficulty: 'normal' };
    try {
      return { ...defaults, ...JSON.parse(localStorage.getItem(this.KEY_SETTINGS) || '{}') };
    } catch (e) {
      return defaults;
    }
  },
  setSettings(s) {
    localStorage.setItem(this.KEY_SETTINGS, JSON.stringify(s));
  }
};

const AudioMgr = {
  ctx: null,
  musicTimer: null,
  settings: Storage.getSettings(),

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },

  tone(freq, duration, type = 'square', gain = 0.15, delay = 0) {
    if (!this.settings.sfx || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration);
  },

  play(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'click': this.tone(440, 0.06, 'square', 0.1); break;
      case 'correct':
        this.tone(523.25, 0.09, 'square', 0.15);
        this.tone(659.25, 0.09, 'square', 0.15, 0.08);
        this.tone(783.99, 0.14, 'square', 0.15, 0.16);
        break;
      case 'wrong':
        this.tone(180, 0.18, 'sawtooth', 0.18);
        this.tone(120, 0.22, 'sawtooth', 0.15, 0.08);
        break;
      case 'levelup':
        this.tone(523, 0.1, 'square', 0.16);
        this.tone(659, 0.1, 'square', 0.16, 0.1);
        this.tone(880, 0.1, 'square', 0.16, 0.2);
        this.tone(1046, 0.2, 'square', 0.16, 0.3);
        break;
      case 'gameover':
        this.tone(300, 0.25, 'sawtooth', 0.18);
        this.tone(220, 0.25, 'sawtooth', 0.16, 0.2);
        this.tone(140, 0.4, 'sawtooth', 0.16, 0.4);
        break;
      case 'victory':
        [523, 659, 783, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, 'square', 0.16, i * 0.14));
        break;
    }
  },

  startMusic() {
    if (!this.settings.music || !this.ctx || this.musicTimer) return;
    const notes = [261.6, 329.6, 392.0, 329.6, 261.6, 196.0, 261.6, 329.6];
    let i = 0;
    const step = () => {
      if (!this.settings.music) return;
      this.tone(notes[i % notes.length], 0.18, 'triangle', 0.045);
      i++;
      this.musicTimer = setTimeout(step, 260);
    };
    step();
  },
  stopMusic() {
    clearTimeout(this.musicTimer);
    this.musicTimer = null;
  },
  applySettings(s) {
    this.settings = s;
    if (!s.music) this.stopMusic();
  }
};

const Screens = {
  el: {},
  init() {
    document.querySelectorAll('.screen').forEach(s => { this.el[s.id] = s; });
  },
  show(id) {
    Object.values(this.el).forEach(s => s.classList.remove('active'));
    const target = this.el['screen-' + id];
    if (target) target.classList.add('active');
  }
};

const MathEngine = {
  generate(level, difficulty) {
    const ops = this.opsForLevel(level, difficulty);
    const op = ops[Math.floor(Math.random() * ops.length)];
    const range = this.rangeForLevel(level, difficulty);
    let a = this.randInt(range.min, range.max);
    let b = this.randInt(range.min, range.max);

    let answer, text;
    switch (op) {
      case '+':
        answer = a + b; text = `${a} + ${b} = ?`; break;
      case '-':
        if (b > a) [a, b] = [b, a]; // avoid negatives for early levels
        answer = a - b; text = `${a} - ${b} = ?`; break;
      case '×':
        a = this.randInt(range.min, Math.min(range.max, 12));
        b = this.randInt(range.min, Math.min(range.max, 12));
        answer = a * b; text = `${a} × ${b} = ?`; break;
      case '÷':
        b = this.randInt(1, Math.min(range.max, 12));
        answer = this.randInt(1, Math.min(range.max, 12));
        a = answer * b; text = `${a} ÷ ${b} = ?`; break;
      default:
        answer = a + b; text = `${a} + ${b} = ?`;
    }
    return { text, answer };
  },

  opsForLevel(level, difficulty) {
    const bonus = difficulty === 'hard' ? 1 : difficulty === 'easy' ? -1 : 0;
    const l = level + bonus;
    if (l <= 1) return ['+'];
    if (l === 2) return ['+', '-'];
    if (l === 3) return ['+', '-', '×'];
    return ['+', '-', '×', '÷'];
  },

  rangeForLevel(level, difficulty) {
    const bonus = difficulty === 'hard' ? 4 : difficulty === 'easy' ? -3 : 0;
    const max = Math.min(10 + level * 4 + bonus, 60);
    return { min: 1, max: Math.max(5, max) };
  },

  distractors(correct, count) {
    const set = new Set();
    let guardrail = 0;
    while (set.size < count && guardrail < 200) {
      guardrail++;
      const delta = this.randInt(1, Math.max(4, Math.round(correct * 0.3) + 3));
      const sign = Math.random() < 0.5 ? -1 : 1;
      let candidate = correct + sign * delta;
      if (candidate < 0) candidate = correct + delta;
      if (candidate !== correct) set.add(candidate);
    }
    return Array.from(set);
  },

  randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
};

function burstConfetti(canvasId, duration = 1800) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
  resize();
  const colors = ['#ffcc22', '#2f8bf7', '#3ecb5a', '#e8343f', '#8b4de0', '#ff8c1a'];
  const pieces = Array.from({ length: 90 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.5,
    r: 3 + Math.random() * 4,
    c: colors[Math.floor(Math.random() * colors.length)],
    vy: 2 + Math.random() * 3,
    vx: -1.5 + Math.random() * 3,
    rot: Math.random() * Math.PI,
    vr: -0.2 + Math.random() * 0.4
  }));
  const start = performance.now();
  function frame(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r, -p.r * 0.4, p.r * 2, p.r * 0.8);
      ctx.restore();
    });
    if (now - start < duration) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(frame);
}

const Game = {
  MAX_LEVEL: 5,
  canvas: null, ctx: null,
  viewport: null,
  loopHandle: null,
  keys: {},
  player: null,
  blocks: [],
  particles: [],
  question: null,
  score: 0,
  lives: 3,
  level: 1,
  combo: 1,
  correctStreakThisLevel: 0,
  answersNeededPerLevel: 4,
  levelBonusFromCombo: 0,
  timeLeft: 10,
  timeMax: 10,
  timerHandle: null,
  running: false,
  paused: false,
  difficulty: 'normal',
  lastTs: 0,

  init() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.viewport = document.getElementById('game-viewport');
    window.addEventListener('resize', () => this.resizeCanvas());
    this.bindKeys();
    this.bindTouch();
  },

  resizeCanvas() {
    const rect = this.viewport.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  },

  bindKeys() {
    window.addEventListener('keydown', e => {
      this.keys[e.key.toLowerCase()] = true;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
      if (e.key === 'Escape' && this.running) App.togglePause();
    });
    window.addEventListener('keyup', e => { this.keys[e.key.toLowerCase()] = false; });
  },

  bindTouch() {
    const map = { 'dpad-up': 'w', 'dpad-down': 's', 'dpad-left': 'a', 'dpad-right': 'd' };
    Object.entries(map).forEach(([id, key]) => {
      const btn = document.getElementById(id);
      const setKey = v => (e) => { e.preventDefault(); this.keys[key] = v; };
      btn.addEventListener('touchstart', setKey(true), { passive: false });
      btn.addEventListener('touchend', setKey(false), { passive: false });
      btn.addEventListener('mousedown', setKey(true));
      btn.addEventListener('mouseup', setKey(false));
      btn.addEventListener('mouseleave', setKey(false));
    });
  },

  startNewRun() {
    this.score = 0;
    this.lives = 3;
    this.level = 1;
    this.combo = 1;
    this.correctStreakThisLevel = 0;
    this.levelBonusFromCombo = 0;
    this.difficulty = Storage.getSettings().difficulty;
    this.resizeCanvas();
    this.spawnPlayer();
    this.startLevel(false);
    this.updateHUD();
    this.running = true;
    this.paused = false;
    this.lastTs = performance.now();
    cancelAnimationFrame(this.loopHandle);
    this.loop(this.lastTs);
    AudioMgr.startMusic();
  },

  spawnPlayer() {
    this.player = {
      x: this.canvas.width / 2,
      y: this.canvas.height / 2,
      r: 16,
      speed: 190 
    };
  },

  startLevel(showConfetti) {
    this.correctStreakThisLevel = 0;
    this.combo = 1;
    document.getElementById('combo-badge').classList.add('hidden');
    this.spawnQuestion();
    document.getElementById('hud-level').textContent = this.level;
    if (showConfetti) burstConfetti('confetti-canvas');
  },

  levelConfig() {
    const l = this.level;
    const diffBonus = this.difficulty === 'hard' ? 1 : this.difficulty === 'easy' ? -1 : 0;
    const effL = Math.max(1, l + diffBonus);
    return {
      blockCount: Math.min(3 + effL, 8),
      blockSpeed: 40 + effL * 14,
      playerSpeed: 190 + effL * 8,
      timeMax: Math.max(5, 11 - effL * 1.1)
    };
  },

  spawnQuestion() {
    const q = MathEngine.generate(this.level, this.difficulty);
    this.question = q;
    document.getElementById('question-text').textContent = q.text;

    const cfg = this.levelConfig();
    const wrongCount = Math.max(2, cfg.blockCount - 1);
    const wrongs = MathEngine.distractors(q.answer, wrongCount);
    const values = this.shuffle([q.answer, ...wrongs]);

    this.blocks = values.map(v => this.makeBlock(v, v === q.answer, cfg.blockSpeed));
    this.player.speed = cfg.playerSpeed;

    this.timeMax = cfg.timeMax;
    this.timeLeft = cfg.timeMax;
    this.updateTimerBar();
  },

  makeBlock(value, isCorrect, speed) {
    const r = 26;
    const margin = 40;
    const w = this.canvas.width || 400;
    const h = this.canvas.height || 400;
    const x = margin + Math.random() * Math.max(10, w - margin * 2);
    const y = margin + 60 + Math.random() * Math.max(10, h - margin * 2 - 60);
    const angle = Math.random() * Math.PI * 2;
    const colors = ['#2f8bf7', '#3ecb5a', '#8b4de0', '#ff8c1a', '#e8343f', '#ffcc22'];
    return {
      value, isCorrect, x, y, r,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: isCorrect ? colors[Math.floor(Math.random() * colors.length)] : colors[Math.floor(Math.random() * colors.length)],
      bob: Math.random() * Math.PI * 2
    };
  },

  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  loop(ts) {
    if (!this.running) return;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;
    if (!this.paused) {
      this.update(dt);
      this.draw();
    }
    this.loopHandle = requestAnimationFrame(t => this.loop(t));
  },

  update(dt) {
    const p = this.player;
    let dx = 0, dy = 0;
    if (this.keys['arrowup'] || this.keys['w']) dy -= 1;
    if (this.keys['arrowdown'] || this.keys['s']) dy += 1;
    if (this.keys['arrowleft'] || this.keys['a']) dx -= 1;
    if (this.keys['arrowright'] || this.keys['d']) dx += 1;
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      p.x += (dx / len) * p.speed * dt;
      p.y += (dy / len) * p.speed * dt;
    }
    p.x = Math.max(p.r, Math.min(this.canvas.width - p.r, p.x));
    p.y = Math.max(p.r, Math.min(this.canvas.height - p.r, p.y));

    
    this.blocks.forEach(b => {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.bob += dt * 3;
      if (b.x - b.r < 0 || b.x + b.r > this.canvas.width) b.vx *= -1;
      if (b.y - b.r < 60 || b.y + b.r > this.canvas.height) b.vy *= -1;
      b.x = Math.max(b.r, Math.min(this.canvas.width - b.r, b.x));
      b.y = Math.max(60 + b.r, Math.min(this.canvas.height - b.r, b.y));
    });

    
    for (const b of this.blocks) {
      const dist = Math.hypot(p.x - b.x, p.y - b.y);
      if (dist < p.r + b.r - 6) {
        this.handleCollision(b);
        break;
      }
    }

    
    this.timeLeft -= dt;
    this.updateTimerBar();
    if (this.timeLeft <= 0) {
      this.handleTimeout();
    }

    
    this.particles = this.particles.filter(pt => pt.life > 0);
    this.particles.forEach(pt => {
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
    });
  },

  updateTimerBar() {
    const pct = Math.max(0, this.timeLeft / this.timeMax) * 100;
    const fill = document.getElementById('timer-bar-fill');
    fill.style.width = pct + '%';
    fill.classList.toggle('low', pct < 30);
  },

  handleCollision(block) {
    if (block.isCorrect) {
      this.onCorrect();
    } else {
      this.onWrong();
    }
  },

  onCorrect() {
    AudioMgr.play('correct');
    const gained = 10 * this.combo;
    this.score += gained;
    this.levelBonusFromCombo += gained - 10;
    this.combo = Math.min(this.combo + 1, 9);
    this.correctStreakThisLevel++;
    this.spawnFloatingText(`+${gained}`, this.player.x, this.player.y, false);
    this.spawnBurst(this.player.x, this.player.y, '#3ecb5a');
    this.showCombo();
    this.updateHUD();

    if (this.correctStreakThisLevel >= this.answersNeededPerLevel) {
      this.completeLevel();
    } else {
      this.spawnQuestion();
    }
  },

  onWrong() {
    AudioMgr.play('wrong');
    this.combo = 1;
    document.getElementById('combo-badge').classList.add('hidden');
    this.loseLife();
    this.spawnFloatingText(LANG.gameplay.wrongText, this.player.x, this.player.y, true);
    if (this.lives > 0) this.spawnQuestion();
  },

  handleTimeout() {
    AudioMgr.play('wrong');
    this.combo = 1;
    document.getElementById('combo-badge').classList.add('hidden');
    this.loseLife();
    this.spawnFloatingText(LANG.gameplay.timeUpText, this.player.x, this.player.y, true);
    if (this.lives > 0) this.spawnQuestion();
  },

  loseLife() {
    this.lives = Math.max(0, this.lives - 1);
    this.updateHUD();
    const settings = Storage.getSettings();
    if (settings.shake) {
      this.viewport.parentElement.parentElement.classList.remove('shake');
      void document.getElementById('crt-wrapper').offsetWidth; // reflow to restart animation
      document.getElementById('crt-wrapper').classList.add('shake');
      setTimeout(() => document.getElementById('crt-wrapper').classList.remove('shake'), 400);
    }
    const flash = document.getElementById('flash-overlay');
    flash.classList.remove('hit'); void flash.offsetWidth; flash.classList.add('hit');

    if (this.lives <= 0) this.endRun(false);
  },

  showCombo() {
    if (this.combo < 2) return;
    const badge = document.getElementById('combo-badge');
    document.getElementById('combo-val').textContent = this.combo;
    badge.classList.remove('hidden');
  },

  spawnFloatingText(text, x, y, bad) {
    const layer = document.getElementById('floating-text-layer');
    const el = document.createElement('div');
    el.className = 'floating-score' + (bad ? ' bad' : '');
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  },

  spawnBurst(x, y, color) {
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14;
      this.particles.push({
        x, y, vx: Math.cos(angle) * 90, vy: Math.sin(angle) * 90,
        life: 0.5, color
      });
    }
  },

  completeLevel() {
    AudioMgr.play('levelup');
    this.running = false;
    document.getElementById('lc-level').textContent = this.level;
    document.getElementById('lc-score').textContent = this.score;
    document.getElementById('lc-bonus').textContent = this.levelBonusFromCombo;
    Screens.show('levelcomplete');
  },

  advanceLevel() {
    this.levelBonusFromCombo = 0;
    if (this.level >= this.MAX_LEVEL) {
      this.endRun(true);
      return;
    }
    this.level++;
    this.running = true;
    this.lastTs = performance.now();
    cancelAnimationFrame(this.loopHandle);
    this.loop(this.lastTs);
    this.startLevel(true);
  },

  endRun(won) {
    this.running = false;
    AudioMgr.stopMusic();
    const high = Storage.getHighScore();
    const isNewBest = this.score > high;
    if (isNewBest) Storage.setHighScore(this.score);

    if (won) {
      AudioMgr.play('victory');
      document.getElementById('vic-score').textContent = this.score;
      Screens.show('victory');
      burstConfetti('confetti-canvas-victory', 2600);
    } else {
      AudioMgr.play('gameover');
      document.getElementById('go-score').textContent = this.score;
      document.getElementById('go-highscore').textContent = Storage.getHighScore();
      const bestEl = document.getElementById('go-newbest');
      bestEl.classList.toggle('show', isNewBest);
      Screens.show('gameover');
    }
  },

  updateHUD() {
    document.getElementById('hud-score').textContent = this.score;
    document.getElementById('hud-highscore').textContent = Storage.getHighScore();
    document.getElementById('hud-lives').textContent = '❤️'.repeat(Math.max(0, this.lives)) + '🖤'.repeat(3 - this.lives);
    document.getElementById('menu-highscore-val').textContent = Storage.getHighScore();
  },

  draw() {
    const ctx = this.ctx;
    const w = this.canvas.width, h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);


    ctx.strokeStyle = 'rgba(47,139,247,0.08)';
    ctx.lineWidth = 1;
    const grid = 40;
    for (let x = 0; x < w; x += grid) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += grid) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    
    this.blocks.forEach(b => {
      const bobY = b.y + Math.sin(b.bob) * 4;
      ctx.save();
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = b.color;
      roundRect(ctx, b.x - b.r, bobY - b.r, b.r * 2, b.r * 2, 8);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#05070f';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.value, b.x, bobY + 1);
      ctx.restore();
    });

    
    this.particles.forEach(pt => {
      ctx.globalAlpha = Math.max(0, pt.life / 0.5);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4);
      ctx.globalAlpha = 1;
    });

  
    this.drawPlayer();
  },

  drawPlayer() {
    const ctx = this.ctx;
    const p = this.player;
    ctx.save();
    ctx.shadowColor = '#2f8bf7';
    ctx.shadowBlur = 16;
    // body
    ctx.fillStyle = '#ffcc22';
    roundRect(ctx, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2, 6);
    ctx.fill();
    ctx.shadowBlur = 0;
    // headband
    ctx.fillStyle = '#2f8bf7';
    ctx.fillRect(p.x - p.r, p.y - p.r * 0.35, p.r * 2, p.r * 0.5);
    // eyes
    ctx.fillStyle = '#05070f';
    ctx.fillRect(p.x - p.r * 0.5, p.y - p.r * 0.05, 4, 4);
    ctx.fillRect(p.x + p.r * 0.5 - 4, p.y - p.r * 0.05, 4, 4);
    ctx.restore();
  }
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}


const App = {
  init() {
    this.applyLanguage();
    Screens.init();
    Game.init();
    this.loadSettingsIntoUI();
    this.bindMenu();
    this.bindSettings();
    this.bindGameplayUI();
    Game.updateHUD();

    
    setTimeout(() => Screens.show('menu'), 2500);
  },

  
  applyLanguage() {
    if (typeof LANG === 'undefined') {
      console.warn('lang file not loaded — falling back to raw HTML text');
      return;
    }

    const get = (path) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), LANG);

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const val = get(el.dataset.i18n);
      if (val !== undefined) el.textContent = val;
    });

    document.getElementById('doc-title').textContent = LANG.meta.title;
    document.title = LANG.meta.title;
    document.getElementById('doc-description').setAttribute('content', LANG.meta.description);

    
    const list = document.getElementById('instructions-list');
    list.innerHTML = LANG.instructions.items.map(item => `<li>${item}</li>`).join('');

    document.getElementById('btn-pause').title = LANG.hud.pauseTitle;
  },

  clickSound(el) {
    el.addEventListener('click', () => { AudioMgr.init(); AudioMgr.play('click'); });
  },

  bindMenu() {
    document.querySelectorAll('[data-nav]').forEach(btn => {
      this.clickSound(btn);
      btn.addEventListener('click', () => Screens.show(btn.dataset.nav));
    });

    const playBtn = document.getElementById('btn-play');
    this.clickSound(playBtn);
    playBtn.addEventListener('click', () => {
      Screens.show('game');
      requestAnimationFrame(() => Game.startNewRun());
    });

    this.clickSound(document.getElementById('btn-instructions'));
    document.getElementById('btn-instructions').addEventListener('click', () => Screens.show('instructions'));

    this.clickSound(document.getElementById('btn-settings'));
    document.getElementById('btn-settings').addEventListener('click', () => Screens.show('settings'));

    this.clickSound(document.getElementById('btn-credits'));
    document.getElementById('btn-credits').addEventListener('click', () => Screens.show('credits'));

    const retry = document.getElementById('btn-retry');
    this.clickSound(retry);
    retry.addEventListener('click', () => { Screens.show('game'); requestAnimationFrame(() => Game.startNewRun()); });

    const playAgain = document.getElementById('btn-play-again');
    this.clickSound(playAgain);
    playAgain.addEventListener('click', () => { Screens.show('game'); requestAnimationFrame(() => Game.startNewRun()); });

    const nextLevel = document.getElementById('btn-next-level');
    this.clickSound(nextLevel);
    nextLevel.addEventListener('click', () => { Screens.show('game'); Game.advanceLevel(); });
  },

  loadSettingsIntoUI() {
    const s = Storage.getSettings();
    AudioMgr.applySettings(s);
    this.setToggle('toggle-music', s.music);
    this.setToggle('toggle-sfx', s.sfx);
    this.setToggle('toggle-crt', s.crt);
    this.setToggle('toggle-shake', s.shake);
    document.getElementById('scanlines').classList.toggle('off', !s.crt);
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.toggle('active', b.dataset.diff === s.difficulty));
    document.getElementById('menu-highscore-val').textContent = Storage.getHighScore();
  },

  setToggle(id, on) {
    const btn = document.getElementById(id);
    btn.dataset.on = on;
    btn.textContent = on ? LANG.settings.on : LANG.settings.off;
  },

  bindSettings() {
    const persist = (key, val) => {
      const s = Storage.getSettings();
      s[key] = val;
      Storage.setSettings(s);
      AudioMgr.applySettings(s);
      return s;
    };

    ['toggle-music', 'toggle-sfx', 'toggle-crt', 'toggle-shake'].forEach(id => {
      const btn = document.getElementById(id);
      btn.addEventListener('click', () => {
        AudioMgr.init();
        const newVal = btn.dataset.on !== 'true';
        this.setToggle(id, newVal);
        const key = id.replace('toggle-', '');
        persist(key, newVal);
        if (key === 'crt') document.getElementById('scanlines').classList.toggle('off', !newVal);
        if (key === 'music' && newVal) AudioMgr.startMusic();
        AudioMgr.play('click');
      });
    });

    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        AudioMgr.init(); AudioMgr.play('click');
        document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        persist('difficulty', btn.dataset.diff);
      });
    });

    const resetBtn = document.getElementById('btn-reset-score');
    this.clickSound(resetBtn);
    resetBtn.addEventListener('click', () => {
      Storage.setHighScore(0);
      document.getElementById('menu-highscore-val').textContent = 0;
      Game.updateHUD();
    });
  },

  bindGameplayUI() {
    const pauseBtn = document.getElementById('btn-pause');
    pauseBtn.addEventListener('click', () => this.togglePause());

    const resumeBtn = document.getElementById('btn-resume');
    this.clickSound(resumeBtn);
    resumeBtn.addEventListener('click', () => this.togglePause());

    const quitBtn = document.getElementById('btn-quit');
    this.clickSound(quitBtn);
    quitBtn.addEventListener('click', () => {
      Game.running = false;
      AudioMgr.stopMusic();
      Screens.show('menu');
    });

    const pauseSettingsBtn = document.getElementById('btn-pause-settings');
    this.clickSound(pauseSettingsBtn);
    pauseSettingsBtn.addEventListener('click', () => Screens.show('settings'));
  },

  togglePause() {
    if (!Game.running && !Game.paused) return;
    Game.paused = !Game.paused;
    if (Game.paused) {
      Screens.el['screen-pause'].classList.add('active');
      AudioMgr.play('click');
    } else {
      Screens.el['screen-pause'].classList.remove('active');
      Game.lastTs = performance.now();
    }
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
