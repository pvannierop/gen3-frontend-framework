import { render } from '../../../utils/testing';
import { LoginButtonVisibility } from '../../../components/Login/types';
import TopBar from './TopBar';

let mockStatus = 'unauthenticated';
jest.mock('@gen3/core', () => ({
  ...jest.requireActual('@gen3/core'),
  isAuthenticated: (status: string) => status === 'authenticated',
  selectUserAuthStatus: () => mockStatus,
  selectUserDetails: () => ({ email: 'user@example.org' }),
  useCoreSelector: (selector: (state: unknown) => unknown) => selector({}),
  useIsUserLoggedIn: () => mockStatus === 'authenticated',
}));
jest.mock('next/router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('next/navigation', () => ({ usePathname: () => '/' }));
// the session code it imports is not used here
jest.mock('../../../lib/session/session', () => ({
  SessionContext: jest.requireActual('react').createContext(undefined),
}));
jest.mock('./NavigationIndicator', () => ({
  __esModule: true,
  default: () => null,
}));

const TRAINING = { href: '/Training', name: 'Training' };
const SUPPORT = { href: '/Support', name: 'Support' };
const MEMBERS = { href: '/Members', name: 'Members', requireLogin: true };
const { Visible, LogoutOnly, Hidden } = LoginButtonVisibility;
const USER = 'user@example.org';

// the names in the bar, with | for a divider
const barOf = (
  items: Array<typeof TRAINING>,
  loginButtonVisibility: LoginButtonVisibility,
) => {
  const { getByRole } = render(
    <TopBar items={items} loginButtonVisibility={loginButtonVisibility} />,
  );
  return Array.from(getByRole('navigation').children)
    .map((e) => (e.getAttribute('role') === 'separator' ? '|' : e.textContent))
    .join(' ');
};

describe('TopBar dividers', () => {
  it.each([
    [[TRAINING, SUPPORT], LogoutOnly, 'Training | Support'],
    [[TRAINING, SUPPORT], Hidden, 'Training | Support'],
    [[TRAINING, SUPPORT], Visible, 'Training | Support | Login'],
    [[TRAINING, MEMBERS], LogoutOnly, 'Training'],
    [[MEMBERS, TRAINING], Visible, 'Training | Login'],
    [[], Visible, 'Login'],
    [[], LogoutOnly, ''],
  ])(
    'are only between links when logged out (%#)',
    (items, login, expected) => {
      mockStatus = 'unauthenticated';
      expect(barOf(items, login)).toBe(expected);
    },
  );

  it.each([
    [[TRAINING, SUPPORT], LogoutOnly, `Training | Support | ${USER} | Logout`],
    [[TRAINING, MEMBERS], Visible, `Training | Members | ${USER} | Logout`],
    [[TRAINING, SUPPORT], Hidden, 'Training | Support'],
    [[], LogoutOnly, `${USER} | Logout`],
  ])('are only between links when logged in (%#)', (items, login, expected) => {
    mockStatus = 'authenticated';
    expect(barOf(items, login)).toBe(expected);
  });
});
