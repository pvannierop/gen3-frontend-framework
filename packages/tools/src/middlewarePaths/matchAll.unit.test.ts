import { matchAllPattern, needsMatchAll } from './matchAll';

// Next compiles the matcher with path-to-regexp; for this pattern that is an anchored RegExp
const matcher = (catchAll?: Parameters<typeof matchAllPattern>[0]) => {
  const re = new RegExp(`^${matchAllPattern(catchAll)}$`);
  return (path: string) => re.test(path);
};

describe('needsMatchAll', () => {
  it.each([
    [undefined, false],
    [{ loginRequired: false }, false],
    [{ loginRequired: true }, true],
    [{ notFound: true }, true],
    [{ loginRequired: false, notFound: true }, true],
  ])('%j -> %s', (catchAll, expected) => {
    expect(needsMatchAll(catchAll)).toBe(expected);
  });
});

describe('matchAllPattern', () => {
  const PAGES = ['/', '/Profile', '/Explorer/abc', '/Discovery/phs000123.v1'];
  const NOT_PAGES = [
    '/_next/static/chunks/main.js',
    '/_next/image',
    '/api/auth/sessionToken',
    '/user/user',
    '/mds/metadata',
    '/index/index/dg.1/a',
    '/_status',
    '/404',
    '/icons/gen3.svg',
    '/images/logo.png',
    '/favicon.ico',
  ];
  const OTHER_FILES = [
    '/mockServiceWorker.js',
    '/images/logo.webp',
    '/fonts/a.woff2',
    '/robots.txt',
    '/_next/webpack-hmr',
  ];

  it.each([[{ loginRequired: true }], [{ notFound: true }]])(
    '%j matches pages, not APIs, images and scripts',
    (catchAll) => {
      const matches = matcher(catchAll);
      expect(PAGES.filter(matches)).toEqual(PAGES);
      expect(NOT_PAGES.filter(matches)).toEqual([]);
    },
  );

  it('leaves the other static files alone only with notFound', () => {
    expect(OTHER_FILES.filter(matcher({ notFound: true }))).toEqual([]);
    expect(OTHER_FILES.filter(matcher({ loginRequired: true }))).toEqual(
      OTHER_FILES,
    );
  });

  it('covers /no-workspace-access only with notFound', () => {
    expect(matcher({ notFound: true })('/no-workspace-access')).toBe(true);
    expect(matcher({ loginRequired: true })('/no-workspace-access')).toBe(
      false,
    );
  });
});
