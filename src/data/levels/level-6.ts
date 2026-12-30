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
      parts: [
        { text: 'th', isHeart: false },
        { text: 'ey', isHeart: true, note: 'says long /a/' },
      ],
      sentences: [
        'They built a tall block tower.',
        'Soon they will walk down the path.',
        'The birds sang while they built a nest.',
      ],
      tip: 'At the end, ey says long /a/.',
    },
    {
      id: 'eight',
      word: 'eight',
      parts: [
        { text: 'eigh', isHeart: true, note: 'says long /a/' },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'I saw eight ducks by the lake.',
        'She found eight shiny pebbles.',
        'Eight kids lined up for the slide.',
      ],
      tip: 'The team eigh says long /a/ and the gh is silent.',
    },
    {
      id: 'people',
      word: 'people',
      parts: [
        { text: 'p', isHeart: false },
        { text: 'eo', isHeart: true, note: 'says long /e/' },
        { text: 'ple', isHeart: false },
      ],
      sentences: [
        'Many people waved at the parade.',
        'Kind people help carry heavy bags.',
        'The people clapped after the puppet show.',
      ],
      tip: 'The o is silent inside eo — it says long /e/.',
    },
    {
      id: 'eye',
      word: 'eye',
      parts: [
        { text: 'ey', isHeart: true, note: 'says long /i/' },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentences: [
        'I caught her eye across the room.',
        'The cat has one green eye and one blue eye.',
        'Keep an eye on the bubbling pot.',
      ],
      tip: 'The ey team says long /i/ and the last e is silent.',
    },
    {
      id: 'either',
      word: 'either',
      parts: [
        { text: 'ei', isHeart: true, note: 'says long /e/ or long /i/' },
        { text: 'ther', isHeart: false },
      ],
      sentences: [
        'You can pick either red or blue.',
        'Either book is fine for our story.',
        'We can walk either way to the park.',
      ],
      tip: 'The ei team can say long /e/ or long /i/.',
    },
    {
      id: 'neither',
      word: 'neither',
      parts: [
        { text: 'n', isHeart: false },
        { text: 'ei', isHeart: true, note: 'says long /e/ or long /i/' },
        { text: 'ther', isHeart: false },
      ],
      sentences: [
        'Neither shoe fits my little brother.',
        'I like neither of those cloudy days.',
        'Neither of the kittens wanted a bath.',
      ],
      tip: 'The ei team can say long /e/ or long /i/, just like either.',
    },
    {
      id: 'move',
      word: 'move',
      parts: [
        { text: 'm', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /oo/' },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent helper e' },
      ],
      sentences: [
        'Please move your chair closer to the table.',
        'The turtle can move slowly across the sand.',
        'We will move to a new desk tomorrow.',
      ],
      tip: 'The o says /oo/ and the e keeps v company.',
    },
    {
      id: 'lose',
      word: 'lose',
      parts: [
        { text: 'l', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /oo/' },
        { text: 's', isHeart: true, note: 'says /z/' },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentences: [
        'Do not lose your favorite mittens.',
        'The race was close, but I did not lose.',
        'Try not to lose the puzzle pieces.',
      ],
      tip: 'The o says /oo/, the s says /z/, and the e is silent.',
    },
  ],
};

export default level;
