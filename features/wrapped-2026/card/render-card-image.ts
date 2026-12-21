export const renderCardImage = async (node: HTMLElement): Promise<Blob> => {
  await document.fonts.ready;
  const { default: html2canvas } = await import('html2canvas');
  const canvas = await html2canvas(node, {
    scale: 2,
    backgroundColor: null,
    logging: false,
    useCORS: true,
  });
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('Card render failed')),
      'image/png',
    ),
  );
};
