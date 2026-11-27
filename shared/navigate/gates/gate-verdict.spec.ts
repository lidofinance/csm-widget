import { PATH } from 'consts/urls';
import { evalPageGate } from './gate-verdict';
import { makeFlags } from './test-helpers';

describe('evalPageGate latched', () => {
  it('redirects a latched claim page when the module guard fails', () => {
    const state = makeFlags({
      IS_CM: true,
      IS_CONNECTED_WALLET: true,
      IS_NODE_OPERATOR: true,
    });
    expect(evalPageGate(PATH.TYPE_ICS_CLAIM, state, true)).toEqual({
      status: 'redirect',
      to: PATH.HOME,
    });
  });

  it('keeps a latched create page when CAN_CREATE flips false', () => {
    const state = makeFlags({ IS_CONNECTED_WALLET: true });
    expect(evalPageGate(PATH.CREATE_ICS, state, true)).toEqual({
      status: 'ok',
    });
    expect(evalPageGate(PATH.CREATE_ICS, state, false)).toEqual({
      status: 'redirect',
      to: PATH.CREATE,
    });
  });

  it('keeps a latched claim page when CAN_CLAIM_ICS flips false', () => {
    const state = makeFlags({
      IS_CSM: true,
      IS_CSM_FAMILY: true,
      IS_CSM_FAMILY_SCOPE: true,
      IS_CONNECTED_WALLET: true,
      IS_NODE_OPERATOR: true,
      HAS_OWNER_ROLE: true,
    });
    expect(evalPageGate(PATH.TYPE_ICS_CLAIM, state, true)).toEqual({
      status: 'ok',
    });
  });

  it('still redirects a latched create page when the wallet disconnects', () => {
    expect(evalPageGate(PATH.CREATE_ICS, makeFlags(), true)).toMatchObject({
      status: 'redirect',
    });
  });
});
