import { Graphics, Container, Text } from 'pixi.js';

export default class BossRenderer {
  constructor() {
    this.container = new Container();
    this._bossGraphics = null;
    this._hpBar = null;
    this._nameText = null;
  }

  sync(boss) {
    this.container.removeChildren();
    if (!boss || boss.hp <= 0) return;

    const t = Date.now() / 1000;
    const shake = boss.hp < boss.maxHp * 0.3 ? Math.sin(t * 20) * 2 : 0;

    const g = new Graphics();
    g.position.set(boss.x + shake, boss.y);
    if (boss.vx < 0) g.scale.x = -1;

    // Shadow
    g.ellipse(0, 18, 30, 8).fill({ color: '#000000', alpha: 0.3 });

    this._drawBossBody(g, boss, t);
    this.container.addChild(g);

    // HP bar (not affected by boss flip)
    const hpG = new Graphics();
    const hpPct = boss.hp / boss.maxHp;
    hpG.rect(boss.x - 40, boss.y - 50, 80, 10).fill({ color: '#000000', alpha: 0.6 });
    const hpColor = hpPct > 0.5 ? '#4f4' : hpPct > 0.25 ? '#fa4' : '#f44';
    hpG.rect(boss.x - 39, boss.y - 49, 78 * hpPct, 8).fill(hpColor);
    hpG.setStrokeStyle({ width: 1, color: 'rgba(255,255,255,0.3)' });
    hpG.rect(boss.x - 40, boss.y - 50, 80, 10).stroke();
    this.container.addChild(hpG);

    // Name
    const nameText = new Text({
      text: boss.name.toUpperCase(),
      style: { fontFamily: 'Nunito', fontSize: 10, fontWeight: 'bold', fill: '#ffffff' }
    });
    nameText.anchor.set(0.5, 1);
    nameText.position.set(boss.x, boss.y - 54);
    this.container.addChild(nameText);
  }

  _drawBossBody(g, boss, t) {
    if (boss.defIndex === 0) this._drawRatKing(g, boss, t);
    else if (boss.defIndex === 1) this._drawSkeleton(g, boss, t);
    else if (boss.defIndex === 2) this._drawWizard(g, boss, t);
    else if (boss.defIndex === 3) this._drawZombie(g, boss, t);
    else if (boss.defIndex === 4) this._drawBloodWolf(g, boss, t);
  }

  _drawRatKing(g, boss, t) {
    g.ellipse(0, 0, 28, 18).fill(boss.color);
    g.ellipse(22, -4, 16, 13).fill('#3a2a2a');
    g.circle(18, -16, 8).fill('#5a3a3a');
    g.circle(28, -16, 8).fill('#5a3a3a');
    g.circle(28, -6, 3).fill('#ff0000');
    g.circle(34, -6, 3).fill('#ff0000');
    g.poly([36, 2, 34, 8, 38, 8]).fill('#fff');
    g.poly([38, 1, 36, 8, 40, 8]).fill('#fff');
    // Tail
    g.setStrokeStyle({ width: 4, color: '#5a4a4a' });
    g.moveTo(-28, 0).quadraticCurveTo(-45, -15 + Math.sin(t * 3) * 10, -55, 5 + Math.sin(t * 2) * 8).stroke();
    // Crown
    g.poly([16, -22, 14, -32, 19, -26, 23, -35, 27, -26, 32, -32, 30, -22]).fill('#ffd700');
  }

  _drawSkeleton(g, boss, t) {
    g.rect(-8, -10, 16, 20).fill('#ddd');
    g.circle(0, -20, 12).fill('#ddd');
    g.circle(-4, -22, 3).fill('#111');
    g.circle(4, -22, 3).fill('#111');
    g.circle(4, -22, 1).fill('#ff4400');
    // Fire axe
    const axeAngle = Math.sin(t * 5) * 0.5;
    // Simplified: draw offset instead of rotation
    g.rect(13, -20, 4, 30).fill('#5c4033');
    g.circle(21, -15, 8).fill('#555');
    g.circle(25, -15 - Math.random() * 5, 5 + Math.random() * 4).fill({ color: '#ff6400', alpha: 0.7 });
    g.circle(25, -15 - Math.random() * 3, 3 + Math.random() * 2).fill({ color: '#ffc800', alpha: 0.7 });
  }

  _drawWizard(g, boss, t) {
    // Upside-down effect via flipped sub-drawing
    // Robe
    g.poly([0, 35, -15, -5, 15, -5]).fill('#6b2fa0');
    // Face
    g.circle(0, 35, 10).fill('#f0c0a0');
    // Beard
    g.poly([-10, 35, 0, 15, 10, 35]).fill('#fff');
    // Hat
    g.poly([-15, 40, 15, 40, 0, 70]).fill('#4a1a8b');
    // Stars on hat
    g.circle(0, 55, 2).fill('#ffd700');
    g.circle(-5, 45, 1.5).fill('#ffd700');
    // Magic orb
    g.circle(25, 20, 8).fill({ color: '#00ffff', alpha: 0.5 + Math.sin(t * 10) * 0.5 });
  }

  _drawZombie(g, boss, t) {
    g.rect(-10, -15, 20, 25).fill('#3a7a40');
    g.circle(0, -22, 12).fill('#3a7a40');
    g.rect(-6, -26, 4, 3).fill('#111');
    g.rect(2, -26, 4, 3).fill('#111');
    // Burning cape
    g.poly([
      -10, -15,
      -40, 10 + Math.sin(t * 10) * 5,
      -30, 15 + Math.cos(t * 8) * 5,
      -10, 10
    ]).fill({ color: '#ff3200', alpha: 0.8 });
    g.poly([
      -10, -15,
      -30, 5 + Math.sin(t * 12) * 5,
      -20, 10 + Math.cos(t * 9) * 5,
      -10, 5
    ]).fill({ color: '#ffc800', alpha: 0.8 });
    // Arms
    g.rect(10, -12, 15, 5).fill('#3a7a40');
  }

  _drawBloodWolf(g, boss, t) {
    g.ellipse(0, 0, 32, 20).fill('#1a0505');
    // Fur spikes
    for (let i = 0; i < 5; i++) {
      g.poly([-20 + i * 10, -15, -15 + i * 10, -25, -10 + i * 10, -15]).fill('#1a0505');
    }
    g.ellipse(25, -10, 18, 14).fill('#1a0505');
    // Red eye with glow
    g.circle(32, -12, 6).fill({ color: '#ff0000', alpha: 0.3 });
    g.circle(32, -12, 4).fill('#ff0000');
    // Fangs
    g.poly([38, -2, 36, 6, 40, -2]).fill('#fff');
    g.circle(36, 6, 2).fill('#ff0000');
    // Tail
    g.setStrokeStyle({ width: 8, color: '#1a0505' });
    g.moveTo(-30, 0).quadraticCurveTo(-50, -20 + Math.sin(t * 5) * 15, -60, -10).stroke();
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
