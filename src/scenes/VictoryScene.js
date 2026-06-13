import { Container, Graphics, FillGradient } from 'pixi.js';
import gsap from 'gsap';
import { gameState } from '../state/GameState.js';
import { escapeHtml } from '../utils/html.js';

export default class VictoryScene {
  constructor(app, sceneManager) {
    this.app = app;
    this.sceneManager = sceneManager;
    this.container = new Container();
    this._bgGraphics = new Graphics();
    this._confetti = [];
    this._confettiGraphics = new Graphics();
    this.container.addChild(this._bgGraphics);
    this.container.addChild(this._confettiGraphics);
    this._victoryScreen = document.getElementById('victory-screen');
    this._victoryContent = document.getElementById('victory-content');
  }

  enter() {
    this._victoryScreen.classList.add('active');
    const w = this.app.screen.width;
    const h = this.app.screen.height;

    // Create confetti
    this._confetti = [];
    for (let i = 0; i < 150; i++) {
      this._confetti.push({
        x: Math.random() * w,
        y: Math.random() * h - h,
        vx: (Math.random() - 0.5) * 3,
        vy: Math.random() * 3 + 2,
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10,
        color: `hsl(${Math.random() * 360}, 80%, 60%)`
      });
    }

    // GSAP: animate each confetti piece perpetually
    for (const c of this._confetti) {
      gsap.to(c, {
        y: `+=${h + 20}`,
        duration: (h + 20) / (c.vy * 60),
        repeat: -1,
        ease: 'none',
        modifiers: {
          y: (y) => {
            const val = parseFloat(y);
            return val > h + 10 ? -10 : val;
          }
        }
      });
    }

    // Show content after delay with GSAP
    setTimeout(() => {
      this._victoryContent.classList.remove('hidden');
      gsap.from(this._victoryContent, { y: 50, opacity: 0, duration: 1, ease: 'power2.out' });

      // Build combined roster: cats + hero + parrot
      const allEntities = [];
      for (const cat of gameState.cats) {
        allEntities.push({ ...cat, entityType: 'cat', badge: '' });
      }
      if (gameState.hero) {
        allEntities.push({ ...gameState.hero, entityType: 'hero', badge: ' \u{1F5E1}\uFE0F Hero' });
      }
      if (gameState.parrot) {
        allEntities.push({ ...gameState.parrot, entityType: 'parrot', badge: ' \u{1F99C} Companion' });
      }

      const sorted = allEntities.sort((a, b) => b.catches - a.catches);

      const fsb = document.getElementById('final-scoreboard');
      fsb.innerHTML = '<h3 style="color:#ffd700;margin-bottom:0.8rem">\u{1F3C6} Final Scores \u{1F3C6}</h3>' +
        sorted.map((entity, i) => {
          const medal = i === 0 ? '\u{1F947}' : i === 1 ? '\u{1F948}' : i === 2 ? '\u{1F949}' : '\u2B50';
          let icon = '';
          if (entity.entityType === 'hero') {
            icon = '\u{1F5E1}\uFE0F';
          } else if (entity.entityType === 'parrot') {
            icon = '\u{1F99C}';
          } else {
            icon = entity.color === 'white' ? '\u2B1C' : '\u{1F7E7}';
          }
          const badgeHtml = entity.badge ? `<span style="font-size:0.7rem;color:#aaa">${entity.badge}</span>` : '';
          const preyName = gameState.currentLevel === 2 ? 'kills' : 'mice';
          return `<div class="final-score-entry"><span class="final-rank">${medal}</span><span class="final-name">${icon} ${escapeHtml(entity.name)}${badgeHtml}</span><span class="final-catches">${entity.catches} ${preyName}</span></div>`;
        }).join('');

      // MVP — highest catcher from all entities
      const mvp = sorted[0];
      const mvpDiv = document.getElementById('mvp-display');
      let mvpIcon = '\u{1F451}';
      if (mvp.entityType === 'hero') mvpIcon = '\u{1F5E1}\uFE0F';
      if (mvp.entityType === 'parrot') mvpIcon = '\u{1F99C}';
      mvpDiv.innerHTML = `<h3>${mvpIcon} MVP: ${escapeHtml(mvp.name)}!</h3><p>Caught ${mvp.catches} with stats \u2014 SPD: ${mvp.stats.speed} | AGI: ${mvp.stats.agility} | HNT: ${mvp.stats.hunting} | STL: ${mvp.stats.stealth}</p>`;
    }, 500);
  }

  update() {
    // confetti physics handled by GSAP
  }

  render() {
    const w = this.app.screen.width;
    const h = this.app.screen.height;

    // Background
    this._bgGraphics.clear();
    const bgGrad = new FillGradient({
      type: 'radial',
      center: { x: w / 2, y: h / 2 },
      innerRadius: 0,
      outerCenter: { x: w / 2, y: h / 2 },
      outerRadius: Math.max(w, h) * 0.7,
      colorStops: [
        { offset: 0, color: '#2d1b69' },
        { offset: 1, color: '#0a0a2e' }
      ]
    });
    this._bgGraphics.rect(0, 0, w, h).fill(bgGrad);

    this._confettiGraphics.clear();

    for (const c of this._confetti) {
      c.x += c.vx * 0.016; // approximate dt
      c.rotation += c.rotSpeed * 0.016;
      if (c.y > h + 10) { c.y = -10; c.x = Math.random() * w; }

      // Draw rotated rectangle
      const cos = Math.cos(c.rotation * Math.PI / 180);
      const sin = Math.sin(c.rotation * Math.PI / 180);
      const hw = c.size / 2;
      const hh = c.size / 4;

      this._confettiGraphics.poly([
        c.x + cos * (-hw) - sin * (-hh), c.y + sin * (-hw) + cos * (-hh),
        c.x + cos * (hw) - sin * (-hh), c.y + sin * (hw) + cos * (-hh),
        c.x + cos * (hw) - sin * (hh), c.y + sin * (hw) + cos * (hh),
        c.x + cos * (-hw) - sin * (hh), c.y + sin * (-hw) + cos * (hh)
      ]).fill(c.color);
    }
  }

  exit() {
    this._victoryScreen.classList.remove('active');
    this._victoryContent.classList.add('hidden');
  }
}
