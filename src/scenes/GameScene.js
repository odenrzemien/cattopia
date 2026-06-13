import { Container } from 'pixi.js';
import { GAME_PHASES, MICE_GOAL, BOSS_HP_PER_CAT, BOSS_DEFS, SKELETON_RAT_GOAL, LEVEL_2_BOSS_DEF } from '../constants.js';
import { gameState } from '../state/GameState.js';
import { eventBus } from '../core/EventBus.js';
import Boss from '../entities/Boss.js';
import SkeletonRat from '../entities/SkeletonRat.js';
import ParticleSystem from '../systems/ParticleSystem.js';
import FloatingTextSystem from '../systems/FloatingTextSystem.js';
import SpawnSystem from '../systems/SpawnSystem.js';
import ForestRenderer from '../renderers/ForestRenderer.js';
import CatRenderer from '../renderers/CatRenderer.js';
import MouseRenderer from '../renderers/MouseRenderer.js';
import BossRenderer from '../renderers/BossRenderer.js';
import ZombieMinionRenderer from '../renderers/ZombieMinionRenderer.js';
import KittenRenderer from '../renderers/KittenRenderer.js';
import GigaDogRenderer from '../renderers/GigaDogRenderer.js';
import HeroRenderer from '../renderers/HeroRenderer.js';
import ParrotRenderer from '../renderers/ParrotRenderer.js';
import SkeletonRatRenderer from '../renderers/SkeletonRatRenderer.js';
import ParticleRenderer from '../renderers/ParticleRenderer.js';
import FloatingTextRenderer from '../renderers/FloatingTextRenderer.js';
import { escapeHtml } from '../utils/html.js';

export default class GameScene {
  constructor(app, sceneManager) {
    this.app = app;
    this.sceneManager = sceneManager;
    this.container = new Container();

    // Systems
    this.particleSys = new ParticleSystem(gameState);
    this.floatTextSys = new FloatingTextSystem(gameState);
    this.spawnSys = new SpawnSystem(gameState, this.particleSys, this.floatTextSys);

    // Renderers
    this.forestRenderer = new ForestRenderer();
    this.mouseRenderer = new MouseRenderer();
    this.skeletonRatRenderer = new SkeletonRatRenderer();
    this.bossRenderer = new BossRenderer();
    this.zombieMinionRenderer = new ZombieMinionRenderer();
    this.kittenRenderer = new KittenRenderer();
    this.catRenderer = new CatRenderer();
    this.heroRenderer = new HeroRenderer();
    this.parrotRenderer = new ParrotRenderer();
    this.gigaDogRenderer = new GigaDogRenderer();
    this.particleRenderer = new ParticleRenderer();
    this.floatingTextRenderer = new FloatingTextRenderer();

    // Add in render order
    this.container.addChild(this.forestRenderer.container);
    this.container.addChild(this.mouseRenderer.container);
    this.container.addChild(this.skeletonRatRenderer.container);
    this.container.addChild(this.bossRenderer.container);
    this.container.addChild(this.zombieMinionRenderer.container);
    this.container.addChild(this.kittenRenderer.container);
    this.container.addChild(this.catRenderer.container);
    this.container.addChild(this.heroRenderer.container);
    this.container.addChild(this.parrotRenderer.container);
    this.container.addChild(this.gigaDogRenderer.container);
    this.container.addChild(this.particleRenderer.container);
    this.container.addChild(this.floatingTextRenderer.container);

    // DOM refs
    this._gameScreen = document.getElementById('game-screen');

    // Wire DOM buttons
    document.getElementById('add-mouse-btn').addEventListener('click', () => {
      if (gameState.currentLevel === 2) {
        this._spawnSkeletonRats(1);
      } else {
        this.spawnSys.spawnMice(1, this._bounds());
      }
      this._updateHUD();
    });
    document.getElementById('add-5-mice-btn').addEventListener('click', () => {
      if (gameState.currentLevel === 2) {
        this._spawnSkeletonRats(5);
      } else {
        this.spawnSys.spawnMice(5, this._bounds());
      }
      this._updateHUD();
    });
    document.getElementById('play-again-btn').addEventListener('click', () => location.reload());

    // Spacebar: summon Giga Dog (once per game)
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !gameState.gigaDogUsed &&
          (gameState.phase === GAME_PHASES.HUNT || gameState.phase === GAME_PHASES.BOSS)) {
        e.preventDefault();
        this.spawnSys.spawnGigaDog(this._bounds());
        this._updateGigaDogHUD();
      }
    });

    // Click-to-attack for hero
    this.app.stage.on('pointerdown', (e) => this._onHeroAttack(e));
  }

  _bounds() {
    return { width: this.app.screen.width, height: this.app.screen.height };
  }

  _spawnSkeletonRats(count) {
    if (gameState.phase !== GAME_PHASES.HUNT) return;
    const bounds = this._bounds();
    for (let i = 0; i < count; i++) {
      gameState.skeletonRats.push(new SkeletonRat({
        x: Math.random() * (bounds.width - 100) + 50,
        y: Math.random() * (bounds.height - 100) + 50
      }));
    }
  }

  enter() {
    this._gameScreen.classList.add('active');
    gameState.phase = GAME_PHASES.HUNT;

    const isLevel2 = gameState.currentLevel === 2;

    this.forestRenderer.generateForest(this.app.screen.width, this.app.screen.height);

    // Place cats
    gameState.cats.forEach((cat, i) => {
      cat.x = this.app.screen.width / 2 + (i - gameState.cats.length / 2) * 80;
      cat.y = this.app.screen.height / 2;
    });

    // Place hero
    if (gameState.hero) {
      gameState.hero.x = this.app.screen.width / 2;
      gameState.hero.y = this.app.screen.height / 2 + 50;
    }

    // Place parrot near hero
    if (gameState.parrot && gameState.hero) {
      gameState.parrot.x = gameState.hero.x - 25;
      gameState.parrot.y = gameState.hero.y - 20;
    }

    // Update HUD for level
    if (isLevel2) {
      gameState.totalCaught = 0;
      document.getElementById('add-mouse-btn').textContent = '\u{1F480} Add Skeleton Rat!';
      document.getElementById('add-5-mice-btn').textContent = '\u{1F480}x5 Add 5 Rats!';
      document.getElementById('level-indicator').textContent = 'Level 2 \u2014 The Undead Seas';
      document.getElementById('level-indicator').style.color = '#ff6644';
      document.getElementById('level-indicator').style.borderColor = 'rgba(255, 102, 68, 0.3)';
      document.getElementById('level-indicator').style.background = 'rgba(255, 102, 68, 0.1)';
      document.getElementById('mouse-count').innerHTML = 'Skeleton Rats: <span id="mice-left">0</span>';
      document.getElementById('total-caught').innerHTML = 'Rats Killed: <span id="total-caught-count">0</span>';
      document.getElementById('boss-progress').innerHTML = 'Next Boss in: <span id="mice-until-boss">0</span>';
    } else {
      document.getElementById('level-indicator').textContent = 'Level 1';
    }

    this._updateScoreboard();
    const goal = isLevel2 ? SKELETON_RAT_GOAL : MICE_GOAL[0];
    document.getElementById('mice-until-boss').textContent = goal;
  }

  update() {
    if (gameState.phase !== GAME_PHASES.HUNT && gameState.phase !== GAME_PHASES.BOSS) return;
    const bounds = this._bounds();
    const isLevel2 = gameState.currentLevel === 2;

    // Determine current targets
    const currentTargets = isLevel2 ? gameState.skeletonRats : gameState.mice;

    // Update mice (Level 1)
    if (!isLevel2) {
      for (const mouse of gameState.mice) {
        mouse.update(gameState.cats, bounds);
      }
      gameState.mice = gameState.mice.filter(m => m.alive);
    }

    // Update skeleton rats (Level 2)
    if (isLevel2) {
      const allHunters = [...gameState.cats];
      if (gameState.hero) allHunters.push(gameState.hero);
      for (const rat of gameState.skeletonRats) {
        rat.update(allHunters, bounds);
      }
      gameState.skeletonRats = gameState.skeletonRats.filter(r => r.alive);
    }

    // Update cats
    for (const cat of gameState.cats) {
      if (gameState.phase === GAME_PHASES.BOSS && gameState.bossRat) {
        const dist = cat.updateBossChase(gameState.bossRat);
        this._checkCatBossHit(cat, dist);
      } else if (gameState.phase === GAME_PHASES.HUNT) {
        const result = cat.updateHunt(currentTargets, bounds);
        if (result && result.dist < 20) {
          this._handleCatCatch(cat, result, isLevel2);
        }
      }

      // Crown kitten spawning
      if (cat.hasCrown()) {
        cat.crownCooldown--;
        if (cat.crownCooldown <= 0) {
          cat.crownCooldown = 240;
          this.spawnSys.spawnKitten(cat);
        }
      }

      cat.applyPhysics(bounds);
    }

    // Update hero
    if (gameState.hero) {
      if (gameState.phase === GAME_PHASES.BOSS && gameState.bossRat) {
        const dist = gameState.hero.updateBossChase(gameState.bossRat);
        this._checkHeroBossHit(dist);
      } else if (gameState.phase === GAME_PHASES.HUNT) {
        const result = gameState.hero.updateHunt(currentTargets, bounds);
        if (result && result.dist < 22) {
          this._handleHeroCatch(result, isLevel2);
        }
      }
      gameState.hero.applyPhysics(bounds);
    }

    // Update parrot
    if (gameState.parrot) {
      const peckAction = gameState.parrot.update(
        gameState.hero, currentTargets, gameState.bossRat, bounds
      );
      if (peckAction) {
        this._handleParrotPeck(peckAction, isLevel2);
      }
    }

    // Update boss
    if (gameState.phase === GAME_PHASES.BOSS && gameState.bossRat) {
      const bossActions = gameState.bossRat.update(bounds);
      this._handleBossActions(bossActions);

      // Lord of the Rat Dead summons skeleton rats
      if (isLevel2 && gameState.bossRat) {
        if (!this._lordSummonTimer) this._lordSummonTimer = LEVEL_2_BOSS_DEF.summonInterval;
        this._lordSummonTimer--;
        if (this._lordSummonTimer <= 0) {
          this._lordSummonTimer = LEVEL_2_BOSS_DEF.summonInterval;
          // Summon 2 skeleton rats near boss
          for (let i = 0; i < 2; i++) {
            gameState.skeletonRats.push(new SkeletonRat({
              x: gameState.bossRat.x + (Math.random() - 0.5) * 60,
              y: gameState.bossRat.y + (Math.random() - 0.5) * 60
            }));
          }
          this.floatTextSys.add('Summons Undead!', gameState.bossRat.x, gameState.bossRat.y - 40, 1.5, '#aa44ff');
        }
      }
    }

    // Update zombie minions
    for (const minion of gameState.zombieMinions) {
      const result = minion.update(gameState.cats, bounds);
      if (result) {
        if (result.type === 'hit') this.particleSys.spawnHitParticles(minion.x, minion.y);
        if (result.type === 'killed') {
          result.killer.gainXP(2, gameState.floatingTexts);
          this.particleSys.spawnCatchParticles(minion.x, minion.y);
        }
      }
    }
    gameState.zombieMinions = gameState.zombieMinions.filter(m => m.alive);

    // Update kittens
    for (const kitten of gameState.kittens) {
      let actions = null;
      kitten.clampToBounds(bounds);
      if (gameState.phase === GAME_PHASES.BOSS && gameState.bossRat) {
        actions = kitten.updateBoss(gameState.bossRat, gameState.zombieMinions);
        if (actions) {
          for (const a of actions) {
            if (a.type === 'hitBoss') {
              this.particleSys.spawnHitParticles(gameState.bossRat.x, gameState.bossRat.y);
              if (gameState.bossRat.hp <= 0) {
                gameState.bossRat.hp = 0;
                this._defeatBoss();
              }
            }
            if (a.type === 'hitMinion') {
              this.particleSys.spawnHitParticles(a.minion.x, a.minion.y);
              if (a.killed) this.particleSys.spawnCatchParticles(a.minion.x, a.minion.y);
            }
          }
        }
      } else if (gameState.phase === GAME_PHASES.HUNT) {
        const result = kitten.updateHunt(currentTargets);
        if (result && result.type === 'caughtMouse') {
          const parent = gameState.cats.find(c => c.id === kitten.parentId);
          if (parent) {
            if (isLevel2) {
              const dead = result.mouse.takeDamage(1);
              if (dead) {
                parent.catches++;
                gameState.totalCaught++;
                parent.gainXP(8, gameState.floatingTexts);
                this._updateScoreboard();
                this._updateHUD();
                if (this._shouldTriggerBoss()) this._triggerBoss();
              }
            } else {
              parent.catches++;
              gameState.totalCaught++;
              parent.gainXP(5, gameState.floatingTexts);
              this._updateScoreboard();
              this._updateHUD();
              if (this._shouldTriggerBoss()) this._triggerBoss();
            }
          }
          this.particleSys.spawnCatchParticles(result.mouse.x, result.mouse.y);
        }
      }
    }
    gameState.kittens = gameState.kittens.filter(k => k.life > 0);

    // Update Giga Dog
    if (gameState.gigaDog) {
      const targets = isLevel2 ? gameState.skeletonRats : gameState.mice;
      const dogAction = gameState.gigaDog.update(
        gameState.bossRat, gameState.zombieMinions, targets, bounds
      );
      this._handleGigaDogAction(dogAction, isLevel2);
    }

    // Update systems
    this.particleSys.update();
    this.floatTextSys.update();
  }

  render() {
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    const isBloodMoon = gameState.phase === GAME_PHASES.BOSS &&
      gameState.bossRat && gameState.bossRat.defIndex === 4;
    const isLevel2 = gameState.currentLevel === 2;

    this.forestRenderer.sync(w, h, isBloodMoon, isLevel2);
    this.mouseRenderer.sync(gameState.mice);
    this.skeletonRatRenderer.sync(gameState.skeletonRats);
    this.bossRenderer.sync(gameState.bossRat);
    this.zombieMinionRenderer.sync(gameState.zombieMinions);
    this.kittenRenderer.sync(gameState.kittens);
    this.catRenderer.sync(gameState.cats);
    this.heroRenderer.sync(gameState.hero);
    this.parrotRenderer.sync(gameState.parrot);
    this.gigaDogRenderer.sync(gameState.gigaDog);
    this.particleRenderer.sync(gameState.particles);
    this.floatingTextRenderer.sync(gameState.floatingTexts);
  }

  _onHeroAttack(e) {
    if (!gameState.hero) return;
    if (gameState.phase !== GAME_PHASES.HUNT && gameState.phase !== GAME_PHASES.BOSS) return;
    const isLevel2 = gameState.currentLevel === 2;
    const targets = isLevel2 ? gameState.skeletonRats : gameState.mice;
    const result = gameState.hero.triggerAttack(targets, gameState.bossRat);
    if (!result) return;

    const { target, damage } = result;

    if (target === gameState.bossRat) {
      // Boss hit
      gameState.bossRat.hp -= damage;
      gameState.hero.gainXP(5, gameState.floatingTexts);
      this.particleSys.spawnHitParticles(target.x, target.y);
      this.floatTextSys.add(`-${Math.round(damage)}`, target.x, target.y - 20, 1, '#ff4444');
      if (gameState.bossRat.hp <= 0) {
        gameState.bossRat.hp = 0;
        this._defeatBoss();
      }
    } else {
      // Target is a mouse/skeleton rat
      if (isLevel2 && target.takeDamage) {
        const dead = target.takeDamage(damage);
        this.particleSys.spawnHitParticles(target.x, target.y);
        if (dead) {
          gameState.hero.catches++;
          gameState.totalCaught++;
          gameState.hero.gainXP(8, gameState.floatingTexts);
          this.particleSys.spawnCatchParticles(target.x, target.y);
          this._updateScoreboard();
          this._updateHUD();
          if (this._shouldTriggerBoss()) this._triggerBoss();
        }
      } else {
        target.alive = false;
        gameState.hero.catches++;
        gameState.totalCaught++;
        gameState.hero.gainXP(5, gameState.floatingTexts);
        this.particleSys.spawnCatchParticles(target.x, target.y);
        this._updateScoreboard();
        this._updateHUD();
        if (this._shouldTriggerBoss()) this._triggerBoss();
      }
    }
  }

  _checkCatBossHit(cat, dist) {
    if (dist < 35 && Math.random() < 0.03 * (cat.stats.hunting / 5)) {
      const dmg = cat.stats.hunting * 0.5 + cat.stats.speed * 0.2 + cat.level;
      gameState.bossRat.hp -= dmg;
      cat.gainXP(3, gameState.floatingTexts);
      this.particleSys.spawnHitParticles(gameState.bossRat.x, gameState.bossRat.y);
      if (gameState.bossRat.hp <= 0) {
        gameState.bossRat.hp = 0;
        this._defeatBoss();
      }
    }
  }

  _checkHeroBossHit(dist) {
    const hero = gameState.hero;
    if (dist < 38 && Math.random() < 0.035 * (hero.stats.hunting / 5)) {
      const dmg = hero.stats.hunting * 0.6 + hero.stats.speed * 0.25 + hero.level;
      gameState.bossRat.hp -= dmg;
      hero.gainXP(4, gameState.floatingTexts);
      this.particleSys.spawnHitParticles(gameState.bossRat.x, gameState.bossRat.y);
      if (gameState.bossRat.hp <= 0) {
        gameState.bossRat.hp = 0;
        this._defeatBoss();
      }
    }
  }

  _handleCatCatch(cat, result, isLevel2) {
    if (isLevel2) {
      // Skeleton rats take multiple hits
      const catchChance = cat.stats.hunting * 0.06 + cat.stats.agility * 0.04;
      if (Math.random() < catchChance) {
        const target = result.closestMouse || result.closestTarget;
        if (target && target.takeDamage) {
          const dead = target.takeDamage(1);
          this.particleSys.spawnHitParticles(target.x, target.y);
          if (dead) {
            cat.catches++;
            gameState.totalCaught++;
            cat.gainXP(8, gameState.floatingTexts);
            this.particleSys.spawnCatchParticles(target.x, target.y);
            this._updateScoreboard();
            this._updateHUD();
            if (this._shouldTriggerBoss()) this._triggerBoss();
          }
        }
      }
    } else {
      const catchChance = cat.stats.hunting * 0.08 + cat.stats.agility * 0.05;
      if (Math.random() < catchChance) {
        result.closestMouse.alive = false;
        cat.catches++;
        gameState.totalCaught++;
        cat.gainXP(5, gameState.floatingTexts);
        this.particleSys.spawnCatchParticles(result.closestMouse.x, result.closestMouse.y);
        this._updateScoreboard();
        this._updateHUD();
        if (this._shouldTriggerBoss()) this._triggerBoss();
      }
    }
  }

  _handleHeroCatch(result, isLevel2) {
    const hero = gameState.hero;
    const target = result.closestTarget;
    const catchChance = hero.stats.hunting * 0.07 + hero.stats.agility * 0.04;
    if (Math.random() < catchChance) {
      if (isLevel2 && target.takeDamage) {
        const dead = target.takeDamage(1);
        this.particleSys.spawnHitParticles(target.x, target.y);
        if (dead) {
          hero.catches++;
          gameState.totalCaught++;
          hero.gainXP(8, gameState.floatingTexts);
          this.particleSys.spawnCatchParticles(target.x, target.y);
          this._updateScoreboard();
          this._updateHUD();
          if (this._shouldTriggerBoss()) this._triggerBoss();
        }
      } else {
        target.alive = false;
        hero.catches++;
        gameState.totalCaught++;
        hero.gainXP(5, gameState.floatingTexts);
        this.particleSys.spawnCatchParticles(target.x, target.y);
        this._updateScoreboard();
        this._updateHUD();
        if (this._shouldTriggerBoss()) this._triggerBoss();
      }
    }
  }

  _handleParrotPeck(action, isLevel2) {
    const parrot = gameState.parrot;
    const { target, damage } = action;

    if (target === gameState.bossRat) {
      gameState.bossRat.hp -= damage;
      parrot.gainXP(3, gameState.floatingTexts);
      this.particleSys.spawnHitParticles(target.x, target.y);
      if (gameState.bossRat.hp <= 0) {
        gameState.bossRat.hp = 0;
        this._defeatBoss();
      }
    } else if (isLevel2 && target.takeDamage) {
      const dead = target.takeDamage(damage);
      this.particleSys.spawnHitParticles(target.x, target.y);
      if (dead) {
        parrot.catches++;
        gameState.totalCaught++;
        parrot.gainXP(6, gameState.floatingTexts);
        this.particleSys.spawnCatchParticles(target.x, target.y);
        this._updateScoreboard();
        this._updateHUD();
        if (this._shouldTriggerBoss()) this._triggerBoss();
      }
    } else if (target.alive !== undefined) {
      target.alive = false;
      parrot.catches++;
      gameState.totalCaught++;
      parrot.gainXP(4, gameState.floatingTexts);
      this.particleSys.spawnCatchParticles(target.x, target.y);
      this._updateScoreboard();
      this._updateHUD();
      if (this._shouldTriggerBoss()) this._triggerBoss();
    }
  }

  _handleBossActions(actions) {
    if (!actions) return;
    if (!Array.isArray(actions)) actions = [actions];

    for (const action of actions) {
      if (action.type === 'fireTrail') {
        this.particleSys.spawnHitParticles(action.x, action.y);
      } else if (action.type === 'spawnMinion') {
        this.spawnSys.spawnZombieMinion(action.x, action.y);
      } else if (action.type === 'wizardTeleport') {
        if (gameState.cats.length > 0) {
          const lowestCat = [...gameState.cats].sort((a, b) =>
            (a.stats.speed + a.stats.agility + a.stats.hunting + a.stats.stealth) -
            (b.stats.speed + b.stats.agility + b.stats.hunting + b.stats.stealth)
          )[0];
          this.floatTextSys.add('TELEPORTED TO MOON!', lowestCat.x, lowestCat.y, 3, '#f44');
          gameState.bossRat.startWizardTeleport(lowestCat);
        }
      } else if (action.type === 'wizardReturn') {
        const cat = action.cat;
        cat.x = action.oldX;
        cat.stats.speed += 3;
        cat.stats.hunting += 3;
        this.floatTextSys.add('MOON POWER AURA!', cat.x, cat.y, 3, '#0ff');
        this.particleSys.spawnCatchParticles(cat.x, cat.y);
      }
    }
  }

  _handleGigaDogAction(action, isLevel2) {
    if (!action) return;
    if (action.type === 'expired') {
      this.floatTextSys.add('Giga Dog departed!', gameState.gigaDog?.x || 0, gameState.gigaDog?.y || 0, 2, '#aaa');
      gameState.gigaDog = null;
      return;
    }
    if (action.type === 'hitBoss') {
      this.particleSys.spawnHitParticles(action.target.x, action.target.y);
      if (action.target.hp <= 0) {
        action.target.hp = 0;
        this._defeatBoss();
      }
    } else if (action.type === 'hitMinion') {
      this.particleSys.spawnHitParticles(action.target.x, action.target.y);
      if (action.killed) this.particleSys.spawnCatchParticles(action.target.x, action.target.y);
    } else if (action.type === 'killedMouse') {
      if (isLevel2 && action.target.takeDamage) {
        const dead = action.target.takeDamage(10);
        this.particleSys.spawnHitParticles(action.target.x, action.target.y);
        if (dead) {
          this._creditRandomCat();
          this.particleSys.spawnCatchParticles(action.target.x, action.target.y);
        }
      } else {
        this._creditRandomCat();
        this.particleSys.spawnCatchParticles(action.target.x, action.target.y);
      }
    }
  }

  _creditRandomCat() {
    if (gameState.cats.length > 0) {
      const cat = gameState.cats[Math.floor(Math.random() * gameState.cats.length)];
      cat.catches++;
      gameState.totalCaught++;
      cat.gainXP(5, gameState.floatingTexts);
      this._updateScoreboard();
      this._updateHUD();
      if (this._shouldTriggerBoss()) this._triggerBoss();
    }
  }

  _shouldTriggerBoss() {
    if (gameState.currentLevel === 2) {
      return gameState.phase === GAME_PHASES.HUNT && gameState.totalCaught >= SKELETON_RAT_GOAL;
    }
    const currentGoal = MICE_GOAL[gameState.currentBossIndex];
    return gameState.phase === GAME_PHASES.HUNT && gameState.totalCaught >= currentGoal;
  }

  _triggerBoss() {
    const isLevel2 = gameState.currentLevel === 2;

    if (isLevel2) {
      this._triggerLevel2Boss();
      return;
    }

    if (gameState.currentBossIndex >= BOSS_DEFS.length) return;
    const def = BOSS_DEFS[gameState.currentBossIndex];

    gameState.phase = GAME_PHASES.BOSS;
    const overlay = document.getElementById('boss-overlay');
    document.getElementById('boss-overlay-title').textContent = `\u26A0\uFE0F ${def.name.toUpperCase()} APPEARS! \u26A0\uFE0F`;
    overlay.classList.remove('hidden');
    document.getElementById('boss-warning').classList.remove('hidden');
    document.getElementById('boss-warning').textContent = `\u{1F6A8} ${def.name}! \u{1F6A8}`;
    document.getElementById('add-mouse-btn').style.display = 'none';
    document.getElementById('add-5-mice-btn').style.display = 'none';

    const maxHp = BOSS_HP_PER_CAT[gameState.currentBossIndex] * gameState.cats.length;
    gameState.bossRat = new Boss({
      defIndex: gameState.currentBossIndex,
      name: def.name,
      color: def.color,
      maxHp,
      x: this.app.screen.width / 2,
      y: this.app.screen.height / 3
    });

    setTimeout(() => overlay.classList.add('hidden'), 2500);
  }

  _triggerLevel2Boss() {
    const def = LEVEL_2_BOSS_DEF;

    gameState.phase = GAME_PHASES.BOSS;
    const overlay = document.getElementById('boss-overlay');
    document.getElementById('boss-overlay-title').textContent = `\u{1F480} ${def.name.toUpperCase()} RISES! \u{1F480}`;
    overlay.classList.remove('hidden');
    document.getElementById('boss-warning').classList.remove('hidden');
    document.getElementById('boss-warning').textContent = `\u{1F480} ${def.name}! \u{1F480}`;
    document.getElementById('add-mouse-btn').style.display = 'none';
    document.getElementById('add-5-mice-btn').style.display = 'none';

    const allyCount = gameState.cats.length + (gameState.hero ? 1 : 0);
    const maxHp = def.hpPerAlly * allyCount;
    gameState.bossRat = new Boss({
      defIndex: 5,
      name: def.name,
      color: def.color,
      maxHp,
      x: this.app.screen.width / 2,
      y: this.app.screen.height / 3
    });

    this._lordSummonTimer = def.summonInterval;

    setTimeout(() => overlay.classList.add('hidden'), 2500);
  }

  _defeatBoss() {
    const isLevel2 = gameState.currentLevel === 2;

    if (isLevel2) {
      // Defeated Lord of the Rat Dead — Victory!
      const def = LEVEL_2_BOSS_DEF;
      gameState.cats.forEach(c => c.gainXP(150, gameState.floatingTexts));
      if (gameState.hero) gameState.hero.gainXP(150, gameState.floatingTexts);
      if (gameState.parrot) gameState.parrot.gainXP(100, gameState.floatingTexts);

      gameState.loot.push(def.loot);
      this._renderInventoryHUD();

      for (let i = 0; i < 40; i++) this.particleSys.spawnCatchParticles(gameState.bossRat.x, gameState.bossRat.y);

      gameState.bossRat = null;
      gameState.skeletonRats = [];
      gameState.zombieMinions = [];
      gameState.kittens = [];
      document.getElementById('boss-warning').classList.add('hidden');

      gameState.phase = GAME_PHASES.VICTORY;
      setTimeout(() => this.sceneManager.switchTo('victory'), 1500);
      return;
    }

    const def = BOSS_DEFS[gameState.currentBossIndex];
    const xpReward = 50 * (gameState.currentBossIndex + 1);
    gameState.cats.forEach(c => c.gainXP(xpReward, gameState.floatingTexts));
    if (gameState.hero) gameState.hero.gainXP(xpReward, gameState.floatingTexts);
    if (gameState.parrot) gameState.parrot.gainXP(Math.floor(xpReward * 0.7), gameState.floatingTexts);

    // Drop loot
    gameState.loot.push(def.loot);
    this._renderInventoryHUD();

    // Confetti explosion
    for (let i = 0; i < 30; i++) this.particleSys.spawnCatchParticles(gameState.bossRat.x, gameState.bossRat.y);

    gameState.currentBossIndex++;
    gameState.bossRat = null;
    gameState.zombieMinions = [];
    gameState.kittens = [];

    gameState.mice.forEach(m => m.alive = false);
    gameState.totalCaught = 0;

    document.getElementById('boss-warning').classList.add('hidden');
    document.getElementById('add-mouse-btn').style.display = 'block';
    document.getElementById('add-5-mice-btn').style.display = 'block';
    this._updateHUD();

    if (gameState.currentBossIndex >= BOSS_DEFS.length) {
      // Blood Wolf defeated — transition to Level 2 via pirate ship
      gameState.currentLevel = 2;
      gameState.phase = GAME_PHASES.SHIP_TRANSITION;
      setTimeout(() => this.sceneManager.switchTo('ship'), 1500);
    } else {
      gameState.phase = GAME_PHASES.HUNT;
    }
  }

  _updateScoreboard() {
    const scores = document.getElementById('scores');
    const allEntities = [...gameState.cats];

    let html = '';

    // Sort cats by catches
    const sorted = [...gameState.cats].sort((a, b) => b.catches - a.catches);
    html += sorted.map(cat => {
      const icon = cat.color === 'white' ? '\u2B1C' : '\u{1F7E7}';
      const xpPct = (cat.xp / cat.maxXp) * 100;
      const gearHtml = cat.gear.map(g => `<div class="equipped-gear">\u2694\uFE0F ${escapeHtml(g.name)}</div>`).join('');
      return `<div class="score-entry" style="flex-direction: column; align-items: stretch; gap: 0.2rem;">
        <div style="display: flex; justify-content: space-between;">
          <span class="score-name">${icon} ${escapeHtml(cat.name)} (Lv.${cat.level})</span>
          <span class="score-count">${cat.catches} \u{1F42D}</span>
        </div>
        <div class="cat-level-info">
          <span>XP</span>
          <div class="xp-bar"><div class="xp-fill" style="width: ${xpPct}%"></div></div>
        </div>
        ${gearHtml}
      </div>`;
    }).join('');

    // Hero entry
    if (gameState.hero) {
      const h = gameState.hero;
      const xpPct = (h.xp / h.maxXp) * 100;
      const gearHtml = h.gear.map(g => `<div class="equipped-gear">\u2694\uFE0F ${escapeHtml(g.name)}</div>`).join('');
      html += `<div class="score-entry" style="flex-direction: column; align-items: stretch; gap: 0.2rem; border-left: 2px solid #50c878;">
        <div style="display: flex; justify-content: space-between;">
          <span class="score-name">\u{1F5E1}\uFE0F ${escapeHtml(h.name)} (Lv.${h.level})</span>
          <span class="score-count">${h.catches} \u{1F42D}</span>
        </div>
        <div class="cat-level-info">
          <span>XP</span>
          <div class="xp-bar"><div class="xp-fill" style="width: ${xpPct}%; background: linear-gradient(90deg, #50c878, #88ffaa);"></div></div>
        </div>
        ${gearHtml}
      </div>`;
    }

    // Parrot entry
    if (gameState.parrot) {
      const p = gameState.parrot;
      const xpPct = (p.xp / p.maxXp) * 100;
      html += `<div class="score-entry" style="flex-direction: column; align-items: stretch; gap: 0.2rem; border-left: 2px solid ${p.color};">
        <div style="display: flex; justify-content: space-between;">
          <span class="score-name">\u{1F99C} ${escapeHtml(p.name)} (Lv.${p.level})</span>
          <span class="score-count">${p.catches} \u{1F42D}</span>
        </div>
        <div class="cat-level-info">
          <span>XP</span>
          <div class="xp-bar"><div class="xp-fill" style="width: ${xpPct}%; background: linear-gradient(90deg, ${p.color}, #ffdd88);"></div></div>
        </div>
      </div>`;
    }

    scores.innerHTML = html;
  }

  _updateHUD() {
    const isLevel2 = gameState.currentLevel === 2;
    if (isLevel2) {
      const aliveRats = gameState.skeletonRats.filter(r => r.alive).length;
      document.getElementById('mice-left').textContent = aliveRats;
      document.getElementById('total-caught-count').textContent = gameState.totalCaught;
      const toBoss = Math.max(0, SKELETON_RAT_GOAL - gameState.totalCaught);
      document.getElementById('mice-until-boss').textContent = toBoss;
    } else {
      const aliveMice = gameState.mice.filter(m => m.alive).length;
      document.getElementById('mice-left').textContent = aliveMice;
      document.getElementById('total-caught-count').textContent = gameState.totalCaught;
      const toBoss = Math.max(0, (MICE_GOAL[gameState.currentBossIndex] || 0) - gameState.totalCaught);
      document.getElementById('mice-until-boss').textContent = toBoss;
    }
  }

  _updateGigaDogHUD() {
    const el = document.getElementById('giga-dog-hud');
    if (!el) return;
    if (gameState.gigaDogUsed) {
      el.innerHTML = '<span class="giga-key">SPACE</span> Giga Dog Summoned';
      el.classList.add('used');
    }
  }

  _renderInventoryHUD() {
    const list = document.getElementById('hud-loot-list');
    list.innerHTML = gameState.loot.map((item, idx) => `
      <div class="loot-item" data-loot-index="${idx}">
        <span class="loot-name">${item.icon} ${escapeHtml(item.name)}</span>
        <span class="loot-stats">${this._formatStats(item.stats)}</span>
      </div>
    `).join('');

    if (gameState.loot.length === 0) {
      list.innerHTML = '<div style="color: #aaa; font-style: italic; font-size: 0.8rem;">Empty</div>';
    }

    // Delegated click handler for loot items
    list.onclick = (e) => {
      const lootItem = e.target.closest('.loot-item');
      if (lootItem) {
        const idx = parseInt(lootItem.dataset.lootIndex, 10);
        this._showEquipPicker(idx);
      }
    };
  }

  _formatStats(stats) {
    const s = [];
    if (stats.speed) s.push(`+${stats.speed} SPD`);
    if (stats.agility) s.push(`+${stats.agility} AGI`);
    if (stats.hunting) s.push(`+${stats.hunting} HNT`);
    if (stats.stealth) s.push(`+${stats.stealth} STL`);
    return s.join(' | ');
  }

  _showEquipPicker(lootIndex) {
    const existing = document.getElementById('equip-picker');
    if (existing) existing.remove();

    const item = gameState.loot[lootIndex];
    const picker = document.createElement('div');
    picker.id = 'equip-picker';

    // Build picker entries for cats + hero
    let entriesHtml = gameState.cats.map((cat, catIdx) => {
      const icon = cat.color === 'white' ? '\u2B1C' : '\u{1F7E7}';
      return `<div class="equip-picker-cat" data-cat-index="${catIdx}" data-type="cat">
        ${icon} ${escapeHtml(cat.name)} <span class="equip-picker-level">Lv.${cat.level}</span>
      </div>`;
    }).join('');

    if (gameState.hero) {
      entriesHtml += `<div class="equip-picker-cat" data-type="hero">
        \u{1F5E1}\uFE0F ${escapeHtml(gameState.hero.name)} <span class="equip-picker-level">Lv.${gameState.hero.level}</span>
      </div>`;
    }

    picker.innerHTML = `
      <div class="equip-picker-header">
        <span>Equip ${item.icon} ${escapeHtml(item.name)} to:</span>
        <button class="equip-picker-close">&times;</button>
      </div>
      ${entriesHtml}
    `;

    // Event delegation
    picker.addEventListener('click', (e) => {
      if (e.target.closest('.equip-picker-close')) {
        picker.remove();
        return;
      }
      const catEl = e.target.closest('.equip-picker-cat');
      if (catEl) {
        if (catEl.dataset.type === 'hero') {
          this._equipLootToHero(lootIndex);
        } else {
          const catIdx = parseInt(catEl.dataset.catIndex, 10);
          this._equipLootToCat(lootIndex, catIdx);
        }
      }
    });

    document.getElementById('inventory-hud').appendChild(picker);
  }

  _equipLootToCat(lootIndex, catIndex) {
    const item = gameState.loot[lootIndex];
    const cat = gameState.cats[catIndex];
    gameState.loot.splice(lootIndex, 1);

    cat.equipItem(item);
    this.floatTextSys.add(`${cat.name} equipped ${item.name}!`, cat.x, cat.y - 30, 2, '#ff6bac');

    const picker = document.getElementById('equip-picker');
    if (picker) picker.remove();

    this._renderInventoryHUD();
    this._updateScoreboard();
  }

  _equipLootToHero(lootIndex) {
    const item = gameState.loot[lootIndex];
    const hero = gameState.hero;
    gameState.loot.splice(lootIndex, 1);

    hero.equipItem(item);
    this.floatTextSys.add(`${hero.name} equipped ${item.name}!`, hero.x, hero.y - 30, 2, '#50c878');

    const picker = document.getElementById('equip-picker');
    if (picker) picker.remove();

    this._renderInventoryHUD();
    this._updateScoreboard();
  }

  exit() {
    this._gameScreen.classList.remove('active');
  }
}
