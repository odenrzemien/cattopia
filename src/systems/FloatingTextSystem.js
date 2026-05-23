export default class FloatingTextSystem {
  constructor(gameState) {
    this.gameState = gameState;
  }

  add(text, x, y, life, color) {
    this.gameState.floatingTexts.push({ text, x, y, life, color });
  }

  update() {
    for (const ft of this.gameState.floatingTexts) {
      ft.y -= 0.5;
      ft.life -= 0.02;
    }
    this.gameState.floatingTexts = this.gameState.floatingTexts.filter(ft => ft.life > 0);
  }
}
