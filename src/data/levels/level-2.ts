import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-2',
  title: 'Meadow Path',
  lessons: 'Level 2',
  summary: 'Short o and u sounds with -one and -ome word families.',
  words: [
    {
      id: 'some',
      word: 'some',
      distractorGroups: ['nominal'],
      parts: [
        { text: 's', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'm', isHeart: false },
        { text: 'e', isHeart: true, note: 'is silent' },
      ],
      sentences: [
        'May I share some grapes with you?',
        'We painted some stars on dark paper.',
        'Put some seeds inside the bird feeder.',
      ],
      tip: 'The o says the vowel sound in up, and the e is silent.',
    },
    {
      id: 'come',
      word: 'come',
      distractorGroups: ['verbal', 'nominal'],
      parts: [
        { text: 'c', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'm', isHeart: false },
        { text: 'e', isHeart: true, note: 'is silent' },
      ],
      sentences: [
        'Come look at the tiny frog.',
        'Did your cousin come to the picnic?',
        'Please come sit on the soft rug.',
      ],
      tip: 'The o says the vowel sound in up, and the e is silent.',
    },
    {
      id: 'done',
      word: 'done',
      distractorGroups: ['verbal', 'nominal'],
      parts: [
        { text: 'd', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'n', isHeart: false },
        { text: 'e', isHeart: true, note: 'is silent' },
      ],
      sentences: [
        'Our puzzle is finally done.',
        'Ring the bell when you are done.',
        'Well done on spelling that tricky word!',
      ],
      tip: 'The o says the vowel sound in up, and the e is silent.',
    },
    {
      id: 'none',
      word: 'none',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'n', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'n', isHeart: false },
        { text: 'e', isHeart: true, note: 'is silent' },
      ],
      sentences: [
        'None of the cookies are left.',
        'I found none of my blue socks.',
        'None of the seeds have sprouted yet.',
      ],
      tip: 'The o says the vowel sound in up, and the e is silent.',
    },
    {
      id: 'one',
      word: 'one',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'o', isHeart: true, note: 'says the sound at the start of wind, then the vowel sound in up' },
        { text: 'n', isHeart: false },
        { text: 'e', isHeart: true, note: 'is silent' },
      ],
      sentences: [
        'Only one bird sat on the branch.',
        'Pick one sticker from the gold box.',
        'He took one big step across the stone.',
      ],
      tip: 'The o says the sound at the start of wind, then the vowel sound in up, and the e is silent.',
    },
    {
      id: 'once',
      word: 'once',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'o', isHeart: true, note: 'says the sound at the start of wind, then the vowel sound in up' },
        { text: 'n', isHeart: false },
        { text: 'ce', isHeart: true, note: 'says the sound at the start of sun' },
      ],
      sentences: [
        'Once upon a time there was a fox.',
        'Clap your hands once and then smile.',
        'I saw a bright shooting star once.',
      ],
      tip: 'The o says the sound at the start of wind, then the vowel sound in up, and the ce says the sound at the start of sun.',
    },
    {
      id: 'son',
      word: 'son',
      distractorGroups: ['nominal'],
      parts: [
        { text: 's', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'Their son built a tall tower.',
        'The farmer walked with his son.',
        'My son loves to paint turtles.',
      ],
      tip: 'The o says the vowel sound in up.',
    },
    {
      id: 'won',
      word: 'won',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'w', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'Our team won the relay race.',
        'She won a shiny sticker for reading.',
        'He won the game with one last move.',
      ],
      tip: 'The o says the vowel sound in up.',
    },
    {
      id: 'front',
      word: 'front',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'f', isHeart: false },
        { text: 'r', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'n', isHeart: false },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'The garden is in front of our house.',
        'Please stand in front of the line.',
        'A small bug sat on the front step.',
      ],
      tip: 'The o says the vowel sound in up.',
    },
    {
      id: 'month',
      word: 'month',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'm', isHeart: false },
        { text: 'o', isHeart: true, note: 'says the vowel sound in up' },
        { text: 'n', isHeart: false },
        { text: 'th', isHeart: false },
      ],
      sentences: [
        'We read a new book each month.',
        'The month of May has many flowers.',
        'Our class chart shows every month.',
      ],
      tip: 'The o says the vowel sound in up.',
    },
  ],
};

export default level;
