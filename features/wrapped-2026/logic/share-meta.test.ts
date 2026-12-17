import fs from 'fs';
import path from 'path';
import { findScenario } from 'mock/wrapped-2026/scenarios';
import type { OperatorStats } from '../data/types';
import { buildShareMeta, OG_IMAGE_VERSION, OG_IMAGES } from './share-meta';

const op = findScenario('full-ics').data.operator as OperatorStats;
const HOST = 'https://csm.lido.fi';
const TOKEN = 'AbC_-123AbC_-123';
const TARGET = { host: HOST, token: TOKEN, ogBase: null } as const;

describe('buildShareMeta', () => {
  it('names the identity and lists up to 3 card stats', () => {
    expect(buildShareMeta(op, TARGET)).toEqual({
      title: 'Proof of Cool · CSM Wrapped 2026',
      description:
        '259 days validated · 0.0141 ETH earned · 97.55% avg. performance',
      image: `${HOST}/${OG_IMAGES.PROOF_OF_COOL}?v=${OG_IMAGE_VERSION}`,
      noindex: true,
    });
  });

  it('points the image at the personal one when ogBase is set', () => {
    const fallback = buildShareMeta(op, TARGET);
    const meta = buildShareMeta(op, {
      host: HOST,
      token: TOKEN,
      ogBase: 'https://og.example',
    });
    expect(meta.image).toBe(
      `https://og.example/${TOKEN}.png?v=${OG_IMAGE_VERSION}`,
    );
    expect(meta.title).toBe(fallback.title);
    expect(meta.description).toBe(fallback.description);
  });

  it('drops zero stats', () => {
    expect(
      buildShareMeta(
        {
          ...op,
          activeDays: 0,
          rewardsWei: '0',
          avgPerformanceBp: null,
          blocksProposed: 0,
          keysUploaded: 1,
        },
        TARGET,
      ).description,
    ).toBe('1 key uploaded');
  });

  it('uses a distinct image per identity', () => {
    expect(new Set(Object.values(OG_IMAGES)).size).toBe(
      Object.keys(OG_IMAGES).length,
    );
    expect(OG_IMAGES.PROOF_OF_COOL).toBe('wrapped-2026/og/proof-of-cool.png');
  });

  it.each(Object.entries(OG_IMAGES))(
    '%s image exists in public/',
    (_identity, file) => {
      expect(
        fs.existsSync(path.resolve(__dirname, '../../../public', file)),
      ).toBe(true);
    },
  );
});
