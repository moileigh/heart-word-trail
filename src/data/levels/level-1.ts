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
      distractorGroups: ['nominal'],
      parts: [
        { text: 'th', isHeart: false },
        { text: 'e', isHeart: true, note: 'says the vowel sound in up' },
      ],
      sentences: [
        'The cat sat on the warm mat.',
        'A tiny frog sat on the green leaf.',
        'Please close the wooden door gently.',
        'We found a shiny shell near the pond.',
      ],
      tip: 'The e says the vowel sound in up.',
    },
    {
      id: 'is',
      word: 'is',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'i', isHeart: false },
        { text: 's', isHeart: true, note: 'says the sound at the start of zoo' },
      ],
      sentences: [
        'This book is fun to read.',
        'My little dog is asleep in the sun.',
        'Today is a bright and breezy morning.',
      ],
      tip: 'The s says the sound at the start of zoo.',
    },
    {
      id: 'as',
      word: 'as',
      distractorGroups: ['nominal', 'conjunction'],
      parts: [
        { text: 'a', isHeart: false },
        { text: 's', isHeart: true, note: 'says the sound at the start of zoo' },
      ],
      sentences: [
        'She ran as fast as the wind.',
        'The bunny is soft as a cloud.',
        'He smiled as soon as the bell rang.',
        'Jump high as you can on the grass.',
      ],
      tip: 'The s says the sound at the start of zoo.',
    },
    {
      id: 'of',
      word: 'of',
      distractorGroups: ['preposition'],
      parts: [
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'f', isHeart: true, note: 'says the sound at the start of van' },
      ],
      sentences: [
        'I drank a cold cup of milk.',
        'We picked a basket of sweet pears.',
        'She drew a picture of a fox.',
      ],
      tip: 'The o says the vowel sound in up, and the f says the sound at the start of van.',
    },
    {
      id: 'to',
      word: 'to',
      distractorGroups: ['preposition'],
      parts: [
        { text: 't', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in moon' },
      ],
      sentences: [
        'We walked to the sunny park.',
        'Hand the red crayon to your partner.',
        'I like to draw smiling owls.',
      ],
      tip: 'The o says the vowel sound in moon.',
    },
    {
      id: 'do',
      word: 'do',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'd', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in moon' },
      ],
      sentences: [
        'What game do you want to play?',
        'Please do your best on the puzzle.',
        'We can do a happy dance now.',
      ],
      tip: 'The o says the vowel sound in moon.',
    },
    {
      id: 'was',
      word: 'was',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'w', isHeart: false },
        { text: 'a', isHeart: true, note: 'says the vowel sound in up' },
        { text: 's', isHeart: true, note: 'says the sound at the start of zoo' },
      ],
      sentences: [
        'The puppy was happy to see us.',
        'My blue kite was high in the sky.',
        'That story was so silly and fun.',
      ],
      tip: 'The a says the vowel sound in up, and the s says the sound at the start of zoo.',
    },
    {
      id: 'what',
      word: 'what',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'wh', isHeart: false },
        { text: 'a', isHeart: true, note: 'says the vowel sound in up' },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'What color is your new backpack?',
        'Look what the tiny ants carried home.',
        'What time does our story start?',
      ],
      tip: 'The a says the vowel sound in up.',
    },
    {
      id: 'want',
      word: 'want',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'w', isHeart: false },
        { text: 'a', isHeart: true, note: 'says the vowel sound in hot' },
        { text: 'n', isHeart: false },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'I want to read this story.',
        'Do you want a turn on the swing?',
        'We want to build a tall sandcastle.',
      ],
      tip: 'The a says the vowel sound in hot.',
    },
    {
      id: 'from',
      word: 'from',
      distractorGroups: ['preposition'],
      parts: [
        { text: 'f', isHeart: false },
        { text: 'r', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'm', isHeart: false },
      ],
      sentences: [
        'The card is from my teacher.',
        'A squirrel ran from the tall oak tree.',
        'We watched rain fall from the clouds.',
      ],
      tip: 'The o says the vowel sound in up.',
    },
    {
      id: 'you',
      word: 'you',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'y', isHeart: false },
        { text: 'ou', isHeart: true, note: 'says the vowel sound in moon' },
      ],
      sentences: [
        'Did you find the hidden key?',
        'I saved a sunny seat for you.',
        'Thank you for sharing the blocks.',
      ],
      tip: 'The ou says the vowel sound in moon.',
    },
  ],
};

export default level;
