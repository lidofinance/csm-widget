import moduleCsm from 'assets/illustrations/module-csm.webp';
import moduleCurated from 'assets/illustrations/module-curated.webp';
import moduleCuratedV2 from 'assets/illustrations/module-curated-v2.webp';
import moduleDvt from 'assets/illustrations/module-dvt.webp';
import {
  LIDO_OPERATOR_PORTAL_BASE,
  LIDO_OPERATOR_PORTAL_CM,
  LIDO_OPERATOR_PORTAL_CURATED,
  LIDO_OPERATOR_PORTAL_SDVT,
} from 'consts/external-links';
import { PATH } from 'consts/urls';
import type { OverviewModuleKey } from './types';

export type OverviewModuleMeta = {
  /** Module card title */
  title: string;
  /** Stake distribution row */
  fullName: string;
  /** Short label, e.g. after the last deposit time */
  shortName: string;
  /** Chart and legend colour */
  color: string;
  illustration: { src: string };
  learnMoreHref: string;
};

// Chart colours are temporary: lido-app-ui has no chart tokens yet (planned)
export const OVERVIEW_MODULES: Record<OverviewModuleKey, OverviewModuleMeta> = {
  'curated-v1': {
    title: 'Curated V1',
    fullName: 'Curated Module v1',
    shortName: 'CMv1',
    color: '#4d75ff',
    illustration: moduleCurated,
    learnMoreHref: LIDO_OPERATOR_PORTAL_CURATED,
  },
  'curated-v2': {
    title: 'Curated V2',
    fullName: 'Curated Module v2',
    shortName: 'CMv2',
    color: '#4fbfff',
    illustration: moduleCuratedV2,
    learnMoreHref: LIDO_OPERATOR_PORTAL_CM,
  },
  csm: {
    title: 'CSM',
    fullName: 'Community Staking Module',
    shortName: 'CSM',
    color: '#a64dff',
    illustration: moduleCsm,
    learnMoreHref: LIDO_OPERATOR_PORTAL_BASE,
  },
  'csm-0x02': {
    title: 'CSM 0x02',
    fullName: 'Community Staking Module 0x02',
    shortName: 'CSM 0x02',
    color: '#ff2e93',
    illustration: moduleCsm,
    learnMoreHref: LIDO_OPERATOR_PORTAL_BASE,
  },
  sdvt: {
    title: 'Simple DVT',
    fullName: 'Simple DVT Module',
    shortName: 'SDVT',
    color: '#ffd400',
    illustration: moduleDvt,
    learnMoreHref: LIDO_OPERATOR_PORTAL_SDVT,
  },
};

export const ETHEREUM_ORG_STAKING_POOLS =
  'https://ethereum.org/en/staking/pools/';

export const ETHEREUM_ORG_INDICATORS = [
  'Audited',
  'Trustless',
  'Permissionless nodes',
  'Execution diversity',
  'Consensus diversity',
  'Open source',
  'Bug bounty',
  'Battle tested',
  'Liquidity token',
];

export const VISIBLE_INDICATORS = 5;

export const SECTION_IDS = {
  general: 'general-statistics',
  stake: 'stake-distribution',
  modules: 'modules-statistics',
  queues: 'withdrawals-deposits',
  clients: 'client-distribution',
  geo: 'geographical-distribution',
  infra: 'infra-distribution',
} as const;

export const getModulePath = (module: OverviewModuleKey) =>
  `${PATH.OVERVIEW}/${module}`;
