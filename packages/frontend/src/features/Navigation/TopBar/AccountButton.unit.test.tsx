import React from 'react';
import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { AccountButton } from './AccountButton';

const mockPush = jest.fn();

jest.mock('next/router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('@gen3/core', () => ({
  isAuthenticated: (status: string) => status === 'authenticated',
  selectUserAuthStatus: () => 'authenticated',
  selectUserDetails: () => ({ email: 'user@example.org' }),
  useCoreSelector: (selector: (state: unknown) => unknown) => selector({}),
}));

const renderButton = (props = {}) =>
  render(
    <MantineProvider>
      <AccountButton classNames={{ button: 'hover:border-white' }} {...props} />
    </MantineProvider>,
  );

describe('AccountButton', () => {
  beforeEach(() => mockPush.mockClear());

  it('links the user name to the Profile page by default', () => {
    renderButton();
    fireEvent.click(screen.getByRole('button', { name: 'user@example.org' }));
    expect(mockPush).toHaveBeenCalledWith('/Profile');
  });

  it('shows the user name as plain text without the link', () => {
    renderButton({ link: false });
    const name = screen.getByText('user@example.org');
    expect(screen.queryByRole('button')).toBeNull();
    fireEvent.click(name);
    expect(mockPush).not.toHaveBeenCalled();
    expect(name.parentElement?.className).toContain('hover:border-transparent');
    expect(name.parentElement?.className).not.toContain('hover:border-white');
  });
});
