import { H1, Stack, Tabs } from '@lidofinance/lido-app-ui';
import { ComingSoon } from 'features/protocol-overview/components';
import { FC, useState } from 'react';
import { CMV2_VIEWS, OPERATORS_TABS, type Cmv2View } from './consts';
import { OperatorsTable } from './operators-table';
import s from './operators.module.css';
import type { OperatorsTab } from './types';

const isTab = (value: string): value is OperatorsTab =>
  OPERATORS_TABS.some((tab) => tab.value === value);

const isCmv2View = (value: string): value is Cmv2View =>
  CMV2_VIEWS.some((view) => view.value === value);

/** Operators: module tabs over the operators table (Figma 1859:42925) */
export const Operators: FC = () => {
  const [tab, setTab] = useState<OperatorsTab>('all');
  const [cmv2View, setCmv2View] = useState<Cmv2View>('stake');

  return (
    <Stack direction="column" gap={52} align="stretch">
      <H1>Operators</H1>
      <div className={s.tabsBlock}>
        <Tabs
          aria-label="Staking modules"
          items={OPERATORS_TABS}
          value={tab}
          onChange={(value) => isTab(value) && setTab(value)}
        />
        {tab === 'curated-v2' && (
          <Tabs
            aria-label="Curated v2 views"
            items={[...CMV2_VIEWS]}
            value={cmv2View}
            onChange={(value) => isCmv2View(value) && setCmv2View(value)}
          />
        )}
        {tab === 'curated-v2' && cmv2View !== 'stake' ? (
          // Allocation and Rating wait for their definitions (backlog task Q5, Q6)
          <ComingSoon height={480} />
        ) : (
          // A tab keeps its own filters; switching tabs starts fresh
          <OperatorsTable key={tab} tab={tab} />
        )}
      </div>
    </Stack>
  );
};
