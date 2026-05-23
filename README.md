# 🐱 Cattopia — Epic RPG

A browser-based game built with **PixiJS** and **GSAP** where you create cats, hunt mice to level up, and battle an epic gauntlet of 5 bosses to collect legendary loot!

## Features
- **Cat Creator**: Name your cats and customize their colors. Random stats are generated!
- **Leveling System**: Cats gain XP from hunting mice and fighting bosses. Leveling up permanently increases their Speed, Agility, Hunting, and Stealth!
- **Magical Forest World**: A beautiful pink and blue world that dynamically changes during boss phases.
- **5 Epic Bosses**:
  1. The Rat King 🐀
  2. Skeleton Warrior 💀 (wields a Fire Axe)
  3. Upside-Down Wizard 🧙‍♂️🙃 (teleports cats to the moon!)
  4. Burning Zombie 🧟‍♂️🔥 (leaves a stunning fire trail)
  5. The Blood Wolf 🐺 (triggers the Blood Moon phase)
- **Loot System**: Defeating bosses drops epic gear (like the *Magic Hat* or *Burning Cape*) that you can equip to your MVP cat for massive stat boosts!
- **Giga Dog**: Press SPACE to summon a laser-eyed Giga Dog once per game!

## Tech Stack
- **PixiJS 8** — WebGL/WebGPU rendering
- **GSAP 3** — Smooth UI transitions and animations
- **Vite 6** — Fast dev server and optimized builds
- **ES6 Modules** — Clean entity/renderer/scene architecture

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Production Build

```bash
npm run build
npm run preview
```

### Running with Docker

```bash
docker-compose up -d
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

## Have Fun!
Try to beat the Blood Wolf! 🐺🌕
