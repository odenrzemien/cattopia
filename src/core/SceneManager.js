export default class SceneManager {
  constructor(app) {
    this.app = app;
    this.scenes = {};
    this.currentScene = null;
    this.currentSceneName = null;
  }

  register(name, scene) {
    this.scenes[name] = scene;
  }

  switchTo(name, data) {
    if (this.currentScene) {
      this.currentScene.exit();
      if (this.currentScene.container) {
        this.app.stage.removeChild(this.currentScene.container);
      }
    }

    this.currentScene = this.scenes[name];
    this.currentSceneName = name;

    if (this.currentScene) {
      if (this.currentScene.container) {
        this.app.stage.addChild(this.currentScene.container);
      }
      this.currentScene.enter(data);
    }
  }

  update() {
    if (this.currentScene && this.currentScene.update) {
      this.currentScene.update();
    }
  }

  render() {
    if (this.currentScene && this.currentScene.render) {
      this.currentScene.render();
    }
  }
}
