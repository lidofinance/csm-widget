import { TextLink } from '@lidofinance/lido-app-ui';
import { PATH } from 'consts/urls';
import { getModulePath } from 'features/protocol-overview/consts';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import type { ReactNode } from 'react';

export type ModuleBlocks = {
  operatorTypes: boolean;
  depositQueue: boolean;
  valmart: boolean;
  /** 0x02 modules take top-ups; the stake card shows their capacity */
  topUps: boolean;
};

export type ModulePageMeta = {
  /** Page title and breadcrumb */
  title: string;
  description: ReactNode;
  join?: { label: string; href: PATH };
  /** Prefix for operators shown by id, e.g. CSM#379 */
  operatorIdPrefix: string;
  blocks: ModuleBlocks;
};

const CSM_DESCRIPTION =
  'The Community Staking Module (CSM) is a Lido staking module with permissionless entry, allowing any operator to run validators with less ETH and improved capital efficiency compared to solo staking';

// Copy follows Figma. CSM 0x02 repeats the CSM text there — see the atlas note on module pages
export const MODULE_PAGES: Record<OverviewModuleKey, ModulePageMeta> = {
  csm: {
    title: 'Community Staking',
    description: CSM_DESCRIPTION,
    join: { label: 'Join CSM', href: PATH.CREATE },
    operatorIdPrefix: 'CSM',
    blocks: {
      operatorTypes: true,
      depositQueue: true,
      valmart: false,
      topUps: false,
    },
  },
  'csm-0x02': {
    title: 'Community Staking 0x02',
    // TODO: own copy — Figma repeats the CSM description
    description: CSM_DESCRIPTION,
    join: { label: 'Join CSM', href: PATH.CREATE_0x02 },
    operatorIdPrefix: 'CSM',
    blocks: {
      operatorTypes: false,
      depositQueue: true,
      valmart: false,
      topUps: true,
    },
  },
  'curated-v2': {
    title: 'Curated v2',
    description:
      'The Curated Module v2 (CMv2) is the successor to the existing Curated Module. It is a permissioned module designed to accommodate a broad set of professional Node Operators under a standardized framework that introduces bond requirements, operator classification, and streamlined governance processes.',
    operatorIdPrefix: 'CMv2',
    blocks: {
      operatorTypes: true,
      depositQueue: false,
      valmart: true,
      topUps: false,
    },
  },
  'curated-v1': {
    title: 'Curated v1',
    description: (
      <>
        The Curated Module (CM) is Lido’s origin, its first and — in terms of
        stake allocation — currently largest Staking Module (SM). Formerly known
        as the Node Operators Registry, the CM today, alongside the{' '}
        <TextLink size="inherit" href={getModulePath('sdvt')}>
          Simple DVT Module (SDVTM)
        </TextLink>
        , operates as one of two permissioned and bondless SMs.
      </>
    ),
    operatorIdPrefix: 'CMv1',
    blocks: {
      operatorTypes: false,
      depositQueue: false,
      valmart: false,
      topUps: false,
    },
  },
  sdvt: {
    title: 'SimpleDVT',
    description:
      'The Simple DVT Module (SDVTM) was introduced to battle-test Distributed Validator Technology (DVT) on Ethereum mainnet using both Obol and SSV Network implementations, while broadening participation in the Lido Node Operator set to include home and community stakers',
    operatorIdPrefix: 'SDVT',
    blocks: {
      operatorTypes: false,
      depositQueue: false,
      valmart: false,
      topUps: false,
    },
  },
};

export const MODULE_SECTION_IDS = {
  stake: 'stake',
  operators: 'operators',
  queue: 'deposit-queue',
  valmart: 'valmart-rankings',
} as const;

export const VALMART_PERIOD_LABELS = {
  '7d': '7D',
  '1m': '1M',
  '6m': '6M',
  ytd: 'YTD',
  '1y': '1Y',
} as const;

export const VALMART_PAGE_SIZES = [10, 20, 50];

// Operator type colours follow Figma; temporary, like the module colours: no chart tokens yet
export const OPERATOR_TYPE_COLORS: Partial<Record<string, string>> = {
  ics: '#53e3b3',
  idvtc: '#e87bd1',
  pto: '#4d75ff',
  po: '#4fbfff',
  pgo: '#a64dff',
  'do-1': '#ff2e93',
  'do-2': '#ffd400',
};
export const FALLBACK_TYPE_COLOR = '#8f9599';
