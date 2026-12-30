import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-1',
  title: 'Early Trail',
  lessons: 'Level 1',
  summary: 'Core everyday heart words for beginning readers.',
  words: [
    // Words in this level (reorder or add entries freely).
    {
      id: 'the',
      word: 'the',
      lesson: 'Lesson 12',
      parts: [
        { text: 'th', isHeart: false },
        { text: 'e', isHeart: true, note: 'says /u/' },
      ],
      sentence: 'The cat sat on the warm mat.',
      sentences: [
        'A tiny frog sat on the green leaf.',
        'Please close the wooden door gently.',
        'We found a shiny shell near the pond.',
      ],
      tip: 'Remember the e says a soft /u/ sound at the end.',
    },
    {
      id: 'is',
      word: 'is',
      lesson: 'Lesson 14',
      parts: [
        { text: 'i', isHeart: false },
        { text: 's', isHeart: true, note: 'says /z/' },
      ],
      sentence: 'This book is fun to read.',
      sentences: [
        'This book is fun to read.',
        'My little dog is asleep in the sun.',
        'Today is a bright and breezy morning.',
      ],
      tip: 'The letter s buzzes like a bee to say /z/.',
    },
    {
      id: 'as',
      word: 'as',
      lesson: 'Lesson 14',
      parts: [
        { text: 'a', isHeart: false },
        { text: 's', isHeart: true, note: 'says /z/' },
      ],
      sentence: 'She ran as fast as the wind.',
      sentences: [
        'The bunny is soft as a cloud.',
        'He smiled as soon as the bell rang.',
        'Jump high as you can on the grass.',
      ],
      tip: 'The letter s buzzes to say /z/.',
    },
    {
      id: 'said',
      word: 'said',
      lesson: 'Lesson 16',
      parts: [
        { text: 's', isHeart: false },
        { text: 'ai', isHeart: true, note: 'says /e/ like in bed' },
        { text: 'd', isHeart: false },
      ],
      sentence: 'Sam said hello to his friend.',
      sentences: [
        'Sam said hello to his friend.',
        'Mom said it was time for lunch.',
        'Our teacher said great job today.',
      ],
      tip: 'In said, the team ai says short /e/.',
    },
    {
      id: 'to',
      word: 'to',
      lesson: 'Lesson 18',
      parts: [
        { text: 't', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /oo/' },
      ],
      sentence: 'We walked to the sunny park.',
      sentences: [
        'We walked to the sunny park.',
        'Hand the red crayon to your partner.',
        'I like to draw smiling owls.',
      ],
      tip: 'The single o says /oo/ like in moon.',
    },
    {
      id: 'do',
      word: 'do',
      lesson: 'Lesson 18',
      parts: [
        { text: 'd', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /oo/' },
      ],
      sentence: 'What game do you want to play?',
      sentences: [
        'What game do you want to play?',
        'Please do your best on the puzzle.',
        'We can do a happy dance now.',
      ],
      tip: 'Just like to, the letter o says /oo/.',
    },
    {
      id: 'of',
      word: 'of',
      lesson: 'Lesson 20',
      parts: [
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'f', isHeart: true, note: 'says /v/' },
      ],
      sentence: 'I drank a cold cup of milk.',
      sentences: [
        'I drank a cold cup of milk.',
        'We picked a basket of sweet pears.',
        'She drew a picture of a fox.',
      ],
      tip: 'Both letters are tricky: o says /u/ and f says /v/.',
    },
    {
      id: 'was',
      word: 'was',
      lesson: 'Lesson 24',
      parts: [
        { text: 'w', isHeart: false },
        { text: 'a', isHeart: true, note: 'says /u/' },
        { text: 's', isHeart: true, note: 'says /z/' },
      ],
      sentence: 'The puppy was happy to see us.',
      sentences: [
        'The puppy was happy to see us.',
        'My blue kite was high in the sky.',
        'That story was so silly and fun.',
      ],
      tip: 'The a says /u/ and the s buzzes /z/.',
    },
    {
      id: 'you',
      word: 'you',
      lesson: 'Lesson 28',
      parts: [
        { text: 'y', isHeart: false },
        { text: 'ou', isHeart: true, note: 'says /oo/' },
      ],
      sentence: 'Did you find the hidden key?',
      sentences: [
        'Did you find the hidden key?',
        'I saved a sunny seat for you.',
        'Thank you for sharing the blocks.',
      ],
      tip: 'The ou team says /oo/ right after y.',
    },
    {
      id: 'are',
      word: 'are',
      lesson: 'Lesson 32',
      parts: [
        { text: 'ar', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentence: 'We are ready to read together.',
      sentences: [
        'We are ready to read together.',
        'Three little ducks are in the pond.',
        'My shoes are dry by the door.',
      ],
      tip: 'You hear ar, and the e at the end is silent.',
    },
  ],
};

export default level;
