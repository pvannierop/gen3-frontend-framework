import React, { useState, useEffect } from 'react';
import { mergeDefaultTailwindClassnames } from '../../../utils/mergeDefaultTailwindClassnames';
import { IconSize } from '../../DataLibrary/types';
import { useRouter } from 'next/router';
import {
  type CoreState,
  isAuthenticated,
  selectUserAuthStatus,
  selectUserDetails,
  useCoreSelector,
} from '@gen3/core';
import { IconButton, TopIconButtonProps } from './IconButton';

interface TopBarAccountButtonProps extends Omit<TopIconButtonProps, 'name'> {
  /** false shows the user name as plain text instead of a link to the Profile page */
  link?: boolean;
}

// without a link nothing reacts to the pointer
const PLAIN_TEXT_CLASSNAMES = { button: 'hover:border-transparent' };

export const AccountButton = ({
  leftIcon = undefined,
  rightIcon = undefined,
  iconSize = 'md',
  classNames = {},
  tooltip = 'See account profile',
  link = true,
}: TopBarAccountButtonProps) => {
  const classNamesDefaults = {
    root: `flex items-center align-middle px-2 my-2`,
    button:
      'flex flex-nowrap items-center align-middle border-b-2 hover:border-accent border-transparent',
    leftIcon: 'text-secondary-contrast-lighter pr-1',
    label: 'font-content text-secondary-contrast-lighter block',
    rightIcon: 'text-secondary-contrast-lighter pl-1',
  };
  const mergedClassnames = mergeDefaultTailwindClassnames(
    classNamesDefaults,
    classNames,
  );

  const router = useRouter();

  const handleSelected = async () => {
    await router.push('/Profile');
  };

  const userInfo = useCoreSelector((state: CoreState) =>
    selectUserDetails(state),
  );

  const userStatus = useCoreSelector((state: CoreState) =>
    selectUserAuthStatus(state),
  );
  
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    if (userStatus === 'pending') {
      return
    }
    const tempIsAuth = isAuthenticated(userStatus);
    if (tempIsAuth != authenticated) {
      setAuthenticated(tempIsAuth);
    }
  }, [userStatus]);

  if (!authenticated) return null;

  // get the icon size otherwise use the value of iconsSize as a string value: e.g. 2em
  const iconSz = IconSize[iconSize] ?? iconSize;
  const displayName =
  userInfo?.email ||
  userInfo?.preferred_username ||
  userInfo?.username;

  return (
    <IconButton
      name={displayName ?? 'Profile'}
      leftIcon={leftIcon}
      rightIcon={rightIcon}
      iconSize={iconSize}
      classNames={
        link
          ? mergedClassnames
          : mergeDefaultTailwindClassnames(
              mergedClassnames,
              PLAIN_TEXT_CLASSNAMES,
            )
      }
      clickHandler={link ? handleSelected : undefined}
      tooltip={link ? tooltip : undefined}
    />
  );
};
