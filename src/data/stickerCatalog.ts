import { masteredCount, PlayerProgress } from './progressTypes';

interface StickerDef {
  id: string;
  name: string;
  unlockLabel: string;
  check: (p: PlayerProgress) => boolean;
}

// 48 stickers paced tightly so a first round earns just 1 sticker, rewarding steady practice over many rounds
export const STICKERS: StickerDef[] = [
  { id: 'first-step', name: 'Trail Acorn', unlockLabel: 'Finish 1 full round', check: (p) => p.roundsCompleted >= 1 },
  { id: 'word-check-hero', name: 'Trail Compass', unlockLabel: 'Finish 2 word checks', check: (p) => p.quickChecksCompleted >= 2 },
  { id: 'first-teacher', name: 'Chalk Heart', unlockLabel: 'Learn 11 new words', check: (p) => p.wordsTaughtCount >= 11 },
  { id: 'apple-basket', name: 'Orchard Apple', unlockLabel: 'Finish 3 full rounds', check: (p) => p.roundsCompleted >= 3 },
  { id: 'stars-15', name: 'Honey Star', unlockLabel: 'Collect 120 stars', check: (p) => p.totalStars >= 120 },
  { id: 'bubble-friend', name: 'Sky Bubble', unlockLabel: 'Play Bubble Pop 4 times', check: (p) => (p.gamesPlayed['bubble-pop'] || 0) >= 4 },
  { id: 'heart-spotter', name: 'Felt Heart', unlockLabel: 'Play Heart Detective 5 times', check: (p) => (p.gamesPlayed['heart-detective'] || 0) >= 5 },
  { id: 'block-builder', name: 'Maple Block', unlockLabel: 'Play Tile Builder 6 times', check: (p) => (p.gamesPlayed['tile-builder'] || 0) >= 6 },
  { id: 'bridge-walker', name: 'Stepping Stone', unlockLabel: 'Play Sentence Bridge 7 times', check: (p) => (p.gamesPlayed['sentence-bridge'] || 0) >= 7 },
  { id: 'streak-three', name: 'Warm Lantern', unlockLabel: 'Reach a streak of 28', check: (p) => p.bestStreak >= 28 },
  { id: 'tulip-bloom', name: 'Spring Tulip', unlockLabel: 'Finish 5 word checks', check: (p) => p.quickChecksCompleted >= 5 },
  { id: 'feather-quill', name: 'Owl Feather', unlockLabel: 'Master 8 words (5★)', check: (p) => masteredCount(p) >= 8 },
  { id: 'clover-luck', name: 'Meadow Clover', unlockLabel: 'Finish 7 full rounds', check: (p) => p.roundsCompleted >= 7 },
  { id: 'strawberry-pop', name: 'Sweet Berry', unlockLabel: 'Learn 20 new words', check: (p) => p.wordsTaughtCount >= 20 },
  { id: 'stars-75', name: 'Berry Pie', unlockLabel: 'Collect 240 stars', check: (p) => p.totalStars >= 240 },
  { id: 'bee-buzz', name: 'Clover Bee', unlockLabel: 'Reach a streak of 40', check: (p) => p.bestStreak >= 40 },
  { id: 'mushroom-cap', name: 'Forest Toadstool', unlockLabel: 'Finish 9 word checks', check: (p) => p.quickChecksCompleted >= 9 },
  { id: 'frog-lily', name: 'Lily Frog', unlockLabel: 'Play Bubble Pop 10 times', check: (p) => (p.gamesPlayed['bubble-pop'] || 0) >= 10 },
  { id: 'bluebird-song', name: 'Bluebird', unlockLabel: 'Play Heart Detective 11 times', check: (p) => (p.gamesPlayed['heart-detective'] || 0) >= 11 },
  { id: 'drum-beat', name: 'Trail Drum', unlockLabel: 'Play Tile Builder 12 times', check: (p) => (p.gamesPlayed['tile-builder'] || 0) >= 12 },
  { id: 'watering-can', name: 'Garden Can', unlockLabel: 'Play Sentence Bridge 13 times', check: (p) => (p.gamesPlayed['sentence-bridge'] || 0) >= 13 },
  { id: 'cozy-mug', name: 'Berry Teacup', unlockLabel: 'Finish 11 full rounds', check: (p) => p.roundsCompleted >= 11 },
  { id: 'whale-splash', name: 'Paper Whale', unlockLabel: 'Collect 360 stars', check: (p) => p.totalStars >= 360 },
  { id: 'master-five', name: 'Storybook Leaf', unlockLabel: 'Master 16 words (5★)', check: (p) => masteredCount(p) >= 16 },
  { id: 'pine-cone', name: 'Cedar Pinecone', unlockLabel: 'Learn 32 new words', check: (p) => p.wordsTaughtCount >= 32 },
  { id: 'streak-six', name: 'Golden Butterfly', unlockLabel: 'Reach a streak of 52', check: (p) => p.bestStreak >= 52 },
  { id: 'rainbow-arc', name: 'Sunlit Rainbow', unlockLabel: 'Collect 480 stars', check: (p) => p.totalStars >= 480 },
  { id: 'rounds-five', name: 'Scholar Owl', unlockLabel: 'Finish 15 full rounds', check: (p) => p.roundsCompleted >= 15 },
  { id: 'stars-35', name: 'Ribbon Bow', unlockLabel: 'Finish 15 word checks', check: (p) => p.quickChecksCompleted >= 15 },
  { id: 'ladybug-charm', name: 'Spotty Ladybug', unlockLabel: 'Play Bubble Pop 18 times', check: (p) => (p.gamesPlayed['bubble-pop'] || 0) >= 18 },
  { id: 'magnifying-lens', name: 'Brass Lens', unlockLabel: 'Play Heart Detective 19 times', check: (p) => (p.gamesPlayed['heart-detective'] || 0) >= 19 },
  { id: 'wooden-train', name: 'Maple Engine', unlockLabel: 'Play Tile Builder 20 times', check: (p) => (p.gamesPlayed['tile-builder'] || 0) >= 20 },
  { id: 'wooden-boat', name: 'River Boat', unlockLabel: 'Play Sentence Bridge 21 times', check: (p) => (p.gamesPlayed['sentence-bridge'] || 0) >= 21 },
  { id: 'snail-pal', name: 'Garden Snail', unlockLabel: 'Master 20 words (5★)', check: (p) => masteredCount(p) >= 20 },
  { id: 'honey-pot', name: 'Golden Honey Jar', unlockLabel: 'Collect 650 stars', check: (p) => p.totalStars >= 650 },
  { id: 'kite-sky', name: 'Ribbon Kite', unlockLabel: 'Learn 40 new words', check: (p) => p.wordsTaughtCount >= 40 },
  { id: 'paper-plane', name: 'Folded Flyer', unlockLabel: 'Reach a streak of 65', check: (p) => p.bestStreak >= 65 },
  { id: 'cupcake-treat', name: 'Honey Muffin', unlockLabel: 'Finish 22 full rounds', check: (p) => p.roundsCompleted >= 22 },
  { id: 'pumpkin-patch', name: 'Autumn Pumpkin', unlockLabel: 'Master 26 words (5★)', check: (p) => masteredCount(p) >= 26 },
  { id: 'camp-tent', name: 'Trail Tent', unlockLabel: 'Collect 850 stars', check: (p) => p.totalStars >= 850 },
  { id: 'moon-crescent', name: 'Sleepy Moon', unlockLabel: 'Finish 30 full rounds', check: (p) => p.roundsCompleted >= 30 },
  { id: 'fox-cub', name: 'Meadow Fox', unlockLabel: 'Master 32 words (5★)', check: (p) => masteredCount(p) >= 32 },
  { id: 'streak-20', name: 'Comet Spark', unlockLabel: 'Reach a streak of 85', check: (p) => p.bestStreak >= 85 },
  { id: 'music-bell', name: 'Trail Chime', unlockLabel: 'Finish 40 full rounds', check: (p) => p.roundsCompleted >= 40 },
  { id: 'turtle-shell', name: 'Pond Turtle', unlockLabel: 'Learn 55 new words', check: (p) => p.wordsTaughtCount >= 55 },
  { id: 'master-twelve', name: 'Trail Crown', unlockLabel: 'Collect 1100 stars', check: (p) => p.totalStars >= 1100 },
  { id: 'sun-medallion', name: 'Morning Sun', unlockLabel: 'Finish 35 word checks', check: (p) => p.quickChecksCompleted >= 35 },
  { id: 'rocket-star', name: 'Star Hopper', unlockLabel: 'Master 38 words (5★)', check: (p) => masteredCount(p) >= 38 },
];
