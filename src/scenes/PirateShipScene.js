import { Container, Graphics, FillGradient, Text } from 'pixi.js';
import gsap from 'gsap';
import { gameState } from '../state/GameState.js';
import PirateShipRenderer from '../renderers/PirateShipRenderer.js';

export default class PirateShipScene {
  constructor(app, sceneManager) {
    this.app = app;
    this.sceneManager = sceneManager;
    this.container = new Container();

    this._bgGraphics = new Graphics();
    this._shipRenderer = new PirateShipRenderer();
    this._overlayGraphics = new Graphics();
    this._crewContainer = new Container();
    this._textOverlay = new Text({
      text: 'The seas await...',
      style: {
        fontFamily: 'Fredoka One',
        fontSize: 48,
        fill: '#ffd700',
        dropShadow: true,
        dropShadowColor: '#000000',
        dropShadowDistance: 3
      }
    });
    this._textOverlay.anchor.set(0.5, 0.5);
    this._textOverlay.alpha = 0;

    this.container.addChild(this._bgGraphics);
    this.container.addChild(this._shipRenderer.container);
    this.container.addChild(this._crewContainer);
    this.container.addChild(this._overlayGraphics);
    this.container.addChild(this._textOverlay);

    this._timeline = null;
    this._shipX = 0;
    this._shipY = 0;
    this._crewSprites = [];
    this._fadeAlpha = 0;
  }

  enter() {
    const w = this.app.screen.width;
    const h = this.app.screen.height;

    this._shipX = w * 0.5;
    this._shipY = h * 0.55;
    this._fadeAlpha = 0;

    this._textOverlay.position.set(w / 2, h * 0.15);
    this._textOverlay.alpha = 0;

    // Create crew sprites (simple colored circles with labels)
    this._crewContainer.removeChildren();
    this._crewSprites = [];

    const startX = -80;
    const crewY = this._shipY - 10;
    let idx = 0;

    // Add cats
    for (const cat of gameState.cats) {
      const sprite = this._createCrewSprite(
        cat.color === 'white' ? '#f0e8f5' : '#ff9a3c',
        cat.name, 12
      );
      sprite.x = startX - idx * 30;
      sprite.y = crewY;
      this._crewContainer.addChild(sprite);
      this._crewSprites.push({ sprite, targetX: this._shipX - 30 + idx * 20, targetY: crewY - 5, boarded: false });
      idx++;
    }

    // Add hero
    if (gameState.hero) {
      const sprite = this._createCrewSprite(
        gameState.hero.color || '#2d5a27',
        gameState.hero.name, 14
      );
      sprite.x = startX - idx * 30;
      sprite.y = crewY;
      this._crewContainer.addChild(sprite);
      this._crewSprites.push({ sprite, targetX: this._shipX - 10 + idx * 20, targetY: crewY - 5, boarded: false });
      idx++;
    }

    // Add parrot
    if (gameState.parrot) {
      const sprite = this._createCrewSprite(
        gameState.parrot.color || '#ff3333',
        gameState.parrot.name, 8
      );
      sprite.x = startX - idx * 30;
      sprite.y = crewY - 20;
      this._crewContainer.addChild(sprite);
      this._crewSprites.push({ sprite, targetX: this._shipX + idx * 15, targetY: crewY - 25, boarded: false });
    }

    // Build GSAP timeline
    this._timeline = gsap.timeline();

    // Phase 1: Show text (0s-1.5s)
    this._timeline.to(this._textOverlay, { alpha: 1, duration: 1, ease: 'power2.out' }, 0);

    // Phase 2: Crew walks toward ship (0.5s-2.5s)
    for (const crew of this._crewSprites) {
      this._timeline.to(crew.sprite, {
        x: crew.targetX,
        y: crew.targetY,
        duration: 1.8,
        ease: 'power1.inOut'
      }, 0.5);
    }

    // Phase 3: Fade text, ship sails right (2.5s-4.5s)
    this._timeline.to(this._textOverlay, { alpha: 0, duration: 0.5 }, 2.5);
    this._timeline.to(this, {
      _shipX: w + 200,
      duration: 2,
      ease: 'power2.in'
    }, 2.5);

    // Move crew with ship
    for (const crew of this._crewSprites) {
      this._timeline.to(crew.sprite, {
        x: `+=${w + 200 - this._shipX}`,
        duration: 2,
        ease: 'power2.in'
      }, 2.5);
    }

    // Phase 4: Fade to black (3.5s-4.5s)
    this._timeline.to(this, { _fadeAlpha: 1, duration: 1 }, 3.5);

    // Phase 5: Switch to Level 2 game scene (4.5s)
    this._timeline.call(() => {
      this.sceneManager.switchTo('game');
    }, [], 4.8);
  }

  _createCrewSprite(color, name, size) {
    const c = new Container();
    const g = new Graphics();
    g.circle(0, 0, size).fill(color);
    g.circle(0, -size * 0.3, size * 0.6).fill(color);
    c.addChild(g);

    const label = new Text({
      text: name,
      style: { fontFamily: 'Nunito', fontSize: 8, fontWeight: 'bold', fill: '#ffffff' }
    });
    label.anchor.set(0.5, 0);
    label.y = size + 2;
    c.addChild(label);
    return c;
  }

  update() {}

  render() {
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    const t = Date.now() / 1000;

    // Sky background (sunset/twilight)
    this._bgGraphics.clear();
    const skyGrad = new FillGradient({
      type: 'linear',
      start: { x: 0, y: 0 },
      end: { x: 0, y: h },
      colorStops: [
        { offset: 0, color: '#0a0a2e' },
        { offset: 0.3, color: '#1a1a4a' },
        { offset: 0.6, color: '#3a2a5a' },
        { offset: 0.8, color: '#5a3040' },
        { offset: 1, color: '#1a2a5a' }
      ]
    });
    this._bgGraphics.rect(0, 0, w, h).fill(skyGrad);

    // Stars
    for (let i = 0; i < 30; i++) {
      const sx = (Math.sin(i * 47.3) * 0.5 + 0.5) * w;
      const sy = (Math.cos(i * 31.7) * 0.3 + 0.1) * h;
      const twinkle = 0.3 + Math.sin(t * 2 + i * 3) * 0.3;
      this._bgGraphics.circle(sx, sy, 1).fill({ color: '#ffffff', alpha: twinkle });
    }

    // Ship renderer
    this._shipRenderer.sync(this._shipX, this._shipY, w, h, t);

    // Fade overlay
    if (this._fadeAlpha > 0) {
      this._overlayGraphics.clear();
      this._overlayGraphics.rect(0, 0, w, h).fill({ color: '#000000', alpha: this._fadeAlpha });
    }
  }

  exit() {
    if (this._timeline) {
      this._timeline.kill();
      this._timeline = null;
    }
    this._crewContainer.removeChildren();
    this._crewSprites = [];
  }
}
