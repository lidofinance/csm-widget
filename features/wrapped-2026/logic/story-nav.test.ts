import { clampIndex, storyReducer } from './story-nav';

describe('storyReducer', () => {
  it('next stops at the last chapter', () => {
    expect(storyReducer(0, { type: 'next', count: 3 })).toBe(1);
    expect(storyReducer(2, { type: 'next', count: 3 })).toBe(2);
  });
  it('back stops at 0', () => {
    expect(storyReducer(1, { type: 'back' })).toBe(0);
    expect(storyReducer(0, { type: 'back' })).toBe(0);
  });
  it('replay returns to 0', () => {
    expect(storyReducer(5, { type: 'replay' })).toBe(0);
  });
});

describe('clampIndex', () => {
  it('clamps into [0, count-1]', () => {
    expect(clampIndex(10, 2)).toBe(1);
    expect(clampIndex(-1, 2)).toBe(0);
    expect(clampIndex(1, 4)).toBe(1);
  });
});
