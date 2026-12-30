import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-7',
  title: 'Whispering Woods',
  lessons: 'Level 7',
  summary: 'Silent letters and unexpected consonants.',
  words: [
    {
      id: 'walk',
      word: 'walk',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'w', isHeart: false },
        { text: 'al', isHeart: true, note: 'says the vowel sound in saw, with a silent l' },
        { text: 'k', isHeart: false },
      ],
      sentences: [
        'We walk to school when the weather is nice.',
        'The dog likes to walk by the river.',
        'I walk slowly across the mossy rocks.',
      ],
      tip: 'The al says the vowel sound in saw, with a silent l.',
    },
    {
      id: 'talk',
      word: 'talk',
      distractorGroups: ['verbal'],
      parts: [
        { text: 't', isHeart: false },
        { text: 'al', isHeart: true, note: 'says the vowel sound in saw, with a silent l' },
        { text: 'k', isHeart: false },
      ],
      sentences: [
        'Please talk softly in the library.',
        'We talk about our favorite animals at lunch.',
        'The two friends talk while they draw.',
      ],
      tip: 'The al says the vowel sound in saw, with a silent l.',
    },
    {
      id: 'half',
      word: 'half',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'h', isHeart: false },
        { text: 'al', isHeart: true, note: 'says the vowel sound in cat, with a silent l' },
        { text: 'f', isHeart: false },
      ],
      sentences: [
        'I ate half of my sandwich.',
        'Half the class painted a mural.',
        'She poured half the juice into a cup.',
      ],
      tip: 'The al says the vowel sound in cat, with a silent l.',
    },
    {
      id: 'could',
      word: 'could',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'c', isHeart: false },
        { text: 'oul', isHeart: true, note: 'says the vowel sound in book, with a silent l' },
        { text: 'd', isHeart: false },
      ],
      sentences: [
        'She could hear the rain outside.',
        'I wish we could fly like a swallow.',
        'He could jump over the shallow puddle.',
      ],
      tip: 'The oul says the vowel sound in book, with a silent l.',
    },
    {
      id: 'would',
      word: 'would',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'w', isHeart: false },
        { text: 'oul', isHeart: true, note: 'says the vowel sound in book, with a silent l' },
        { text: 'd', isHeart: false },
      ],
      sentences: [
        'Would you like to paint with me?',
        'The puppy would chase its fluffy tail.',
        'Would a snail win a fast race?',
      ],
      tip: 'The oul says the vowel sound in book, with a silent l.',
    },
    {
      id: 'should',
      word: 'should',
      distractorGroups: ['verbal'],
      parts: [
        { text: 'sh', isHeart: false },
        { text: 'oul', isHeart: true, note: 'says the vowel sound in book, with a silent l' },
        { text: 'd', isHeart: false },
      ],
      sentences: [
        'We should tidy up the craft mat.',
        'You should wear boots in the snow.',
        'Where should we hang this painting?',
      ],
      tip: 'The oul says the vowel sound in book, with a silent l.',
    },
    {
      id: 'often',
      word: 'often',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'o', isHeart: false },
        { text: 'f', isHeart: false },
        { text: 't', isHeart: true, note: 'is silent' },
        { text: 'e', isHeart: false },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'We often read together after dinner.',
        'I often draw birds in my notebook.',
        'She often helps water the classroom plants.',
      ],
      tip: 'The t is silent.',
    },
    {
      id: 'answer',
      word: 'answer',
      distractorGroups: ['verbal', 'nominal'],
      parts: [
        { text: 'a', isHeart: false },
        { text: 'n', isHeart: false },
        { text: 's', isHeart: false },
        { text: 'w', isHeart: true, note: 'is silent' },
        { text: 'er', isHeart: false },
      ],
      sentences: [
        'Please answer the question politely.',
        'I raised my hand to answer.',
        'Her answer made everyone smile.',
      ],
      tip: 'The w is silent.',
    },
    {
      id: 'hour',
      word: 'hour',
      distractorGroups: ['nominal'],
      parts: [
        { text: 'h', isHeart: true, note: 'is silent' },
        { text: 'our', isHeart: true, note: 'says the same sound as our' },
      ],
      sentences: [
        'We played outside for an hour.',
        'The bus will arrive in half an hour.',
        'She practiced piano for one hour.',
      ],
      tip: 'The h is silent, so hour sounds just like our.',
    },
    {
      id: 'laugh',
      word: 'laugh',
      distractorGroups: ['verbal', 'nominal'],
      parts: [
        { text: 'l', isHeart: false },
        { text: 'au', isHeart: true, note: 'says the vowel sound in cat' },
        { text: 'gh', isHeart: true, note: 'says the sound at the start of fish' },
      ],
      sentences: [
        'The silly frog made us laugh.',
        'Her funny joke made everyone laugh aloud.',
        'I heard a happy laugh on the playground.',
      ],
      tip: 'The au says the vowel sound in cat, and the gh says the sound at the start of fish.',
    },
    {
      id: 'two',
      word: 'two',
      distractorGroups: ['nominal'],
      parts: [
        { text: 't', isHeart: false },
        { text: 'w', isHeart: true, note: 'is silent' },
        { text: 'o', isHeart: true, note: 'says the vowel sound in moon' },
      ],
      sentences: [
        'I see two ducks in the pond.',
        'We baked two trays of warm muffins.',
        'She tied two ribbons on her hat.',
      ],
      tip: 'The w is silent, and the o says the vowel sound in moon.',
    },
  ],
};

export default level;
