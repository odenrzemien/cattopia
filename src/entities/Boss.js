export default class Boss {
  constructor({ defIndex, name, color, maxHp, x, y }) {
    this.defIndex = defIndex;
    this.name = name;
    this.color = color;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.hp = maxHp;
    this.maxHp = maxHp;
    this.targetX = x;
    this.targetY = y;
    this.moveTimer = 0;
    this.facing = 1;
    this.cooldowns = {
      minion: 120,
      ability: defIndex === 2 ? 60 : 300 // Wizard casts fast
    };
    // Frame-based teleport timer for Wizard (replaces setTimeout)
    this.wizardTeleportTimer = 0;
    this.wizardTeleportTarget = null;
    this.wizardTeleportOldX = 0;
  }

  update(bounds) {
    if (this.hp <= 0) return;

    // Boss movement
    this.moveTimer--;
    if (this.moveTimer <= 0) {
      this.targetX = Math.random() * (bounds.width - 200) + 100;
      this.targetY = Math.random() * (bounds.height - 200) + 100;
      this.moveTimer = Math.random() * 120 + 60;
    }

    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 5) {
      this.vx += (dx / dist) * 0.8;
      this.vy += (dy / dist) * 0.8;
    }

    this.vx *= 0.95;
    this.vy *= 0.95;
    this.x += this.vx;
    this.y += this.vy;
    if (Math.abs(this.vx) > 0.3) this.facing = this.vx > 0 ? 1 : -1;

    // Cooldowns
    this.cooldowns.ability--;

    // Wizard teleport return timer
    if (this.wizardTeleportTimer > 0) {
      this.wizardTeleportTimer--;
      if (this.wizardTeleportTimer <= 0 && this.wizardTeleportTarget) {
        return { type: 'wizardReturn', cat: this.wizardTeleportTarget, oldX: this.wizardTeleportOldX };
      }
    }

    // Burning Zombie: fire trail + minion spawn
    if (this.defIndex === 3) {
      this.cooldowns.minion--;
      const actions = [];
      if (Math.random() < 0.2) {
        actions.push({ type: 'fireTrail', x: this.x - this.facing * 20, y: this.y + 10 });
      }
      if (this.cooldowns.minion <= 0) {
        this.cooldowns.minion = 180;
        actions.push({ type: 'spawnMinion', x: this.x, y: this.y });
      }
      if (actions.length > 0) return actions;
    }

    // Upside-Down Wizard: teleport
    if (this.defIndex === 2 && this.cooldowns.ability <= 0) {
      this.cooldowns.ability = 400;
      return { type: 'wizardTeleport' };
    }

    return null;
  }

  startWizardTeleport(cat) {
    this.wizardTeleportTarget = cat;
    this.wizardTeleportOldX = cat.x;
    cat.x = -1000; // hide
    this.wizardTeleportTimer = 300; // ~5 seconds at 60fps
  }
}
