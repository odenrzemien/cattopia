import { Graphics, Container, Text } from 'pixi.js';

export default class CatRenderer {
  constructor() {
    this.container = new Container();
    this._catGraphics = new Map(); // catId -> { container, graphics }
  }

  _getOrCreate(cat) {
    if (!this._catGraphics.has(cat.id)) {
      const c = new Container();
      const g = new Graphics();
      const nameText = new Text({
        text: cat.name,
        style: { fontFamily: 'Nunito', fontSize: 11, fontWeight: 'bold', fill: '#ffffff' }
      });
      nameText.anchor.set(0.5, 0);
      const nameShadow = new Text({
        text: cat.name,
        style: { fontFamily: 'Nunito', fontSize: 11, fontWeight: 'bold', fill: 'rgba(0,0,0,0.5)' }
      });
      nameShadow.anchor.set(0.5, 0);
      c.addChild(g);
      c.addChild(nameShadow);
      c.addChild(nameText);
      this.container.addChild(c);
      this._catGraphics.set(cat.id, { container: c, graphics: g, nameText, nameShadow });
    }
    return this._catGraphics.get(cat.id);
  }

  sync(cats) {
    const t = Date.now() / 1000;
    const activeCatIds = new Set(cats.map(c => c.id));

    // Remove stale
    for (const [id, data] of this._catGraphics) {
      if (!activeCatIds.has(id)) {
        this.container.removeChild(data.container);
        data.container.destroy({ children: true });
        this._catGraphics.delete(id);
      }
    }

    for (const cat of cats) {
      const { container: c, graphics: g, nameText, nameShadow } = this._getOrCreate(cat);
      const bodyColor = cat.color === 'white' ? '#f0e8f5' : '#ff9a3c';
      const darkColor = cat.color === 'white' ? '#d0c8d8' : '#e07020';
      const bobY = Math.sin(t * 4 + cat.x) * (cat.state === 'chase' ? 3 : 1);

      g.clear();
      g.position.set(0, bobY);

      const scaleX = cat.facing < 0 ? -1 : 1;
      g.scale.x = scaleX;

      // Tail
      g.setStrokeStyle({ width: 4, color: bodyColor, cap: 'round' });
      const tailWag = Math.sin(t * 5 + cat.x) * 8;
      g.moveTo(-18, -5).quadraticCurveTo(-28, -20 + tailWag, -22, -30 + tailWag).stroke();

      // Body
      g.ellipse(0, 0, 18, 12).fill(bodyColor);
      // Head
      g.circle(14, -8, 11).fill(bodyColor);
      // Ears
      g.poly([8, -18, 6, -28, 14, -20]).fill(bodyColor);
      g.poly([18, -18, 22, -28, 22, -18]).fill(bodyColor);
      // Inner ears
      g.poly([9, -19, 8, -25, 13, -20]).fill('#ffb0c0');
      g.poly([19, -18, 21, -25, 21, -18]).fill('#ffb0c0');

      // Eyes
      const blink = Math.sin(t * 2 + cat.y) > 0.95;
      if (blink) {
        g.rect(10, -10, 4, 1).fill('#2a2a4a');
        g.rect(17, -10, 4, 1).fill('#2a2a4a');
      } else {
        g.circle(12, -9, 2.5).fill('#2a2a4a');
        g.circle(19, -9, 2.5).fill('#2a2a4a');
        g.ellipse(12, -9, 1, 2).fill('#111');
        g.ellipse(19, -9, 1, 2).fill('#111');
      }

      // Nose
      g.poly([24, -6, 22, -4, 26, -4]).fill('#ffb0c0');

      // Whiskers
      g.setStrokeStyle({ width: 0.5, color: darkColor });
      g.moveTo(24, -5).lineTo(34, -8).stroke();
      g.moveTo(24, -4).lineTo(34, -4).stroke();
      g.moveTo(24, -3).lineTo(34, 0).stroke();

      // Legs
      const legAnim = cat.state === 'chase' ? Math.sin(t * 12) * 4 : Math.sin(t * 3) * 2;
      g.rect(-8, 8, 5, 8 + legAnim).fill(bodyColor);
      g.rect(4, 8, 5, 8 - legAnim).fill(bodyColor);

      // Equipped gear
      if (cat.gear && cat.gear.length > 0) {
        for (const item of cat.gear) {
          this._drawGear(g, item, cat, t);
        }
      }

      // Position container
      c.position.set(cat.x, cat.y);

      // Name
      nameShadow.position.set(1, 28 + bobY - bobY); // offset by 1 for shadow
      nameShadow.y = 28;
      nameText.position.set(0, 27);
      nameText.text = cat.name;
      nameShadow.text = cat.name;
    }
  }

  _drawGear(g, item, cat, t) {
    if (item.name === "Rat King's Crown") {
      g.poly([11, -16, 9, -24, 14, -19, 18, -26, 22, -19, 27, -24, 25, -16]).fill('#ffd700');
      g.setStrokeStyle({ width: 1, color: '#b8860b' });
      g.poly([11, -16, 9, -24, 14, -19, 18, -26, 22, -19, 27, -24, 25, -16]).stroke();
    } else if (item.name === "Fire Axe") {
      // Simplified axe (rotation not easily done per-graphics without extra container)
      g.rect(13, -10, 3, 20).fill('#5c4033');
      g.circle(19, -5, 6).fill('#555');
      g.circle(21, -5, 3 + Math.random() * 3).fill({ color: '#ff6400', alpha: 0.7 });
    } else if (item.name === "Magic Hat") {
      g.poly([4, -16, 24, -16, 14, -33]).fill('#4a1a8b');
      g.circle(14, -23, 2).fill('#ffd700');
    } else if (item.name === "Burning Cape") {
      g.poly([
        0, -5,
        -20, 5 + Math.sin(t * 10) * 3,
        -10, 10 + Math.cos(t * 8) * 3,
        0, 5
      ]).fill({ color: '#ff3200', alpha: 0.8 });
    } else if (item.name === "Blood Fang") {
      g.poly([22, -3, 20, 3, 24, -3]).fill('#fff');
      g.circle(20, 3, 1.5).fill('#ff0000');
    }
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
