import { Blocks, BookOpen, Compass, Heart, Sparkles } from 'lucide-react';
import { ROUND_STAGE_IDS } from './data/progressTypes';
import type { MiniGameId, RoundStageId } from './data/progressTypes';

export const FREE_PLAY_SIZE = 8;
export const TEST_WORDS_PER_ROUND = 8;
export const MAX_TEACH_WORDS_PER_ROUND = 4;
export const GAME_WORDS_PER_STAGE = 6;

const STAGE_LABELS: Record<RoundStageId, string> = {
  test: 'Test',
  teach: 'Teach Words',
  'bubble-pop': 'Bubble Pop',
  'heart-detective': 'Heart Detective',
  'tile-builder': 'Tile Builder',
  'sentence-bridge': 'Sentence Bridge',
  'spelling-check': 'Spelling Check',
};

// Exact requested order for one full round:
export const FULL_ROUND_STAGES: { id: RoundStageId; label: string }[] = ROUND_STAGE_IDS.map(
  (id) => ({ id, label: STAGE_LABELS[id] }),
);

export const MINI_GAMES: {
  id: MiniGameId;
  title: string;
  skill: string;
  description: string;
  icon: typeof BookOpen;
}[] = [
  {
    id: 'bubble-pop',
    title: 'Bubble Pop',
    skill: 'Read & Listen',
    description: 'Hear the heart word aloud and pop the floating meadow bubble that matches it.',
    icon: Sparkles,
  },
  {
    id: 'heart-detective',
    title: 'Heart Detective',
    skill: 'Spot Tricky Parts',
    description: 'Tap the surprise letters that break the rule and stamp them with a red heart.',
    icon: Heart,
  },
  {
    id: 'tile-builder',
    title: 'Tile Builder',
    skill: 'Spell & Map',
    description: 'Snap wooden maple letter tiles into sound boxes using your mouse, touch, or keyboard.',
    icon: Blocks,
  },
  {
    id: 'sentence-bridge',
    title: 'Sentence Bridge',
    skill: 'Read in Context',
    description: 'Place the missing stepping stone word to complete each short storybook sentence.',
    icon: Compass,
  },
];
