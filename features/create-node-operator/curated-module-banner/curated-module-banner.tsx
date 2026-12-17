import { Banner, Button } from '@lidofinance/lido-app-ui';
import { MATOMO_CLICK_EVENTS_TYPES } from 'consts/matomo-click-events';
import { PATH } from 'consts/urls';
import { FC } from 'react';
import { useCanCreateCM } from 'shared/hooks';
import { trackMatomoEvent } from 'utils';

export const CuratedModuleBanner: FC = () => {
  const { canCreate } = useCanCreateCM();

  if (!canCreate) return null;

  return (
    <Banner
      variant="info"
      title="Create a Curated Module operator"
      description="This address is eligible to become an operator in the Curated Module"
      action={
        <Button
          href={PATH.CREATE_CM}
          size="small"
          onClick={() =>
            trackMatomoEvent(
              MATOMO_CLICK_EVENTS_TYPES.operatorTypeModalCreateCm,
            )
          }
          dataTestId={{ root: 'curatedModuleBannerButton' }}
        >
          Continue
        </Button>
      }
      dataTestId={{ root: 'curatedModuleBanner' }}
    />
  );
};
