export default class Hero {
  constructor({ name, color, stats, id = null }) {
    this.id = id || 'hero_' + Date.now();
    this.name = name;
    this.color = color;
    this.stats = { ...stats };
    this.level = 1;
    this.xp = 0;
    this.maxXp = 12;
    this.gear = [];
    this.catches = 0;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.targetEnemy = null;
    this.state = 'wander';
    this.stateTimer = 0;
    this.animFrame = 0;
    this.facing = 1;
    this.attackCooldown = 0;
    this.attackFlash = 0;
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
          text: 'Level Up!', x: this.x, y: this.y - 25, life: 1.5, color: '#ffd700'
        });
      }
      return true;
    }
    return false;
  }

  equipItem(item) {
    this.gear.push(item);
    for (const key in item.stats) {
      this.stats[key] += item.stats[key];
    }
  }

  updateHunt(targets, bounds) {
    let closestTarget = null;
    let closestDist = Infinity;
    const detectionRange = this.stats.hunting * 45 + 120;

    for (const target of targets) {
      if (!target.alive) continue;
      const d = Math.hypot(target.x - this.x, target.y - this.y);
      if (d < detectionRange && d < closestDist) {
        closestDist = d;
        closestTarget = target;
      }
    }

    if (closestTarget) {
      this.state = 'chase';
      this.targetEnemy = closestTarget;
      const dx = closestTarget.x - this.x;
      const dy = closestTarget.y - this.y;
      const dist = Math.hypot(dx, dy);
      const speed = this.stats.speed * 0.38 + 0.9;
      this.vx += (dx / dist) * speed * 0.13;
      this.vy += (dy / dist) * speed * 0.13;
      return { closestTarget, dist };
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
    const speed = this.stats.speed * 0.32 + 0.6;
    if (dist > 30) {
      this.vx += (dx / dist) * speed * 0.15;
      this.vy += (dy / dist) * speed * 0.15;
    }
    this.state = 'chase';
    return dist;
  }

  triggerAttack(enemies, boss) {
    if (this.attackCooldown > 0) return null;
    const range = 80;
    let nearest = null;
    let nearDist = Infinity;

    // Check regular enemies
    for (const e of enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.x - this.x, e.y - this.y);
      if (d < range && d < nearDist) {
        nearDist = d;
        nearest = e;
      }
    }

    // Check boss
    if (boss && boss.hp > 0) {
      const d = Math.hypot(boss.x - this.x, boss.y - this.y);
      if (d < range && d < nearDist) {
        nearDist = d;
        nearest = boss;
      }
    }

    if (!nearest) return null;
    this.attackCooldown = 20;
    this.attackFlash = 10;
    const damage = this.stats.hunting * 1.2 + this.stats.speed * 0.3 + this.level * 0.5;
    return { type: 'attackHit', target: nearest, damage };
  }

  applyPhysics(bounds) {
    if (this.attackCooldown > 0) this.attackCooldown--;
    if (this.attackFlash > 0) this.attackFlash--;
    this.vx *= 0.92;
    this.vy *= 0.92;
    this.x += this.vx;
    this.y += this.vy;
    this.x = Math.max(30, Math.min(bounds.width - 30, this.x));
    this.y = Math.max(30, Math.min(bounds.height - 30, this.y));
    if (Math.abs(this.vx) > 0.2) this.facing = this.vx > 0 ? 1 : -1;
  }
}
