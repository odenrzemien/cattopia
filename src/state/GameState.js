import { GAME_PHASES } from '../constants.js';

class GameState {
  constructor() {
    this.reset();
  }

  reset() {
    this.phase = GAME_PHASES.INTRO;
    this.currentBossIndex = 0;
    this.cats = [];
    this.mice = [];
    this.bossRat = null;
    this.totalCaught = 0;
    this.particles = [];
    this.sparkles = [];
    this.loot = [];
    this.floatingTexts = [];
    this.zombieMinions = [];
    this.kittens = [];
    this.gigaDog = null;
    this.gigaDogUsed = false;
    this.hero = null;
    this.parrot = null;
    this.skeletonRats = [];
    this.currentLevel = 1;
  }
}

export const gameState = new GameState();
export default GameState;
