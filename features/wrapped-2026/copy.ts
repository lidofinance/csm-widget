import type { Identity, OperatorType } from './data/types';

export const IDENTITY_COPY: Record<
  Identity,
  { title: string; tagline: string }
> = {
  PROOF_OF_COOL: {
    title: 'Proof of Cool',
    tagline: 'Top 10% performance. Pretty cool.',
  },
  BLOCK_WHISPERER: {
    title: 'Block Whisperer',
    tagline: 'The blocks kept finding you.',
  },
  SLOT_SPOTTER: {
    title: 'Slot Spotter',
    tagline: 'Every time your slot came up, you were there.',
  },
  BLOCK_ROMANTIC: {
    title: 'Block Romantic',
    tagline: 'It only took one block to steal your heart.',
  },
  KEY_MULTIPLIER: {
    title: 'Key Multiplier',
    tagline: 'You’re going to need a bigger keyring.',
  },
  KEY_PERSONALITY: {
    title: 'Key Personality',
    tagline: 'One key. A solo debut.', // confirm with design
  },
  EPOCH_OPTIMIST: {
    title: 'Epoch Optimist',
    tagline: 'There’s always another epoch.',
  },
};

export const TYPE_COPY: Record<
  OperatorType,
  { title: string; operatorsLabel: string; rateLabel: string }
> = {
  ICS: {
    title: 'You’re in rare company.',
    operatorsLabel: 'operators received ICS this year',
    rateLabel: 'applicants made the cut',
  },
  IDVTC: {
    title: 'You’re in rare company.',
    operatorsLabel: 'operators received IDVTC this year',
    rateLabel: 'applicants made the cut',
  },
};

export const COPY = {
  cover: { title: 'Your year of validation', cta: 'Start your story' },
  next: 'Next',
  time: {
    title: 'Time flies when you’re staking.',
    label: 'Days you’ve been active in CSM',
  },
  keys: {
    title: 'It starts with a key.',
    label: ['Key uploaded', 'Keys uploaded'],
  },
  blocks: {
    title: 'Block by block.',
    label: ['Block proposed', 'Blocks proposed'],
  },
  eth: {
    title: 'Your year, in ETH.',
    label: 'ETH earned.',
    outperforming: (x: string) => ` Outperforming regular stakers by ${x}`,
  },
  performance: {
    title: 'In your prime.',
    avgLabel: 'Annual average performance',
    bestLabel: (month: string) => `${month} is your best month`,
  },
  top: {
    titleLead: 'You made the',
    title: (bucket: number) => `top ${bucket}%`,
    description: (bucket: number) =>
      `You ranked in the top ${bucket}% of CSM operators by annual average performance in 2026.`,
  },
  journey: {
    title: 'It’s all part of the journey.',
    queueLabel: ['day in the deposit queue', 'days in the deposit queue'],
    strikesLabel: ['Strike received', 'Strikes received'],
  },
  identity: { label: 'Your operator identity' },
  collectible: { title: 'A year worth collecting.', share: 'Share on X' },
  noData: {
    title: 'No 2026 story to tell yet.',
    subtitle: 'Your validation journey starts now!',
  },
  card: {
    wordmark: 'CSM WRAPPED 2026',
    daysValidated: ['day validated', 'days validated'],
    ethEarned: (eth: string) => `${eth} ETH earned`,
    avgPerformance: 'Avg. performance',
    blocksProposed: 'Blocks proposed',
    keysManaged: 'Keys managed',
  },
  share: {
    title: "One operator's 2026, wrapped.",
    text: 'Every CSM operator has a 2026 story. Connect your wallet to see yours',
    ownText: 'Your 2026 story is ready',
    cta: 'Try it yourself',
    ownCta: 'See your Wrapped',
    copyLink: 'Copy link',
  },
  tweet: {
    prefix: 'My 2026 @LidoFinance CSM Wrapped',
    hashtag: '#csm_wrapped_2026',
    ethEarned: 'ETH earned',
    avgPerformance: 'avg. performance',
    blocksProposed: ['block proposed', 'blocks proposed'],
    keysUploaded: ['key uploaded', 'keys uploaded'],
  },
  banner: { title: 'Your year of validation' },
  error: {
    title: 'Could not load your story',
    retry: 'Retry',
    image: 'Could not create the image',
  },
} as const;
