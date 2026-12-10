import { renderToStaticMarkup } from 'react-dom/server';
import { LiveStatus } from './live-status';

it('renders a polite status region with the message', () => {
  const html = renderToStaticMarkup(<LiveStatus message="Loading" />);
  expect(html).toContain('role="status"');
  expect(html).toContain('aria-live="polite"');
  expect(html).toContain('Loading');
});
