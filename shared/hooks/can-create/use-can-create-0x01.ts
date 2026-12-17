import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import {
  useDefaultCurveId,
  useIcsProof,
  useIdvtcProof,
  useSmSDK,
} from 'modules/web3';
import { useMyOperators } from '../use-my-operators';
import { hasOperatorOnCurve, holdsUnconsumedProof } from './rules';
import { useCanCreateDefaultType } from './use-can-create-default-type';

export const useCanCreate0x01 = () => {
  const def = useCanCreateDefaultType(MODULE_NAME.CSM);
  const csmSdk = useSmSDK(MODULE_NAME.CSM);
  const ics = useIcsProof();
  const idvtc = useIdvtcProof();
  const defCurve = useDefaultCurveId(MODULE_NAME.CSM);
  const { data: operators } = useMyOperators();

  // A wallet holding an ICS/IDVTC proof belongs on that curve, not DEF —
  // deliberately ignores the paused flags.
  const holdsProof = holdsUnconsumedProof(ics.data, idvtc.data);

  const hasDefOperator = hasOperatorOnCurve(
    operators,
    MODULE_NAME.CSM,
    defCurve.data?.curveId,
  );

  return {
    canCreate: def.canCreate && !holdsProof,
    blockedByOperator:
      def.isAccountActive && def.isOpen && hasDefOperator && !holdsProof,
    // A disabled react-query stays pending forever; only block when CSM is constructed.
    isPending:
      def.isPending ||
      (!!csmSdk && (ics.isPending || idvtc.isPending || defCurve.isPending)),
  };
};
