import { MATOMO_CLICK_EVENTS_TYPES } from 'consts/matomo-click-events';
import { REF_MAPPING } from 'consts/ref-mapping';
import { useEffect } from 'react';
import { compareLowercase, trackMatomoEvent } from 'utils';
import { Address, isAddress } from 'viem';
import { useSearchParams } from './use-search-params';
import { useSessionStorage } from './use-session-storage';

const REFERRER_KEY = 'referrer';
export const QUERY_REFERRER = 'ref';

const useStoredReferrer = () =>
  useSessionStorage<Address | undefined>(REFERRER_KEY, undefined);

export const useReferrer = (): Address | undefined => useStoredReferrer()[0];

export const useReferrerCapture = () => {
  const [referrer, setReferrer] = useStoredReferrer();
  const query = useSearchParams();

  useEffect(() => {
    if (!query) return;

    const refParam = query.get(QUERY_REFERRER) ?? undefined;

    const ref =
      REF_MAPPING.find(({ ref }) => compareLowercase(ref, refParam))?.address ||
      refParam;

    if (ref && ref !== referrer && isAddress(ref)) {
      setReferrer(ref);

      trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.visitWithReferrer);
    }
  }, [query, referrer, setReferrer]);
};
