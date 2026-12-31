import { useMemo } from 'react';

const getStudyIdFromPath = (pathname?: string): string | null => {
  if (!pathname) return null;
  const match = pathname.match(new RegExp('^/Discovery/([^/?#]+)', 'i'));
  return match ? match[1] : null;
};

/**
 * Takes the study id of a study link out of the address, /Discovery/<id> to /Discovery, when the user closes the study.
 * Next.js serves these as two pages, so its router would load the page again and lose the filters; its own history
 * state is kept, so that Back and Forward work.
 */
export const clearStudyIdFromWindow = (): void => {
  const { pathname, search } = window.location;
  if (!getStudyIdFromPath(pathname)) return;
  const url = `${pathname.split('/').slice(0, 2).join('/')}${search}`;
  window.history.replaceState(
    { ...window.history.state, url, as: url },
    '',
    url,
  );
};

export const useStudyIdFromWindow = (): string | null => {
  return useMemo(() => {
    if (typeof window === 'undefined') return null;
    return getStudyIdFromPath(window.location.pathname);
  }, []);
};
