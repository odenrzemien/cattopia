import { MICE_GOAL } from '../constants.js';
import { gameState } from '../state/GameState.js';
import { escapeHtml } from '../utils/html.js';

export default class HudManager {
  constructor() {
    this._miceLeft = document.getElementById('mice-left');
    this._totalCaught = document.getElementById('total-caught-count');
    this._miceUntilBoss = document.getElementById('mice-until-boss');
    this._scores = document.getElementById('scores');
  }

  updateHUD() {
    const aliveMice = gameState.mice.filter(m => m.alive).length;
    this._miceLeft.textContent = aliveMice;
    this._totalCaught.textContent = gameState.totalCaught;
    const toBoss = Math.max(0, (MICE_GOAL[gameState.currentBossIndex] || 0) - gameState.totalCaught);
    this._miceUntilBoss.textContent = toBoss;
  }

  updateScoreboard() {
    const sorted = [...gameState.cats].sort((a, b) => b.catches - a.catches);
    this._scores.innerHTML = sorted.map(cat => {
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
  }
}
