import type { WordLevelDefinition } from '../wordTypes';

const level: WordLevelDefinition = {
  id: 'set-2',
  title: 'Meadow Path',
  lessons: 'Level 2',
  summary: 'High-frequency words with silent letters and vowel shifts.',
  words: [
    {
      id: 'from',
      word: 'from',
      lesson: 'Lesson 36',
      parts: [
        { text: 'f', isHeart: false },
        { text: 'r', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'm', isHeart: false },
      ],
      sentence: 'The card is from my teacher.',
      sentences: [
        'The card is from my teacher.',
        'A squirrel ran from the tall oak tree.',
        'We watched rain fall from the clouds.',
      ],
      tip: 'The o says short /u/ like in up.',
    },
    {
      id: 'your',
      word: 'your',
      lesson: 'Lesson 38',
      parts: [
        { text: 'y', isHeart: false },
        { text: 'our', isHeart: true, note: 'says /or/' },
      ],
      sentence: 'Put your coat on the hook.',
      sentences: [
        'Put your coat on the hook.',
        'Wave your hand when you hear the chime.',
        'Remember to bring your snack box.',
      ],
      tip: 'The letters our team up to say /or/.',
    },
    {
      id: 'they',
      word: 'they',
      lesson: 'Lesson 40',
      parts: [
        { text: 'th', isHeart: false },
        { text: 'ey', isHeart: true, note: 'says long /a/' },
      ],
      sentence: 'They built a tall block tower.',
      sentences: [
        'They built a tall block tower.',
        'Soon they will walk down the path.',
        'The birds sang while they built a nest.',
      ],
      tip: 'At the end, ey says long /a/.',
    },
    {
      id: 'have',
      word: 'have',
      lesson: 'Lesson 42',
      parts: [
        { text: 'h', isHeart: false },
        { text: 'a', isHeart: false },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent helper e' },
      ],
      sentence: 'I have three red apples.',
      sentences: [
        'I have three red apples.',
        'Do we have time for one more song?',
        'You have a bright yellow umbrella.',
      ],
      tip: 'English words never end in v, so silent e helps out.',
    },
    {
      id: 'love',
      word: 'love',
      lesson: 'Lesson 42',
      parts: [
        { text: 'l', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent helper e' },
      ],
      sentence: 'We love listening to stories.',
      sentences: [
        'We love listening to stories.',
        'I love jumping in crisp autumn leaves.',
        'Our class will love this new game.',
      ],
      tip: 'The o says /u/ and the e keeps v company.',
    },
    {
      id: 'give',
      word: 'give',
      lesson: 'Lesson 44',
      parts: [
        { text: 'g', isHeart: false },
        { text: 'i', isHeart: false },
        { text: 'v', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent helper e' },
      ],
      sentence: 'Please give me the blue crayon.',
      sentences: [
        'Please give me the blue crayon.',
        'Let us give the dog a fresh treat.',
        'Grandma likes to give warm hugs.',
      ],
      tip: 'The e stays silent so the i stays short.',
    },
    {
      id: 'come',
      word: 'come',
      lesson: 'Lesson 46',
      parts: [
        { text: 'c', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'm', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentence: 'Come look at the tiny frog.',
      sentences: [
        'Come look at the tiny frog.',
        'Did your cousin come to the picnic?',
        'Please come sit on the soft rug.',
      ],
      tip: 'The o says /u/ and the e at the end is silent.',
    },
    {
      id: 'some',
      word: 'some',
      lesson: 'Lesson 46',
      parts: [
        { text: 's', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'm', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentence: 'May I share some grapes with you?',
      sentences: [
        'May I share some grapes with you?',
        'We painted some stars on dark paper.',
        'Put some seeds inside the bird feeder.',
      ],
      tip: 'Rhymes with come: o says /u/ with a silent e.',
    },
    {
      id: 'done',
      word: 'done',
      lesson: 'Lesson 48',
      parts: [
        { text: 'd', isHeart: false },
        { text: 'o', isHeart: true, note: 'says /u/' },
        { text: 'n', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentence: 'Our puzzle is finally done.',
      sentences: [
        'Our puzzle is finally done.',
        'Ring the bell when you are done.',
        'Well done on spelling that tricky word!',
      ],
      tip: 'The o says /u/ and the e is quiet at the end.',
    },
    {
      id: 'one',
      word: 'one',
      lesson: 'Lesson 52',
      parts: [
        { text: 'o', isHeart: true, note: 'says /w/ /u/' },
        { text: 'n', isHeart: false },
        { text: 'e', isHeart: true, note: 'silent e' },
      ],
      sentence: 'Only one bird sat on the branch.',
      sentences: [
        'Only one bird sat on the branch.',
        'Pick one sticker from the gold box.',
        'He took one big step across the stone.',
      ],
      tip: 'It sneaks in a /w/ sound right at the start.',
    },
  ],
};

export default level;
