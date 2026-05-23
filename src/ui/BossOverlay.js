import gsap from 'gsap';

export default class BossOverlay {
  constructor() {
    this._overlay = document.getElementById('boss-overlay');
    this._title = document.getElementById('boss-overlay-title');
    this._warning = document.getElementById('boss-warning');
  }

  show(bossName) {
    this._title.textContent = `\u26A0\uFE0F ${bossName.toUpperCase()} APPEARS! \u26A0\uFE0F`;
    this._overlay.classList.remove('hidden');
    this._warning.classList.remove('hidden');
    this._warning.textContent = `\u{1F6A8} ${bossName}! \u{1F6A8}`;

    // GSAP entrance
    gsap.fromTo(this._overlay,
      { opacity: 0 },
      { opacity: 1, duration: 0.3, ease: 'power2.out' }
    );

    // Auto-hide after 2.5s
    gsap.to(this._overlay, {
      opacity: 0,
      duration: 0.5,
      delay: 2,
      onComplete: () => {
        this._overlay.classList.add('hidden');
        this._overlay.style.opacity = '';
      }
    });
  }

  hide() {
    this._overlay.classList.add('hidden');
    this._warning.classList.add('hidden');
  }

  hideWarning() {
    this._warning.classList.add('hidden');
  }
}
