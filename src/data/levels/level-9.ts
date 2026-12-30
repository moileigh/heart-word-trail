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
      parts: [
        { text: 'be', isHeart: false },
        { text: 'c', isHeart: false },
        { text: 'au', isHeart: true, note: 'says /u/ or /aw/' },
        { text: 's', isHeart: true, note: 'says /z/' },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentences: [
        'We smiled because the sun came out.',
        'Put on your hat because it is windy.',
        'Plants grow tall because they drink rain.',
      ],
      tip: 'Spot the hidden word be at the front.',
    },
    {
      id: 'friend',
      word: 'friend',
      parts: [
        { text: 'f', isHeart: false },
        { text: 'r', isHeart: false },
        { text: 'ie', isHeart: true, note: 'says /e/' },
        { text: 'n', isHeart: false },
        { text: 'd', isHeart: false },
      ],
      sentences: [
        'My friend shared a sweet pear.',
        'A good friend listens when you talk.',
        'I wrote a cheerful note to my friend.',
      ],
      tip: 'I stays before e, and together ie says /e/.',
    },
    {
      id: 'every',
      word: 'every',
      parts: [
        { text: 'e', isHeart: false },
        { text: 'v', isHeart: false },
        { text: 'ery', isHeart: true, note: 'says /ree/' },
      ],
      sentences: [
        'Every student got a sticker.',
        'I brush my teeth every night.',
        'Every bird in the nest chirped loudly.',
      ],
      tip: 'The ending ery says /ree/ in every.',
    },
    {
      id: 'very',
      word: 'very',
      parts: [
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'says /air/ with r' },
        { text: 'r', isHeart: false },
        { text: 'y', isHeart: false },
      ],
      sentences: [
        'That was a very tall jump.',
        'The kitten curled up in a very soft bed.',
        'We were very proud of our garden.',
      ],
      tip: 'Keep the e close to r — it sounds like /air/.',
    },
    {
      id: 'only',
      word: 'only',
      parts: [
        { text: 'o', isHeart: true, note: 'says long /o/' },
        { text: 'n', isHeart: false },
        { text: 'l', isHeart: false },
        { text: 'y', isHeart: true, note: 'says long /e/' },
      ],
      sentences: [
        'Only one cookie is left.',
        'She only wanted to help.',
        'The baby bird can only hop.',
      ],
      tip: 'The o says long /o/ and the y says long /e/.',
    },
    {
      id: 'sorry',
      word: 'sorry',
      parts: [
        { text: 's', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /aw/' },
        { text: 'rr', isHeart: false },
        { text: 'y', isHeart: true, note: 'says long /e/' },
      ],
      sentences: [
        'I felt sorry for the lost puppy.',
        'She said sorry after bumping my desk.',
        'Sorry, I did not hear you the first time.',
      ],
      tip: 'The o says /aw/ and the y says long /e/.',
    },
    {
      id: 'busy',
      word: 'busy',
      parts: [
        { text: 'b', isHeart: false },
        { text: 'u', isHeart: true, note: 'says short /i/' },
        { text: 's', isHeart: true, note: 'says /z/' },
        { text: 'y', isHeart: true, note: 'says long /e/' },
      ],
      sentences: [
        'The bees were busy in the garden.',
        'I was busy building a tall tower.',
        'The busy kitchen smelled like fresh bread.',
      ],
      tip: 'The u says short /i/, the s says /z/, and the y says long /e/.',
    },
    {
      id: 'pretty',
      word: 'pretty',
      parts: [
        { text: 'p', isHeart: false },
        { text: 'r', isHeart: false },
        { text: 'e', isHeart: true, note: 'says short /i/' },
        { text: 'tt', isHeart: false },
        { text: 'y', isHeart: true, note: 'says long /e/' },
      ],
      sentences: [
        'The pretty butterfly landed on a flower.',
        'She wore a pretty yellow dress.',
        'We painted a pretty picture of the sea.',
      ],
      tip: 'The e says short /i/ and the y says long /e/.',
    },
  ],
};

export default level;
