export type WordSetId = 'set-1' | 'set-2' | 'set-3' | 'set-4' | 'custom';

export interface WordPart {
  text: string;
  isHeart: boolean;
  note?: string;
}

export interface UfliWord {
  id: string;
  word: string;
  setId: Exclude<WordSetId, 'custom'> | 'custom';
  lesson: string;
  parts: WordPart[];
  sentence: string;
  tip: string;
}

export interface WordSetMeta {
  id: WordSetId;
  title: string;
  lessons: string;
  summary: string;
}

export const WORD_SETS: WordSetMeta[] = [
  {
    id: 'set-1',
    title: 'Early Trail',
    lessons: 'Lessons 1–34',
    summary: 'Core everyday heart words for beginning readers.',
  },
  {
    id: 'set-2',
    title: 'Meadow Path',
    lessons: 'Lessons 35–53',
    summary: 'High-frequency words with silent letters and vowel shifts.',
  },
  {
    id: 'set-3',
    title: 'Fern Ridge',
    lessons: 'Lessons 54–76',
    summary: 'Question words and tricky vowel teams to master.',
  },
  {
    id: 'set-4',
    title: 'Summit View',
    lessons: 'Lessons 77–102',
    summary: 'Longer storybook words with surprise spellings.',
  },
];

export const UFLI_WORDS: UfliWord[] = [
  // SET 1: Early Trail (Lessons 1–34)
  {
    id: 'the',
    word: 'the',
    setId: 'set-1',
    lesson: 'Lesson 12',
    parts: [
      { text: 'th', isHeart: false },
      { text: 'e', isHeart: true, note: 'says /u/' },
    ],
    sentence: 'The cat sat on the warm mat.',
    tip: 'Remember the e says a soft /u/ sound at the end.',
  },
  {
    id: 'is',
    word: 'is',
    setId: 'set-1',
    lesson: 'Lesson 14',
    parts: [
      { text: 'i', isHeart: false },
      { text: 's', isHeart: true, note: 'says /z/' },
    ],
    sentence: 'This book is fun to read.',
    tip: 'The letter s buzzes like a bee to say /z/.',
  },
  {
    id: 'as',
    word: 'as',
    setId: 'set-1',
    lesson: 'Lesson 14',
    parts: [
      { text: 'a', isHeart: false },
      { text: 's', isHeart: true, note: 'says /z/' },
    ],
    sentence: 'She ran as fast as the wind.',
    tip: 'The letter s buzzes to say /z/.',
  },
  {
    id: 'said',
    word: 'said',
    setId: 'set-1',
    lesson: 'Lesson 16',
    parts: [
      { text: 's', isHeart: false },
      { text: 'ai', isHeart: true, note: 'says /e/ like in bed' },
      { text: 'd', isHeart: false },
    ],
    sentence: 'Sam said hello to his friend.',
    tip: 'In said, the team ai says short /e/.',
  },
  {
    id: 'to',
    word: 'to',
    setId: 'set-1',
    lesson: 'Lesson 18',
    parts: [
      { text: 't', isHeart: false },
      { text: 'o', isHeart: true, note: 'says /oo/' },
    ],
    sentence: 'We walked to the sunny park.',
    tip: 'The single o says /oo/ like in moon.',
  },
  {
    id: 'do',
    word: 'do',
    setId: 'set-1',
    lesson: 'Lesson 18',
    parts: [
      { text: 'd', isHeart: false },
      { text: 'o', isHeart: true, note: 'says /oo/' },
    ],
    sentence: 'What game do you want to play?',
    tip: 'Just like to, the letter o says /oo/.',
  },
  {
    id: 'of',
    word: 'of',
    setId: 'set-1',
    lesson: 'Lesson 20',
    parts: [
      { text: 'o', isHeart: true, note: 'says /u/' },
      { text: 'f', isHeart: true, note: 'says /v/' },
    ],
    sentence: 'I drank a cold cup of milk.',
    tip: 'Both letters are tricky: o says /u/ and f says /v/.',
  },
  {
    id: 'was',
    word: 'was',
    setId: 'set-1',
    lesson: 'Lesson 24',
    parts: [
      { text: 'w', isHeart: false },
      { text: 'a', isHeart: true, note: 'says /u/' },
      { text: 's', isHeart: true, note: 'says /z/' },
    ],
    sentence: 'The puppy was happy to see us.',
    tip: 'The a says /u/ and the s buzzes /z/.',
  },
  {
    id: 'you',
    word: 'you',
    setId: 'set-1',
    lesson: 'Lesson 28',
    parts: [
      { text: 'y', isHeart: false },
      { text: 'ou', isHeart: true, note: 'says /oo/' },
    ],
    sentence: 'Did you find the hidden key?',
    tip: 'The ou team says /oo/ right after y.',
  },
  {
    id: 'are',
    word: 'are',
    setId: 'set-1',
    lesson: 'Lesson 32',
    parts: [
      { text: 'ar', isHeart: false },
      { text: 'e', isHeart: true, note: 'silent e' },
    ],
    sentence: 'We are ready to read together.',
    tip: 'You hear ar, and the e at the end is silent.',
  },

  // SET 2: Meadow Path (Lessons 35–53)
  {
    id: 'from',
    word: 'from',
    setId: 'set-2',
    lesson: 'Lesson 36',
    parts: [
      { text: 'f', isHeart: false },
      { text: 'r', isHeart: false },
      { text: 'o', isHeart: true, note: 'says /u/' },
      { text: 'm', isHeart: false },
    ],
    sentence: 'The card is from my teacher.',
    tip: 'The o says short /u/ like in up.',
  },
  {
    id: 'your',
    word: 'your',
    setId: 'set-2',
    lesson: 'Lesson 38',
    parts: [
      { text: 'y', isHeart: false },
      { text: 'our', isHeart: true, note: 'says /or/' },
    ],
    sentence: 'Put your coat on the hook.',
    tip: 'The letters our team up to say /or/.',
  },
  {
    id: 'they',
    word: 'they',
    setId: 'set-2',
    lesson: 'Lesson 40',
    parts: [
      { text: 'th', isHeart: false },
      { text: 'ey', isHeart: true, note: 'says long /a/' },
    ],
    sentence: 'They built a tall block tower.',
    tip: 'At the end, ey says long /a/.',
  },
  {
    id: 'have',
    word: 'have',
    setId: 'set-2',
    lesson: 'Lesson 42',
    parts: [
      { text: 'h', isHeart: false },
      { text: 'a', isHeart: false },
      { text: 'v', isHeart: false },
      { text: 'e', isHeart: true, note: 'silent helper e' },
    ],
    sentence: 'I have three red apples.',
    tip: 'English words never end in v, so silent e helps out.',
  },
  {
    id: 'love',
    word: 'love',
    setId: 'set-2',
    lesson: 'Lesson 42',
    parts: [
      { text: 'l', isHeart: false },
      { text: 'o', isHeart: true, note: 'says /u/' },
      { text: 'v', isHeart: false },
      { text: 'e', isHeart: true, note: 'silent helper e' },
    ],
    sentence: 'We love listening to stories.',
    tip: 'The o says /u/ and the e keeps v company.',
  },
  {
    id: 'give',
    word: 'give',
    setId: 'set-2',
    lesson: 'Lesson 44',
    parts: [
      { text: 'g', isHeart: false },
      { text: 'i', isHeart: false },
      { text: 'v', isHeart: false },
      { text: 'e', isHeart: true, note: 'silent helper e' },
    ],
    sentence: 'Please give me the blue crayon.',
    tip: 'The e stays silent so the i stays short.',
  },
  {
    id: 'come',
    word: 'come',
    setId: 'set-2',
    lesson: 'Lesson 46',
    parts: [
      { text: 'c', isHeart: false },
      { text: 'o', isHeart: true, note: 'says /u/' },
      { text: 'm', isHeart: false },
      { text: 'e', isHeart: true, note: 'silent e' },
    ],
    sentence: 'Come look at the tiny frog.',
    tip: 'The o says /u/ and the e at the end is silent.',
  },
  {
    id: 'some',
    word: 'some',
    setId: 'set-2',
    lesson: 'Lesson 46',
    parts: [
      { text: 's', isHeart: false },
      { text: 'o', isHeart: true, note: 'says /u/' },
      { text: 'm', isHeart: false },
      { text: 'e', isHeart: true, note: 'silent e' },
    ],
    sentence: 'May I share some grapes with you?',
    tip: 'Rhymes with come: o says /u/ with a silent e.',
  },
  {
    id: 'done',
    word: 'done',
    setId: 'set-2',
    lesson: 'Lesson 48',
    parts: [
      { text: 'd', isHeart: false },
      { text: 'o', isHeart: true, note: 'says /u/' },
      { text: 'n', isHeart: false },
      { text: 'e', isHeart: true, note: 'silent e' },
    ],
    sentence: 'Our puzzle is finally done.',
    tip: 'The o says /u/ and the e is quiet at the end.',
  },
  {
    id: 'one',
    word: 'one',
    setId: 'set-2',
    lesson: 'Lesson 52',
    parts: [
      { text: 'o', isHeart: true, note: 'says /w/ /u/' },
      { text: 'n', isHeart: false },
      { text: 'e', isHeart: true, note: 'silent e' },
    ],
    sentence: 'Only one bird sat on the branch.',
    tip: 'It sneaks in a /w/ sound right at the start.',
  },

  // SET 3: Fern Ridge (Lessons 54–76)
  {
    id: 'once',
    word: 'once',
    setId: 'set-3',
    lesson: 'Lesson 55',
    parts: [
      { text: 'o', isHeart: true, note: 'says /w/ /u/' },
      { text: 'n', isHeart: false },
      { text: 'ce', isHeart: true, note: 'says /s/' },
    ],
    sentence: 'Once upon a time there was a fox.',
    tip: 'Like one, it starts with /w/ /u/ and ends with soft /s/.',
  },
  {
    id: 'two',
    word: 'two',
    setId: 'set-3',
    lesson: 'Lesson 57',
    parts: [
      { text: 't', isHeart: false },
      { text: 'w', isHeart: true, note: 'silent w' },
      { text: 'o', isHeart: true, note: 'says /oo/' },
    ],
    sentence: 'I see two ducks in the pond.',
    tip: 'The w is silent like in twice, and o says /oo/.',
  },
  {
    id: 'does',
    word: 'does',
    setId: 'set-3',
    lesson: 'Lesson 59',
    parts: [
      { text: 'd', isHeart: false },
      { text: 'oe', isHeart: true, note: 'says /u/' },
      { text: 's', isHeart: true, note: 'says /z/' },
    ],
    sentence: 'Does the bus stop at the corner?',
    tip: 'Built from do + es, but oe says /u/ and s says /z/.',
  },
  {
    id: 'were',
    word: 'were',
    setId: 'set-3',
    lesson: 'Lesson 61',
    parts: [
      { text: 'w', isHeart: false },
      { text: 'ere', isHeart: true, note: 'says /er/' },
    ],
    sentence: 'They were planting seeds today.',
    tip: 'All three letters ere work together to say /er/.',
  },
  {
    id: 'there',
    word: 'there',
    setId: 'set-3',
    lesson: 'Lesson 63',
    parts: [
      { text: 'th', isHeart: false },
      { text: 'ere', isHeart: true, note: 'says /air/' },
    ],
    sentence: 'Look over there by the oak tree.',
    tip: 'Remember there has the word here hiding inside it.',
  },
  {
    id: 'where',
    word: 'where',
    setId: 'set-3',
    lesson: 'Lesson 63',
    parts: [
      { text: 'wh', isHeart: false },
      { text: 'ere', isHeart: true, note: 'says /air/' },
    ],
    sentence: 'Where did my red hat go?',
    tip: 'Starts with wh for a question and ends like there.',
  },
  {
    id: 'what',
    word: 'what',
    setId: 'set-3',
    lesson: 'Lesson 65',
    parts: [
      { text: 'wh', isHeart: false },
      { text: 'a', isHeart: true, note: 'says /u/' },
      { text: 't', isHeart: false },
    ],
    sentence: 'What color is your new backpack?',
    tip: 'The letter a says short /u/ right after wh.',
  },
  {
    id: 'who',
    word: 'who',
    setId: 'set-3',
    lesson: 'Lesson 66',
    parts: [
      { text: 'wh', isHeart: true, note: 'says /h/' },
      { text: 'o', isHeart: true, note: 'says /oo/' },
    ],
    sentence: 'Who knocked on the wooden door?',
    tip: 'The w is silent so wh says /h/, and o says /oo/.',
  },
  {
    id: 'could',
    word: 'could',
    setId: 'set-3',
    lesson: 'Lesson 74',
    parts: [
      { text: 'c', isHeart: false },
      { text: 'oul', isHeart: true, note: 'silent l, says /oo/' },
      { text: 'd', isHeart: false },
    ],
    sentence: 'She could hear the rain outside.',
    tip: 'Look at the silent l inside oul — it makes /oo/.',
  },
  {
    id: 'would',
    word: 'would',
    setId: 'set-3',
    lesson: 'Lesson 74',
    parts: [
      { text: 'w', isHeart: false },
      { text: 'oul', isHeart: true, note: 'silent l, says /oo/' },
      { text: 'd', isHeart: false },
    ],
    sentence: 'Would you like to paint with me?',
    tip: 'Same oul heart pattern as could, with a silent l.',
  },

  // SET 4: Summit View (Lessons 77–102)
  {
    id: 'should',
    word: 'should',
    setId: 'set-4',
    lesson: 'Lesson 78',
    parts: [
      { text: 'sh', isHeart: false },
      { text: 'oul', isHeart: true, note: 'silent l, says /oo/' },
      { text: 'd', isHeart: false },
    ],
    sentence: 'We should tidy up the craft mat.',
    tip: 'Completes the could, would, should family.',
  },
  {
    id: 'many',
    word: 'many',
    setId: 'set-4',
    lesson: 'Lesson 80',
    parts: [
      { text: 'm', isHeart: false },
      { text: 'a', isHeart: true, note: 'says /e/' },
      { text: 'n', isHeart: false },
      { text: 'y', isHeart: false },
    ],
    sentence: 'How many stars are in the jar?',
    tip: 'The letter a says short /e/ like in bed.',
  },
  {
    id: 'any',
    word: 'any',
    setId: 'set-4',
    lesson: 'Lesson 80',
    parts: [
      { text: 'a', isHeart: true, note: 'says /e/' },
      { text: 'n', isHeart: false },
      { text: 'y', isHeart: false },
    ],
    sentence: 'Do you have any extra pencils?',
    tip: 'Just like many, the a says short /e/.',
  },
  {
    id: 'very',
    word: 'very',
    setId: 'set-4',
    lesson: 'Lesson 82',
    parts: [
      { text: 'v', isHeart: false },
      { text: 'e', isHeart: true, note: 'says /air/ with r' },
      { text: 'r', isHeart: false },
      { text: 'y', isHeart: false },
    ],
    sentence: 'That was a very tall jump.',
    tip: 'Keep the e close to r — it sounds like /air/.',
  },
  {
    id: 'friend',
    word: 'friend',
    setId: 'set-4',
    lesson: 'Lesson 86',
    parts: [
      { text: 'f', isHeart: false },
      { text: 'r', isHeart: false },
      { text: 'ie', isHeart: true, note: 'says /e/' },
      { text: 'n', isHeart: false },
      { text: 'd', isHeart: false },
    ],
    sentence: 'My friend shared a sweet pear.',
    tip: 'I stays before e, and together ie says /e/.',
  },
  {
    id: 'people',
    word: 'people',
    setId: 'set-4',
    lesson: 'Lesson 90',
    parts: [
      { text: 'p', isHeart: false },
      { text: 'eo', isHeart: true, note: 'says long /e/' },
      { text: 'ple', isHeart: false },
    ],
    sentence: 'Many people waved at the parade.',
    tip: 'The o is silent inside eo — it says long /e/.',
  },
  {
    id: 'water',
    word: 'water',
    setId: 'set-4',
    lesson: 'Lesson 92',
    parts: [
      { text: 'w', isHeart: false },
      { text: 'a', isHeart: true, note: 'says /aw/' },
      { text: 't', isHeart: false },
      { text: 'er', isHeart: false },
    ],
    sentence: 'Please water the fern by the window.',
    tip: 'The a makes an /aw/ sound right after w.',
  },
  {
    id: 'laugh',
    word: 'laugh',
    setId: 'set-4',
    lesson: 'Lesson 95',
    parts: [
      { text: 'l', isHeart: false },
      { text: 'au', isHeart: true, note: 'says short /a/' },
      { text: 'gh', isHeart: true, note: 'says /f/' },
    ],
    sentence: 'The silly frog made us laugh.',
    tip: 'The team au says short /a/ and gh says /f/.',
  },
  {
    id: 'because',
    word: 'because',
    setId: 'set-4',
    lesson: 'Lesson 98',
    parts: [
      { text: 'be', isHeart: false },
      { text: 'c', isHeart: false },
      { text: 'au', isHeart: true, note: 'says /u/ or /aw/' },
      { text: 's', isHeart: true, note: 'says /z/' },
      { text: 'e', isHeart: true, note: 'silent e' },
    ],
    sentence: 'We smiled because the sun came out.',
    tip: 'Spot the hidden word be at the front.',
  },
  {
    id: 'again',
    word: 'again',
    setId: 'set-4',
    lesson: 'Lesson 100',
    parts: [
      { text: 'a', isHeart: true, note: 'says /u/' },
      { text: 'g', isHeart: false },
      { text: 'ai', isHeart: true, note: 'says short /e/' },
      { text: 'n', isHeart: false },
    ],
    sentence: 'Let us read that page again.',
    tip: 'First a says /u/, and ai says short /e/ just like said.',
  },
];

export function blankSentence(wordObj: UfliWord): { before: string; after: string } {
  const regex = new RegExp(`\\b${wordObj.word}\\b`, 'i');
  const match = regex.exec(wordObj.sentence);
  if (!match) {
    return { before: wordObj.sentence + ' ', after: '' };
  }
  return {
    before: wordObj.sentence.slice(0, match.index),
    after: wordObj.sentence.slice(match.index + match[0].length),
  };
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
