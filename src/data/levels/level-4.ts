import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-4',
  title: 'Summit View',
  lessons: 'Level 4',
  summary: 'Longer storybook words with surprise spellings.',
  words: [
    {
      id: 'should',
      word: 'should',
      parts: [
        { text: 'sh', isHeart: false },
        { text: 'oul', isHeart: true, note: 'silent l, says /oo/' },
        { text: 'd', isHeart: false },
      ],
      sentence: 'We should tidy up the craft mat.',
      sentences: [
        'We should tidy up the craft mat.',
        'You should wear boots in the snow.',
        'Where should we hang this painting?',
      ],
      tip: 'Completes the could, would, should family.',
    },
    {
      id: 'many',
      word: 'many',
      parts: [
        { text: 'm', isHeart: false },
        { text: 'a', isHeart: true, note: 'says /e/' },
        { text: 'n', isHeart: false },
        { text: 'y', isHeart: false },
      ],
      sentence: 'How many stars are in the jar?',
      sentences: [
        'How many stars are in the jar?',
        'So many flowers bloomed in spring.',
        'She read many good books this week.',
      ],
      tip: 'The letter a says short /e/ like in bed.',
    },
    {
      id: 'any',
      word: 'any',
      parts: [
        { text: 'a', isHeart: true, note: 'says /e/' },
        { text: 'n', isHeart: false },
        { text: 'y', isHeart: false },
      ],
      sentence: 'Do you have any extra pencils?',
      sentences: [
        'Do you have any extra pencils?',
        'I did not spill any paint today.',
        'Pick any trail you want to explore.',
      ],
      tip: 'Just like many, the a says short /e/.',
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
      sentence: 'That was a very tall jump.',
      sentences: [
        'That was a very tall jump.',
        'The kitten curled up in a very soft bed.',
        'We were very proud of our garden.',
      ],
      tip: 'Keep the e close to r — it sounds like /air/.',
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
      sentence: 'My friend shared a sweet pear.',
      sentences: [
        'My friend shared a sweet pear.',
        'A good friend listens when you talk.',
        'I wrote a cheerful note to my friend.',
      ],
      tip: 'I stays before e, and together ie says /e/.',
    },
    {
      id: 'people',
      word: 'people',
      parts: [
        { text: 'p', isHeart: false },
        { text: 'eo', isHeart: true, note: 'says long /e/' },
        { text: 'ple', isHeart: false },
      ],
      sentence: 'Many people waved at the parade.',
      sentences: [
        'Many people waved at the parade.',
        'Kind people help carry heavy bags.',
        'The people clapped after the puppet show.',
      ],
      tip: 'The o is silent inside eo — it says long /e/.',
    },
    {
      id: 'water',
      word: 'water',
      parts: [
        { text: 'w', isHeart: false },
        { text: 'a', isHeart: true, note: 'says /aw/' },
        { text: 't', isHeart: false },
        { text: 'er', isHeart: false },
      ],
      sentence: 'Please water the fern by the window.',
      sentences: [
        'Please water the fern by the window.',
        'Cold water splashed on our warm feet.',
        'Fish glide smoothly through clear water.',
      ],
      tip: 'The a makes an /aw/ sound right after w.',
    },
    {
      id: 'laugh',
      word: 'laugh',
      parts: [
        { text: 'l', isHeart: false },
        { text: 'au', isHeart: true, note: 'says short /a/' },
        { text: 'gh', isHeart: true, note: 'says /f/' },
      ],
      sentence: 'The silly frog made us laugh.',
      sentences: [
        'The silly frog made us laugh.',
        'Her funny joke made everyone laugh aloud.',
        'I heard a happy laugh on the playground.',
      ],
      tip: 'The team au says short /a/ and gh says /f/.',
    },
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
      sentence: 'We smiled because the sun came out.',
      sentences: [
        'We smiled because the sun came out.',
        'Put on your hat because it is windy.',
        'Plants grow tall because they drink rain.',
      ],
      tip: 'Spot the hidden word be at the front.',
    },
    {
      id: 'again',
      word: 'again',
      parts: [
        { text: 'a', isHeart: true, note: 'says /u/' },
        { text: 'g', isHeart: false },
        { text: 'ai', isHeart: true, note: 'says short /e/' },
        { text: 'n', isHeart: false },
      ],
      sentence: 'Let us read that page again.',
      sentences: [
        'Let us read that page again.',
        'The little bird sang its song again.',
        'Please stack the wooden blocks again.',
      ],
      tip: 'First a says /u/, and ai says short /e/ just like said.',
    },
  ],
};

export default level;
