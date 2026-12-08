import {
  canJump,
  chapterDuration,
  CHAPTER_DURATIONS,
  clampIndex,
  REWIND_FADE_MS,
  rewindDuration,
  storyReducer,
} from './story-nav';

describe('storyReducer', () => {
  it('next stops at the last chapter', () => {
    expect(storyReducer(0, { type: 'next', count: 3 })).toBe(1);
    expect(storyReducer(2, { type: 'next', count: 3 })).toBe(2);
  });
  it('back stops at 0', () => {
    expect(storyReducer(1, { type: 'back', count: 3 })).toBe(0);
    expect(storyReducer(0, { type: 'back', count: 3 })).toBe(0);
  });
  it('back steps from the clamped index when chapters shrink', () => {
    expect(storyReducer(10, { type: 'back', count: 5 })).toBe(3);
  });
  it('goto jumps and clamps', () => {
    expect(storyReducer(1, { type: 'goto', index: 3, count: 5 })).toBe(3);
    expect(storyReducer(1, { type: 'goto', index: 9, count: 5 })).toBe(4);
    expect(storyReducer(3, { type: 'goto', index: -2, count: 5 })).toBe(0);
    expect(storyReducer(3, { type: 'goto', index: NaN, count: 5 })).toBe(0);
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

describe('chapterDuration', () => {
  it('returns a duration for stat chapters only', () => {
    expect(chapterDuration('time', true)).toBeGreaterThan(0);
    expect(chapterDuration('cover', true)).toBeNull();
    expect(chapterDuration('collectible', true)).toBeNull();
    expect(chapterDuration('no-data', true)).toBeNull();
    expect(chapterDuration(undefined, true)).toBeNull();
  });
  it('is null when autoplay is off', () => {
    expect(chapterDuration('time', false)).toBeNull();
  });
});

describe('canJump', () => {
  it('needs data and no rewind in progress', () => {
    expect(canJump(true, false)).toBe(true);
    expect(canJump(false, false)).toBe(false);
    expect(canJump(true, true)).toBe(false);
  });
});

describe('CHAPTER_DURATIONS', () => {
  it('keeps every chapter long enough for entrances and count-ups', () => {
    expect(Math.min(...Object.values(CHAPTER_DURATIONS))).toBe(4250);
  });
});

describe('rewindDuration', () => {
  it('covers the last staggered segment', () => {
    expect(rewindDuration(11)).toBe(10 * 35 + 180);
  });
  it('never drops below the content fade', () => {
    expect(rewindDuration(1)).toBe(REWIND_FADE_MS);
  });
});
