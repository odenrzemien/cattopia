import { Graphics, Container, Text } from 'pixi.js';

export default class ParrotRenderer {
  constructor() {
    this.container = new Container();
    this._cache = null;
  }

  _getOrCreate(parrot) {
    if (!this._cache) {
      const c = new Container();
      const g = new Graphics();
      const nameText = new Text({
        text: parrot.name,
        style: { fontFamily: 'Nunito', fontSize: 9, fontWeight: 'bold', fill: '#ffffff' }
      });
      nameText.anchor.set(0.5, 0);
      const nameShadow = new Text({
        text: parrot.name,
        style: { fontFamily: 'Nunito', fontSize: 9, fontWeight: 'bold', fill: 'rgba(0,0,0,0.5)' }
      });
      nameShadow.anchor.set(0.5, 0);
      c.addChild(g);
      c.addChild(nameShadow);
      c.addChild(nameText);
      this.container.addChild(c);
      this._cache = { container: c, graphics: g, nameText, nameShadow };
    }
    return this._cache;
  }

  sync(parrot) {
    if (!parrot) {
      if (this._cache) {
        this._cache.container.visible = false;
      }
      return;
    }

    const { container: c, graphics: g, nameText, nameShadow } = this._getOrCreate(parrot);
    c.visible = true;
    const t = Date.now() / 1000;

    g.clear();

    const scaleX = parrot.facing < 0 ? -1 : 1;
    g.scale.x = scaleX;

    const baseColor = parrot.color || '#ff3333';
    const bellyColor = '#ffee88';
    const wingAngle = parrot.wingAngle || Math.sin(t * 8) * 0.5;

    // Tail feathers
    g.poly([
      -6, 4,
      -14, 10 + Math.sin(t * 5) * 2,
      -12, 6,
      -16, 8 + Math.sin(t * 4) * 2,
      -10, 3
    ]).fill('#2266aa');

    // Body
    g.ellipse(0, 0, 7, 9).fill(baseColor);
    // Belly
    g.ellipse(1, 2, 5, 6).fill(bellyColor);

    // Wings (flapping)
    const wingY = Math.sin(t * 10) * 3;
    g.poly([
      -5, -3,
      -12, -6 + wingY,
      -10, -1 + wingY * 0.5,
      -14, 0 + wingY,
      -6, 2
    ]).fill('#2288dd');
    g.poly([
      5, -3,
      12, -6 + wingY,
      10, -1 + wingY * 0.5,
      14, 0 + wingY,
      6, 2
    ]).fill('#2288dd');

    // Head
    g.circle(2, -9, 6).fill(baseColor);

    // Eye
    g.circle(4, -10, 2).fill('#ffffff');
    g.circle(4.5, -10, 1).fill('#111111');

    // Beak
    g.poly([7, -9, 12, -8, 7, -6]).fill('#ff8800');
    g.poly([7, -7, 10, -6, 7, -5]).fill('#cc6600');

    // Small crest/tuft
    g.poly([0, -14, -2, -18, 2, -17, 4, -19, 3, -14]).fill(baseColor);

    // Feet
    g.setStrokeStyle({ width: 1.5, color: '#888888' });
    g.moveTo(-2, 8).lineTo(-4, 12).stroke();
    g.moveTo(2, 8).lineTo(4, 12).stroke();

    // Position container
    c.position.set(parrot.x, parrot.y);

    // Name
    nameShadow.position.set(1, 16);
    nameText.position.set(0, 15);
    nameText.text = parrot.name;
    nameShadow.text = parrot.name;
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
