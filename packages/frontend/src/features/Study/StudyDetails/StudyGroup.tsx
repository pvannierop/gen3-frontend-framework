import React, { useId, useMemo } from 'react';
import { StudyTabGroup } from '../types';
import { Collapse, Text, UnstyledButton } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { MdExpandMore as ExpandIcon } from 'react-icons/md';
import { JSONObject } from '@gen3/core';
import { createFieldRendererElement } from './StudyItems/StudyItems';
import { groupHasContent } from './groupHasContent';

interface StudyTabGroupProps extends StudyTabGroup {
  readonly data: JSONObject;
}

const StudyGroup = ({
  data,
  header,
  fields,
  collapsible = false,
  defaultCollapsed = false,
}: StudyTabGroupProps) => {
  const [opened, { toggle }] = useDisclosure(
    !(collapsible && defaultCollapsed),
  );
  const panelId = useId();
  const hasContent = useMemo(
    () => groupHasContent(data, { fields }),
    [fields, data],
  );

  if (!hasContent) {
    return null;
  }

  const fieldElements = fields.map((field) => {
    return createFieldRendererElement(field, data as any);
  });

  if (!collapsible) {
    return (
      <div className="flex flex-col">
        <div className="bg-accent-lightest w-full p-1 mb-2 mt-1">
          <Text c="primary" fw={700}>
            {header}
          </Text>
        </div>
        <>{fieldElements}</>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <UnstyledButton
        className="bg-accent-lightest w-full p-1 mb-2 mt-1 flex items-center justify-between"
        onClick={toggle}
        aria-expanded={opened}
        aria-controls={panelId}
        data-testid="study-group-toggle"
      >
        <Text c="primary" fw={700} component="span">
          {header}
        </Text>
        <ExpandIcon
          aria-hidden
          size="1.25rem"
          className={`transition-transform ${opened ? 'rotate-180' : ''}`}
        />
      </UnstyledButton>
      <Collapse expanded={opened} id={panelId}>
        {fieldElements}
      </Collapse>
    </div>
  );
};

export default StudyGroup;
