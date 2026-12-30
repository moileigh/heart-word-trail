import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-3',
  title: 'Fern Ridge',
  lessons: 'Level 3',
  summary: 'High-frequency words with surprise vowel sounds.',
  words: [
    {
      id: 'said',
      word: 'said',
      distractorGroups: ['verbal'],
      parts: [
        { text: 's', isHeart: false },
        { text: 'ai', isHeart: true, note: 'says the vowel sound in bed' },
        { text: 'd', isHeart: false },
      ],
      sentences: [
        'Sam said hello to his friend.',
        'Mom said it was time for lunch.',
        'Our teacher said great job today.',
      ],
      tip: 'The ai says the vowel sound in bed.',
    },
    {
      id: 'says',
      word: 'says',
      distractorGroups: ['verbal'],
      parts: [
        { text: 's', isHeart: false },
        { text: 'ay', isHeart: true, note: 'says the vowel sound in bed' },
        { text: 's', isHeart: true, note: 'says the sound at the start of zoo' },
      ],
      sentences: [
        'She says hello to every neighbor.',
        'The sign says to keep off the grass.',
        'Dad says we can bake cookies.',
      ],
      tip: 'The ay says the vowel sound in bed, and the s says the sound at the start of zoo.',
    },
    {
      id: 'again',
      word: 'again',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'a', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'g', isHeart: false },
        { text: 'ai', isHeart: true, note: 'says the vowel sound in bed' },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'Let us read that page again.',
        'The little bird sang its song again.',
        'Please stack the wooden blocks again.',
      ],
      tip: 'The a says the vowel sound in up, and the ai says the vowel sound in bed.',
    },
    {
      id: 'against',
      word: 'against',
      distractorGroups: ['preposition'],
      parts: [
        { text: 'a', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'g', isHeart: false },
        { text: 'ai', isHeart: true, note: 'says the vowel sound in bed' },
        { text: 'n', isHeart: false },
        { text: 's', isHeart: false },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'The blue kite leaned against the tree.',
        'We stacked the blocks against the wall.',
        'She swam against the gentle current.',
      ],
      tip: 'The a says the vowel sound in up, and the ai says the vowel sound in bed.',
    },
    {
      id: 'many',
      word: 'many',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'm', isHeart: false },
        { text: 'a', isHeart: true, note: 'says the vowel sound in bed' },
        { text: 'n', isHeart: false },
        { text: 'y', isHeart: false },
      ],
      sentences: [
        'How many stars are in the jar?',
        'So many flowers bloomed in spring.',
        'She read many good books this week.',
      ],
      tip: 'The a says the vowel sound in bed.',
    },
    {
      id: 'any',
      word: 'any',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'a', isHeart: true, note: 'says the vowel sound in bed' },
        { text: 'n', isHeart: false },
        { text: 'y', isHeart: false },
      ],
      sentences: [
        'Do you have any extra pencils?',
        'I did not spill any paint today.',
        'Pick any trail you want to explore.',
      ],
      tip: 'The a says the vowel sound in bed.',
    },
    {
      id: 'anyone',
      word: 'anyone',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'a', isHeart: true, note: 'says the vowel sound in bed' },
        { text: 'n', isHeart: false },
        { text: 'y', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the sound at the start of wind, then the vowel sound in up' },
        { text: 'n', isHeart: false },
        { text: 'e', isHeart: true, note: 'is silent' },
      ],
      sentences: [
        'Anyone can join the garden game.',
        'Did anyone see my red hat?',
        'Is anyone ready for a story?',
      ],
      tip: 'The a says the vowel sound in bed, the o says the sound at the start of wind, then the vowel sound in up, and the e is silent.',
    },
    {
      id: 'been',
      word: 'been',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'b', isHeart: false },
        { text: 'ee', isHeart: true, note: 'says the vowel sound in sit' },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'I have been waiting for the bus.',
        'She has been reading all morning.',
        'We have been friends since preschool.',
      ],
      tip: 'The ee says the vowel sound in sit.',
    },
    {
      id: 'goes',
      word: 'goes',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'g', isHeart: false },
        { text: 'oe', isHeart: true, note: 'says the vowel sound in go' },
        { text: 's', isHeart: true, note: 'says the sound at the start of zoo' },
      ],
      sentences: [
        'The bus goes down the hill.',
        'The river goes past our school.',
        'My dog goes to the park each morning.',
      ],
      tip: 'The oe says the vowel sound in go, and the s says the sound at the start of zoo.',
    },
    {
      id: 'does',
      word: 'does',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'd', isHeart: false },
        { text: 'oe', isHeart: true, note: 'says the vowel sound in up' },
        { text: 's', isHeart: true, note: 'says the sound at the start of zoo' },
      ],
      sentences: [
        'Does the bus stop at the corner?',
        'What sound does a sleepy owl make?',
        'He always does a tidy cleanup.',
      ],
      tip: 'Even though it starts like do, the oe says the vowel sound in up, and the s says the sound at the start of zoo.',
    },
  ],
};

export default level;
