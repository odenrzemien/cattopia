export default class SkeletonRat {
  constructor({ x, y }) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 3;
    this.vy = (Math.random() - 0.5) * 3;
    this.alive = true;
    this.scared = false;
    this.scareTimer = 0;
    this.animFrame = 0;
    this.size = 10;
    this.hp = 3;
    this.maxHp = 3;
  }

  update(hunters, bounds) {
    if (!this.alive) return;

    let nearestDist = Infinity;
    for (const hunter of hunters) {
      const d = Math.hypot(hunter.x - this.x, hunter.y - this.y);
      if (d < nearestDist) nearestDist = d;
      if (d < 130) {
        this.scared = true;
        const angle = Math.atan2(this.y - hunter.y, this.x - hunter.x);
        const flee = 2.5 + (1 - Math.min(d, 130) / 130) * 3.5;
        this.vx += Math.cos(angle) * flee * 0.09;
        this.vy += Math.sin(angle) * flee * 0.09;
      }
    }
    if (nearestDist > 160) this.scared = false;

    // Erratic random movement
    this.vx += (Math.random() - 0.5) * 0.6;
    this.vy += (Math.random() - 0.5) * 0.6;

    // Speed limit (faster than mice)
    const maxSpeed = this.scared ? 4.5 : 2.5;
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > maxSpeed) {
      this.vx = (this.vx / speed) * maxSpeed;
      this.vy = (this.vy / speed) * maxSpeed;
    }

    this.vx *= 0.94;
    this.vy *= 0.94;
    this.x += this.vx;
    this.y += this.vy;

    // Bounds
    if (this.x < 20 || this.x > bounds.width - 20) this.vx *= -1;
    if (this.y < 20 || this.y > bounds.height - 20) this.vy *= -1;
    this.x = Math.max(20, Math.min(bounds.width - 20, this.x));
    this.y = Math.max(20, Math.min(bounds.height - 20, this.y));
  }

  takeDamage(amount) {
    this.hp -= amount;
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
    }
    return !this.alive;
  }
}
