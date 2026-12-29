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
  sentences?: string[]; // Multiple varied sentences so Sentence Bridge & clues stay fresh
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
    setId: 'set-1',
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
    setId: 'set-1',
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
    setId: 'set-1',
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
    setId: 'set-1',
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
    setId: 'set-1',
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
    setId: 'set-1',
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
    setId: 'set-1',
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
    setId: 'set-1',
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
    setId: 'set-1',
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
    setId: 'set-2',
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
    setId: 'set-2',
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
    setId: 'set-2',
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
    setId: 'set-2',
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
    setId: 'set-2',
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
    setId: 'set-2',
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
    setId: 'set-2',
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
    setId: 'set-2',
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
    setId: 'set-2',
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
    setId: 'set-3',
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
    setId: 'set-3',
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
    setId: 'set-3',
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
    setId: 'set-3',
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
    setId: 'set-3',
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
    setId: 'set-3',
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
    setId: 'set-3',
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
    setId: 'set-3',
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
    setId: 'set-3',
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
    sentences: [
      'We should tidy up the craft mat.',
      'You should wear boots in the snow.',
      'Where should we hang this painting?',
    ],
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
    sentences: [
      'How many stars are in the jar?',
      'So many flowers bloomed in spring.',
      'She read many good books this week.',
    ],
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
    sentences: [
      'Do you have any extra pencils?',
      'I did not spill any paint today.',
      'Pick any trail you want to explore.',
    ],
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
    sentences: [
      'That was a very tall jump.',
      'The kitten curled up in a very soft bed.',
      'We were very proud of our garden.',
    ],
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
    sentences: [
      'My friend shared a sweet pear.',
      'A good friend listens when you talk.',
      'I wrote a cheerful note to my friend.',
    ],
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
    sentences: [
      'Many people waved at the parade.',
      'Kind people help carry heavy bags.',
      'The people clapped after the puppet show.',
    ],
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
    sentences: [
      'Please water the fern by the window.',
      'Cold water splashed on our warm feet.',
      'Fish glide smoothly through clear water.',
    ],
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
    sentences: [
      'The silly frog made us laugh.',
      'Her funny joke made everyone laugh aloud.',
      'I heard a happy laugh on the playground.',
    ],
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
    sentences: [
      'We smiled because the sun came out.',
      'Put on your hat because it is windy.',
      'Plants grow tall because they drink rain.',
    ],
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
    sentences: [
      'Let us read that page again.',
      'The little bird sang its song again.',
      'Please stack the wooden blocks again.',
    ],
    tip: 'First a says /u/, and ai says short /e/ just like said.',
  },
];

// Remembers the last sentence index used per word during the session so sentences don't repeat back-to-back
const lastSentenceIdxByWord = new Map<string, number>();

export function pickFreshSentence(wordObj: UfliWord): string {
  const list =
    wordObj.sentences && wordObj.sentences.length > 0
      ? wordObj.sentences
      : [wordObj.sentence];
  if (list.length === 1) return list[0];
  const prevIdx = lastSentenceIdxByWord.get(wordObj.id);
  const candidates = list
    .map((_, idx) => idx)
    .filter((idx) => idx !== prevIdx);
  const chosenIdx = candidates[Math.floor(Math.random() * candidates.length)];
  lastSentenceIdxByWord.set(wordObj.id, chosenIdx);
  return list[chosenIdx];
}

export function blankSentence(wordObj: UfliWord, sentenceOverride?: string): { before: string; after: string; sentence: string } {
  const active = sentenceOverride || wordObj.sentence;
  const regex = new RegExp(`\\b${wordObj.word}\\b`, 'i');
  const match = regex.exec(active);
  if (!match) {
    return { before: active + ' ', after: '', sentence: active };
  }
  return {
    before: active.slice(0, match.index),
    after: active.slice(match.index + match[0].length),
    sentence: active,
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

// Groups of English homophones (and near-identical spoken forms) to keep off the same game screen
const HOMOPHONE_GROUPS: string[][] = [
  ['to', 'two', 'too'],
  ['there', 'their', 'theyre'],
  ['where', 'wear'],
  ['one', 'won'],
  ['some', 'sum'],
  ['would', 'wood'],
  ['your', 'youre'],
  ['are', 'our', 'hour'],
  ['be', 'bee'],
  ['see', 'sea'],
  ['by', 'buy', 'bye'],
  ['no', 'know'],
  ['new', 'knew'],
  ['right', 'write'],
  ['for', 'four', 'fore'],
  ['hear', 'here'],
  ['ate', 'eight'],
  ['whose', 'whos'],
  ['do', 'due', 'dew'],
  ['you', 'ewe'],
  ['son', 'sun'],
  ['pair', 'pear'],
  ['blue', 'blew'],
  ['made', 'maid'],
  ['road', 'rode'],
  ['read', 'red'],
  ['week', 'weak'],
  ['meet', 'meat'],
  ['peace', 'piece'],
  ['sail', 'sale'],
  ['tale', 'tail'],
  ['wait', 'weight'],
  ['which', 'witch'],
  ['knight', 'night'],
  ['not', 'knot'],
];

const normalizeWordKey = (text: string) =>
  text.trim().toLowerCase().replace(/[^a-z]/g, '');

export function areHomophones(a: string, b: string): boolean {
  const ka = normalizeWordKey(a);
  const kb = normalizeWordKey(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  return HOMOPHONE_GROUPS.some((group) => group.includes(ka) && group.includes(kb));
}

/**
 * Picks up to `count` distractors from `pool` (falling back to UFLI_WORDS if needed),
 * ensuring no distractor is the target word or a homophone of the target or another distractor.
 */
export function pickSafeDistractors(
  target: UfliWord,
  pool: UfliWord[],
  count: number
): UfliWord[] {
  const chosen: UfliWord[] = [];
  const tryAdd = (candidates: UfliWord[]) => {
    for (const candidate of shuffle(candidates)) {
      if (chosen.length >= count) break;
      if (candidate.id === target.id) continue;
      if (areHomophones(candidate.word, target.word)) continue;
      if (chosen.some((c) => c.id === candidate.id || areHomophones(c.word, candidate.word))) {
        continue;
      }
      chosen.push(candidate);
    }
  };

  tryAdd(pool);
  if (chosen.length < count) {
    tryAdd(UFLI_WORDS);
  }
  return chosen;
}

