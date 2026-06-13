import { Container } from 'pixi.js';
import Cat from '../entities/Cat.js';
import Hero from '../entities/Hero.js';
import Parrot from '../entities/Parrot.js';
import { gameState } from '../state/GameState.js';
import { GAME_PHASES } from '../constants.js';
import { escapeHtml } from '../utils/html.js';

export default class CreatorScene {
  constructor(app, sceneManager) {
    this.app = app;
    this.sceneManager = sceneManager;
    this.container = new Container();
    this.selectedColor = 'white';
    this.selectedHeroColor = '#2d5a27';
    this.selectedParrotColor = '#ff3333';

    this._creatorScreen = document.getElementById('creator-screen');

    // Cat color buttons
    document.getElementById('btn-white').addEventListener('click', () => {
      this.selectedColor = 'white';
      document.getElementById('btn-white').classList.add('selected');
      document.getElementById('btn-orange').classList.remove('selected');
    });
    document.getElementById('btn-orange').addEventListener('click', () => {
      this.selectedColor = 'orange';
      document.getElementById('btn-orange').classList.add('selected');
      document.getElementById('btn-white').classList.remove('selected');
    });

    // Hero color buttons
    const heroColorBtns = document.querySelectorAll('.hero-color-btn');
    heroColorBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        heroColorBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.selectedHeroColor = btn.dataset.color;
      });
    });

    // Parrot color buttons
    const parrotColorBtns = document.querySelectorAll('.parrot-color-btn');
    parrotColorBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        parrotColorBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.selectedParrotColor = btn.dataset.color;
      });
    });

    document.getElementById('create-cat-btn').addEventListener('click', () => this._createCat());
    document.getElementById('add-another-btn').addEventListener('click', () => {
      document.getElementById('cat-stats-reveal').classList.add('hidden');
      document.getElementById('cat-name').focus();
    });
    document.getElementById('create-hero-btn').addEventListener('click', () => this._createHero());
    document.getElementById('create-parrot-btn').addEventListener('click', () => this._createParrot());
    document.getElementById('start-game-btn').addEventListener('click', () => this._startGame());
  }

  _generateStats() {
    return {
      speed: Math.floor(Math.random() * 3) + 1,
      agility: Math.floor(Math.random() * 3) + 1,
      hunting: Math.floor(Math.random() * 3) + 1,
      stealth: Math.floor(Math.random() * 3) + 1
    };
  }

  _generateHeroStats() {
    return {
      speed: Math.floor(Math.random() * 2) + 2,
      agility: Math.floor(Math.random() * 2) + 2,
      hunting: Math.floor(Math.random() * 2) + 3,
      stealth: Math.floor(Math.random() * 2) + 1
    };
  }

  _createCat() {
    const nameInput = document.getElementById('cat-name');
    const name = nameInput.value.trim();
    if (!name) { nameInput.focus(); nameInput.style.borderColor = '#ff4444'; return; }
    nameInput.style.borderColor = '';

    const stats = this._generateStats();
    const cat = new Cat({ name, color: this.selectedColor, stats });
    gameState.cats.push(cat);
    this._showStatsReveal(cat, 'stats-display', 'cat-stats-reveal');
    this._updateRoster();
    this._checkStartReady();
    nameInput.value = '';
  }

  _createHero() {
    if (gameState.hero) return; // only one hero
    const nameInput = document.getElementById('hero-name');
    const name = nameInput.value.trim();
    if (!name) { nameInput.focus(); nameInput.style.borderColor = '#ff4444'; return; }
    nameInput.style.borderColor = '';

    const stats = this._generateHeroStats();
    const hero = new Hero({ name, color: this.selectedHeroColor, stats });
    gameState.hero = hero;
    this._showStatsReveal(hero, 'hero-stats-display', 'hero-stats-reveal');
    this._updateRoster();
    this._checkStartReady();

    // Disable hero creator
    document.getElementById('create-hero-btn').disabled = true;
    document.getElementById('create-hero-btn').textContent = '✅ Hero Created!';
    document.getElementById('create-hero-btn').style.opacity = '0.5';
  }

  _createParrot() {
    if (gameState.parrot) return; // only one parrot
    const nameInput = document.getElementById('parrot-name');
    const name = nameInput.value.trim();
    if (!name) { nameInput.focus(); nameInput.style.borderColor = '#ff4444'; return; }
    nameInput.style.borderColor = '';

    const parrot = new Parrot({ name, color: this.selectedParrotColor });
    gameState.parrot = parrot;
    this._showStatsReveal(parrot, 'parrot-stats-display', 'parrot-stats-reveal');
    this._updateRoster();
    this._checkStartReady();

    // Disable parrot creator
    document.getElementById('create-parrot-btn').disabled = true;
    document.getElementById('create-parrot-btn').textContent = '✅ Parrot Created!';
    document.getElementById('create-parrot-btn').style.opacity = '0.5';
  }

  _showStatsReveal(entity, displayId, revealId) {
    const reveal = document.getElementById(revealId);
    reveal.classList.remove('hidden');
    const display = document.getElementById(displayId);
    display.innerHTML = '';

    const statNames = [
      { key: 'speed', label: '⚡ Speed', cls: 'speed' },
      { key: 'agility', label: '🌀 Agility', cls: 'agility' },
      { key: 'hunting', label: '🎯 Hunting', cls: 'hunting' },
      { key: 'stealth', label: '👻 Stealth', cls: 'stealth' }
    ];

    statNames.forEach(s => {
      const val = entity.stats[s.key];
      const bar = document.createElement('div');
      bar.className = 'stat-bar';
      bar.innerHTML = `<span class="stat-label">${s.label}</span><div class="stat-track"><div class="stat-fill ${s.cls}" style="width:0%"></div></div><span class="stat-value">${val}</span>`;
      display.appendChild(bar);
      setTimeout(() => bar.querySelector('.stat-fill').style.width = `${val * 10}%`, 50);
    });
  }

  _checkStartReady() {
    const ready = gameState.cats.length >= 1 && gameState.hero && gameState.parrot;
    document.getElementById('start-game-btn').style.display = ready ? 'block' : 'none';
  }

  _updateRoster() {
    const roster = document.getElementById('cats-roster');
    roster.innerHTML = '';

    // Show cats
    gameState.cats.forEach(cat => {
      const div = document.createElement('div');
      div.className = 'roster-cat';
      const bgColor = cat.color === 'white' ? '#fff' : '#ff9a3c';
      div.innerHTML = `<div class="roster-cat-icon" style="background:${bgColor}"></div><span class="roster-cat-name">${escapeHtml(cat.name)}</span><span class="roster-cat-stats">SPD:${cat.stats.speed} AGI:${cat.stats.agility} HNT:${cat.stats.hunting} STL:${cat.stats.stealth}</span>`;
      roster.appendChild(div);
    });

    // Show hero
    if (gameState.hero) {
      const div = document.createElement('div');
      div.className = 'roster-cat roster-hero';
      div.innerHTML = `<div class="roster-cat-icon" style="background:${gameState.hero.color}"></div><span class="roster-cat-name">🗡️ ${escapeHtml(gameState.hero.name)}</span><span class="roster-cat-stats">SPD:${gameState.hero.stats.speed} AGI:${gameState.hero.stats.agility} HNT:${gameState.hero.stats.hunting} STL:${gameState.hero.stats.stealth}</span>`;
      roster.appendChild(div);
    }

    // Show parrot
    if (gameState.parrot) {
      const div = document.createElement('div');
      div.className = 'roster-cat roster-parrot';
      div.innerHTML = `<div class="roster-cat-icon" style="background:${gameState.parrot.color}; border-radius: 50% 50% 50% 20%"></div><span class="roster-cat-name">🦜 ${escapeHtml(gameState.parrot.name)}</span><span class="roster-cat-stats">SPD:${gameState.parrot.stats.speed} AGI:${gameState.parrot.stats.agility} HNT:${gameState.parrot.stats.hunting} STL:${gameState.parrot.stats.stealth}</span>`;
      roster.appendChild(div);
    }
  }

  _startGame() {
    this.sceneManager.switchTo('game');
  }

  enter() {
    this._creatorScreen.classList.add('active');
    gameState.phase = GAME_PHASES.CREATE;
  }

  update() {}
  render() {}

  exit() {
    this._creatorScreen.classList.remove('active');
  }
}
