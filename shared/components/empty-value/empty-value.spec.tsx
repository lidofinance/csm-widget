import { renderToStaticMarkup } from 'react-dom/server';
import { EmptyValue } from './empty-value';

describe('EmptyValue', () => {
  it.each([
    ['unavailable', 'Data unavailable'],
    ['not-available-yet', 'Not available yet'],
    ['not-applicable', 'Not applicable'],
  ] as const)('reads %s as "%s" and hides the dash', (reason, label) => {
    const html = renderToStaticMarkup(<EmptyValue reason={reason} />);
    expect(html).toContain('<span aria-hidden="true">—</span>');
    expect(html).toContain(label);
  });

  it('takes its own label and visible text', () => {
    const html = renderToStaticMarkup(
      <EmptyValue reason="not-applicable" label="No bond" display="n/a" />,
    );
    expect(html).toContain('<span aria-hidden="true">n/a</span>');
    expect(html).toContain('No bond');
    expect(html).not.toContain('Not applicable');
  });
});
