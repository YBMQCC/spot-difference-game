// levels.js — the three puzzles. Each difference has a logical-scene centre and
// a fair hit radius. The centre is where the two pictures genuinely differ.

export const LEVELS = [
  {
    name: 'Sunset Harbour',
    subtitle: 'A fishing village waves the sun goodbye.',
    seconds: 100,
    hints: 2,
    scene: 0,
    differences: [
      { x: 470, y: 96, r: 30, label: 'The sun is a different size' },
      { x: 262, y: 108, r: 26, label: 'A gull is missing' },
      { x: 84, y: 140, r: 26, label: 'The lighthouse lamp changed colour' },
      { x: 524, y: 237, r: 26, label: 'An extra window appeared' },
      { x: 236, y: 316, r: 30, label: 'The sail changed colour' },
      { x: 472, y: 266, r: 28, label: 'The flowers changed colour' },
    ],
  },
  {
    name: 'Moonlit Market',
    subtitle: 'Lanterns glow over the night bazaar.',
    seconds: 110,
    hints: 2,
    scene: 1,
    differences: [
      { x: 90, y: 84, r: 32, label: 'The moon is a crescent / full' },
      { x: 244, y: 106, r: 24, label: 'A lantern is missing' },
      { x: 100, y: 258, r: 34, label: 'The stall awning changed colour' },
      { x: 478, y: 368, r: 30, label: 'A cat appeared' },
      { x: 522, y: 140, r: 32, label: 'The balloon changed colour' },
      { x: 386, y: 66, r: 22, label: 'An extra star appeared' },
    ],
  },
  {
    name: 'Sky Garden',
    subtitle: 'A greenhouse floats above the clouds.',
    seconds: 120,
    hints: 3,
    scene: 2,
    differences: [
      { x: 132, y: 152, r: 34, label: 'The windmill has a different number of blades' },
      { x: 470, y: 100, r: 36, label: 'The balloon pattern changed' },
      { x: 306, y: 196, r: 34, label: 'The greenhouse roof changed colour' },
      { x: 206, y: 300, r: 26, label: 'A butterfly is missing' },
      { x: 524, y: 364, r: 28, label: 'The flower pot changed colour' },
      { x: 170, y: 84, r: 24, label: 'A cloud puff is missing' },
      { x: 392, y: 278, r: 26, label: 'A bird is perched on the branch' },
    ],
  },
];
