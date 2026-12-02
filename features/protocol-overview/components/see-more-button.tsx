import { Button, IconArrowNarrowUpRight } from '@lidofinance/lido-app-ui';
import { FC } from 'react';

export const SeeMoreButton: FC<{ href: string }> = ({ href }) => (
  <Button
    href={href}
    variant="outline"
    size="small"
    iconRight={<IconArrowNarrowUpRight />}
  >
    See more stats
  </Button>
);
