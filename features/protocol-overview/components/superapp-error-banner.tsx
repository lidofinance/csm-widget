import { Button, MessageBox } from '@lidofinance/lido-app-ui';
import {
  isRetryableSuperappError,
  SUPERAPP_ERROR_CODES,
  SuperappApiError,
} from 'modules/superapp-api';
import { FC, useCallback } from 'react';

type Copy = {
  variant: 'error' | 'warning';
  headline: string;
  text: string;
};

const getCopy = (error: unknown, hasData: boolean): Copy => {
  if (hasData) {
    return {
      variant: 'warning',
      headline: 'Data may be outdated',
      text: 'The latest update failed. The page shows the last data it received.',
    };
  }
  const code = error instanceof SuperappApiError ? error.code : null;
  switch (code) {
    case SUPERAPP_ERROR_CODES.notConfigured:
      return {
        variant: 'warning',
        headline: 'Data source is not configured',
        text: 'This deployment has no node operators API, so the page has no data.',
      };
    case SUPERAPP_ERROR_CODES.chainMismatch:
      return {
        variant: 'error',
        headline: 'Data source serves another network',
        text: 'The node operators API is configured for a different chain than this app.',
      };
    case SUPERAPP_ERROR_CODES.moduleNotFound:
      return {
        variant: 'warning',
        headline: 'Modules not found',
        text: 'The node operators API does not report the expected modules on this network.',
      };
    case SUPERAPP_ERROR_CODES.invalidResponse:
      return {
        variant: 'error',
        headline: 'Unexpected data',
        text: 'The node operators API sent data this app cannot read.',
      };
    default:
      return {
        variant: 'error',
        headline: 'Failed to load data',
        text: 'The node operators API did not respond. Try again in a moment.',
      };
  }
};

type SuperappErrorBannerProps = {
  error: unknown;
  /** The query still holds data from an earlier successful request */
  hasData: boolean;
  isRetrying: boolean;
  onRetry: () => unknown;
};

/** The page-level error of the overview screens; sections show dashes meanwhile */
export const SuperappErrorBanner: FC<SuperappErrorBannerProps> = ({
  error,
  hasData,
  isRetrying,
  onRetry,
}) => {
  const handleRetry = useCallback(() => void onRetry(), [onRetry]);
  if (!error) return null;

  const { variant, headline, text } = getCopy(error, hasData);
  const canRetry = hasData || isRetryableSuperappError(error);

  return (
    <MessageBox
      role="alert"
      variant={variant}
      icon
      headline={headline}
      action={
        canRetry ? (
          <Button
            size="small"
            variant="outline"
            loading={isRetrying}
            onClick={handleRetry}
          >
            Retry
          </Button>
        ) : undefined
      }
      dataTestId={{ root: 'superappErrorBanner' }}
    >
      {text}
    </MessageBox>
  );
};
