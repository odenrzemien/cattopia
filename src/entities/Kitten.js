export default class Kitten {
  constructor({ parent }) {
    const angle = Math.random() * Math.PI * 2;
    this.x = parent.x + Math.cos(angle) * 20;
    this.y = parent.y + Math.sin(angle) * 20;
    this.vx = 0;
    this.vy = 0;
    this.color = parent.color;
    this.life = 360; // ~6 seconds at 60fps
    this.facing = 1;
    this.parentId = parent.id;
  }

  get alive() {
    return this.life > 0;
  }

  updateBoss(boss, zombieMinions) {
    if (this.life <= 0) return null;
    this.life--;
    if (this.life <= 0) return null;

    const actions = [];

    // Chase boss
    const dx = boss.x - this.x;
    const dy = boss.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 20) {
      this.vx += (dx / dist) * 0.8;
      this.vy += (dy / dist) * 0.8;
    }
    if (dist < 30 && Math.random() < 0.04) {
      actions.push({ type: 'hitBoss', dmg: 3 });
    }

    // Swipe at zombie minions
    for (const minion of zombieMinions) {
      if (!minion.alive) continue;
      const d = Math.hypot(minion.x - this.x, minion.y - this.y);
      if (d < 25 && Math.random() < 0.05) {
        minion.hp -= 5;
        actions.push({ type: 'hitMinion', minion, killed: minion.hp <= 0 });
        if (minion.hp <= 0) minion.alive = false;
      }
    }

    this._applyPhysics();
    return actions.length > 0 ? actions : null;
  }

  updateHunt(mice) {
    if (this.life <= 0) return null;
    this.life--;
    if (this.life <= 0) return null;

    let closestMouse = null;
    let closestDist = Infinity;
    for (const mouse of mice) {
      if (!mouse.alive) continue;
      const d = Math.hypot(mouse.x - this.x, mouse.y - this.y);
      if (d < closestDist) {
        closestDist = d;
        closestMouse = mouse;
      }
    }

    if (closestMouse) {
      const dx = closestMouse.x - this.x;
      const dy = closestMouse.y - this.y;
      const dist = Math.hypot(dx, dy);
      this.vx += (dx / dist) * 0.6;
      this.vy += (dy / dist) * 0.6;
      if (dist < 15 && Math.random() < 0.06) {
        closestMouse.alive = false;
        this._applyPhysics();
        return { type: 'caughtMouse', mouse: closestMouse };
      }
    }

    this._applyPhysics();
    return null;
  }

  _applyPhysics() {
    this.vx *= 0.9;
    this.vy *= 0.9;
    this.x += this.vx;
    this.y += this.vy;
    // Bounds are applied in the system layer with actual dimensions
    if (Math.abs(this.vx) > 0.2) this.facing = this.vx > 0 ? 1 : -1;
  }

  clampToBounds(bounds) {
    this.x = Math.max(20, Math.min(bounds.width - 20, this.x));
    this.y = Math.max(20, Math.min(bounds.height - 20, this.y));
  }
}
