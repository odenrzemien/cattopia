export default class GigaDog {
  constructor({ x, y }) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.life = 600; // ~10 seconds at 60fps
    this.maxLife = 600;
    this.facing = 1;
    this.laserTarget = null;
    this.laserCooldown = 0;
  }

  get alive() {
    return this.life > 0;
  }

  update(boss, zombieMinions, mice, bounds) {
    this.life--;
    if (this.life <= 0) return { type: 'expired' };

    this.laserTarget = null;
    this.laserCooldown--;

    // Find target: boss > zombie minions > mice
    let target = null;
    let targetType = null;

    if (boss && boss.hp > 0) {
      target = boss;
      targetType = 'boss';
    } else {
      let closestDist = Infinity;
      for (const m of zombieMinions) {
        if (!m.alive) continue;
        const d = Math.hypot(m.x - this.x, m.y - this.y);
        if (d < closestDist) { closestDist = d; target = m; targetType = 'minion'; }
      }
      if (!target) {
        for (const m of mice) {
          if (!m.alive) continue;
          const d = Math.hypot(m.x - this.x, m.y - this.y);
          if (d < closestDist) { closestDist = d; target = m; targetType = 'mouse'; }
        }
      }
    }

    let action = null;
    if (target) {
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 100) {
        this.vx += (dx / dist) * 0.5;
        this.vy += (dy / dist) * 0.5;
      }

      if (dist < 500 && this.laserCooldown <= 0) {
        this.laserTarget = { x: target.x, y: target.y };
        this.laserCooldown = 12;

        if (targetType === 'boss') {
          target.hp -= 3;
          action = { type: 'hitBoss', target };
        } else if (targetType === 'minion') {
          target.hp -= 10;
          if (target.hp <= 0) target.alive = false;
          action = { type: 'hitMinion', target, killed: target.hp <= 0 };
        } else {
          target.alive = false;
          action = { type: 'killedMouse', target };
        }
      }
      if (Math.abs(dx) > 1) this.facing = dx > 0 ? 1 : -1;
    }

    this.vx *= 0.92;
    this.vy *= 0.92;
    this.x += this.vx;
    this.y += this.vy;
    this.x = Math.max(40, Math.min(bounds.width - 40, this.x));
    this.y = Math.max(40, Math.min(bounds.height - 40, this.y));

    return action;
  }
}
