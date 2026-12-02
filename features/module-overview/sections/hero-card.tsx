import {
  Button,
  Card,
  IconArrowNarrowUpRight,
  Stack,
  Typography,
} from '@lidofinance/lido-app-ui';
import { OVERVIEW_MODULES } from 'features/protocol-overview/consts';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { FC } from 'react';
import { MODULE_PAGES } from '../consts';
import styles from '../module-overview.module.css';

export const HeroCard: FC<{ module: OverviewModuleKey }> = ({ module }) => {
  const page = MODULE_PAGES[module];
  const meta = OVERVIEW_MODULES[module];

  return (
    <Card align="stretch" data-testid="moduleHero">
      <div className={styles.hero}>
        <div className={styles.heroText}>
          <Typography variant="h1" as="h1">
            {page.title}
          </Typography>
          <Typography variant="body" color="secondary">
            {page.description}
          </Typography>
          <Stack direction="row" gap={12} wrap>
            {page.join && (
              <Button href={page.join.href}>{page.join.label}</Button>
            )}
            <Button
              href={meta.learnMoreHref}
              variant="outline"
              iconRight={<IconArrowNarrowUpRight />}
            >
              Learn more
            </Button>
          </Stack>
        </div>
        <img className={styles.heroImage} src={meta.illustration.src} alt="" />
      </div>
    </Card>
  );
};
