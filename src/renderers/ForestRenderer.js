import { Graphics, Container, FillGradient, Text } from 'pixi.js';

export default class ForestRenderer {
  constructor() {
    this.container = new Container();
    this.skyGraphics = new Graphics();
    this.groundGraphics = new Graphics();
    this.treeContainer = new Container();
    this.mushroomContainer = new Container();
    this.flowerContainer = new Container();
    this.sparkleGraphics = new Graphics();
    this.bloodMoonGraphics = new Graphics();

    this.container.addChild(this.skyGraphics);
    this.container.addChild(this.groundGraphics);
    this.container.addChild(this.treeContainer);
    this.container.addChild(this.mushroomContainer);
    this.container.addChild(this.flowerContainer);
    this.container.addChild(this.sparkleGraphics);
    this.container.addChild(this.bloodMoonGraphics);

    this.trees = [];
    this.flowers = [];
    this.mushrooms = [];
    this._treeGraphics = [];
    this._mushroomGraphics = [];
    this._flowerGraphics = [];
    this._lastStaticKey = null;
  }

  generateForest(w, h) {
    this.trees = [];
    this.flowers = [];
    this.mushrooms = [];

    for (let i = 0; i < 18; i++) {
      this.trees.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.85 + h * 0.1,
        size: Math.random() * 30 + 40,
        hue: Math.random() > 0.5 ? 300 : 220
      });
    }
    for (let i = 0; i < 35; i++) {
      this.flowers.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.7 + h * 0.25,
        size: Math.random() * 6 + 3,
        hue: Math.random() * 60 + 280
      });
    }
    for (let i = 0; i < 10; i++) {
      this.mushrooms.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.6 + h * 0.35,
        size: Math.random() * 10 + 8
      });
    }

    this._syncGraphicsPool(this.treeContainer, this._treeGraphics, this.trees.length);
    this._syncGraphicsPool(this.mushroomContainer, this._mushroomGraphics, this.mushrooms.length);
    this._syncGraphicsPool(this.flowerContainer, this._flowerGraphics, this.flowers.length);
    this._lastStaticKey = null;
  }

  sync(width, height, isBloodMoon, isLevel2 = false) {
    const t = Date.now() / 1000;
    const isUndead = isLevel2 && !isBloodMoon;
    const staticKey = `${width}:${height}:${isBloodMoon ? 'blood' : isUndead ? 'undead' : 'normal'}`;

    if (this._lastStaticKey !== staticKey) {
      this._drawStaticEnvironment(width, height, isBloodMoon, isUndead);
      this._lastStaticKey = staticKey;
    }

    this._drawTrees(t, isBloodMoon, isUndead);

    // Sparkles stay animated every frame.
    this.sparkleGraphics.clear();
    for (let i = 0; i < 20; i++) {
      const sx = (Math.sin(t * 0.7 + i * 47) * 0.5 + 0.5) * width;
      const sy = (Math.cos(t * 0.5 + i * 31) * 0.5 + 0.5) * height;
      const alpha = 0.3 + Math.sin(t * 3 + i) * 0.2;
      const hue = isUndead ? ((i * 20 + 100 + t * 10) % 60 + 100) : ((i * 40 + t * 20) % 360);
      this.sparkleGraphics.circle(sx, sy, 1.5 + Math.sin(t * 4 + i) * 0.5)
        .fill({ color: `hsl(${hue}, 80%, 80%)`, alpha: isUndead ? alpha * 0.5 : alpha });
    }
  }

  _drawStaticEnvironment(width, height, isBloodMoon, isUndead) {
    // Sky
    this.skyGraphics.clear();
    if (isBloodMoon) {
      const grad = new FillGradient({ type: 'linear', start: { x: 0, y: 0 }, end: { x: width, y: height },
        colorStops: [
          { offset: 0, color: '#3a0000' }, { offset: 0.3, color: '#5a0000' },
          { offset: 0.5, color: '#7a0000' }, { offset: 0.7, color: '#2a0000' }, { offset: 1, color: '#110000' }
        ]
      });
      this.skyGraphics.rect(0, 0, width, height).fill(grad);
    } else if (isUndead) {
      const grad = new FillGradient({ type: 'linear', start: { x: 0, y: 0 }, end: { x: width, y: height },
        colorStops: [
          { offset: 0, color: '#0a0a15' }, { offset: 0.3, color: '#1a1a2a' },
          { offset: 0.5, color: '#2a1a3a' }, { offset: 0.7, color: '#1a2a2a' }, { offset: 1, color: '#0a1a1a' }
        ]
      });
      this.skyGraphics.rect(0, 0, width, height).fill(grad);
    } else {
      const grad = new FillGradient({ type: 'linear', start: { x: 0, y: 0 }, end: { x: width, y: height },
        colorStops: [
          { offset: 0, color: '#2a0845' }, { offset: 0.3, color: '#4a1a6b' },
          { offset: 0.5, color: '#6b2fa0' }, { offset: 0.7, color: '#3a5a9f' }, { offset: 1, color: '#1a3a6a' }
        ]
      });
      this.skyGraphics.rect(0, 0, width, height).fill(grad);
    }

    // Blood moon orb
    this.bloodMoonGraphics.clear();
    if (isBloodMoon) {
      this.bloodMoonGraphics.circle(width * 0.8, height * 0.2, 100).fill({ color: '#ff0000', alpha: 0.15 });
      this.bloodMoonGraphics.circle(width * 0.8, height * 0.2, 80).fill('#ff0000');
    } else if (isUndead) {
      // Eerie green moon
      this.bloodMoonGraphics.circle(width * 0.8, height * 0.15, 80).fill({ color: '#22ff44', alpha: 0.08 });
      this.bloodMoonGraphics.circle(width * 0.8, height * 0.15, 50).fill({ color: '#44aa66', alpha: 0.6 });
    }

    // Ground
    this.groundGraphics.clear();
    if (isBloodMoon) {
      const groundGrad = new FillGradient({ type: 'linear', start: { x: 0, y: height * 0.7 }, end: { x: 0, y: height },
        colorStops: [
          { offset: 0, color: 'rgba(80, 0, 0, 0.4)' }, { offset: 1, color: 'rgba(40, 0, 0, 0.6)' }
        ]
      });
      this.groundGraphics.rect(0, height * 0.7, width, height * 0.3).fill(groundGrad);
    } else if (isUndead) {
      const groundGrad = new FillGradient({ type: 'linear', start: { x: 0, y: height * 0.7 }, end: { x: 0, y: height },
        colorStops: [
          { offset: 0, color: 'rgba(20, 60, 30, 0.4)' }, { offset: 1, color: 'rgba(10, 30, 20, 0.7)' }
        ]
      });
      this.groundGraphics.rect(0, height * 0.7, width, height * 0.3).fill(groundGrad);
      // Eerie green ground glow
      this.groundGraphics.circle(width * 0.3, height * 0.85, 120).fill({ color: '#22ff44', alpha: 0.04 });
      this.groundGraphics.circle(width * 0.7, height * 0.9, 100).fill({ color: '#8844ff', alpha: 0.04 });
    } else {
      const groundGrad = new FillGradient({ type: 'linear', start: { x: 0, y: height * 0.7 }, end: { x: 0, y: height },
        colorStops: [
          { offset: 0, color: 'rgba(100, 50, 150, 0.3)' }, { offset: 1, color: 'rgba(50, 100, 80, 0.5)' }
        ]
      });
      this.groundGraphics.rect(0, height * 0.7, width, height * 0.3).fill(groundGrad);
    }

    this._drawMushrooms(isBloodMoon, isUndead);
    this._drawFlowers(isBloodMoon, isUndead);
  }

  _drawTrees(t, isBloodMoon, isUndead) {
    // Trees
    for (let i = 0; i < this.trees.length; i++) {
      const tree = this.trees[i];
      const g = this._treeGraphics[i];
      const sway = Math.sin(t + tree.x * 0.01) * 3;
      g.clear();

      if (isBloodMoon) {
        g.rect(tree.x - 5, tree.y, 10, tree.size).fill('#0a0000');
      } else if (isUndead) {
        // Dead/gray trees
        g.rect(tree.x - 5, tree.y, 10, tree.size).fill('#2a2a20');
        g.circle(tree.x + sway, tree.y - tree.size * 0.3, tree.size * 0.5).fill({ color: '#3a3a30', alpha: 0.6 });
        // Bare branches
        g.setStrokeStyle({ width: 2, color: '#3a3a30' });
        g.moveTo(tree.x + sway, tree.y - tree.size * 0.3).lineTo(tree.x + sway + 15, tree.y - tree.size * 0.5).stroke();
        g.moveTo(tree.x + sway, tree.y - tree.size * 0.4).lineTo(tree.x + sway - 12, tree.y - tree.size * 0.6).stroke();
      } else {
        const h1 = tree.hue;
        g.rect(tree.x - 5, tree.y, 10, tree.size).fill(`hsla(${h1}, 40%, 20%, 0.8)`);
        g.circle(tree.x + sway, tree.y - tree.size * 0.3, tree.size * 0.6).fill(`hsla(${h1}, 60%, 45%, 0.7)`);
        g.circle(tree.x + sway + 10, tree.y - tree.size * 0.5, tree.size * 0.35).fill(`hsla(${h1 + 30}, 70%, 55%, 0.5)`);
      }
    }
  }

  _drawMushrooms(isBloodMoon, isUndead) {
    // Mushrooms
    const visible = !isBloodMoon && !isUndead;
    this.mushroomContainer.visible = visible;
    for (let i = 0; i < this.mushrooms.length; i++) {
      const g = this._mushroomGraphics[i];
      g.clear();
      if (visible) {
        const m = this.mushrooms[i];
        g.rect(m.x - 2, m.y, 4, m.size * 0.6).fill('#e8d8c8');
        g.ellipse(m.x, m.y, m.size, m.size * 0.6).fill('#ff6b9d');
        g.circle(m.x - 3, m.y - 3, 2).fill({ color: '#ffffff', alpha: 0.6 });
        g.circle(m.x + 4, m.y - 5, 1.5).fill({ color: '#ffffff', alpha: 0.6 });
      }
    }
  }

  _drawFlowers(isBloodMoon, isUndead) {
    // Flowers
    const visible = !isBloodMoon && !isUndead;
    this.flowerContainer.visible = visible;
    for (let i = 0; i < this.flowers.length; i++) {
      const g = this._flowerGraphics[i];
      g.clear();
      if (visible) {
        const f = this.flowers[i];
        g.circle(f.x, f.y, f.size).fill(`hsla(${f.hue}, 80%, 70%, 0.8)`);
        g.circle(f.x, f.y, f.size * 0.4).fill('#ffd700');
      }
    }
  }

  _syncGraphicsPool(container, pool, count) {
    while (pool.length < count) {
      const g = new Graphics();
      pool.push(g);
      container.addChild(g);
    }

    while (pool.length > count) {
      const g = pool.pop();
      container.removeChild(g);
      g.destroy();
    }
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
