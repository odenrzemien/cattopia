export default class ZombieMinion {
  constructor({ x, y }) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 50 + Math.random() * 30;
    this.x = x + Math.cos(angle) * dist;
    this.y = y + Math.sin(angle) * dist;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
    this.hp = 15;
    this.maxHp = 15;
    this.alive = true;
    this.facing = 1;
    this.moveTimer = 0;
  }

  update(cats, bounds) {
    if (!this.alive) return null;

    let closestCat = null;
    let closestDist = Infinity;
    for (const cat of cats) {
      const d = Math.hypot(cat.x - this.x, cat.y - this.y);
      if (d < closestDist) {
        closestDist = d;
        closestCat = cat;
      }
    }

    if (closestCat && closestDist < 200) {
      const dx = closestCat.x - this.x;
      const dy = closestCat.y - this.y;
      const dist = Math.hypot(dx, dy);
      this.vx += (dx / dist) * 0.3;
      this.vy += (dy / dist) * 0.3;

      // Slow cats that get too close
      if (closestDist < 30) {
        closestCat.vx *= 0.8;
        closestCat.vy *= 0.8;
        // Cat attack check
        if (Math.random() < 0.02 * (closestCat.stats.hunting / 5)) {
          this.hp -= closestCat.stats.hunting;
          if (this.hp <= 0) {
            this.alive = false;
            return { type: 'killed', killer: closestCat };
          }
          return { type: 'hit' };
        }
      }
    } else {
      this.vx += (Math.random() - 0.5) * 0.5;
      this.vy += (Math.random() - 0.5) * 0.5;
    }

    this.vx *= 0.93;
    this.vy *= 0.93;
    this.x += this.vx;
    this.y += this.vy;
    this.x = Math.max(20, Math.min(bounds.width - 20, this.x));
    this.y = Math.max(20, Math.min(bounds.height - 20, this.y));
    if (Math.abs(this.vx) > 0.2) this.facing = this.vx > 0 ? 1 : -1;

    return null;
  }
}
