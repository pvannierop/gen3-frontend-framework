import type { ReactElement } from 'react';
import React from 'react';
import { Tabs, Text } from '@mantine/core';
import type { JSONObject } from '@gen3/core';
import type { StudyDetailView } from '../types';
import StudyGroupPanel from './StudyGroupPanel';
import { groupHasContent } from './groupHasContent';
import { LabelTransformProvider } from './StudyItems/Renderers/LabelTransformContext';
import { JSONPath } from 'jsonpath-plus';

export interface StudyDetailsPanelProps {
  readonly data: JSONObject;
  readonly studyConfig: StudyDetailView;
}

const StudyDetailsPanel = ({
  data,
  studyConfig,
}: StudyDetailsPanelProps): ReactElement => {
  const headerText = JSONPath({
    json: data,
    path: studyConfig.headerField ?? '',
  });
  const subHeaderText = JSONPath({
    json: data,
    path: studyConfig.subHeaderField ?? '',
  });

  return (
    <div>
      <Text size="lg" fw={700} className="mb-4">
        {headerText}
      </Text>
      <Text size="sm" className="mb-4">
        {subHeaderText}
      </Text>
      <Tabs defaultValue={studyConfig.tabs.at(0)?.tabName}>
        <Tabs.List>
          {studyConfig.tabs.map((tab) => {
            return (
              <Tabs.Tab value={tab.tabName} key={`${tab.tabName}-details-tab`}>
                {tab.tabName}
              </Tabs.Tab>
            );
          })}
        </Tabs.List>
        {studyConfig.tabs.map((tab) => {
          const isEmpty = !tab.groups.some((group) =>
            groupHasContent(data, group),
          );
          return (
            <Tabs.Panel
              value={tab.tabName}
              key={`${tab.tabName}-details-tab-panel`}
            >
              {isEmpty && studyConfig.emptyTabText ? (
                <Text size="sm" className="my-4 px-1">
                  {studyConfig.emptyTabText}
                </Text>
              ) : (
                <LabelTransformProvider
                  value={studyConfig.labelTransform ?? 'uppercase'}
                >
                  <StudyGroupPanel data={data} groups={tab.groups} />
                </LabelTransformProvider>
              )}
            </Tabs.Panel>
          );
        })}
      </Tabs>
    </div>
  );
};

export default StudyDetailsPanel;
