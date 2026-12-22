import type { Identity } from '../data/types';

export type CardTheme = { face: string; holo: string };

const HOLO =
  'linear-gradient(119.07deg, #8188f4 0%, #eee4ff 12%, #a998fd 22%, #63dafa 31%, #aeeaf0 40%, #ffe3a1 46%, #9096fa 55%, #b49aff 64%, #fdc2fb 75%, #6cdbf2 86%, #d9faff 93%, #c2acff 100%)';

const glow = (size: string, at: string, rgb: string, alpha: number) =>
  `radial-gradient(${size} at ${at}, rgba(${rgb},${alpha}) 0%, rgba(${rgb},${+(alpha * 0.66).toFixed(4)}) 34%, rgba(${rgb},${+(alpha * 0.23).toFixed(4)}) 68%, rgba(${rgb},0) 100%)`;

const face = (
  first: [at: string, rgb: string, alpha: number],
  second: [at: string, rgb: string, alpha: number],
  linear: [deg: number, edge: string, mid: string],
): CardTheme => ({
  holo: HOLO,
  face: [
    glow('60.5% 53%', ...first),
    glow('58% 51%', ...second),
    `linear-gradient(${linear[0]}deg, ${linear[1]} 0%, ${linear[2]} 56%, ${linear[1]} 100%)`,
  ].join(', '),
});

export const CARD_THEMES: Record<Identity, CardTheme> = {
  BLOCK_ROMANTIC: face(
    ['14% 68%', '242,166,132', 0.38],
    ['78% 39%', '208,92,161', 0.56],
    [136.44, '#271b3b', '#4c305b'],
  ),
  PROOF_OF_COOL: face(
    ['14% 68%', '176,190,245', 0.38],
    ['78% 39%', '75,183,225', 0.59],
    [136.44, '#172346', '#254775'],
  ),
  EPOCH_OPTIMIST: face(
    ['19% 44%', '177,140,242', 0.38],
    ['70% 56%', '217,146,98', 0.6],
    [114.99, '#222044', '#4f344e'],
  ),
  SLOT_SPOTTER: face(
    ['19% 44%', '133,154,245', 0.38],
    ['70% 56%', '59,171,186', 0.56],
    [114.99, '#132d45', '#244760'],
  ),
  BLOCK_WHISPERER: face(
    ['19% 44%', '141,156,251', 0.38],
    ['70% 56%', '72,171,202', 0.58],
    [114.99, '#14224a', '#293d75'],
  ),
  KEY_MULTIPLIER: face(
    ['83% 72%', '235,170,103', 0.38],
    ['26% 52%', '158,120,210', 0.51],
    [170.25, '#251d49', '#3d326c'],
  ),
  KEY_PERSONALITY: face(
    ['19% 44%', '225,146,187', 0.38],
    ['70% 56%', '131,146,236', 0.56],
    [114.99, '#2b2249', '#354576'],
  ),
};

// Per word: Figma sets "Key Personality" as 60px "KEY" + 50px "PERSONALITY"
export const CARD_TITLE_SIZES: Record<Identity, readonly number[]> = {
  BLOCK_ROMANTIC: [60],
  PROOF_OF_COOL: [60],
  EPOCH_OPTIMIST: [60],
  SLOT_SPOTTER: [60],
  BLOCK_WHISPERER: [58],
  KEY_MULTIPLIER: [60],
  KEY_PERSONALITY: [60, 50],
};

export const IDENTITY_TITLE_SIZE: Record<Identity, number> = {
  BLOCK_ROMANTIC: 80,
  EPOCH_OPTIMIST: 80,
  PROOF_OF_COOL: 80,
  SLOT_SPOTTER: 80,
  BLOCK_WHISPERER: 68,
  KEY_MULTIPLIER: 64,
  KEY_PERSONALITY: 56,
};
