import { Graphics, Container, FillGradient } from 'pixi.js';

export default class PirateShipRenderer {
  constructor() {
    this.container = new Container();
    this._graphics = new Graphics();
    this.container.addChild(this._graphics);
  }

  sync(x, y, width, height, time) {
    const t = time || Date.now() / 1000;
    const g = this._graphics;
    g.clear();

    // Water
    const waterGrad = new FillGradient({
      type: 'linear',
      start: { x: 0, y: height * 0.65 },
      end: { x: 0, y: height },
      colorStops: [
        { offset: 0, color: '#1a4a8a' },
        { offset: 0.5, color: '#0a2a5a' },
        { offset: 1, color: '#051530' }
      ]
    });
    g.rect(0, height * 0.65, width, height * 0.35).fill(waterGrad);

    // Waves
    for (let i = 0; i < 8; i++) {
      const waveY = height * 0.65 + i * 12 + Math.sin(t * 2 + i * 0.8) * 4;
      const alpha = 0.15 - i * 0.015;
      g.setStrokeStyle({ width: 2, color: '#4488cc' });
      g.moveTo(0, waveY);
      for (let wx = 0; wx <= width; wx += 40) {
        const wy = waveY + Math.sin(t * 3 + wx * 0.02 + i) * 5;
        g.lineTo(wx, wy);
      }
      g.stroke();
    }

    const shipX = x;
    const shipY = y + Math.sin(t * 1.5) * 5;

    // Hull
    g.poly([
      shipX - 70, shipY,
      shipX - 80, shipY + 30,
      shipX + 80, shipY + 30,
      shipX + 90, shipY + 10,
      shipX + 70, shipY
    ]).fill('#5a3520');
    // Hull stripe
    g.poly([
      shipX - 75, shipY + 10,
      shipX - 78, shipY + 20,
      shipX + 82, shipY + 20,
      shipX + 78, shipY + 10
    ]).fill('#7a4a30');
    // Hull bottom curve accent
    g.setStrokeStyle({ width: 2, color: '#3a2010' });
    g.moveTo(shipX - 78, shipY + 25).lineTo(shipX + 82, shipY + 25).stroke();

    // Mast
    g.rect(shipX - 2, shipY - 100, 4, 100).fill('#4a3020');

    // Sails
    const sailBulge = Math.sin(t * 2) * 5;
    // Main sail
    g.poly([
      shipX + 2, shipY - 90,
      shipX + 50 + sailBulge, shipY - 60,
      shipX + 45 + sailBulge, shipY - 20,
      shipX + 2, shipY - 10
    ]).fill('#e8ddd0');
    g.setStrokeStyle({ width: 1, color: '#b0a090' });
    g.moveTo(shipX + 2, shipY - 50).lineTo(shipX + 48 + sailBulge, shipY - 40).stroke();

    // Jolly roger flag
    g.rect(shipX - 18, shipY - 105, 20, 15).fill('#111111');
    // Skull on flag
    g.circle(shipX - 8, shipY - 100, 3).fill('#ffffff');
    // Crossbones
    g.setStrokeStyle({ width: 1, color: '#ffffff' });
    g.moveTo(shipX - 13, shipY - 96).lineTo(shipX - 3, shipY - 93).stroke();
    g.moveTo(shipX - 3, shipY - 96).lineTo(shipX - 13, shipY - 93).stroke();

    // Crow's nest
    g.rect(shipX - 8, shipY - 95, 16, 3).fill('#4a3020');

    // Bowsprit (front pole)
    g.setStrokeStyle({ width: 3, color: '#4a3020', cap: 'round' });
    g.moveTo(shipX + 70, shipY).lineTo(shipX + 100, shipY - 15).stroke();

    // Railing
    g.setStrokeStyle({ width: 1.5, color: '#6a4a30' });
    for (let rx = -60; rx <= 60; rx += 20) {
      g.moveTo(shipX + rx, shipY).lineTo(shipX + rx, shipY - 8).stroke();
    }
    g.moveTo(shipX - 60, shipY - 8).lineTo(shipX + 60, shipY - 8).stroke();
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
