export default class Parrot {
  constructor({ name, color, id = null }) {
    this.id = id || 'parrot_' + Date.now();
    this.name = name;
    this.color = color;
    this.stats = {
      speed: Math.floor(Math.random() * 3) + 2,
      agility: Math.floor(Math.random() * 3) + 2,
      hunting: Math.floor(Math.random() * 2) + 1,
      stealth: Math.floor(Math.random() * 2) + 1
    };
    this.level = 1;
    this.xp = 0;
    this.maxXp = 8;
    this.catches = 0;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.wingAngle = 0;
    this.peckCooldown = 0;
  }

  gainXP(amount, floatingTexts) {
    this.xp += amount;
    while (this.xp >= this.maxXp) {
      this.xp -= this.maxXp;
      this.level++;
      this.maxXp = Math.floor(this.maxXp * 1.4);
      this.stats.speed += 1;
      this.stats.agility += 1;
      this.stats.hunting += 1;
      this.stats.stealth += 1;
      if (floatingTexts) {
        floatingTexts.push({
          text: 'Level Up!', x: this.x, y: this.y - 20, life: 1.5, color: '#00ff88'
        });
      }
      return true;
    }
    return false;
  }

  update(hero, targets, boss, bounds) {
    // Follow hero with offset
    if (hero) {
      const offsetX = -hero.facing * 25;
      const offsetY = -20;
      const tx = hero.x + offsetX;
      const ty = hero.y + offsetY;
      const dx = tx - this.x;
      const dy = ty - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 15) {
        const speed = this.stats.speed * 0.4 + 1.0;
        this.vx += (dx / dist) * speed * 0.15;
        this.vy += (dy / dist) * speed * 0.15;
      }
    }

    // Wing flap animation
    this.wingAngle = Math.sin(Date.now() / 100) * 0.5;

    // Peck attack on cooldown
    this.peckCooldown--;
    if (this.peckCooldown <= 0) {
      const peckRange = 60;
      let nearest = null;
      let nearDist = Infinity;

      for (const t of targets) {
        if (!t.alive) continue;
        const d = Math.hypot(t.x - this.x, t.y - this.y);
        if (d < peckRange && d < nearDist) {
          nearDist = d;
          nearest = t;
        }
      }

      if (boss && boss.hp > 0) {
        const d = Math.hypot(boss.x - this.x, boss.y - this.y);
        if (d < peckRange && d < nearDist) {
          nearDist = d;
          nearest = boss;
        }
      }

      if (nearest) {
        this.peckCooldown = 90;
        const damage = this.stats.hunting * 0.6 + this.level * 0.3;
        this.applyPhysics(bounds);
        return { type: 'peck', target: nearest, damage };
      }
    }

    this.applyPhysics(bounds);
    return null;
  }

  applyPhysics(bounds) {
    this.vx *= 0.9;
    this.vy *= 0.9;
    this.x += this.vx;
    this.y += this.vy;
    this.x = Math.max(20, Math.min(bounds.width - 20, this.x));
    this.y = Math.max(20, Math.min(bounds.height - 20, this.y));
    if (Math.abs(this.vx) > 0.2) this.facing = this.vx > 0 ? 1 : -1;
  }
}
