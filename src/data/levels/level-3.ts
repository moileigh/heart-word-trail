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
      parts: [
        { text: 's', isHeart: false },
        { text: 'ai', isHeart: true, note: 'says /e/ like in bed' },
        { text: 'd', isHeart: false },
      ],
      sentences: [
        'Sam said hello to his friend.',
        'Mom said it was time for lunch.',
        'Our teacher said great job today.',
      ],
      tip: 'In said, the team ai says short /e/.',
    },
    {
      id: 'says',
      word: 'says',
      parts: [
        { text: 's', isHeart: false },
        { text: 'ay', isHeart: true, note: 'says short /e/' },
        { text: 's', isHeart: true, note: 'says /z/' },
      ],
      sentences: [
        'She says hello to every neighbor.',
        'The sign says to keep off the grass.',
        'Dad says we can bake cookies.',
      ],
      tip: 'The ay says short /e/ and the s buzzes /z/.',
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
      sentences: [
        'Let us read that page again.',
        'The little bird sang its song again.',
        'Please stack the wooden blocks again.',
      ],
      tip: 'First a says /u/, and ai says short /e/ just like said.',
    },
    {
      id: 'against',
      word: 'against',
      parts: [
        { text: 'a', isHeart: true, note: 'says /u/' },
        { text: 'g', isHeart: false },
        { text: 'ai', isHeart: true, note: 'says short /e/' },
        { text: 'n', isHeart: false },
        { text: 's', isHeart: false },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'The blue kite leaned against the tree.',
        'We stacked the blocks against the wall.',
        'She swam against the gentle current.',
      ],
      tip: 'The first a says /u/ and ai says short /e/ like in said.',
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
      sentences: [
        'Do you have any extra pencils?',
        'I did not spill any paint today.',
        'Pick any trail you want to explore.',
      ],
      tip: 'Just like many, the a says short /e/.',
    },
    {
      id: 'anyone',
      word: 'anyone',
      parts: [
        { text: 'a', isHeart: true, note: 'says /e/' },
        { text: 'n', isHeart: false },
        { text: 'y', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /w/ /u/' },
        { text: 'n', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentences: [
        'Anyone can join the garden game.',
        'Did anyone see my red hat?',
        'Is anyone ready for a story?',
      ],
      tip: 'It hides any + one: a says /e/ and o says /w/ /u/.',
    },
    {
      id: 'been',
      word: 'been',
      parts: [
        { text: 'b', isHeart: false },
        { text: 'ee', isHeart: true, note: 'says short /i/' },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'I have been waiting for the bus.',
        'She has been reading all morning.',
        'We have been friends since preschool.',
      ],
      tip: 'The ee says short /i/ like in sit.',
    },
    {
      id: 'goes',
      word: 'goes',
      parts: [
        { text: 'g', isHeart: false },
        { text: 'oe', isHeart: true, note: 'says long /o/' },
        { text: 's', isHeart: true, note: 'says /z/' },
      ],
      sentences: [
        'The bus goes down the hill.',
        'The river goes past our school.',
        'My dog goes to the park each morning.',
      ],
      tip: 'The oe says long /o/ and the s says /z/.',
    },
    {
      id: 'does',
      word: 'does',
      parts: [
        { text: 'd', isHeart: false },
        { text: 'oe', isHeart: true, note: 'says /u/' },
        { text: 's', isHeart: true, note: 'says /z/' },
      ],
      sentences: [
        'Does the bus stop at the corner?',
        'What sound does a sleepy owl make?',
        'He always does a tidy cleanup.',
      ],
      tip: 'Built from do + es, but oe says /u/ and s says /z/.',
    },
  ],
};

export default level;
