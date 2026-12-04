import {
  Card,
  IconCheck,
  IconLink,
  Tag,
  TextLink,
  Typography,
} from '@lidofinance/lido-app-ui';
import EthereumLogo from 'assets/icons/ethereum-logo.svg?react';
import { FC } from 'react';
import {
  ETHEREUM_ORG_INDICATORS,
  ETHEREUM_ORG_STAKING_POOLS,
  VISIBLE_INDICATORS,
} from '../consts';
import styles from '../overview.module.css';

const hiddenCount = ETHEREUM_ORG_INDICATORS.length - VISIBLE_INDICATORS;
const TITLE_ID = 'recognition-title';

// Only "Learn more" is a link; the card itself is not clickable (Figma: Protocol Summary Card)
export const RecognitionCard: FC = () => (
  <article aria-labelledby={TITLE_ID} data-testid="recognitionCard">
    <Card padding={20}>
      <div className={styles.recognition}>
        <EthereumLogo className={styles.recognitionLogo} aria-hidden />
        <div className={styles.recognitionBody}>
          <section className={styles.recognitionSummary}>
            <div className={styles.recognitionTitleRow}>
              <Typography
                id={TITLE_ID}
                as="h3"
                variant="bodyLarge"
                weight="semibold"
              >
                Recognized by Ethereum.org
              </Typography>
              <TextLink
                href={ETHEREUM_ORG_STAKING_POOLS}
                icon={<IconLink />}
                dataTestId={{ root: 'recognitionLearnMore' }}
              >
                Learn more
              </TextLink>
            </div>
            <Typography variant="body" color="tertiary">
              Lido is the only protocol that meets all nine staking pool
              indicators.
            </Typography>
          </section>
          <section aria-label="Staking pool indicators">
            <ul className={styles.recognitionTags}>
              {ETHEREUM_ORG_INDICATORS.slice(0, VISIBLE_INDICATORS).map(
                (name) => (
                  <li key={name}>
                    <Tag variant="neutral" icon={<IconCheck />}>
                      {name}
                    </Tag>
                  </li>
                ),
              )}
              {hiddenCount > 0 && (
                <li>
                  <Tag variant="neutral">{hiddenCount} more</Tag>
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </Card>
  </article>
);
