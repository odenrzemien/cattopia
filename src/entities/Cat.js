export default class Cat {
  constructor({ name, color, stats, id = null }) {
    this.id = id || Date.now() + Math.random();
    this.name = name;
    this.color = color;
    this.stats = { ...stats };
    this.level = 1;
    this.xp = 0;
    this.maxXp = 10;
    this.gear = [];
    this.catches = 0;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.targetMouse = null;
    this.state = 'wander';
    this.stateTimer = 0;
    this.animFrame = 0;
    this.facing = 1;
    this.crownCooldown = 60;
  }

  gainXP(amount, floatingTexts) {
    this.xp += amount;
    while (this.xp >= this.maxXp) {
      this.xp -= this.maxXp;
      this.level++;
      this.maxXp = Math.floor(this.maxXp * 1.5);
      this.stats.speed += 1;
      this.stats.agility += 1;
      this.stats.hunting += 1;
      this.stats.stealth += 1;
      if (floatingTexts) {
        floatingTexts.push({
          text: 'Level Up!', x: this.x, y: this.y - 20, life: 1.5, color: '#ffd700'
        });
      }
      return true; // leveled up
    }
    return false;
  }

  equipItem(item) {
    this.gear.push(item);
    for (const key in item.stats) {
      this.stats[key] += item.stats[key];
    }
  }

  hasCrown() {
    return this.gear.some(g => g.name === "Rat King's Crown");
  }

  updateHunt(mice, bounds) {
    let closestMouse = null;
    let closestDist = Infinity;
    const detectionRange = this.stats.hunting * 40 + 100;

    for (const mouse of mice) {
      if (!mouse.alive) continue;
      const d = Math.hypot(mouse.x - this.x, mouse.y - this.y);
      if (d < detectionRange && d < closestDist) {
        closestDist = d;
        closestMouse = mouse;
      }
    }

    if (closestMouse) {
      this.state = 'chase';
      this.targetMouse = closestMouse;
      const dx = closestMouse.x - this.x;
      const dy = closestMouse.y - this.y;
      const dist = Math.hypot(dx, dy);
      const speed = this.stats.speed * 0.35 + 0.8;
      if (dist < this.stats.stealth * 15) closestMouse.scared = true;
      this.vx += (dx / dist) * speed * 0.12;
      this.vy += (dy / dist) * speed * 0.12;
      return { closestMouse, dist };
    } else {
      this.state = 'wander';
      this.stateTimer--;
      if (this.stateTimer <= 0) {
        this.vx += (Math.random() - 0.5) * 1.5;
        this.vy += (Math.random() - 0.5) * 1.5;
        this.stateTimer = Math.random() * 120 + 60;
      }
      return null;
    }
  }

  updateBossChase(boss) {
    const dx = boss.x - this.x;
    const dy = boss.y - this.y;
    const dist = Math.hypot(dx, dy);
    const speed = this.stats.speed * 0.3 + 0.5;
    if (dist > 30) {
      this.vx += (dx / dist) * speed * 0.15;
      this.vy += (dy / dist) * speed * 0.15;
    }
    this.state = 'chase';
    return dist;
  }

  applyPhysics(bounds) {
    this.vx *= 0.92;
    this.vy *= 0.92;
    this.x += this.vx;
    this.y += this.vy;
    this.x = Math.max(30, Math.min(bounds.width - 30, this.x));
    this.y = Math.max(30, Math.min(bounds.height - 30, this.y));
    if (Math.abs(this.vx) > 0.2) this.facing = this.vx > 0 ? 1 : -1;
  }
}
