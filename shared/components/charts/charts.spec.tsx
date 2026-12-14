import { renderToStaticMarkup } from 'react-dom/server';
import { AreaSparkline } from './area-sparkline';
import { Donut } from './donut';

const DAY = 24 * 60 * 60;
const points = [
  { timestamp: DAY, value: 1 },
  { timestamp: 2 * DAY, value: 2 },
];

describe('AreaSparkline', () => {
  it('is an image named by its label, with a url-safe gradient id', () => {
    const html = renderToStaticMarkup(
      <AreaSparkline points={points} label="TVL" height={142} />,
    );
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="TVL"');
    const [, id] = html.match(/fill="url\(#([^)]+)\)"/) ?? [];
    expect(id).toMatch(/^sparkline-[a-zA-Z0-9-]+$/);
    expect(html).toContain(`id="${id}"`);
  });

  it('renders nothing for fewer than two points', () => {
    expect(
      renderToStaticMarkup(
        <AreaSparkline points={points.slice(1)} label="TVL" height={142} />,
      ),
    ).toBe('');
  });

  it('draws the dashed gap joins only with showGaps', () => {
    const withHole = [...points, { timestamp: 4 * DAY, value: 3 }];
    const render = (showGaps?: boolean) =>
      renderToStaticMarkup(
        <AreaSparkline
          points={withHole}
          label="TVL"
          height={142}
          showGaps={showGaps}
        />,
      );
    expect(render()).not.toContain('stroke-dasharray');
    expect(render(true)).toContain('stroke-dasharray="3 3"');
  });
});

describe('Donut', () => {
  it('hides the ring from screen readers and keeps the centre text', () => {
    const html = renderToStaticMarkup(
      <Donut
        size={256}
        slices={[
          { key: 'a', value: 1, color: 'red' },
          { key: 'b', value: 2, color: 'var(--blue)' },
        ]}
      >
        Total
      </Donut>,
    );
    expect(html).toMatch(/<svg aria-hidden="true"/);
    expect(html.match(/<path /g)).toHaveLength(2);
    expect(html).toContain('fill:var(--blue)');
    expect(html).toContain('Total');
  });

  it('draws an empty ring when there is nothing to show', () => {
    const html = renderToStaticMarkup(
      <Donut size={256} slices={[{ key: 'a', value: 0, color: 'red' }]} />,
    );
    expect(html).toContain('<circle');
    expect(html).not.toContain('<path');
  });
});
