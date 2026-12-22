import { findScenario } from 'mock/wrapped-2026/scenarios';
import type { OperatorStats } from '../data/types';
import { cardFields } from './card-fields';

const op = (key: string) => findScenario(key).data.operator as OperatorStats;

describe('cardFields', () => {
  it('full operator shows the summary and all three metrics', () => {
    expect(cardFields(op('full-ics'))).toEqual({
      summary: ['259 days validated', '0.0141 ETH earned'],
      metrics: [
        { label: 'Avg. performance', value: '97.55%' },
        { label: 'Blocks proposed', value: '2' },
        { label: 'Keys managed', value: '3' },
      ],
    });
  });

  it('keys-only operator hides every zero or absent field', () => {
    expect(cardFields(op('keys-only'))).toEqual({
      summary: [],
      metrics: [{ label: 'Keys managed', value: '2' }],
    });
  });

  it('pluralizes days and keeps dust rewards', () => {
    expect(
      cardFields({ ...op('full-ics'), activeDays: 1, rewardsWei: '1' }).summary,
    ).toEqual(['1 day validated', '<0.0001 ETH earned']);
  });
});
