import { Application } from 'pixi.js';
import GameLoop from './core/GameLoop.js';
import SceneManager from './core/SceneManager.js';
import IntroScene from './scenes/IntroScene.js';
import CreatorScene from './scenes/CreatorScene.js';
import GameScene from './scenes/GameScene.js';
import VictoryScene from './scenes/VictoryScene.js';
import PirateShipScene from './scenes/PirateShipScene.js';

async function boot() {
  const app = new Application();
  await app.init({
    resizeTo: window,
    background: '#0a0a2e',
    antialias: true,
    autoDensity: true,
    resolution: window.devicePixelRatio || 1
  });

  // Replace canvas elements: insert PixiJS canvas as the game's single canvas
  const appEl = document.getElementById('app');
  app.canvas.style.position = 'fixed';
  app.canvas.style.top = '0';
  app.canvas.style.left = '0';
  app.canvas.style.width = '100%';
  app.canvas.style.height = '100%';
  app.canvas.style.zIndex = '0';
  appEl.insertBefore(app.canvas, appEl.firstChild);

  // Enable PixiJS event system on the stage
  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;

  // Hide the old canvas elements (they remain in DOM for CSS but aren't used)
  const oldCanvases = ['intro-canvas', 'game-canvas', 'victory-canvas'];
  for (const id of oldCanvases) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }

  // Scene manager
  const sceneManager = new SceneManager(app);

  // Register scenes
  const introScene = new IntroScene(app, sceneManager);
  const creatorScene = new CreatorScene(app, sceneManager);
  const gameScene = new GameScene(app, sceneManager);
  const victoryScene = new VictoryScene(app, sceneManager);
  const pirateShipScene = new PirateShipScene(app, sceneManager);

  sceneManager.register('intro', introScene);
  sceneManager.register('creator', creatorScene);
  sceneManager.register('game', gameScene);
  sceneManager.register('victory', victoryScene);
  sceneManager.register('ship', pirateShipScene);

  // Game loop: fixed-timestep update + render each frame
  const gameLoop = new GameLoop(app);
  gameLoop.onUpdate(() => sceneManager.update());
  gameLoop.start();

  // Render on each frame via ticker
  app.ticker.add(() => sceneManager.render());

  // Start with intro
  sceneManager.switchTo('intro');
}

boot().catch(console.error);
