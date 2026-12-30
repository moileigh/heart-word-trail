import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-9',
  title: 'Moonlit Peak',
  lessons: 'Level 9',
  summary: 'Tricky endings and multi-syllable words.',
  words: [
    {
      id: 'because',
      word: 'because',
      distractorGroups: ['conjunction'],
      parts: [
        { text: 'be', isHeart: false },
        { text: 'c', isHeart: false },
        { text: 'au', isHeart: true, note: 'says the vowel sound in up or saw' },
        { text: 's', isHeart: true, note: 'says the sound at the start of zoo' },
        { text: 'e', isHeart: true, note: 'is silent' },
      ],
      sentences: [
        'We smiled because the sun came out.',
        'Put on your hat because it is windy.',
        'Plants grow tall because they drink rain.',
      ],
      tip: 'The au says the vowel sound in up or saw, the s says the sound at the start of zoo, and the e is silent.',
    },
    {
      id: 'friend',
      word: 'friend',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'f', isHeart: false },
        { text: 'r', isHeart: false },
        { text: 'ie', isHeart: true, note: 'says the vowel sound in bed' },
        { text: 'n', isHeart: false },
        { text: 'd', isHeart: false },
      ],
      sentences: [
        'My friend shared a sweet pear.',
        'A good friend listens when you talk.',
        'I wrote a cheerful note to my friend.',
      ],
      tip: 'The ie says the vowel sound in bed; remember i comes before e.',
    },
    {
      id: 'every',
      word: 'every',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'e', isHeart: false },
        { text: 'v', isHeart: false },
        { text: 'ery', isHeart: true, note: 'says the sound at the end of tree' },
      ],
      sentences: [
        'Every student got a sticker.',
        'I brush my teeth every night.',
        'Every bird in the nest chirped loudly.',
      ],
      tip: 'The ery says the sound at the end of tree.',
    },
    {
      id: 'very',
      word: 'very',
      distractorGroups: ['nominal', 'verbal'],
      parts: [
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'says the vowel sound in hair before r' },
        { text: 'r', isHeart: false },
        { text: 'y', isHeart: false },
      ],
      sentences: [
        'That was a very tall jump.',
        'The kitten curled up in a very soft bed.',
        'We were very proud of our garden.',
      ],
      tip: 'The e says the vowel sound in hair before r.',
    },
    {
      id: 'only',
      word: 'only',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'o', isHeart: true, note: 'says the vowel sound in go' },
        { text: 'n', isHeart: false },
        { text: 'l', isHeart: false },
        { text: 'y', isHeart: true, note: 'says the vowel sound in me' },
      ],
      sentences: [
        'Only one cookie is left.',
        'She only wanted to help.',
        'The baby bird can only hop.',
      ],
      tip: 'The o says the vowel sound in go, and the y says the vowel sound in me.',
    },
    {
      id: 'sorry',
      word: 'sorry',
      distractorGroups: ['nominal'],
      parts: [
        { text: 's', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in saw' },
        { text: 'rr', isHeart: false },
        { text: 'y', isHeart: true, note: 'says the vowel sound in me' },
      ],
      sentences: [
        'I felt sorry for the lost puppy.',
        'She said sorry after bumping my desk.',
        'Sorry, I did not hear you the first time.',
      ],
      tip: 'The o says the vowel sound in saw, and the y says the vowel sound in me.',
    },
    {
      id: 'busy',
      word: 'busy',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'b', isHeart: false },
        { text: 'u', isHeart: true, note: 'says the vowel sound in sit' },
        { text: 's', isHeart: true, note: 'says the sound at the start of zoo' },
        { text: 'y', isHeart: true, note: 'says the vowel sound in me' },
      ],
      sentences: [
        'The bees were busy in the garden.',
        'I was busy building a tall tower.',
        'The busy kitchen smelled like fresh bread.',
      ],
      tip: 'The u says the vowel sound in sit, the s says the sound at the start of zoo, and the y says the vowel sound in me.',
    },
    {
      id: 'pretty',
      word: 'pretty',
      distractorGroups: ['nominal', 'verbal'],
      parts: [
        { text: 'p', isHeart: false },
        { text: 'r', isHeart: false },
        { text: 'e', isHeart: true, note: 'says the vowel sound in sit' },
        { text: 'tt', isHeart: false },
        { text: 'y', isHeart: true, note: 'says the vowel sound in me' },
      ],
      sentences: [
        'The pretty butterfly landed on a flower.',
        'She wore a pretty yellow dress.',
        'We painted a pretty picture of the sea.',
      ],
      tip: 'The e says the vowel sound in sit, and the y says the vowel sound in me.',
    },
  ],
};

export default level;
