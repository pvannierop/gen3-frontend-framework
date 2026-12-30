import { useEffect, useState } from 'react';
import {
  type CoreState,
  isAuthenticated,
  selectUserAuthStatus,
  useCoreSelector,
} from '@gen3/core';

/**
 * Whether the user is logged in. While the login status is being fetched it keeps the last
 * known value (at first false), so the top bar doesn't flicker.
 */
export const useSettledAuthentication = (): boolean => {
  const userStatus = useCoreSelector((state: CoreState) =>
    selectUserAuthStatus(state),
  );
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    if (userStatus === 'pending') return;
    setAuthenticated(isAuthenticated(userStatus));
  }, [userStatus]);

  return authenticated;
};
