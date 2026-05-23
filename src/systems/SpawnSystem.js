import Mouse from '../entities/Mouse.js';
import SkeletonRat from '../entities/SkeletonRat.js';
import ZombieMinion from '../entities/ZombieMinion.js';
import Kitten from '../entities/Kitten.js';
import GigaDog from '../entities/GigaDog.js';
import { GAME_PHASES } from '../constants.js';

export default class SpawnSystem {
  constructor(gameState, particleSystem, floatingTextSystem) {
    this.gameState = gameState;
    this.particles = particleSystem;
    this.floats = floatingTextSystem;
  }

  spawnMice(count, bounds) {
    if (this.gameState.phase !== GAME_PHASES.HUNT) return;
    for (let i = 0; i < count; i++) {
      this.gameState.mice.push(new Mouse({
        x: Math.random() * (bounds.width - 100) + 50,
        y: Math.random() * (bounds.height - 100) + 50
      }));
    }
  }

  spawnSkeletonRats(count, bounds) {
    if (this.gameState.phase !== GAME_PHASES.HUNT) return;
    for (let i = 0; i < count; i++) {
      this.gameState.skeletonRats.push(new SkeletonRat({
        x: Math.random() * (bounds.width - 100) + 50,
        y: Math.random() * (bounds.height - 100) + 50
      }));
    }
  }

  spawnZombieMinion(bossX, bossY) {
    this.gameState.zombieMinions.push(new ZombieMinion({ x: bossX, y: bossY }));
  }

  spawnKitten(parent) {
    this.gameState.kittens.push(new Kitten({ parent }));
    this.floats.add('Kitten summoned!', parent.x, parent.y - 30, 1.5, '#ffd700');
    this.particles.spawnCatchParticles(parent.x, parent.y);
  }

  spawnGigaDog(bounds) {
    const x = bounds.width / 2;
    const y = bounds.height / 2;
    this.gameState.gigaDogUsed = true;
    this.gameState.gigaDog = new GigaDog({ x, y });
    this.floats.add('GIGA DOG UNLEASHED!', x, y - 60, 3, '#ff0');
    for (let i = 0; i < 40; i++) this.particles.spawnCatchParticles(x, y);
  }
}
