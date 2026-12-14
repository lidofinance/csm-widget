import { config } from 'config';
import {
  getModuleId,
  getModuleTvlHistory,
  getProtocolTvlHistory,
  SUPERAPP_ERROR_CODES,
  SuperappApiError,
  weiToEth,
  type ApiTvlHistoryResponse,
} from 'modules/superapp-api';
import type { SeriesPoint } from 'shared/components/charts';

import type { OverviewModuleKey } from '../types';

/** The TVL charts show the last 365 days (team, 2026-12-11) */
export const TVL_HISTORY_DAYS = 365;
const DAY_SECONDS = 24 * 60 * 60;

export const tvlHistoryWindow = (nowMs: number) => {
  const to = Math.floor(nowMs / 1000);
  return { from: to - TVL_HISTORY_DAYS * DAY_SECONDS, to };
};

/** Oldest first: the chart label reads the first and the last point */
const toSeries = ({ points }: ApiTvlHistoryResponse): SeriesPoint[] =>
  points
    .map(({ timestamp, tvl }) => ({ timestamp, value: weiToEth(tvl) }))
    .sort((a, b) => a.timestamp - b.timestamp);

/**
 * TVL after each oracle report over the last year: the protocol when
 * `module` is not given, else that module (its series starts with
 * StakingRouter v3). Days without a report have no point.
 */
export const fetchTvlHistory = async (
  module: OverviewModuleKey | undefined,
  nowMs = Date.now(),
): Promise<SeriesPoint[]> => {
  const window = tvlHistoryWindow(nowMs);
  if (!module) return toSeries(await getProtocolTvlHistory(window));

  const moduleId = getModuleId(config.defaultChain, module);
  if (moduleId === undefined) {
    throw new SuperappApiError(
      '/v1/modules/tvl/history',
      null,
      SUPERAPP_ERROR_CODES.moduleNotFound,
    );
  }
  return toSeries(await getModuleTvlHistory(moduleId, window));
};
