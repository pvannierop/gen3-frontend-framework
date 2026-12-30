import { createContext, useContext } from 'react';
import type { StudyLabelTransform } from '../../../types';

/** Case of the field labels; capitals unless `detailView.labelTransform` sets another. */
const LabelTransformContext = createContext<StudyLabelTransform>('uppercase');

export const LabelTransformProvider = LabelTransformContext.Provider;

export const useLabelTransform = (): StudyLabelTransform =>
  useContext(LabelTransformContext);
