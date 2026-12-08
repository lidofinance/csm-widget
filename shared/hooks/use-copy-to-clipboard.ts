import { useCallback } from 'react';
import copy from 'copy-to-clipboard';
import { ToastInfo } from '@lidofinance/lido-ui';

export const useCopyToClipboard = (text: string): (() => void) => {
  return useCallback(() => {
    void copy(text, { fallbackToPrompt: true }).then((copied) => {
      if (copied) ToastInfo('Copied to clipboard', {});
    });
  }, [text]);
};
