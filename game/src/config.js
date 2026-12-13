// Duskwater content tables: species, spots, baits, upgrades and quests.
// Every name, fish and price here is original to this game.

export const VIEW = { w: 1280, h: 720, waterY: 438 };

export const RARITIES = [
  { id: 'common', label: 'Common', color: '#b8c7d9', glow: 'rgba(184,199,217,.35)' },
  { id: 'rare', label: 'Rare', color: '#4fc3f7', glow: 'rgba(79,195,247,.45)' },
  { id: 'epic', label: 'Epic', color: '#c792ff', glow: 'rgba(199,146,255,.5)' },
  { id: 'legendary', label: 'Legendary', color: '#ffd54f', glow: 'rgba(255,213,79,.6)' },
];

// pattern: how the fish fights on the reel (steady / darter / heavy / trickster)
// spots: which fishing spots it favours; phase: dusk / night / dawn / any
export const SPECIES = [
  { id: 'ember-perch', name: 'Ember Perch', rarity: 0, minKg: .2, maxKg: 1.1, coins: 6, pattern: 'steady', spots: [0, 1], phase: 'any', body: '#e8873a', fin: '#b85c1e', belly: '#ffd9a0', stripes: 4 },
  { id: 'reed-dace', name: 'Reed Dace', rarity: 0, minKg: .1, maxKg: .7, coins: 4, pattern: 'darter', spots: [0], phase: 'dusk', body: '#9db86a', fin: '#6d8a42', belly: '#eef3c8', stripes: 0 },
  { id: 'slate-bream', name: 'Slate Bream', rarity: 0, minKg: .5, maxKg: 2.2, coins: 9, pattern: 'heavy', spots: [1, 2], phase: 'any', body: '#7d8aa5', fin: '#4d5a73', belly: '#d7deeb', stripes: 0 },
  { id: 'copper-koi', name: 'Copper Koi', rarity: 1, minKg: .8, maxKg: 3.4, coins: 22, pattern: 'steady', spots: [0, 1], phase: 'dusk', body: '#d96f32', fin: '#a34a1c', belly: '#ffe3c2', stripes: 0, spotsMark: '#fff3e0' },
  { id: 'violet-tetra', name: 'Violet Tetra', rarity: 1, minKg: .1, maxKg: .5, coins: 18, pattern: 'darter', spots: [0, 2], phase: 'night', body: '#8e6fd8', fin: '#5f43a8', belly: '#e6dcff', stripes: 2 },
  { id: 'jetty-pike', name: 'Jetty Pike', rarity: 1, minKg: 1.2, maxKg: 4.6, coins: 28, pattern: 'trickster', spots: [1], phase: 'any', body: '#5f7d5a', fin: '#3c5539', belly: '#e8efc9', stripes: 0, spotsMark: '#cfe0a8', long: true },
  { id: 'moon-eel', name: 'Moon Eel', rarity: 2, minKg: .9, maxKg: 3.8, coins: 55, pattern: 'trickster', spots: [2], phase: 'night', body: '#b9c4de', fin: '#7d8fb5', belly: '#f2f5ff', stripes: 0, eel: true },
  { id: 'sunset-trout', name: 'Sunset Trout', rarity: 2, minKg: .7, maxKg: 3.0, coins: 48, pattern: 'darter', spots: [0, 1], phase: 'dawn', body: '#e56b8c', fin: '#b03a5e', belly: '#ffe0e8', stripes: 0, spotsMark: '#7a2b47' },
  { id: 'gilded-carp', name: 'Gilded Carp', rarity: 2, minKg: 2.0, maxKg: 7.5, coins: 70, pattern: 'heavy', spots: [1, 2], phase: 'dusk', body: '#d9a441', fin: '#a87820', belly: '#ffedb8', stripes: 0, scales: true },
  { id: 'starfall-sturgeon', name: 'Starfall Sturgeon', rarity: 3, minKg: 4.5, maxKg: 14.0, coins: 160, pattern: 'heavy', spots: [2], phase: 'night', body: '#4a5a8a', fin: '#2c3860', belly: '#c9d4f5', stripes: 0, spotsMark: '#ffe9a8', long: true },
  { id: 'dawn-phoenix-fish', name: 'Dawn Phoenix Fish', rarity: 3, minKg: 1.5, maxKg: 5.5, coins: 150, pattern: 'trickster', spots: [0, 2], phase: 'dawn', body: '#f2782e', fin: '#c22e4a', belly: '#fff0c9', stripes: 3 },
  { id: 'old-duskwater', name: 'Old Duskwater', rarity: 3, minKg: 6.0, maxKg: 18.0, coins: 220, pattern: 'heavy', spots: [1, 2], phase: 'any', body: '#37505e', fin: '#1f333f', belly: '#b8d4d9', stripes: 0, whiskers: true },
];

export const SPOTS = [
  { id: 'reed-shallows', name: 'Reed Shallows', note: 'Small, quick fish among the reeds', depth: 'Shallow', luck: 0 },
  { id: 'sunken-jetty', name: 'Sunken Jetty', note: 'Pike and carp haunt the old posts', depth: 'Medium', luck: 1 },
  { id: 'moonlit-deep', name: 'Moonlit Deep', note: 'Slow water, heavy and strange fish', depth: 'Deep', luck: 2 },
];

export const BAITS = [
  { id: 'worm', name: 'Dusk Worm', note: 'Reliable for everything', luck: 0, price: 0 },
  { id: 'lure', name: 'Ember Lure', note: 'Flashy — draws Rare fish', luck: 2, price: 0 },
  { id: 'gold', name: 'Gilded Grub', note: 'Costs 8 coins a cast, tempts legends', luck: 5, price: 8 },
];

export const UPGRADES = [
  { id: 'rod', name: 'Rod', tiers: ['Bamboo Rod', 'Cedar Rod', 'Moonwood Rod', 'Starfall Rod'], costs: [0, 60, 160, 380], note: 'Wider green tension zone' },
  { id: 'reel', name: 'Reel', tiers: ['Hand Reel', 'Brass Reel', 'River Reel', 'Comet Reel'], costs: [0, 50, 140, 330], note: 'Reels fish in faster' },
  { id: 'line', name: 'Line', tiers: ['Hemp Line', 'Silk Line', 'Silver Line', 'Dragon Line'], costs: [0, 45, 130, 300], note: 'Survives red tension longer' },
];

export const PHASES = [
  { id: 'dusk', label: 'Dusk', sky: ['#2b1b4d', '#7a2e5e', '#e86a4a', '#ffb36b'], sun: '#ffd9a0', water: ['#7a3b5e', '#2e2a5e', '#141b3d'], sunX: .72, sunY: .52, stars: .15 },
  { id: 'night', label: 'Night', sky: ['#05081f', '#101736', '#26356e', '#3d4a8a'], sun: '#eef2ff', water: ['#26356e', '#141b3d', '#070b24'], sunX: .78, sunY: .3, stars: 1 },
  { id: 'dawn', label: 'Dawn', sky: ['#2e2a5e', '#8a4a7a', '#f28a6b', '#ffd9a0'], sun: '#fff0c9', water: ['#8a4a6b', '#33306b', '#171b40'], sunX: .24, sunY: .5, stars: .05 },
];

export const QUEST_POOL = [
  { id: 'rare3', text: 'Catch 3 Rare or better fish', goal: 3, kind: 'rare', reward: 40 },
  { id: 'kg10', text: 'Land 10 kg of fish today', goal: 10, kind: 'kg', reward: 35 },
  { id: 'five', text: 'Catch 5 fish today', goal: 5, kind: 'count', reward: 30 },
  { id: 'big2', text: 'Catch a fish over 2 kg', goal: 1, kind: 'big', reward: 45 },
  { id: 'spots', text: 'Catch fish at 2 different spots', goal: 2, kind: 'spots', reward: 40 },
  { id: 'epic1', text: 'Catch an Epic or Legendary fish', goal: 1, kind: 'epic', reward: 80 },
];

export const CASTS_PER_DAY = 12;
