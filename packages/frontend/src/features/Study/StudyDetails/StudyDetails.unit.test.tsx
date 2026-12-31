import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '../../../utils/testing/render';
import StudyDetails from './StudyDetails';

const mockPush = jest.fn(() => Promise.resolve(true));
let mockRouteToStudyURL: boolean | undefined;

jest.mock('next/router', () => ({
  useRouter: () => ({ push: mockPush, asPath: window.location.pathname }),
}));
jest.mock('./StudyDetailsPanel', () => ({
  __esModule: true,
  default: () => <p>the study</p>,
}));
jest.mock('./SinglePageStudyDetailsPanel', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('./StudyDetailsHeaderButtons', () => ({
  __esModule: true,
  default: ({ onClose }: { onClose: () => void }) => (
    <button onClick={onClose}>Back</button>
  ),
}));
jest.mock('../StudyProvider', () => ({
  useStudyContext: () => ({
    studyDetails: { guid: 'STUDY_1' },
    setStudyDetails: jest.fn(),
  }),
}));
jest.mock('../../Discovery/DiscoveryProvider', () => ({
  useDiscoveryContext: () => ({
    discoveryConfig: {
      minimalFieldMapping: { uid: 'guid' },
      detailView: { routeToStudyURL: mockRouteToStudyURL },
      features: {},
    },
  }),
}));

const openStudy = async () => {
  render(<StudyDetails />);
  await screen.findByText('the study');
};

describe('closing a study', () => {
  beforeEach(() => {
    mockRouteToStudyURL = undefined;
    mockPush.mockClear();
    window.history.pushState({}, '', '/Discovery/STUDY_1');
  });

  it('takes the id out of the address, and not before', async () => {
    await openStudy();
    expect(window.location.pathname).toBe('/Discovery/STUDY_1');

    await userEvent.click(screen.getByRole('button', { name: /back/i }));

    expect(window.location.pathname).toBe('/Discovery');
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('does so with the Escape key too', async () => {
    await openStudy();

    await userEvent.keyboard('{Escape}');

    expect(window.location.pathname).toBe('/Discovery');
  });

  it('leaves the address to the router with routeToStudyURL', async () => {
    mockRouteToStudyURL = true;
    await openStudy();

    await userEvent.keyboard('{Escape}');

    expect(mockPush).toHaveBeenLastCalledWith('/Discovery', undefined, {
      shallow: true,
    });
  });
});
