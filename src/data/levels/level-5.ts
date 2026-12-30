import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-5',
  title: 'Pine Hollow',
  lessons: 'Level 5',
  summary: 'Short u and silent-e endings that keep vowels short.',
  words: [
    {
      id: 'sure',
      word: 'sure',
      distractorGroups: ['nominal'],
      parts: [
        { text: 's', isHeart: true, note: 'says the sound at the start of ship' },
        { text: 'ure', isHeart: true, note: 'says the vowel sound in tour' },
      ],
      sentences: [
        'I am sure I put my hat here.',
        'Make sure your hands are clean.',
        'She was sure she heard a bird.',
      ],
      tip: 'The s says the sound at the start of ship, and the ure says the vowel sound in tour.',
    },
    {
      id: 'push',
      word: 'push',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'p', isHeart: false },
        { text: 'u', isHeart: true, note: 'says the vowel sound in book' },
        { text: 'sh', isHeart: false },
      ],
      sentences: [
        'Please push the door open gently.',
        'We push the shopping cart together.',
        'The wind can push the kite high.',
      ],
      tip: 'The u says the vowel sound in book.',
    },
    {
      id: 'pull',
      word: 'pull',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'p', isHeart: false },
        { text: 'u', isHeart: true, note: 'says the vowel sound in book' },
        { text: 'll', isHeart: false },
      ],
      sentences: [
        'Pull the wagon up the small hill.',
        'I pull my hood up when it rains.',
        'Let us pull the rope together.',
      ],
      tip: 'The u says the vowel sound in book.',
    },
    {
      id: 'full',
      word: 'full',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'f', isHeart: false },
        { text: 'u', isHeart: true, note: 'says the vowel sound in book' },
        { text: 'll', isHeart: false },
      ],
      sentences: [
        'My cup is full of cold water.',
        'The basket is full of ripe apples.',
        'The bus was full of happy singers.',
      ],
      tip: 'The u says the vowel sound in book.',
    },
    {
      id: 'put',
      word: 'put',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'p', isHeart: false },
        { text: 'u', isHeart: true, note: 'says the vowel sound in book' },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'Put your shoes by the door.',
        'I put a sticker on my chart.',
        'Please put the books back on the shelf.',
      ],
      tip: 'The u says the vowel sound in book.',
    },
    {
      id: 'have',
      word: 'have',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'h', isHeart: false },
        { text: 'a', isHeart: false },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'is a silent helper e' },
      ],
      sentences: [
        'I have three red apples.',
        'Do we have time for one more song?',
        'You have a bright yellow umbrella.',
      ],
      tip: 'The e is a silent helper because English words do not end in v.',
    },
    {
      id: 'give',
      word: 'give',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'g', isHeart: false },
        { text: 'i', isHeart: false },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'is a silent helper e' },
      ],
      sentences: [
        'Please give me the blue crayon.',
        'Let us give the dog a fresh treat.',
        'Grandma likes to give warm hugs.',
      ],
      tip: 'The e is a silent helper because English words do not end in v.',
    },
    {
      id: 'live',
      word: 'live',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'l', isHeart: false },
        { text: 'i', isHeart: false },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'is a silent helper e' },
      ],
      sentences: [
        'I live in a yellow house.',
        'Many birds live near the pond.',
        'We live close to the park.',
      ],
      tip: 'The e is a silent helper because English words do not end in v.',
    },
    {
      id: 'love',
      word: 'love',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'l', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'is a silent helper e' },
      ],
      sentences: [
        'We love listening to stories.',
        'I love jumping in crisp autumn leaves.',
        'Our class will love this new game.',
      ],
      tip: 'The o says the vowel sound in up, and the e is a silent helper because English words do not end in v.',
    },
    {
      id: 'above',
      word: 'above',
      distractorGroups: ['preposition'],
      parts: [
        { text: 'a', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'b', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'is a silent helper e' },
      ],
      sentences: [
        'The moon glowed above the dark hills.',
        'Hang your coat above the bench.',
        'A tiny bird flew above the trees.',
      ],
      tip: 'The a says the vowel sound in up, the o says the vowel sound in up, and the e is a silent helper because English words do not end in v.',
    },
  ],
};

export default level;
