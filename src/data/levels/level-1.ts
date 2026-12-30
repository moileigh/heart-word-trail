import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-1',
  title: 'Early Trail',
  lessons: 'Level 1',
  summary: 'Core everyday heart words for beginning readers.',
  words: [
    {
      id: 'the',
      word: 'the',
      parts: [
        { text: 'th', isHeart: false },
        { text: 'e', isHeart: true, note: 'says /u/' },
      ],
      sentences: [
        'The cat sat on the warm mat.',
        'A tiny frog sat on the green leaf.',
        'Please close the wooden door gently.',
        'We found a shiny shell near the pond.',
      ],
      tip: 'Remember the e says a soft /u/ sound at the end.',
    },
    {
      id: 'is',
      word: 'is',
      parts: [
        { text: 'i', isHeart: false },
        { text: 's', isHeart: true, note: 'says /z/' },
      ],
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
      parts: [
        { text: 'a', isHeart: false },
        { text: 's', isHeart: true, note: 'says /z/' },
      ],
      sentences: [
        'She ran as fast as the wind.',
        'The bunny is soft as a cloud.',
        'He smiled as soon as the bell rang.',
        'Jump high as you can on the grass.',
      ],
      tip: 'The letter s buzzes to say /z/.',
    },
    {
      id: 'of',
      word: 'of',
      parts: [
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'f', isHeart: true, note: 'says /v/' },
      ],
      sentences: [
        'I drank a cold cup of milk.',
        'We picked a basket of sweet pears.',
        'She drew a picture of a fox.',
      ],
      tip: 'Both letters are tricky: o says /u/ and f says /v/.',
    },
    {
      id: 'to',
      word: 'to',
      parts: [
        { text: 't', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /oo/' },
      ],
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
      parts: [
        { text: 'd', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /oo/' },
      ],
      sentences: [
        'What game do you want to play?',
        'Please do your best on the puzzle.',
        'We can do a happy dance now.',
      ],
      tip: 'Just like to, the letter o says /oo/.',
    },
    {
      id: 'was',
      word: 'was',
      parts: [
        { text: 'w', isHeart: false },
        { text: 'a', isHeart: true, note: 'says /u/' },
        { text: 's', isHeart: true, note: 'says /z/' },
      ],
      sentences: [
        'The puppy was happy to see us.',
        'My blue kite was high in the sky.',
        'That story was so silly and fun.',
      ],
      tip: 'The a says /u/ and the s buzzes /z/.',
    },
    {
      id: 'what',
      word: 'what',
      parts: [
        { text: 'wh', isHeart: false },
        { text: 'a', isHeart: true, note: 'says /u/' },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'What color is your new backpack?',
        'Look what the tiny ants carried home.',
        'What time does our story start?',
      ],
      tip: 'The letter a says short /u/ right after wh.',
    },
    {
      id: 'want',
      word: 'want',
      parts: [
        { text: 'w', isHeart: false },
        { text: 'a', isHeart: true, note: 'says /o/' },
        { text: 'n', isHeart: false },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'I want to read this story.',
        'Do you want a turn on the swing?',
        'We want to build a tall sandcastle.',
      ],
      tip: 'The letter a says short /o/ like in hot.',
    },
    {
      id: 'from',
      word: 'from',
      parts: [
        { text: 'f', isHeart: false },
        { text: 'r', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'm', isHeart: false },
      ],
      sentences: [
        'The card is from my teacher.',
        'A squirrel ran from the tall oak tree.',
        'We watched rain fall from the clouds.',
      ],
      tip: 'The o says short /u/ like in up.',
    },
    {
      id: 'you',
      word: 'you',
      parts: [
        { text: 'y', isHeart: false },
        { text: 'ou', isHeart: true, note: 'says /oo/' },
      ],
      sentences: [
        'Did you find the hidden key?',
        'I saved a sunny seat for you.',
        'Thank you for sharing the blocks.',
      ],
      tip: 'The ou team says /oo/ right after y.',
    },
  ],
};

export default level;
