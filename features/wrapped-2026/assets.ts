import type { StaticImageData } from 'next/image';
import type { Identity, OperatorType } from './data/types';
import chapterCover from 'assets/wrapped-2026/chapters/cover.webp';
import chapterTime from 'assets/wrapped-2026/chapters/time.webp';
import chapterKeys from 'assets/wrapped-2026/chapters/keys.webp';
import chapterBlocks from 'assets/wrapped-2026/chapters/blocks.webp';
import chapterEth from 'assets/wrapped-2026/chapters/eth.webp';
import chapterTop from 'assets/wrapped-2026/chapters/top.webp';
import chapterJourney from 'assets/wrapped-2026/chapters/journey.webp';
import chapterIcs from 'assets/wrapped-2026/chapters/ics.webp';
import chapterIdvtc from 'assets/wrapped-2026/chapters/idvtc.webp';
import identityBlockRomantic from 'assets/wrapped-2026/identities/block-romantic.webp';
import identityEpochOptimist from 'assets/wrapped-2026/identities/epoch-optimist.webp';
import identityProofOfCool from 'assets/wrapped-2026/identities/proof-of-cool.webp';
import identitySlotSpotter from 'assets/wrapped-2026/identities/slot-spotter.webp';
import identityBlockWhisperer from 'assets/wrapped-2026/identities/block-whisperer.webp';
import identityKeyMultiplier from 'assets/wrapped-2026/identities/key-multiplier.webp';
import identityKeyPersonality from 'assets/wrapped-2026/identities/key-personality.webp';
import month01 from 'assets/wrapped-2026/ring/month-01.svg';
import month02 from 'assets/wrapped-2026/ring/month-02.svg';
import month03 from 'assets/wrapped-2026/ring/month-03.svg';
import month04 from 'assets/wrapped-2026/ring/month-04.svg';
import month05 from 'assets/wrapped-2026/ring/month-05.svg';
import month06 from 'assets/wrapped-2026/ring/month-06.svg';
import month07 from 'assets/wrapped-2026/ring/month-07.svg';
import month08 from 'assets/wrapped-2026/ring/month-08.svg';
import month09 from 'assets/wrapped-2026/ring/month-09.svg';
import month10 from 'assets/wrapped-2026/ring/month-10.svg';
import month11 from 'assets/wrapped-2026/ring/month-11.svg';
import month12 from 'assets/wrapped-2026/ring/month-12.svg';
import ringReflection from 'assets/wrapped-2026/ring/reflection.svg';
import cardDrop from 'assets/wrapped-2026/card/drop.svg';
import coverSparkle from 'assets/wrapped-2026/chapters/cover-sparkle.svg';
import yearOutline from 'assets/wrapped-2026/year-2026-outline.svg';
import bannerLogoImg from 'assets/wrapped-2026/banner-logo.webp';
import cardBlockRomanticFoil from 'assets/wrapped-2026/card/block-romantic/foil.svg';
import cardBlockRomanticRefraction from 'assets/wrapped-2026/card/block-romantic/refraction.svg';
import cardBlockRomanticOrbitBack from 'assets/wrapped-2026/card/block-romantic/orbit-back.svg';
import cardBlockRomanticOrbitFront from 'assets/wrapped-2026/card/block-romantic/orbit-front.svg';
import cardBlockRomanticKeyline from 'assets/wrapped-2026/card/block-romantic/keyline.svg';
import cardBlockRomanticGlint from 'assets/wrapped-2026/card/block-romantic/glint.svg';
import cardBlockRomanticGlintHalo from 'assets/wrapped-2026/card/block-romantic/glint-halo.svg';
import cardBlockRomanticIcsBadge from 'assets/wrapped-2026/card/block-romantic/ics-badge.svg';
import cardEpochOptimistFoil from 'assets/wrapped-2026/card/epoch-optimist/foil.svg';
import cardEpochOptimistRefraction from 'assets/wrapped-2026/card/epoch-optimist/refraction.svg';
import cardEpochOptimistOrbitBack from 'assets/wrapped-2026/card/epoch-optimist/orbit-back.svg';
import cardEpochOptimistOrbitFront from 'assets/wrapped-2026/card/epoch-optimist/orbit-front.svg';
import cardEpochOptimistKeyline from 'assets/wrapped-2026/card/epoch-optimist/keyline.svg';
import cardEpochOptimistGlintHalo from 'assets/wrapped-2026/card/epoch-optimist/glint-halo.svg';
import cardEpochOptimistIcsBadge from 'assets/wrapped-2026/card/epoch-optimist/ics-badge.svg';
import cardProofOfCoolFoil from 'assets/wrapped-2026/card/proof-of-cool/foil.svg';
import cardProofOfCoolRefraction from 'assets/wrapped-2026/card/proof-of-cool/refraction.svg';
import cardProofOfCoolOrbitBack from 'assets/wrapped-2026/card/proof-of-cool/orbit-back.svg';
import cardProofOfCoolOrbitFront from 'assets/wrapped-2026/card/proof-of-cool/orbit-front.svg';
import cardProofOfCoolKeyline from 'assets/wrapped-2026/card/proof-of-cool/keyline.svg';
import cardProofOfCoolGlint from 'assets/wrapped-2026/card/proof-of-cool/glint.svg';
import cardProofOfCoolGlintHalo from 'assets/wrapped-2026/card/proof-of-cool/glint-halo.svg';
import cardProofOfCoolIcsBadge from 'assets/wrapped-2026/card/proof-of-cool/ics-badge.svg';
import cardSlotSpotterFoil from 'assets/wrapped-2026/card/slot-spotter/foil.svg';
import cardSlotSpotterRefraction from 'assets/wrapped-2026/card/slot-spotter/refraction.svg';
import cardSlotSpotterOrbitBack from 'assets/wrapped-2026/card/slot-spotter/orbit-back.svg';
import cardSlotSpotterOrbitFront from 'assets/wrapped-2026/card/slot-spotter/orbit-front.svg';
import cardSlotSpotterKeyline from 'assets/wrapped-2026/card/slot-spotter/keyline.svg';
import cardSlotSpotterGlintHalo from 'assets/wrapped-2026/card/slot-spotter/glint-halo.svg';
import cardSlotSpotterIcsBadge from 'assets/wrapped-2026/card/slot-spotter/ics-badge.svg';
import cardBlockWhispererFoil from 'assets/wrapped-2026/card/block-whisperer/foil.svg';
import cardBlockWhispererRefraction from 'assets/wrapped-2026/card/block-whisperer/refraction.svg';
import cardBlockWhispererOrbitBack from 'assets/wrapped-2026/card/block-whisperer/orbit-back.svg';
import cardBlockWhispererOrbitFront from 'assets/wrapped-2026/card/block-whisperer/orbit-front.svg';
import cardBlockWhispererKeyline from 'assets/wrapped-2026/card/block-whisperer/keyline.svg';
import cardBlockWhispererGlintHalo from 'assets/wrapped-2026/card/block-whisperer/glint-halo.svg';
import cardBlockWhispererIcsBadge from 'assets/wrapped-2026/card/block-whisperer/ics-badge.svg';
import cardKeyMultiplierFoil from 'assets/wrapped-2026/card/key-multiplier/foil.svg';
import cardKeyMultiplierRefraction from 'assets/wrapped-2026/card/key-multiplier/refraction.svg';
import cardKeyMultiplierOrbitBack from 'assets/wrapped-2026/card/key-multiplier/orbit-back.svg';
import cardKeyMultiplierOrbitFront from 'assets/wrapped-2026/card/key-multiplier/orbit-front.svg';
import cardKeyMultiplierKeyline from 'assets/wrapped-2026/card/key-multiplier/keyline.svg';
import cardKeyMultiplierGlintHalo from 'assets/wrapped-2026/card/key-multiplier/glint-halo.svg';
import cardKeyMultiplierIcsBadge from 'assets/wrapped-2026/card/key-multiplier/ics-badge.svg';
import cardKeyPersonalityFoil from 'assets/wrapped-2026/card/key-personality/foil.svg';
import cardKeyPersonalityRefraction from 'assets/wrapped-2026/card/key-personality/refraction.svg';
import cardKeyPersonalityOrbitBack from 'assets/wrapped-2026/card/key-personality/orbit-back.svg';
import cardKeyPersonalityOrbitFront from 'assets/wrapped-2026/card/key-personality/orbit-front.svg';
import cardKeyPersonalityKeyline from 'assets/wrapped-2026/card/key-personality/keyline.svg';
import cardKeyPersonalityGlintHalo from 'assets/wrapped-2026/card/key-personality/glint-halo.svg';

export const CHAPTER_ART = {
  cover: chapterCover,
  time: chapterTime,
  keys: chapterKeys,
  blocks: chapterBlocks,
  eth: chapterEth,
  top: chapterTop,
  journey: chapterJourney,
};

export const TYPE_ART: Record<OperatorType, StaticImageData> = {
  ICS: chapterIcs,
  IDVTC: chapterIdvtc,
};

export const IDENTITY_ART: Record<Identity, StaticImageData> = {
  BLOCK_ROMANTIC: identityBlockRomantic,
  EPOCH_OPTIMIST: identityEpochOptimist,
  PROOF_OF_COOL: identityProofOfCool,
  SLOT_SPOTTER: identitySlotSpotter,
  BLOCK_WHISPERER: identityBlockWhisperer,
  KEY_MULTIPLIER: identityKeyMultiplier,
  KEY_PERSONALITY: identityKeyPersonality,
};

export type RingMonth = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export const RING_MONTHS: RingMonth[] = [
  { src: month01, x: 185.09, y: 69.34, w: 69.82, h: 67.33 },
  { src: month02, x: 248.65, y: 75.75, w: 78.28, h: 81.55 },
  { src: month03, x: 291.48, y: 114.58, w: 79, h: 80.3 },
  { src: month04, x: 314.98, y: 178.8, w: 62.681, h: 72.34 },
  { src: month05, x: 291.48, y: 235.06, w: 79, h: 83.3 },
  { src: month06, x: 248.65, y: 272.64, w: 78.28, h: 84.55 },
  { src: month07, x: 184.5, y: 292.68, w: 71, h: 70.92 },
  { src: month08, x: 113.07, y: 272.64, w: 78.28, h: 84.55 },
  { src: month09, x: 69.52, y: 235.06, w: 79, h: 83.3 },
  { src: month10, x: 62.34, y: 178.8, w: 62.681, h: 72.34 },
  { src: month11, x: 69.52, y: 114.58, w: 79, h: 80.3 },
  { src: month12, x: 113.07, y: 75.75, w: 78.28, h: 81.55 },
];

export const RING_REFLECTION: string = ringReflection;

export type CardLayers = {
  foil: string;
  refraction: string;
  orbitBack: string;
  orbitFront: string;
  keyline: string;
  glint: string;
  glintHalo: string;
  typeBadge: Record<OperatorType, string>;
};

export const CARD_LAYERS: Record<Identity, CardLayers> = {
  BLOCK_ROMANTIC: {
    foil: cardBlockRomanticFoil,
    refraction: cardBlockRomanticRefraction,
    orbitBack: cardBlockRomanticOrbitBack,
    orbitFront: cardBlockRomanticOrbitFront,
    keyline: cardBlockRomanticKeyline,
    glint: cardBlockRomanticGlint,
    glintHalo: cardBlockRomanticGlintHalo,
    typeBadge: { ICS: cardBlockRomanticIcsBadge, IDVTC: TYPE_ART.IDVTC.src },
  },
  EPOCH_OPTIMIST: {
    foil: cardEpochOptimistFoil,
    refraction: cardEpochOptimistRefraction,
    orbitBack: cardEpochOptimistOrbitBack,
    orbitFront: cardEpochOptimistOrbitFront,
    keyline: cardEpochOptimistKeyline,
    glint: cardBlockRomanticGlint,
    glintHalo: cardEpochOptimistGlintHalo,
    typeBadge: { ICS: cardEpochOptimistIcsBadge, IDVTC: TYPE_ART.IDVTC.src },
  },
  PROOF_OF_COOL: {
    foil: cardProofOfCoolFoil,
    refraction: cardProofOfCoolRefraction,
    orbitBack: cardProofOfCoolOrbitBack,
    orbitFront: cardProofOfCoolOrbitFront,
    keyline: cardProofOfCoolKeyline,
    glint: cardProofOfCoolGlint,
    glintHalo: cardProofOfCoolGlintHalo,
    typeBadge: { ICS: cardProofOfCoolIcsBadge, IDVTC: TYPE_ART.IDVTC.src },
  },
  SLOT_SPOTTER: {
    foil: cardSlotSpotterFoil,
    refraction: cardSlotSpotterRefraction,
    orbitBack: cardSlotSpotterOrbitBack,
    orbitFront: cardSlotSpotterOrbitFront,
    keyline: cardSlotSpotterKeyline,
    glint: cardProofOfCoolGlint,
    glintHalo: cardSlotSpotterGlintHalo,
    typeBadge: { ICS: cardSlotSpotterIcsBadge, IDVTC: TYPE_ART.IDVTC.src },
  },
  BLOCK_WHISPERER: {
    foil: cardBlockWhispererFoil,
    refraction: cardBlockWhispererRefraction,
    orbitBack: cardBlockWhispererOrbitBack,
    orbitFront: cardBlockWhispererOrbitFront,
    keyline: cardBlockWhispererKeyline,
    glint: cardBlockRomanticGlint,
    glintHalo: cardBlockWhispererGlintHalo,
    typeBadge: { ICS: cardBlockWhispererIcsBadge, IDVTC: TYPE_ART.IDVTC.src },
  },
  KEY_MULTIPLIER: {
    foil: cardKeyMultiplierFoil,
    refraction: cardKeyMultiplierRefraction,
    orbitBack: cardKeyMultiplierOrbitBack,
    orbitFront: cardKeyMultiplierOrbitFront,
    keyline: cardKeyMultiplierKeyline,
    glint: cardBlockRomanticGlint,
    glintHalo: cardKeyMultiplierGlintHalo,
    typeBadge: { ICS: cardKeyMultiplierIcsBadge, IDVTC: TYPE_ART.IDVTC.src },
  },
  KEY_PERSONALITY: {
    foil: cardKeyPersonalityFoil,
    refraction: cardKeyPersonalityRefraction,
    orbitBack: cardKeyPersonalityOrbitBack,
    orbitFront: cardKeyPersonalityOrbitFront,
    keyline: cardKeyPersonalityKeyline,
    glint: cardProofOfCoolGlint,
    glintHalo: cardKeyPersonalityGlintHalo,
    typeBadge: { ICS: cardProofOfCoolIcsBadge, IDVTC: TYPE_ART.IDVTC.src },
  },
};

export const CARD_DROP: string = cardDrop;
export const COVER_SPARKLE: string = coverSparkle;
export const YEAR_OUTLINE: string = yearOutline;
export const BANNER_LOGO: StaticImageData = bannerLogoImg;
