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
      parts: [
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'th', isHeart: false },
        { text: 'er', isHeart: true, note: 'says /er/' },
      ],
      sentences: [
        'I read one book, then the other.',
        'The other shoe is under the bed.',
        'We helped each other clean the room.',
      ],
      tip: 'The o says /u/ and er says /er/.',
    },
    {
      id: 'another',
      word: 'another',
      parts: [
        { text: 'a', isHeart: true, note: 'says /u/' },
        { text: 'n', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'th', isHeart: false },
        { text: 'er', isHeart: true, note: 'says /er/' },
      ],
      sentences: [
        'Can I have another apple?',
        'We read another chapter at bedtime.',
        'She drew another picture of a cat.',
      ],
      tip: 'It starts like other: a and o say /u/ and er says /er/.',
    },
    {
      id: 'mother',
      word: 'mother',
      parts: [
        { text: 'm', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'th', isHeart: false },
        { text: 'er', isHeart: true, note: 'says /er/' },
      ],
      sentences: [
        'My mother packed a picnic lunch.',
        'Mother read us a sleepy story.',
        'His mother helped him tie his shoes.',
      ],
      tip: 'The o says /u/ and er says /er/.',
    },
    {
      id: 'brother',
      word: 'brother',
      parts: [
        { text: 'b', isHeart: false },
        { text: 'r', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'th', isHeart: false },
        { text: 'er', isHeart: true, note: 'says /er/' },
      ],
      sentences: [
        'My brother built a cardboard fort.',
        'Her brother shared his crayons.',
        'The little brother laughed at the puppy.',
      ],
      tip: 'The o says /u/ and er says /er/, just like mother.',
    },
    {
      id: 'nothing',
      word: 'nothing',
      parts: [
        { text: 'n', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'th', isHeart: false },
        { text: 'i', isHeart: false },
        { text: 'ng', isHeart: false },
      ],
      sentences: [
        'There is nothing in the empty box.',
        'I heard nothing during the quiet snow.',
        'He said nothing and kept reading.',
      ],
      tip: 'The o says short /u/ like in up.',
    },
    {
      id: 'into',
      word: 'into',
      parts: [
        { text: 'i', isHeart: false },
        { text: 'n', isHeart: false },
        { text: 't', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /oo/' },
      ],
      sentences: [
        'The frog hopped into the pond.',
        'Please put your boots into the basket.',
        'She cut the paper into two pieces.',
      ],
      tip: 'The final o says /oo/ like in to.',
    },
    {
      id: 'who',
      word: 'who',
      parts: [
        { text: 'wh', isHeart: true, note: 'says /h/' },
        { text: 'o', isHeart: true, note: 'says /oo/' },
      ],
      sentences: [
        'Who knocked on the wooden door?',
        'Guess who drew the smiling turtle.',
        'Who wants to read the next page?',
      ],
      tip: 'The w is silent so wh says /h/, and o says /oo/.',
    },
    {
      id: 'whose',
      word: 'whose',
      parts: [
        { text: 'wh', isHeart: true, note: 'says /h/' },
        { text: 'o', isHeart: true, note: 'says /oo/' },
        { text: 'se', isHeart: true, note: 'says /z/' },
      ],
      sentences: [
        'Whose coat is hanging by the door?',
        'Do you know whose pencil this is?',
        'Whose turn is it to feed the fish?',
      ],
      tip: 'The w is silent, o says /oo/, and se says /z/.',
    },
    {
      id: 'women',
      word: 'women',
      parts: [
        { text: 'w', isHeart: false },
        { text: 'o', isHeart: true, note: 'says short /i/' },
        { text: 'm', isHeart: false },
        { text: 'e', isHeart: true, note: 'says short /i/' },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'Two women planted flowers by the gate.',
        'The women shared their picnic blankets.',
        'Many women in our town volunteer.',
      ],
      tip: 'The o and e both say short /i/ in women.',
    },
    {
      id: 'woman',
      word: 'woman',
      parts: [
        { text: 'w', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /oo/ as in book' },
        { text: 'm', isHeart: false },
        { text: 'a', isHeart: true, note: 'says /u/' },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'A kind woman helped us find the bus.',
        'The woman painted a bright mural.',
        'One woman sang while the children clapped.',
      ],
      tip: 'The o says /oo/ as in book and the a says /u/.',
    },
  ],
};

export default level;
