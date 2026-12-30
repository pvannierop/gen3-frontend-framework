import type { ReactElement, ReactNode } from 'react';
import { Text } from '@mantine/core';
import type { TextProps } from '@mantine/core';
import { useLabelTransform } from './LabelTransformContext';

interface LabelTextProps extends Omit<TextProps, 'tt'> {
  readonly children: ReactNode;
}

/** The text of a field label, in the case set by `detailView.labelTransform`. */
const LabelText = (props: LabelTextProps): ReactElement => (
  <Text {...props} tt={useLabelTransform()} />
);

export default LabelText;
