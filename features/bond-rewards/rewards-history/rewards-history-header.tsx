import {
  Button,
  Divider,
  IconCloudDownload,
  Stack,
} from '@lidofinance/lido-app-ui';
import { MATOMO_CLICK_EVENTS_TYPES } from 'consts/matomo-click-events';
import { FC, useCallback } from 'react';
import { trackMatomoEvent } from 'utils';
import { useFrameInfo } from 'modules/web3';
import { NextDistributionRow } from './next-distribution-row';
import { useRewardsHistoryExport } from './use-rewards-history-export';
import s from './rewards-history-header.module.css';

type Props = { showExport: boolean };

export const RewardsHistoryHeader: FC<Props> = ({ showExport }) => {
  const { data: frame } = useFrameInfo();
  const { exportToCsv, isExporting } = useRewardsHistoryExport();

  const handleExport = useCallback(() => {
    trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.rewardsHistoryExport);
    void exportToCsv();
  }, [exportToCsv]);

  if (!showExport && !frame) return null;

  return (
    <>
      <Stack
        className={s.header}
        direction="row"
        justify="between"
        align="center"
        gap={16}
        wrap
      >
        <NextDistributionRow />
        {showExport && (
          <Button
            variant="outline"
            size="small"
            iconLeft={<IconCloudDownload />}
            loading={isExporting}
            onClick={handleExport}
            dataTestId={{ root: 'exportRewardsHistoryButton' }}
          >
            Export all to CSV
          </Button>
        )}
      </Stack>
      <Divider />
    </>
  );
};
