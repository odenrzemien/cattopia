import { Container, Graphics, FillGradient, Rectangle } from 'pixi.js';
import gsap from 'gsap';

export default class IntroScene {
  constructor(app, sceneManager) {
    this.app = app;
    this.sceneManager = sceneManager;
    this.container = new Container();
    this.chestHover = false;
    this.particles = [];
    this._introText = document.getElementById('intro-text');
    this._introScreen = document.getElementById('intro-screen');

    // Init particles
    for (let i = 0; i < 60; i++) {
      this.particles.push({
        x: Math.random() * app.screen.width,
        y: Math.random() * app.screen.height,
        size: Math.random() * 3 + 1,
        speedY: -Math.random() * 0.5 - 0.2,
        speedX: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.6 + 0.2,
        hue: Math.random() > 0.5 ? 300 : 200
      });
    }

    this._bgGraphics = new Graphics();
    this._particleGraphics = new Graphics();
    this._chestGraphics = new Graphics();
    this._zoomContainer = new Container();
    this._zoomContainer.addChild(this._chestGraphics);
    this.container.addChild(this._bgGraphics);
    this.container.addChild(this._particleGraphics);
    this.container.addChild(this._zoomContainer);

    // Interaction — use a large rectangle to catch all pointer events
    this.container.eventMode = 'static';
    this.container.hitArea = new Rectangle(0, 0, 10000, 10000);
    this.container.on('pointermove', (e) => this._onPointerMove(e));
    this.container.on('pointerdown', (e) => this._onClick(e));
  }

  _getChestCenter() {
    return { x: this.app.screen.width / 2, y: this.app.screen.height / 2 + 60 };
  }

  _onPointerMove(e) {
    const { x: cx, y: cy } = this._getChestCenter();
    const dist = Math.hypot(e.global.x - cx, e.global.y - cy);
    this.chestHover = dist < 80;
    this.app.canvas.style.cursor = this.chestHover ? 'pointer' : 'default';
  }

  _onClick(e) {
    const { x: cx, y: cy } = this._getChestCenter();
    const dist = Math.hypot(e.global.x - cx, e.global.y - cy);
    if (dist < 100) this._startZoomTransition();
  }

  _startZoomTransition() {
    this.container.eventMode = 'none';
    if (this._introText) {
      gsap.to(this._introText, { opacity: 0, duration: 0.5 });
    }

    const { x: cx, y: cy } = this._getChestCenter();
    this._zoomContainer.pivot.set(cx, cy);
    this._zoomContainer.position.set(cx, cy);

    gsap.to(this._zoomContainer.scale, {
      x: 12, y: 12,
      duration: 2,
      ease: 'power2.in',
      onComplete: () => {
        this.sceneManager.switchTo('creator');
      }
    });
  }

  _drawChest(g, cx, cy, scale) {
    const t = Date.now() / 1000;
    g.clear();

    // Chest body
    g.roundRect(cx - 60 * scale, cy - 10 * scale, 120 * scale, 70 * scale, 8 * scale).fill('#8B4513');
    g.setStrokeStyle({ width: 3 * scale, color: '#5a2d0c' });
    g.roundRect(cx - 60 * scale, cy - 10 * scale, 120 * scale, 70 * scale, 8 * scale).stroke();

    // Chest lid (ellipse approximation)
    g.ellipse(cx, cy - 10 * scale, 65 * scale, 35 * scale).fill('#a0522d');
    g.ellipse(cx, cy - 10 * scale, 65 * scale, 35 * scale).stroke();

    // Metal bands
    g.rect(cx - 62 * scale, cy + 10 * scale, 124 * scale, 8 * scale).fill('#ffd700');
    g.rect(cx - 62 * scale, cy + 35 * scale, 124 * scale, 8 * scale).fill('#ffd700');

    // Lock
    g.circle(cx, cy + 18 * scale, 10 * scale).fill('#ffd700');
    g.setStrokeStyle({ width: 2 * scale, color: '#b8860b' });
    g.circle(cx, cy + 18 * scale, 10 * scale).stroke();

    // Keyhole
    g.circle(cx, cy + 16 * scale, 3 * scale).fill('#5a2d0c');
    g.rect(cx - 1.5 * scale, cy + 16 * scale, 3 * scale, 6 * scale).fill('#5a2d0c');

    // Glow on hover
    if (this.chestHover) {
      g.circle(cx, cy + 15 * scale, 50 * scale).fill({ color: '#ffd700', alpha: 0.1 });
    }

    // Sparkles from chest
    for (let i = 0; i < 5; i++) {
      const angle = t * 2 + i * 1.25;
      const dist = (50 + Math.sin(t * 3 + i) * 15) * scale;
      const sx = cx + Math.cos(angle) * dist;
      const sy = cy + (-30 * scale) + Math.sin(angle * 1.5) * dist * 0.4;
      const alpha = 0.4 + Math.sin(t * 4 + i) * 0.3;
      g.circle(sx, sy, (2 + Math.sin(t * 5 + i) * 1) * scale)
        .fill({ color: `hsl(${45 + i * 30}, 100%, 70%)`, alpha });
    }
  }

  enter() {
    this._introScreen.classList.add('active');
  }

  update() {
    // nothing — render handles animation
  }

  render() {
    const w = this.app.screen.width;
    const h = this.app.screen.height;

    // Background — radial gradient from center
    this._bgGraphics.clear();
    const bgGrad = new FillGradient({
      type: 'radial',
      center: { x: w / 2, y: h / 2 },
      innerRadius: 0,
      outerCenter: { x: w / 2, y: h / 2 },
      outerRadius: Math.max(w, h) * 0.7,
      colorStops: [
        { offset: 0, color: '#1a0a3e' },
        { offset: 1, color: '#0a0a2e' }
      ]
    });
    this._bgGraphics.rect(0, 0, w, h).fill(bgGrad);

    // Particles
    this._particleGraphics.clear();
    for (const p of this.particles) {
      this._particleGraphics.circle(p.x, p.y, p.size)
        .fill({ color: `hsl(${p.hue}, 80%, 70%)`, alpha: p.opacity });
      p.x += p.speedX;
      p.y += p.speedY;
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
    }

    // Chest
    const scale = this.chestHover ? 1.1 : 1;
    this._drawChest(this._chestGraphics, w / 2, h / 2 + 60, scale);
  }

  exit() {
    this._introScreen.classList.remove('active');
    this.app.canvas.style.cursor = 'default';
  }
}
