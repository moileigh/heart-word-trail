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
      parts: [
        { text: 's', isHeart: true, note: 'says /sh/' },
        { text: 'ure', isHeart: true, note: 'says /oor/' },
      ],
      sentences: [
        'I am sure I put my hat here.',
        'Make sure your hands are clean.',
        'She was sure she heard a bird.',
      ],
      tip: 'The s says /sh/ and ure says /oor/.',
    },
    {
      id: 'push',
      word: 'push',
      parts: [
        { text: 'p', isHeart: false },
        { text: 'u', isHeart: true, note: 'says /oo/ as in book' },
        { text: 'sh', isHeart: false },
      ],
      sentences: [
        'Please push the door open gently.',
        'We push the shopping cart together.',
        'The wind can push the kite high.',
      ],
      tip: 'The u says /oo/ like in book.',
    },
    {
      id: 'pull',
      word: 'pull',
      parts: [
        { text: 'p', isHeart: false },
        { text: 'u', isHeart: true, note: 'says /oo/ as in book' },
        { text: 'll', isHeart: false },
      ],
      sentences: [
        'Pull the wagon up the small hill.',
        'I pull my hood up when it rains.',
        'Let us pull the rope together.',
      ],
      tip: 'The u says /oo/ like in book.',
    },
    {
      id: 'full',
      word: 'full',
      parts: [
        { text: 'f', isHeart: false },
        { text: 'u', isHeart: true, note: 'says /oo/ as in book' },
        { text: 'll', isHeart: false },
      ],
      sentences: [
        'My cup is full of cold water.',
        'The basket is full of ripe apples.',
        'The bus was full of happy singers.',
      ],
      tip: 'The u says /oo/ like in book; full rhymes with pull.',
    },
    {
      id: 'put',
      word: 'put',
      parts: [
        { text: 'p', isHeart: false },
        { text: 'u', isHeart: true, note: 'says /oo/ as in book' },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'Put your shoes by the door.',
        'I put a sticker on my chart.',
        'Please put the books back on the shelf.',
      ],
      tip: 'The u says /oo/ like in book.',
    },
    {
      id: 'have',
      word: 'have',
      parts: [
        { text: 'h', isHeart: false },
        { text: 'a', isHeart: false },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent helper e' },
      ],
      sentences: [
        'I have three red apples.',
        'Do we have time for one more song?',
        'You have a bright yellow umbrella.',
      ],
      tip: 'English words never end in v, so silent e helps out.',
    },
    {
      id: 'give',
      word: 'give',
      parts: [
        { text: 'g', isHeart: false },
        { text: 'i', isHeart: false },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent helper e' },
      ],
      sentences: [
        'Please give me the blue crayon.',
        'Let us give the dog a fresh treat.',
        'Grandma likes to give warm hugs.',
      ],
      tip: 'The e stays silent so the i stays short.',
    },
    {
      id: 'live',
      word: 'live',
      parts: [
        { text: 'l', isHeart: false },
        { text: 'i', isHeart: false },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent helper e' },
      ],
      sentences: [
        'I live in a yellow house.',
        'Many birds live near the pond.',
        'We live close to the park.',
      ],
      tip: 'The e is silent so the i stays short.',
    },
    {
      id: 'love',
      word: 'love',
      parts: [
        { text: 'l', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent helper e' },
      ],
      sentences: [
        'We love listening to stories.',
        'I love jumping in crisp autumn leaves.',
        'Our class will love this new game.',
      ],
      tip: 'The o says /u/ and the e keeps v company.',
    },
    {
      id: 'above',
      word: 'above',
      parts: [
        { text: 'a', isHeart: true, note: 'says /u/' },
        { text: 'b', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentences: [
        'The moon glowed above the dark hills.',
        'Hang your coat above the bench.',
        'A tiny bird flew above the trees.',
      ],
      tip: 'The a and o say /u/, and the final e is silent.',
    },
  ],
};

export default level;
