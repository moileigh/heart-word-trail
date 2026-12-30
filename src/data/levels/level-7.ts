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
      parts: [
        { text: 'w', isHeart: false },
        { text: 'al', isHeart: true, note: 'silent l, says /aw/' },
        { text: 'k', isHeart: false },
      ],
      sentences: [
        'We walk to school when the weather is nice.',
        'The dog likes to walk by the river.',
        'I walk slowly across the mossy rocks.',
      ],
      tip: 'The l in al is silent and a says /aw/.',
    },
    {
      id: 'talk',
      word: 'talk',
      parts: [
        { text: 't', isHeart: false },
        { text: 'al', isHeart: true, note: 'silent l, says /aw/' },
        { text: 'k', isHeart: false },
      ],
      sentences: [
        'Please talk softly in the library.',
        'We talk about our favorite animals at lunch.',
        'The two friends talk while they draw.',
      ],
      tip: 'The l in al is silent and a says /aw/.',
    },
    {
      id: 'half',
      word: 'half',
      parts: [
        { text: 'h', isHeart: false },
        { text: 'al', isHeart: true, note: 'silent l, says short /a/' },
        { text: 'f', isHeart: false },
      ],
      sentences: [
        'I ate half of my sandwich.',
        'Half the class painted a mural.',
        'She poured half the juice into a cup.',
      ],
      tip: 'The l is silent and the a says short /a/.',
    },
    {
      id: 'could',
      word: 'could',
      parts: [
        { text: 'c', isHeart: false },
        { text: 'oul', isHeart: true, note: 'silent l, says /oo/' },
        { text: 'd', isHeart: false },
      ],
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
      parts: [
        { text: 'w', isHeart: false },
        { text: 'oul', isHeart: true, note: 'silent l, says /oo/' },
        { text: 'd', isHeart: false },
      ],
      sentences: [
        'Would you like to paint with me?',
        'The puppy would chase its fluffy tail.',
        'Would a snail win a fast race?',
      ],
      tip: 'Same oul heart pattern as could, with a silent l.',
    },
    {
      id: 'should',
      word: 'should',
      parts: [
        { text: 'sh', isHeart: false },
        { text: 'oul', isHeart: true, note: 'silent l, says /oo/' },
        { text: 'd', isHeart: false },
      ],
      sentences: [
        'We should tidy up the craft mat.',
        'You should wear boots in the snow.',
        'Where should we hang this painting?',
      ],
      tip: 'Completes the could, would, should family.',
    },
    {
      id: 'often',
      word: 'often',
      parts: [
        { text: 'o', isHeart: false },
        { text: 'f', isHeart: false },
        { text: 't', isHeart: true, note: 'silent t' },
        { text: 'e', isHeart: false },
        { text: 'n', isHeart: false },
      ],
      sentences: [
        'We often read together after dinner.',
        'I often draw birds in my notebook.',
        'She often helps water the classroom plants.',
      ],
      tip: 'The t is silent in often.',
    },
    {
      id: 'answer',
      word: 'answer',
      parts: [
        { text: 'a', isHeart: false },
        { text: 'n', isHeart: false },
        { text: 's', isHeart: false },
        { text: 'w', isHeart: true, note: 'silent w' },
        { text: 'er', isHeart: false },
      ],
      sentences: [
        'Please answer the question politely.',
        'I raised my hand to answer.',
        'Her answer made everyone smile.',
      ],
      tip: 'The w is silent in answer.',
    },
    {
      id: 'hour',
      word: 'hour',
      parts: [
        { text: 'h', isHeart: true, note: 'silent h' },
        { text: 'our', isHeart: true, note: 'says /our/' },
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
      parts: [
        { text: 'l', isHeart: false },
        { text: 'au', isHeart: true, note: 'says short /a/' },
        { text: 'gh', isHeart: true, note: 'says /f/' },
      ],
      sentences: [
        'The silly frog made us laugh.',
        'Her funny joke made everyone laugh aloud.',
        'I heard a happy laugh on the playground.',
      ],
      tip: 'The team au says short /a/ and gh says /f/.',
    },
    {
      id: 'two',
      word: 'two',
      parts: [
        { text: 't', isHeart: false },
        { text: 'w', isHeart: true, note: 'silent w' },
        { text: 'o', isHeart: true, note: 'says /oo/' },
      ],
      sentences: [
        'I see two ducks in the pond.',
        'We baked two trays of warm muffins.',
        'She tied two ribbons on her hat.',
      ],
      tip: 'The w is silent like in twice, and o says /oo/.',
    },
  ],
};

export default level;
