import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-6',
  title: 'River Bend',
  lessons: 'Level 6',
  summary: 'Unexpected long vowel spellings and tricky vowel teams.',
  words: [
    {
      id: 'they',
      word: 'they',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'th', isHeart: false },
        { text: 'ey', isHeart: true, note: 'says the vowel sound in cake' },
      ],
      sentences: [
        'They built a tall block tower.',
        'Soon they will walk down the path.',
        'The birds sang while they built a nest.',
      ],
      tip: 'The ey says the vowel sound in cake.',
    },
    {
      id: 'eight',
      word: 'eight',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'eigh', isHeart: true, note: 'says the vowel sound in cake' },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'I saw eight ducks by the lake.',
        'She found eight shiny pebbles.',
        'Eight kids lined up for the slide.',
      ],
      tip: 'The eigh says the vowel sound in cake.',
    },
    {
      id: 'people',
      word: 'people',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'p', isHeart: false },
        { text: 'eo', isHeart: true, note: 'says the vowel sound in me' },
        { text: 'ple', isHeart: false },
      ],
      sentences: [
        'Many people waved at the parade.',
        'Kind people help carry heavy bags.',
        'The people clapped after the puppet show.',
      ],
      tip: 'The o is silent inside eo, so eo says the vowel sound in me.',
    },
    {
      id: 'eye',
      word: 'eye',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'ey', isHeart: true, note: 'says the vowel sound in bike' },
        { text: 'e', isHeart: true, note: 'is silent' },
      ],
      sentences: [
        'I caught her eye across the room.',
        'The cat has one green eye and one blue eye.',
        'Keep an eye on the bubbling pot.',
      ],
      tip: 'The ey says the vowel sound in bike, and the e is silent.',
    },
    {
      id: 'either',
      word: 'either',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'ei', isHeart: true, note: 'says the vowel sound in me or bike' },
        { text: 'ther', isHeart: false },
      ],
      sentences: [
        'You can pick either red or blue.',
        'Either book is fine for our story.',
        'We can walk either way to the park.',
      ],
      tip: 'The ei says the vowel sound in me or bike.',
    },
    {
      id: 'neither',
      word: 'neither',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'n', isHeart: false },
        { text: 'ei', isHeart: true, note: 'says the vowel sound in me or bike' },
        { text: 'ther', isHeart: false },
      ],
      sentences: [
        'Neither shoe fits my little brother.',
        'I like neither of those cloudy days.',
        'Neither of the kittens wanted a bath.',
      ],
      tip: 'The ei says the vowel sound in me or bike.',
    },
    {
      id: 'move',
      word: 'move',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'm', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in moon' },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'is a silent helper e' },
      ],
      sentences: [
        'Please move your chair closer to the table.',
        'The turtle can move slowly across the sand.',
        'We will move to a new desk tomorrow.',
      ],
      tip: 'The o says the vowel sound in moon, and the e is a silent helper because English words do not end in v.',
    },
    {
      id: 'lose',
      word: 'lose',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'l', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in moon' },
        { text: 's', isHeart: true, note: 'says the sound at the start of zoo' },
        { text: 'e', isHeart: true, note: 'is silent' },
      ],
      sentences: [
        'Do not lose your favorite mittens.',
        'The race was close, but I did not lose.',
        'Try not to lose the puzzle pieces.',
      ],
      tip: 'The o says the vowel sound in moon, the s says the sound at the start of zoo, and the e is silent.',
    },
  ],
};

export default level;
