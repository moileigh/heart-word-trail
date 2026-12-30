import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-3',
  title: 'Fern Ridge',
  lessons: 'Level 3',
  summary: 'Question words and tricky vowel teams to master.',
  words: [
    {
      id: 'once',
      word: 'once',
      lesson: 'Lesson 55',
      parts: [
        { text: 'o', isHeart: true, note: 'says /w/ /u/' },
        { text: 'n', isHeart: false },
        { text: 'ce', isHeart: true, note: 'says /s/' },
      ],
      sentence: 'Once upon a time there was a fox.',
      sentences: [
        'Once upon a time there was a fox.',
        'Clap your hands once and then smile.',
        'I saw a bright shooting star once.',
      ],
      tip: 'Like one, it starts with /w/ /u/ and ends with soft /s/.',
    },
    {
      id: 'two',
      word: 'two',
      lesson: 'Lesson 57',
      parts: [
        { text: 't', isHeart: false },
        { text: 'w', isHeart: true, note: 'silent w' },
        { text: 'o', isHeart: true, note: 'says /oo/' },
      ],
      sentence: 'I see two ducks in the pond.',
      sentences: [
        'I see two ducks in the pond.',
        'We baked two trays of warm muffins.',
        'She tied two ribbons on her hat.',
      ],
      tip: 'The w is silent like in twice, and o says /oo/.',
    },
    {
      id: 'does',
      word: 'does',
      lesson: 'Lesson 59',
      parts: [
        { text: 'd', isHeart: false },
        { text: 'oe', isHeart: true, note: 'says /u/' },
        { text: 's', isHeart: true, note: 'says /z/' },
      ],
      sentence: 'Does the bus stop at the corner?',
      sentences: [
        'Does the bus stop at the corner?',
        'What sound does a sleepy owl make?',
        'He always does a tidy cleanup.',
      ],
      tip: 'Built from do + es, but oe says /u/ and s says /z/.',
    },
    {
      id: 'were',
      word: 'were',
      lesson: 'Lesson 61',
      parts: [
        { text: 'w', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says /er/' },
      ],
      sentence: 'They were planting seeds today.',
      sentences: [
        'They were planting seeds today.',
        'The frogs were hopping by the brook.',
        'We were happy to see the rainbow.',
      ],
      tip: 'All three letters ere work together to say /er/.',
    },
    {
      id: 'there',
      word: 'there',
      lesson: 'Lesson 63',
      parts: [
        { text: 'th', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says /air/' },
      ],
      sentence: 'Look over there by the oak tree.',
      sentences: [
        'Look over there by the oak tree.',
        'My red mittens are resting over there.',
        'Is there a bookmark inside that book?',
      ],
      tip: 'Remember there has the word here hiding inside it.',
    },
    {
      id: 'where',
      word: 'where',
      lesson: 'Lesson 63',
      parts: [
        { text: 'wh', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says /air/' },
      ],
      sentence: 'Where did my red hat go?',
      sentences: [
        'Where did my red hat go?',
        'Do you know where the scissors belong?',
        'We found the cave where bears sleep.',
      ],
      tip: 'Starts with wh for a question and ends like there.',
    },
    {
      id: 'what',
      word: 'what',
      lesson: 'Lesson 65',
      parts: [
        { text: 'wh', isHeart: false },
        { text: 'a', isHeart: true, note: 'says /u/' },
        { text: 't', isHeart: false },
      ],
      sentence: 'What color is your new backpack?',
      sentences: [
        'What color is your new backpack?',
        'Look what the tiny ants carried home.',
        'What time does our story start?',
      ],
      tip: 'The letter a says short /u/ right after wh.',
    },
    {
      id: 'who',
      word: 'who',
      lesson: 'Lesson 66',
      parts: [
        { text: 'wh', isHeart: true, note: 'says /h/' },
        { text: 'o', isHeart: true, note: 'says /oo/' },
      ],
      sentence: 'Who knocked on the wooden door?',
      sentences: [
        'Who knocked on the wooden door?',
        'Guess who drew the smiling turtle.',
        'Who wants to read the next page?',
      ],
      tip: 'The w is silent so wh says /h/, and o says /oo/.',
    },
    {
      id: 'could',
      word: 'could',
      lesson: 'Lesson 74',
      parts: [
        { text: 'c', isHeart: false },
        { text: 'oul', isHeart: true, note: 'silent l, says /oo/' },
        { text: 'd', isHeart: false },
      ],
      sentence: 'She could hear the rain outside.',
      sentences: [
        'She could hear the rain outside.',
        'I wish we could fly like a swallow.',
        'He could jump over the shallow puddle.',
      ],
      tip: 'Look at the silent l inside oul — it makes /oo/.',
    },
    {
      id: 'would',
      word: 'would',
      lesson: 'Lesson 74',
      parts: [
        { text: 'w', isHeart: false },
        { text: 'oul', isHeart: true, note: 'silent l, says /oo/' },
        { text: 'd', isHeart: false },
      ],
      sentence: 'Would you like to paint with me?',
      sentences: [
        'Would you like to paint with me?',
        'The puppy would chase its fluffy tail.',
        'Would a snail win a fast race?',
      ],
      tip: 'Same oul heart pattern as could, with a silent l.',
    },
  ],
};

export default level;
