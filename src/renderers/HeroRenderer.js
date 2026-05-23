import { Graphics, Container, Text } from 'pixi.js';

export default class HeroRenderer {
  constructor() {
    this.container = new Container();
    this._cache = null;
  }

  _getOrCreate(hero) {
    if (!this._cache) {
      const c = new Container();
      const g = new Graphics();
      const nameText = new Text({
        text: hero.name,
        style: { fontFamily: 'Nunito', fontSize: 11, fontWeight: 'bold', fill: '#aaffaa' }
      });
      nameText.anchor.set(0.5, 0);
      const nameShadow = new Text({
        text: hero.name,
        style: { fontFamily: 'Nunito', fontSize: 11, fontWeight: 'bold', fill: 'rgba(0,0,0,0.5)' }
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

  sync(hero) {
    if (!hero) {
      if (this._cache) {
        this._cache.container.visible = false;
      }
      return;
    }

    const { container: c, graphics: g, nameText, nameShadow } = this._getOrCreate(hero);
    c.visible = true;
    const t = Date.now() / 1000;
    const bobY = Math.sin(t * 4 + hero.x) * (hero.state === 'chase' ? 3 : 1);

    g.clear();
    g.position.set(0, bobY);

    const scaleX = hero.facing < 0 ? -1 : 1;
    g.scale.x = scaleX;

    const hoodieColor = hero.color || '#2d5a27';
    const hoodieShade = '#1a3a15';
    const skinColor = '#f5d0b0';
    const knifeColor = hero.attackFlash > 0 ? '#88ff88' : '#50c878';
    const knifeGlow = hero.attackFlash > 0 ? 0.8 : 0;

    // Legs (animated walk cycle)
    const legAnim = hero.state === 'chase' ? Math.sin(t * 12) * 5 : Math.sin(t * 3) * 2;
    g.rect(-5, 12, 5, 10 + legAnim).fill('#3a3a5a');
    g.rect(3, 12, 5, 10 - legAnim).fill('#3a3a5a');
    // Boots
    g.rect(-6, 20 + legAnim, 7, 3).fill('#2a2a2a');
    g.rect(2, 20 - legAnim, 7, 3).fill('#2a2a2a');

    // Body (hoodie)
    g.roundRect(-12, -12, 24, 26, 4).fill(hoodieColor);
    // Hoodie center stripe
    g.rect(-1, -8, 2, 20).fill(hoodieShade);

    // Arms
    const armSwing = hero.state === 'chase' ? Math.sin(t * 10) * 3 : 0;
    g.rect(-16, -6 + armSwing, 6, 16).fill(hoodieColor);
    g.rect(10, -6 - armSwing, 6, 16).fill(hoodieColor);
    // Hands
    g.circle(-13, 11 + armSwing, 3).fill(skinColor);
    g.circle(13, 11 - armSwing, 3).fill(skinColor);

    // Head
    g.circle(0, -18, 10).fill(skinColor);

    // Hood
    g.arc(0, -18, 11, Math.PI, 0, false).fill(hoodieColor);
    g.rect(-11, -18, 22, 3).fill(hoodieColor);

    // Eyes
    const blink = Math.sin(t * 2 + hero.y) > 0.95;
    if (blink) {
      g.rect(-4, -19, 3, 1).fill('#2a2a2a');
      g.rect(2, -19, 3, 1).fill('#2a2a2a');
    } else {
      g.circle(-3, -19, 2).fill('#2a4a2a');
      g.circle(3, -19, 2).fill('#2a4a2a');
      g.circle(-3, -19, 1).fill('#111');
      g.circle(3, -19, 1).fill('#111');
    }

    // Mouth
    g.setStrokeStyle({ width: 0.8, color: '#8a6a5a' });
    g.moveTo(-2, -14).quadraticCurveTo(0, -12, 2, -14).stroke();

    // Emerald knife (right hand)
    if (hero.attackFlash > 0) {
      // Attack slash arc
      const slashAngle = (hero.attackFlash / 10) * Math.PI * 0.5;
      g.setStrokeStyle({ width: 3, color: knifeColor, cap: 'round' });
      g.arc(13, 5, 14, -Math.PI * 0.3 - slashAngle, -Math.PI * 0.3 + 0.5, false).stroke();
      // Glow
      g.circle(20, -2, 8).fill({ color: '#50ff78', alpha: knifeGlow * 0.3 });
    }
    // Knife blade
    g.poly([15, 6, 14, -4, 22, -1]).fill(knifeColor);
    // Knife handle
    g.rect(13, 5, 5, 3).fill('#5a3a2a');

    // Position container
    c.position.set(hero.x, hero.y);

    // Name
    nameShadow.position.set(1, 32);
    nameText.position.set(0, 31);
    nameText.text = hero.name;
    nameShadow.text = hero.name;
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
