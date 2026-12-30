import { isModuleCSM } from 'consts/module';
import { useSmStatus } from 'modules/web3';

/** The CSM widget is showing a module that is paused on-chain. */
export const usePqPause = () => {
  const { data } = useSmStatus();
  return isModuleCSM && !!data?.isPausedModule;
};
