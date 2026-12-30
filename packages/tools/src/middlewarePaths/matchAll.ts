interface CatchAllRule {
  loginRequired?: boolean;
  notFound?: boolean;
}

// Paths the match-all proxy must not intercept: Next internals, static assets and the
// backend services that the dev server proxies to the commons via rewrites (see
// next.config.js). Redirecting those to /Login would break API calls such as /_status.
const BACKEND_PROXY_PATHS = [
  '_status',
  'user',
  'guppy',
  'job',
  'mds',
  'ai-search',
  'authz',
  'lw-workspace',
  'wts',
  'library',
  'manifests',
  'dashboard',
  'requestor',
  'index',
  'fhir',
  'workspace-api',
  'frontend-api',
];
const NO_WORKSPACE_ACCESS = 'no-workspace-access';
const MATCH_ALL_EXCLUSIONS = [
  '_next/static',
  '_next/image',
  '_next/data',
  'api',
  '401',
  '403',
  '404',
  NO_WORKSPACE_ACCESS,
  'favicon.ico',
  '.*\\.ico$',
  '.*\\.png$',
  '.*\\.jpg$',
  '.*\\.svg$',
  '.*\\.json$',
  ...BACKEND_PROXY_PATHS.map((p) => `${p}(?:/|$)`),
];

// With "*": { "notFound": true } anything the proxy intercepts and authz.json does not list is a
// 404, so it also leaves alone the dev server's internals and the other images, scripts,
// styles and fonts.
const NOT_FOUND_EXCLUSIONS = [
  '_next/',
  '__nextjs',
  '.*\\.(?:jpeg|gif|webp|avif|js|mjs|wasm|map|css|woff2?|ttf|otf|txt|xml|webmanifest)$',
];

/** True when the proxy has to see every page, not only the ones listed in authz.json. */
export const needsMatchAll = (catchAll: CatchAllRule | undefined): boolean =>
  Boolean(catchAll?.loginRequired || catchAll?.notFound);

/** The proxy matcher for every page. */
export const matchAllPattern = (catchAll: CatchAllRule | undefined): string => {
  const exclusions = catchAll?.notFound
    ? [
        // a page like the others: a 404 unless authz.json lists it
        ...MATCH_ALL_EXCLUSIONS.filter((e) => e !== NO_WORKSPACE_ACCESS),
        ...NOT_FOUND_EXCLUSIONS,
      ]
    : MATCH_ALL_EXCLUSIONS;
  return `/((?!${exclusions.join('|')}).*)`;
};
