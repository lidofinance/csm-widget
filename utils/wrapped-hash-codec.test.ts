import {
  decodeSlideData,
  encodeSlideData,
  type SlideData,
} from './wrapped-hash-codec';

const data: SlideData = {
  totalRewardsETH: 1234567890123456789n,
  avgPerformance: 9876n,
  activeDays: 300,
  proposedBlocksCount: 4,
  uploadedKeysCount: 12,
  queueDays: 7,
  hasICS: true,
};

describe('wrapped-hash-codec', () => {
  it('round-trips slide data', () => {
    expect(decodeSlideData(encodeSlideData(data))).toEqual(data);
  });

  it('encodes to 19 url-safe bytes', () => {
    expect(encodeSlideData(data)).toMatch(/^[A-Za-z0-9_-]{26}$/);
  });

  it('rejects wrong length', () => {
    expect(() => decodeSlideData('AAAA')).toThrow();
  });
});
