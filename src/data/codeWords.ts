// 256 unique, classroom-safe, decodable 4-letter CVCC words (8 bits per word = 24 bits across 3 words)
// Strictly C-V-C-C with short vowels (consonant blends, -ck, -ng, -nk, and FLoSS doubles).
export const CODE_WORDS: readonly string[] = [
  // -nd (13)
  'band', 'bend', 'bond', 'fond', 'hand', 'land', 'lend', 'mend',
  'pond', 'sand', 'send', 'tend', 'wand',
  // -nt (16)
  'bent', 'bunt', 'dent', 'font', 'hint', 'hunt', 'lint', 'mint',
  'pant', 'punt', 'rant', 'rent', 'sent', 'tent', 'tint', 'vent',
  // -mp (13)
  'bump', 'camp', 'damp', 'dump', 'hump', 'jump', 'lamp', 'limp',
  'lump', 'pump', 'ramp', 'romp', 'tamp',
  // -nk (16)
  'bank', 'bunk', 'dunk', 'honk', 'junk', 'link', 'mink', 'pink',
  'rank', 'rink', 'sank', 'sink', 'sunk', 'tank', 'wink', 'yank',
  // -ng (21)
  'bang', 'ding', 'fang', 'hang', 'hung', 'king', 'long', 'lung',
  'pang', 'ping', 'pong', 'rang', 'ring', 'rung', 'sang', 'sing',
  'song', 'sung', 'tang', 'wing', 'zing',
  // -st (26)
  'best', 'bust', 'cast', 'cost', 'dust', 'fast', 'fist', 'gust',
  'jest', 'just', 'last', 'list', 'lost', 'mast', 'mist', 'must',
  'nest', 'past', 'pest', 'rest', 'rust', 'test', 'vast', 'vest',
  'west', 'zest',
  // -sk / -sp / -ft (24)
  'bask', 'desk', 'disk', 'dusk', 'husk', 'mask', 'risk', 'task',
  'tusk', 'gasp', 'lisp', 'rasp', 'wasp', 'wisp', 'gift', 'heft',
  'left', 'lift', 'loft', 'raft', 'rift', 'sift', 'soft', 'tuft',
  // -lt / -lp / -lk / -lm / -pt / -ct / -xt (31)
  'belt', 'felt', 'gilt', 'halt', 'jilt', 'jolt', 'kilt', 'lilt',
  'malt', 'melt', 'pelt', 'silt', 'tilt', 'welt', 'wilt', 'gulp',
  'help', 'kelp', 'pulp', 'yelp', 'bulk', 'hulk', 'milk', 'silk',
  'sulk', 'helm', 'kept', 'wept', 'fact', 'duct', 'next', 'text',
  // -ck (31)
  'back', 'buck', 'deck', 'dock', 'duck', 'hack', 'hock', 'kick',
  'lack', 'lick', 'lock', 'luck', 'mock', 'muck', 'neck', 'nick',
  'pack', 'peck', 'pick', 'puck', 'rack', 'rick', 'rock', 'sack',
  'sick', 'sock', 'tack', 'tick', 'tock', 'tuck', 'wick', 'yuck',
  // FLoSS (-ll, -ss, -ff, -zz) (65)
  'ball', 'bell', 'bill', 'bull', 'call', 'cell', 'cull', 'dill',
  'doll', 'dull', 'fall', 'fell', 'fill', 'full', 'gall', 'gill',
  'gull', 'hall', 'hill', 'hull', 'jell', 'lull', 'mall', 'mill',
  'mull', 'pall', 'pill', 'poll', 'pull', 'sell', 'sill', 'tall',
  'tell', 'till', 'toll', 'wall', 'well', 'will', 'yell',
  'bass', 'boss', 'fuss', 'hiss', 'kiss', 'lass', 'less', 'loss',
  'mass', 'mess', 'miss', 'moss', 'pass', 'toss',
  'buff', 'cuff', 'huff', 'muff', 'puff', 'ruff',
  'buzz', 'fizz', 'fuzz', 'jazz',
];
