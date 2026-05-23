export default class ParticleSystem {
  constructor(gameState) {
    this.gameState = gameState;
  }

  spawnCatchParticles(x, y) {
    for (let i = 0; i < 12; i++) {
      this.gameState.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6 - 2,
        life: 1,
        decay: 0.02 + Math.random() * 0.02,
        color: `hsl(${45 + Math.random() * 20}, 100%, 60%)`,
        size: Math.random() * 4 + 2
      });
    }
  }

  spawnHitParticles(x, y) {
    for (let i = 0; i < 8; i++) {
      this.gameState.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        life: 1,
        decay: 0.03,
        color: `hsl(0, 100%, ${50 + Math.random() * 30}%)`,
        size: Math.random() * 3 + 1
      });
    }
  }

  update() {
    for (const p of this.gameState.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1;
      p.life -= p.decay;
    }
    this.gameState.particles = this.gameState.particles.filter(p => p.life > 0);
  }
}
