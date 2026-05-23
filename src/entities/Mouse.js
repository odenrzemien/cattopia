export default class Mouse {
  constructor({ x, y }) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 3;
    this.vy = (Math.random() - 0.5) * 3;
    this.alive = true;
    this.scared = false;
    this.scareTimer = 0;
    this.animFrame = 0;
    this.size = 8;
  }

  update(cats, bounds) {
    if (!this.alive) return;

    let nearestCatDist = Infinity;
    for (const cat of cats) {
      const d = Math.hypot(cat.x - this.x, cat.y - this.y);
      if (d < nearestCatDist) nearestCatDist = d;
      if (d < 120) {
        this.scared = true;
        const angle = Math.atan2(this.y - cat.y, this.x - cat.x);
        const flee = 2 + (1 - Math.min(d, 120) / 120) * 3;
        this.vx += Math.cos(angle) * flee * 0.08;
        this.vy += Math.sin(angle) * flee * 0.08;
      }
    }
    if (nearestCatDist > 150) this.scared = false;

    // Random movement
    this.vx += (Math.random() - 0.5) * 0.4;
    this.vy += (Math.random() - 0.5) * 0.4;

    // Speed limit
    const maxSpeed = this.scared ? 4 : 2;
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > maxSpeed) {
      this.vx = (this.vx / speed) * maxSpeed;
      this.vy = (this.vy / speed) * maxSpeed;
    }

    this.vx *= 0.95;
    this.vy *= 0.95;
    this.x += this.vx;
    this.y += this.vy;

    // Bounds
    if (this.x < 20 || this.x > bounds.width - 20) this.vx *= -1;
    if (this.y < 20 || this.y > bounds.height - 20) this.vy *= -1;
    this.x = Math.max(20, Math.min(bounds.width - 20, this.x));
    this.y = Math.max(20, Math.min(bounds.height - 20, this.y));
  }
}
