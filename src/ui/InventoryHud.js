import { gameState } from '../state/GameState.js';
import { eventBus } from '../core/EventBus.js';
import { escapeHtml } from '../utils/html.js';

export default class InventoryHud {
  constructor() {
    this._list = document.getElementById('hud-loot-list');
    this._inventoryHud = document.getElementById('inventory-hud');

    // Delegated click handler
    this._list.addEventListener('click', (e) => {
      const lootItem = e.target.closest('.loot-item');
      if (lootItem) {
        const idx = parseInt(lootItem.dataset.lootIndex, 10);
        this.showEquipPicker(idx);
      }
    });
  }

  render() {
    this._list.innerHTML = gameState.loot.map((item, idx) => `
      <div class="loot-item" data-loot-index="${idx}">
        <span class="loot-name">${item.icon} ${escapeHtml(item.name)}</span>
        <span class="loot-stats">${this._formatStats(item.stats)}</span>
      </div>
    `).join('');

    if (gameState.loot.length === 0) {
      this._list.innerHTML = '<div style="color: #aaa; font-style: italic; font-size: 0.8rem;">Empty</div>';
    }
  }

  showEquipPicker(lootIndex) {
    const existing = document.getElementById('equip-picker');
    if (existing) existing.remove();

    const item = gameState.loot[lootIndex];
    const picker = document.createElement('div');
    picker.id = 'equip-picker';
    picker.innerHTML = `
      <div class="equip-picker-header">
        <span>Equip ${item.icon} ${escapeHtml(item.name)} to:</span>
        <button class="equip-picker-close">&times;</button>
      </div>
      ${gameState.cats.map((cat, catIdx) => {
        const icon = cat.color === 'white' ? '\u2B1C' : '\u{1F7E7}';
        return `<div class="equip-picker-cat" data-cat-index="${catIdx}">
          ${icon} ${escapeHtml(cat.name)} <span class="equip-picker-level">Lv.${cat.level}</span>
        </div>`;
      }).join('')}
    `;

    picker.addEventListener('click', (e) => {
      if (e.target.closest('.equip-picker-close')) {
        picker.remove();
        return;
      }
      const catEl = e.target.closest('.equip-picker-cat');
      if (catEl) {
        const catIdx = parseInt(catEl.dataset.catIndex, 10);
        eventBus.emit('equipLoot', { lootIndex, catIndex: catIdx });
        picker.remove();
      }
    });

    this._inventoryHud.appendChild(picker);
  }

  _formatStats(stats) {
    const s = [];
    if (stats.speed) s.push(`+${stats.speed} SPD`);
    if (stats.agility) s.push(`+${stats.agility} AGI`);
    if (stats.hunting) s.push(`+${stats.hunting} HNT`);
    if (stats.stealth) s.push(`+${stats.stealth} STL`);
    return s.join(' | ');
  }
}
