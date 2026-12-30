import { MASTERY_STARS, masteredCount, MiniGameId, PlayerProgress } from './progressTypes';
import { HEART_WORDS, WORD_SETS } from './words';

export type StickerRarity = 'normal' | 'shiny' | 'grand-shiny';

export interface StickerProgress {
  current: number;
  target: number;
  unit?: string;
}

export interface StickerDef {
  id: string;
  name: string;
  unlockLabel: string;
  rarity?: StickerRarity;
  check: (p: PlayerProgress) => boolean;
  getProgress: (p: PlayerProgress) => StickerProgress;
}

const wordsAtStars = (p: PlayerProgress, minStars: number) =>
  Object.values(p.wordsMastered).filter((w) => w.stars >= minStars).length;

const masteredInLevel = (p: PlayerProgress, setId: string) =>
  HEART_WORDS.filter(
    (w) => w.setId === setId && (p.wordsMastered[w.id]?.stars || 0) >= MASTERY_STARS,
  ).length;

const totalWordsInLevel = (setId: string) =>
  HEART_WORDS.filter((w) => w.setId === setId).length;

const masteredBuiltInCount = (p: PlayerProgress) =>
  HEART_WORDS.filter((w) => (p.wordsMastered[w.id]?.stars || 0) >= MASTERY_STARS).length;

const roundsSticker = (id: string, name: string, target: number): StickerDef => ({
  id,
  name,
  unlockLabel: target === 1 ? 'Finish 1 full round' : `Finish ${target} full rounds`,
  check: (p) => p.roundsCompleted >= target,
  getProgress: (p) => ({
    current: p.roundsCompleted,
    target,
    unit: target === 1 ? 'round' : 'rounds',
  }),
});

const checksSticker = (id: string, name: string, target: number): StickerDef => ({
  id,
  name,
  unlockLabel: `Finish ${target} word checks`,
  check: (p) => p.quickChecksCompleted >= target,
  getProgress: (p) => ({ current: p.quickChecksCompleted, target, unit: 'checks' }),
});

const starsSticker = (id: string, name: string, target: number): StickerDef => ({
  id,
  name,
  unlockLabel: `Collect ${target} stars`,
  check: (p) => p.totalStars >= target,
  getProgress: (p) => ({ current: p.totalStars, target, unit: 'stars' }),
});

const gameSticker = (
  id: string,
  name: string,
  game: MiniGameId,
  label: string,
  target: number,
): StickerDef => ({
  id,
  name,
  unlockLabel: `Play ${label} ${target} times`,
  check: (p) => (p.gamesPlayed[game] || 0) >= target,
  getProgress: (p) => ({ current: p.gamesPlayed[game] || 0, target, unit: 'plays' }),
});

const streakSticker = (id: string, name: string, target: number): StickerDef => ({
  id,
  name,
  unlockLabel: `Reach a streak of ${target}`,
  check: (p) => p.bestStreak >= target,
  getProgress: (p) => ({ current: p.bestStreak, target, unit: 'streak' }),
});

const masteredSticker = (id: string, name: string, target: number): StickerDef => ({
  id,
  name,
  unlockLabel: `Master ${target} words (5★)`,
  check: (p) => masteredCount(p) >= target,
  getProgress: (p) => ({ current: masteredCount(p), target, unit: 'at 5★' }),
});

const wordStarsMilestoneSticker = (
  id: string,
  name: string,
  minStars: number,
  target: number,
): StickerDef => ({
  id,
  name,
  unlockLabel: `Earn ${minStars}★ on ${target} words`,
  check: (p) => wordsAtStars(p, minStars) >= target,
  getProgress: (p) => ({
    current: wordsAtStars(p, minStars),
    target,
    unit: `at ${minStars}★+`,
  }),
});

const SHINY_LEVEL_STICKERS: StickerDef[] = WORD_SETS.map((set) => ({
  id: `shiny-level-${set.id}`,
  name: `${set.title} Star`,
  unlockLabel: `Get 5★ on every word in ${set.title}`,
  rarity: 'shiny',
  check: (p) => {
    const total = totalWordsInLevel(set.id);
    return total > 0 && masteredInLevel(p, set.id) >= total;
  },
  getProgress: (p) => ({
    current: masteredInLevel(p, set.id),
    target: totalWordsInLevel(set.id),
    unit: 'at 5★',
  }),
}));

const GRAND_SHINY_STICKER: StickerDef = {
  id: 'shiny-all-words',
  name: 'Grand Trail Crown',
  unlockLabel: 'Get 5★ on every word in every level',
  rarity: 'grand-shiny',
  check: (p) => HEART_WORDS.length > 0 && masteredBuiltInCount(p) >= HEART_WORDS.length,
  getProgress: (p) => ({
    current: masteredBuiltInCount(p),
    target: HEART_WORDS.length,
    unit: 'at 5★',
  }),
};

// 56 base stickers + 1 shiny sticker per discovered level + 1 grand shiny sticker for every word.
// Paced so Round 1 earns just 1 sticker, and every sticker is earnable even if a student already knows the words.
export const STICKERS: StickerDef[] = [
  roundsSticker('first-step', 'Trail Acorn', 1),
  checksSticker('word-check-hero', 'Trail Compass', 2),
  wordStarsMilestoneSticker('first-teacher', 'Chalk Heart', 1, 11),
  roundsSticker('apple-basket', 'Orchard Apple', 3),
  starsSticker('stars-15', 'Honey Star', 120),
  gameSticker('bubble-friend', 'Sky Bubble', 'bubble-pop', 'Bubble Pop', 4),
  gameSticker('heart-spotter', 'Felt Heart', 'heart-detective', 'Heart Detective', 5),
  gameSticker('block-builder', 'Maple Block', 'tile-builder', 'Tile Builder', 6),
  gameSticker('bridge-walker', 'Stepping Stone', 'sentence-bridge', 'Sentence Bridge', 7),
  streakSticker('streak-three', 'Warm Lantern', 28),
  checksSticker('tulip-bloom', 'Spring Tulip', 5),
  masteredSticker('feather-quill', 'Owl Feather', 8),
  roundsSticker('clover-luck', 'Meadow Clover', 7),
  wordStarsMilestoneSticker('strawberry-pop', 'Sweet Berry', 1, 20),
  starsSticker('stars-75', 'Berry Pie', 240),
  streakSticker('bee-buzz', 'Clover Bee', 40),
  checksSticker('mushroom-cap', 'Forest Toadstool', 9),
  gameSticker('frog-lily', 'Lily Frog', 'bubble-pop', 'Bubble Pop', 10),
  gameSticker('bluebird-song', 'Bluebird', 'heart-detective', 'Heart Detective', 11),
  gameSticker('drum-beat', 'Trail Drum', 'tile-builder', 'Tile Builder', 12),
  gameSticker('watering-can', 'Garden Can', 'sentence-bridge', 'Sentence Bridge', 13),
  roundsSticker('cozy-mug', 'Berry Teacup', 11),
  starsSticker('whale-splash', 'Paper Whale', 360),
  masteredSticker('master-five', 'Storybook Leaf', 16),
  wordStarsMilestoneSticker('pine-cone', 'Cedar Pinecone', 2, 25),
  streakSticker('streak-six', 'Golden Butterfly', 52),
  starsSticker('rainbow-arc', 'Sunlit Rainbow', 480),
  roundsSticker('rounds-five', 'Scholar Owl', 15),
  checksSticker('stars-35', 'Ribbon Bow', 15),
  gameSticker('ladybug-charm', 'Spotty Ladybug', 'bubble-pop', 'Bubble Pop', 18),
  gameSticker('magnifying-lens', 'Brass Lens', 'heart-detective', 'Heart Detective', 19),
  gameSticker('wooden-train', 'Maple Engine', 'tile-builder', 'Tile Builder', 20),
  gameSticker('wooden-boat', 'River Boat', 'sentence-bridge', 'Sentence Bridge', 21),
  masteredSticker('snail-pal', 'Garden Snail', 20),
  starsSticker('honey-pot', 'Golden Honey Jar', 650),
  wordStarsMilestoneSticker('kite-sky', 'Ribbon Kite', 3, 30),
  streakSticker('paper-plane', 'Folded Flyer', 65),
  roundsSticker('cupcake-treat', 'Honey Muffin', 22),
  masteredSticker('pumpkin-patch', 'Autumn Pumpkin', 26),
  starsSticker('camp-tent', 'Trail Tent', 850),
  roundsSticker('moon-crescent', 'Sleepy Moon', 30),
  masteredSticker('fox-cub', 'Meadow Fox', 32),
  streakSticker('streak-20', 'Comet Spark', 85),
  roundsSticker('music-bell', 'Trail Chime', 40),
  wordStarsMilestoneSticker('turtle-shell', 'Pond Turtle', 4, 35),
  starsSticker('master-twelve', 'Trail Crown', 1100),
  checksSticker('sun-medallion', 'Morning Sun', 35),
  masteredSticker('rocket-star', 'Star Hopper', 38),
  masteredSticker('mountain-peak', 'Trail Peak', 50),
  starsSticker('star-lantern', 'Star Lantern', 1600),
  masteredSticker('word-atlas', 'Trail Atlas', 65),
  wordStarsMilestoneSticker('golden-badge', 'Golden Seal', 3, 75),
  starsSticker('aurora-crest', 'Silver Crest', 2200),
  masteredSticker('legend-gem', 'Diamond Heart', 80),
  wordStarsMilestoneSticker('grand-map', 'World Explorer', 4, 90),
  masteredSticker('trail-crest', 'Sun Crest', 100),
  ...SHINY_LEVEL_STICKERS,
  GRAND_SHINY_STICKER,
];
