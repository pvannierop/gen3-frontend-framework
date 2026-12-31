import { clearStudyIdFromWindow } from './useStudyIdFromWindow';

describe('clearStudyIdFromWindow', () => {
  const address = () => window.location.pathname + window.location.search;

  it.each([
    ['/Discovery/STUDY_1', '/Discovery'],
    ['/Discovery/STUDY_1/', '/Discovery'],
    ['/Discovery/STUDY_1?a=b', '/Discovery?a=b'],
  ])('changes %s to %s, without a new entry in the history', (from, to) => {
    window.history.pushState({ __N: true, key: 'k', url: from }, '', from);
    const { length } = window.history;

    clearStudyIdFromWindow();

    expect(address()).toBe(to);
    expect(window.history).toHaveLength(length);
    expect(window.history.state).toEqual({
      __N: true,
      key: 'k',
      url: to,
      as: to,
    });
  });

  it.each(['/Discovery', '/Discovery?a=b', '/Training/STUDY_1'])(
    'leaves %s as it is',
    (path) => {
      window.history.pushState({ key: 'k' }, '', path);

      clearStudyIdFromWindow();

      expect(address()).toBe(path);
      expect(window.history.state).toEqual({ key: 'k' });
    },
  );
});
