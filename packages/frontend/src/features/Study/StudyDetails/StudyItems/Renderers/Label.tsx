import React, { ReactElement } from 'react';
import LabelText from './LabelText';

/**
 * Renders a label for a field. If the label text is undefined, returns an empty fragment.
 * @param labelText - the label text to render.
 */
const Label = (labelText?: string): ReactElement =>
  labelText ? (
    <LabelText
      fw="700"
      size="sm"
      className="p-0.75 whitespace-pre-wrap break-words"
    >
      {labelText}
    </LabelText>
  ) : (
    <React.Fragment />
  );

export default Label;
