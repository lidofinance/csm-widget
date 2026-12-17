import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import { getCreateFlow } from './get-create-flow';

const def = { type: OPERATOR_TYPE.CSM_DEF, kind: 'create' } as const;
const ics = { type: OPERATOR_TYPE.CSM_ICS, kind: 'create' } as const;
const icsApply = { type: OPERATOR_TYPE.CSM_ICS, kind: 'apply' } as const;

const NO_CM = { canCreateCm: false };
const WITH_CM = { canCreateCm: true };

describe('getCreateFlow', () => {
  it('goes straight to the form for a single CSM create', () => {
    expect(getCreateFlow([def], NO_CM)).toEqual({
      showAck: true,
      willChoose: false,
      directType: OPERATOR_TYPE.CSM_DEF,
    });
  });
  it('chooses after Ack for several CSM creates', () => {
    expect(getCreateFlow([def, ics], NO_CM)).toEqual({
      showAck: true,
      willChoose: true,
      directType: undefined,
    });
  });
  it('skips Ack for apply-only wallets', () => {
    expect(getCreateFlow([icsApply], NO_CM)).toEqual({
      showAck: false,
      willChoose: true,
      directType: undefined,
    });
  });
  it('shows Ack then Choose for apply plus create', () => {
    expect(getCreateFlow([def, icsApply], NO_CM)).toEqual({
      showAck: true,
      willChoose: true,
      directType: undefined,
    });
  });
  it('skips Ack and still chooses with no CSM options', () => {
    expect(getCreateFlow([], NO_CM)).toEqual({
      showAck: false,
      willChoose: true,
      directType: undefined,
    });
  });
  it('goes direct for a single paired create', () => {
    expect(getCreateFlow([ics], NO_CM).directType).toBe(OPERATOR_TYPE.CSM_ICS);
  });
  it('chooses after Ack for a lone CSM create when CM is creatable', () => {
    expect(getCreateFlow([def], WITH_CM)).toEqual({
      showAck: true,
      willChoose: true,
      directType: undefined,
    });
  });
});
