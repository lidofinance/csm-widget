import { parseEther } from 'viem';
import type { ProtocolOverview, TimePoint } from '../types';

// Placeholder data until the overview API exists. Values follow the Figma frame.

const DAY = 24 * 60 * 60;
const SERIES_END = Date.UTC(2026, 9, 15) / 1000;

// Deterministic wave so SSR and client render the same series
const makeSeries = (
  days: number,
  from: number,
  to: number,
  wobble: number,
): TimePoint[] =>
  Array.from({ length: days }, (_, i) => {
    const progress = i / (days - 1);
    const wave = Math.sin(i / 4) * wobble + Math.sin(i / 11) * wobble * 0.6;
    return {
      timestamp: SERIES_END - (days - 1 - i) * DAY,
      value: Math.max(0, from + (to - from) * progress + wave),
    };
  });

// `satisfies` keeps the stub complete (no `null` sections) for the mocks and specs
export const PROTOCOL_OVERVIEW_STUB = {
  kpi: {
    tvl: 9_087_872,
    tvlAsOf: 1_796_558_604,
    tvlHistory: makeSeries(120, 8_200_000, 9_087_872, 90_000),
    performance: {
      value: 0.9883,
      networkDelta: 0.0031,
      sourceName: 'rated.network',
      sourceHref: 'https://rated.network',
    },
    activeOperators: 720,
    gini: 0.9168,
    countries: 43,
  },
  general: {
    bondCoverage: 283_996,
    availableCapacity: { keys: 20_509, eth: 656_288 },
    lastDeposit: {
      timestamp: Date.UTC(2026, 6, 2, 10, 19) / 1000,
      module: 'curated-v1',
    },
    bufferedEther: parseEther('3455.6'),
    depositableEther: 0n,
    withdrawalQueue: parseEther('14460.8'),
  },
  stake: {
    tvl: {
      total: 9_087_872,
      modules: [
        { module: 'curated-v1', tvl: 3_442_023 },
        { module: 'curated-v2', tvl: 3_074_845 },
        { module: 'csm', tvl: 1_553_620 },
        { module: 'csm-0x02', tvl: 390_143 },
        { module: 'sdvt', tvl: 52_130 },
      ],
      other: 9_087_872 - 8_512_761,
      asOf: 1_796_558_604,
    },
    protocolStake: 9_087_872,
    nextDepositModule: 'csm',
  },
  modules: [
    {
      module: 'curated-v1',
      operators: 39,
      activeKeys: 107_563,
      bondCoverage: 8_119_936,
      performance: 0.9935,
      activeStake: 3_442_023,
      availableCapacity: 120_000,
      stakeShareLimit: null,
    },
    {
      module: 'curated-v2',
      operators: 38,
      activeKeys: 4_641,
      bondCoverage: 8_119_936,
      performance: 0.9935,
      activeStake: 3_074_845,
      availableCapacity: 310_000,
      stakeShareLimit: null,
    },
    {
      module: 'csm',
      operators: 435,
      activeKeys: 48_551,
      bondCoverage: 8_119_936,
      performance: 0.9935,
      activeStake: 1_553_620,
      availableCapacity: 400_000,
      stakeShareLimit: 0.2,
    },
    {
      module: 'sdvt',
      operators: 82,
      activeKeys: 1_629,
      bondCoverage: 8_119_936,
      performance: 0.9935,
      activeStake: 52_130,
      availableCapacity: 24_000,
      stakeShareLimit: 0.04,
    },
    {
      module: 'csm-0x02',
      operators: 120,
      activeKeys: 1_562,
      bondCoverage: 8_119_936,
      performance: 0.9935,
      activeStake: 390_143,
      availableCapacity: 150_000,
      stakeShareLimit: 0.1,
    },
  ],
  queues: {
    entryQueueDays: 40,
    entryQueueHistory: makeSeries(300, 45, 40, 25),
    withdrawalHours: 22,
    withdrawalHistory: makeSeries(300, 10, 22, 12),
  },
  clients: {
    execution: {
      validators: 207_653,
      clients: [
        { name: 'Nethermind', share: 0.404 },
        { name: 'Geth', share: 0.361 },
        { name: 'Besu', share: 0.182 },
        { name: 'Reth', share: 0.045 },
        { name: 'Erigon', share: 0.006 },
        { name: 'EtherX', share: 0.006 },
      ],
    },
    consensus: {
      validators: 252_200,
      clients: [
        { name: 'Lighthouse', share: 0.2826 },
        { name: 'Vouch', share: 0.2427 },
        { name: 'Teku', share: 0.182 },
        { name: 'Prysm', share: 0.045 },
        { name: 'Nimbus', share: 0.006 },
        { name: 'Lodestar', share: 0.006 },
        { name: 'Vero', share: 0.006 },
      ],
    },
  },
  geo: {
    operatorsByCountry: {
      US: 34,
      DE: 31,
      CA: 14,
      FR: 22,
      GB: 9,
      NL: 7,
      CH: 6,
      SG: 5,
      AU: 8,
      JP: 3,
      FI: 4,
      SE: 2,
      PL: 3,
      BR: 2,
      IN: 2,
      RU: 1,
      ES: 3,
      IT: 2,
    },
  },
  infra: {
    activeKeys: 250_758,
    sites: [
      {
        type: 'public-cloud',
        name: 'Public Cloud',
        keys: 119_726,
        stake: 3_831_232,
        share: 0.477,
        providers: [
          {
            name: 'Amazon Web Services',
            keys: 119_726,
            stake: 931_232,
            share: 0.211,
          },
          {
            name: 'Google Cloud Platform',
            keys: 119_726,
            stake: 731_232,
            share: 0.117,
          },
          { name: 'OVHcloud', keys: 119_726, stake: 531_232, share: 0.087 },
          { name: 'Other', keys: 119_726, stake: 431_232, share: 0.087 },
        ],
      },
      {
        type: 'co-location',
        name: 'Co-Location',
        keys: 93_680,
        stake: 2_997_760,
        share: 0.361,
      },
      {
        type: 'on-premises',
        name: 'On Premises',
        keys: 37_352,
        stake: 1_195_264,
        share: 0.149,
      },
    ],
  },
} satisfies ProtocolOverview;
