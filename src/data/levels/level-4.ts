import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-4',
  title: 'Summit View',
  lessons: 'Level 4',
  summary: 'Tricky family words and hidden sounds in longer words.',
  words: [
    {
      id: 'other',
      word: 'other',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'th', isHeart: false },
        { text: 'er', isHeart: true, note: 'says the vowel sound in her' },
      ],
      sentences: [
        'I read one book, then the other.',
        'The other shoe is under the bed.',
        'We helped each other clean the room.',
      ],
      tip: 'The o says the vowel sound in up, and the er says the vowel sound in her.',
    },
    {
      id: 'another',
      word: 'another',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'a', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'n', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'th', isHeart: false },
        { text: 'er', isHeart: true, note: 'says the vowel sound in her' },
      ],
      sentences: [
        'Can I have another apple?',
        'We read another chapter at bedtime.',
        'She drew another picture of a cat.',
      ],
      tip: 'The a says the vowel sound in up, the o says the vowel sound in up, and the er says the vowel sound in her.',
    },
    {
      id: 'mother',
      word: 'mother',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'm', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'th', isHeart: false },
        { text: 'er', isHeart: true, note: 'says the vowel sound in her' },
      ],
      sentences: [
        'My mother packed a picnic lunch.',
        'Mother read us a sleepy story.',
        'His mother helped him tie his shoes.',
      ],
      tip: 'The o says the vowel sound in up, and the er says the vowel sound in her.',
    },
    {
      id: 'brother',
      word: 'brother',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'b', isHeart: false },
        { text: 'r', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'th', isHeart: false },
        { text: 'er', isHeart: true, note: 'says the vowel sound in her' },
      ],
      sentences: [
        'My brother built a cardboard fort.',
        'Her brother shared his crayons.',
        'The little brother laughed at the puppy.',
      ],
      tip: 'The o says the vowel sound in up, and the er says the vowel sound in her.',
    },
    {
      id: 'nothing',
      word: 'nothing',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'n', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'th', isHeart: false },
        { text: 'i', isHeart: false },
        { text: 'ng', isHeart: false },
      ],
      sentences: [
        'There is nothing in the empty box.',
        'I heard nothing during the quiet snow.',
        'He said nothing and kept reading.',
      ],
      tip: 'The o says the vowel sound in up.',
    },
    {
      id: 'into',
      word: 'into',
      distractorGroups: ['preposition'],
      parts: [
        { text: 'i', isHeart: false },
        { text: 'n', isHeart: false },
        { text: 't', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in moon' },
      ],
      sentences: [
        'The frog hopped into the pond.',
        'Please put your boots into the basket.',
        'She cut the paper into two pieces.',
      ],
      tip: 'The o says the vowel sound in moon.',
    },
    {
      id: 'who',
      word: 'who',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'wh', isHeart: true, note: 'says the sound at the start of hat' },
        { text: 'o', isHeart: true, note: 'says the vowel sound in moon' },
      ],
      sentences: [
        'Who knocked on the wooden door?',
        'Guess who drew the smiling turtle.',
        'Who wants to read the next page?',
      ],
      tip: 'The w is silent, so wh says the sound at the start of hat, and the o says the vowel sound in moon.',
    },
    {
      id: 'whose',
      word: 'whose',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'wh', isHeart: true, note: 'says the sound at the start of hat' },
        { text: 'o', isHeart: true, note: 'says the vowel sound in moon' },
        { text: 'se', isHeart: true, note: 'says the sound at the start of zoo' },
      ],
      sentences: [
        'Whose coat is hanging by the door?',
        'Do you know whose pencil this is?',
        'Whose turn is it to feed the fish?',
      ],
      tip: 'The w is silent, so wh says the sound at the start of hat, the o says the vowel sound in moon, and se says the sound at the start of zoo.',
    },
    {
      id: 'women',
      word: 'women',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'w', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in sit' },
        { text: 'm', isHeart: false },
        { text: 'e', isHeart: true, note: 'says the vowel sound in sit' },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'Two women planted flowers by the gate.',
        'The women shared their picnic blankets.',
        'Many women in our town volunteer.',
      ],
      tip: 'The o says the vowel sound in sit, and the e says the vowel sound in sit.',
    },
    {
      id: 'woman',
      word: 'woman',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'w', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in book' },
        { text: 'm', isHeart: false },
        { text: 'a', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'A kind woman helped us find the bus.',
        'The woman painted a bright mural.',
        'One woman sang while the children clapped.',
      ],
      tip: 'The o says the vowel sound in book, and the a says the vowel sound in up.',
    },
  ],
};

export default level;
