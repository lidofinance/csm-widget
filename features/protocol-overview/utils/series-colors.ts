// Temporary series palette until lido-app-ui ships chart tokens
const SERIES_COLORS = [
  'var(--lido-app-ui-palette-purple-600)',
  '#c84dff',
  'var(--lido-app-ui-palette-orange-500)',
  '#ff2e93',
  'var(--lido-app-ui-palette-green-500)',
  'var(--lido-app-ui-palette-red-500)',
  'var(--lido-app-ui-palette-blue-400)',
  'var(--lido-app-ui-palette-gray-500)',
];

export const getSeriesColor = (index: number) =>
  SERIES_COLORS[index % SERIES_COLORS.length];
