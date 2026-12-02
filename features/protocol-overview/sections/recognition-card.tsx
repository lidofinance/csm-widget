import {
  IconArrowNarrowUpRight,
  IconCheck,
  SmallCard,
  Tag,
} from '@lidofinance/lido-app-ui';
import EthIcon from 'assets/icons/eth.svg?react';
import { FC } from 'react';
import {
  ETHEREUM_ORG_INDICATORS,
  ETHEREUM_ORG_STAKING_POOLS,
  VISIBLE_INDICATORS,
} from '../consts';

const hiddenCount = ETHEREUM_ORG_INDICATORS.length - VISIBLE_INDICATORS;

export const RecognitionCard: FC = () => (
  <SmallCard
    href={ETHEREUM_ORG_STAKING_POOLS}
    external
    logo={<EthIcon width={40} height={40} />}
    icon={<IconArrowNarrowUpRight />}
    title="Recognized by Ethereum.org"
    description="Lido is the only protocol that meets all nine staking pool indicators"
    footer={
      <>
        {ETHEREUM_ORG_INDICATORS.slice(0, VISIBLE_INDICATORS).map((name) => (
          <Tag key={name} variant="neutral" icon={<IconCheck />}>
            {name}
          </Tag>
        ))}
        {hiddenCount > 0 && <Tag variant="neutral">{hiddenCount} more</Tag>}
      </>
    }
  />
);
