import { isClaimPending } from './claim-flag';

const loading = { isPending: true, isError: false };
const failed = { isPending: false, isError: true };
const done = { isPending: false, isError: false };

describe('isClaimPending', () => {
  it('is pending while a query loads', () => {
    expect(isClaimPending(true, [done, loading])).toBe(true);
  });

  it('settles when a query errored', () => {
    expect(isClaimPending(true, [failed, done])).toBe(false);
  });

  it('is not pending when the gate is closed', () => {
    expect(isClaimPending(false, [loading])).toBe(false);
  });
});
