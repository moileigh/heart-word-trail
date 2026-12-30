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
      distractorGroups: ['verbal'],
      parts: [
        { text: 'ar', isHeart: false },
        { text: 'e', isHeart: true, note: 'is silent' },
      ],
      sentences: [
        'We are ready to read together.',
        'Three little ducks are in the pond.',
        'My shoes are dry by the door.',
      ],
      tip: 'The ar says the vowel sound in car, and the e is silent.',
    },
    {
      id: 'were',
      word: 'were',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'w', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says the vowel sound in her' },
      ],
      sentences: [
        'They were planting seeds today.',
        'The frogs were hopping by the brook.',
        'We were happy to see the rainbow.',
      ],
      tip: 'The ere says the vowel sound in her.',
    },
    {
      id: 'where',
      word: 'where',
      distractorGroups: ['nominal', 'preposition'],
      parts: [
        { text: 'wh', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says the vowel sound in hair' },
      ],
      sentences: [
        'Where did my red hat go?',
        'Do you know where the scissors belong?',
        'We found the cave where bears sleep.',
      ],
      tip: 'The ere says the vowel sound in hair.',
    },
    {
      id: 'there',
      word: 'there',
      distractorGroups: ['nominal', 'preposition'],
      parts: [
        { text: 'th', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says the vowel sound in hair' },
      ],
      sentences: [
        'Look over there by the oak tree.',
        'My red mittens are resting over there.',
        'Is there a bookmark inside that book?',
      ],
      tip: 'The ere says the vowel sound in hair.',
    },
    {
      id: 'their',
      word: 'their',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'th', isHeart: false },
        { text: 'eir', isHeart: true, note: 'says the vowel sound in hair' },
      ],
      sentences: [
        'The kids put their boots by the door.',
        'Their dog loves to chase bubbles.',
        'We shared their picnic blanket.',
      ],
      tip: 'The eir says the vowel sound in hair.',
    },
    {
      id: 'here',
      word: 'here',
      distractorGroups: ['nominal', 'preposition'],
      parts: [
        { text: 'h', isHeart: false },
        { text: 'ere', isHeart: true, note: 'says the vowel sound in ear' },
      ],
      sentences: [
        'Please sit here beside me.',
        'Here is the book you wanted.',
        'The kittens hid here under the chair.',
      ],
      tip: 'The ere says the vowel sound in ear.',
    },
    {
      id: 'four',
      word: 'four',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'f', isHeart: false },
        { text: 'our', isHeart: true, note: 'says the vowel sound in for' },
      ],
      sentences: [
        'Four little ducks swam across the pond.',
        'I found four shiny rocks.',
        'We need four more plates for dinner.',
      ],
      tip: 'The our says the vowel sound in for.',
    },
    {
      id: 'your',
      word: 'your',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'y', isHeart: false },
        { text: 'our', isHeart: true, note: 'says the vowel sound in for' },
      ],
      sentences: [
        'Put your coat on the hook.',
        'Wave your hand when you hear the chime.',
        'Remember to bring your snack box.',
      ],
      tip: 'The our says the vowel sound in for.',
    },
    {
      id: 'water',
      word: 'water',
      distractorGroups: ['verbal', 'nominal'],
      parts: [
        { text: 'w', isHeart: false },
        { text: 'a', isHeart: true, note: 'says the vowel sound in saw' },
        { text: 't', isHeart: false },
        { text: 'er', isHeart: false },
      ],
      sentences: [
        'Please water the fern by the window.',
        'Cold water splashed on our warm feet.',
        'Fish glide smoothly through clear water.',
      ],
      tip: 'The a says the vowel sound in saw right after w.',
    },
    {
      id: 'through',
      word: 'through',
      distractorGroups: ['preposition'],
      parts: [
        { text: 'thr', isHeart: false },
        { text: 'ough', isHeart: true, note: 'says the vowel sound in moon' },
      ],
      sentences: [
        'The train went through the dark tunnel.',
        'We looked through the window at the rain.',
        'The caterpillar crawled through the leaves.',
      ],
      tip: 'The ough says the vowel sound in moon.',
    },
    {
      id: 'thought',
      word: 'thought',
      distractorGroups: ['verbal', 'nominal'],
      parts: [
        { text: 'th', isHeart: false },
        { text: 'ough', isHeart: true, note: 'says the vowel sound in saw' },
        { text: 't', isHeart: false },
      ],
      sentences: [
        'I thought about my favorite story.',
        'She thought the puzzle was fun.',
        'He thought carefully before he answered.',
      ],
      tip: 'The ough says the vowel sound in saw.',
    },
  ],
};

export default level;
