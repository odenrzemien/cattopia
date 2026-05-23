import { GAME_PHASES, MICE_GOAL, BOSS_HP_PER_CAT, BOSS_DEFS } from '../constants.js';
import { eventBus } from '../core/EventBus.js';

export default class CombatSystem {
  constructor(gameState, particleSystem, floatingTextSystem) {
    this.gameState = gameState;
    this.particles = particleSystem;
    this.floats = floatingTextSystem;
  }

  checkMouseCatch(cat, mouse) {
    const dist = Math.hypot(mouse.x - cat.x, mouse.y - cat.y);
    if (dist >= 20) return false;

    const catchChance = cat.stats.hunting * 0.08 + cat.stats.agility * 0.05;
    if (Math.random() >= catchChance) return false;

    mouse.alive = false;
    cat.catches++;
    this.gameState.totalCaught++;
    cat.gainXP(5, this.gameState.floatingTexts);
    this.particles.spawnCatchParticles(mouse.x, mouse.y);
    if (cat.gainXP(0, null)) {
      this.particles.spawnHitParticles(cat.x, cat.y);
    }
    eventBus.emit('mouseCaught', { cat, mouse });
    return true;
  }

  checkBossHit(cat, boss) {
    const dist = Math.hypot(boss.x - cat.x, boss.y - cat.y);
    if (dist >= 35) return false;
    if (Math.random() >= 0.03 * (cat.stats.hunting / 5)) return false;

    const dmg = cat.stats.hunting * 0.5 + cat.stats.speed * 0.2 + cat.level;
    boss.hp -= dmg;
    cat.gainXP(3, this.gameState.floatingTexts);
    this.particles.spawnHitParticles(boss.x, boss.y);

    if (boss.hp <= 0) {
      boss.hp = 0;
      eventBus.emit('bossDefeated');
    }
    return true;
  }

  shouldTriggerBoss() {
    const currentGoal = MICE_GOAL[this.gameState.currentBossIndex];
    return this.gameState.phase === GAME_PHASES.HUNT &&
           this.gameState.totalCaught >= currentGoal;
  }
}
