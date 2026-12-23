import {
  Stack,
  ThemeName,
  Typography,
  useThemeToggle,
} from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import worldMapDark from 'assets/illustrations/world-map-dark.svg';
import worldMapMini from 'assets/illustrations/world-map-mini.svg';
import worldMap from 'assets/illustrations/world-map.svg';
import styles from './world-map.module.css';

// Figma "Map_update": operators per country, the shade of #0085ff by bucket.
// The 26–30 shade is lighter than 21–25 in Figma; kept as drawn.
const BUCKETS = [
  { label: '1–5', opacity: 0.2 },
  { label: '6–10', opacity: 0.35 },
  { label: '11–15', opacity: 0.5 },
  { label: '16–20', opacity: 0.65 },
  { label: '21–25', opacity: 0.75 },
  { label: '26–30', opacity: 0.294 },
  { label: '31+', opacity: 1 },
] as const;

/** Countries on the drawn map (Figma "Countries" card); not live data */
export const MAP_COUNTRIES = 43;

/**
 * The world map from the design with an approximate distribution, drawn in
 * advance. There is no per-country data in the API; the MVP shows this
 * picture instead (decided by the team, 2026-12-15).
 */
export const WorldMap: FC = () => {
  const { themeName } = useThemeToggle();
  const src = themeName === ThemeName.dark ? worldMapDark : worldMap;

  return (
    <figure className={styles.figure}>
      <img
        className={styles.map}
        src={src}
        width={726}
        height={478}
        loading="lazy"
        decoding="async"
        alt="World map of node operators by country, approximate distribution"
      />
      <figcaption className={styles.caption}>
        <Stack
          as="ul"
          direction="row"
          gap={24}
          rowGap={8}
          wrap
          className={styles.legend}
          aria-label="Node operators per country"
        >
          {BUCKETS.map(({ label, opacity }) => (
            <li key={label} className={styles.bucket}>
              <span
                className={styles.dot}
                style={{ opacity }}
                aria-hidden="true"
              />
              <Typography as="span" variant="description" color="secondary">
                {label}
              </Typography>
            </li>
          ))}
        </Stack>
        <Typography as="span" variant="description" color="tertiary">
          Approximate distribution
        </Typography>
      </figcaption>
    </figure>
  );
};

/** The dotted mini map of the Countries card; decorative */
export const WorldMapMini: FC = () => (
  <img
    className={styles.mini}
    src={worldMapMini}
    width={132}
    height={80}
    alt=""
  />
);
