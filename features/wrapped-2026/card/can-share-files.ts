// desktop share sheets are poor targets for an image post, so touch devices only
export const canPrepareShareFile = (): boolean =>
  typeof navigator.canShare === 'function' &&
  window.matchMedia('(pointer: coarse)').matches;

export const canShareFiles = (file: File): boolean =>
  canPrepareShareFile() && navigator.canShare({ files: [file] });
