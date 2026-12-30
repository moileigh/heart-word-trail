import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-8',
  title: 'Windy Ridge',
  lessons: 'Level 8',
  summary: 'R-controlled vowels and ough patterns.',
  words: [
    {
      id: 'are',
      word: 'are',
      parts: [
        { text: 'ar', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentences: [
        'We are ready to read together.',
        'Three little ducks are in the pond.',
        'My shoes are dry by the door.',
      ],
      tip: 'You hear ar, and the e at the end is silent.',
    },
    {
      id: 'were',
      word: 'were',
      parts: [
        { text: 'w', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says /er/' },
      ],
      sentences: [
        'They were planting seeds today.',
        'The frogs were hopping by the brook.',
        'We were happy to see the rainbow.',
      ],
      tip: 'All three letters ere work together to say /er/.',
    },
    {
      id: 'where',
      word: 'where',
      parts: [
        { text: 'wh', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says /air/' },
      ],
      sentences: [
        'Where did my red hat go?',
        'Do you know where the scissors belong?',
        'We found the cave where bears sleep.',
      ],
      tip: 'Starts with wh for a question and ends like there.',
    },
    {
      id: 'there',
      word: 'there',
      parts: [
        { text: 'th', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says /air/' },
      ],
      sentences: [
        'Look over there by the oak tree.',
        'My red mittens are resting over there.',
        'Is there a bookmark inside that book?',
      ],
      tip: 'Remember there has the word here hiding inside it.',
    },
    {
      id: 'their',
      word: 'their',
      parts: [
        { text: 'th', isHeart: false },
        { text: 'eir', isHeart: true, note: 'says /air/' },
      ],
      sentences: [
        'The kids put their boots by the door.',
        'Their dog loves to chase bubbles.',
        'We shared their picnic blanket.',
      ],
      tip: 'The eir team says /air/ like in there.',
    },
    {
      id: 'here',
      word: 'here',
      parts: [
        { text: 'h', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says /eer/' },
      ],
      sentences: [
        'Please sit here beside me.',
        'Here is the book you wanted.',
        'The kittens hid here under the chair.',
      ],
      tip: 'The ere team says /eer/ like in ear.',
    },
    {
      id: 'four',
      word: 'four',
      parts: [
        { text: 'f', isHeart: false },
        { text: 'our', isHeart: true, note: 'says /or/' },
      ],
      sentences: [
        'Four little ducks swam across the pond.',
        'I found four shiny rocks.',
        'We need four more plates for dinner.',
      ],
      tip: 'The our team says /or/ like in your.',
    },
    {
      id: 'your',
      word: 'your',
      parts: [
        { text: 'y', isHeart: false },
        { text: 'our', isHeart: true, note: 'says /or/' },
      ],
      sentences: [
        'Put your coat on the hook.',
        'Wave your hand when you hear the chime.',
        'Remember to bring your snack box.',
      ],
      tip: 'The letters our team up to say /or/.',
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
      sentences: [
        'Please water the fern by the window.',
        'Cold water splashed on our warm feet.',
        'Fish glide smoothly through clear water.',
      ],
      tip: 'The a makes an /aw/ sound right after w.',
    },
    {
      id: 'through',
      word: 'through',
      parts: [
        { text: 'thr', isHeart: false },
        { text: 'ough', isHeart: true, note: 'says /oo/' },
      ],
      sentences: [
        'The train went through the dark tunnel.',
        'We looked through the window at the rain.',
        'The caterpillar crawled through the leaves.',
      ],
      tip: 'The ough team says /oo/ in through.',
    },
    {
      id: 'thought',
      word: 'thought',
      parts: [
        { text: 'th', isHeart: false },
        { text: 'ough', isHeart: true, note: 'says /aw/' },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'I thought about my favorite story.',
        'She thought the puzzle was fun.',
        'He thought carefully before he answered.',
      ],
      tip: 'The ough team says /aw/ in thought.',
    },
  ],
};

export default level;
