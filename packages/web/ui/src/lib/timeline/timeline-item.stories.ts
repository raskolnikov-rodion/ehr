import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { Chip } from '../chip/chip';
import { TimelineItem } from './timeline-item';

const meta: Meta = {
  title: 'UI/Timeline item',
  decorators: [moduleMetadata({ imports: [TimelineItem, Chip] })],
};

export default meta;
type Story = StoryObj;

export const AccessHistory: Story = {
  render: () => ({
    template: `
      <ol aria-label="Access history" style="list-style: none; padding: 0">
        <li ehrTimelineItem icon="eye">
          <p><strong>Ariel Park</strong> viewed the record</p>
          <p class="ehr-timeline-meta">
            <ehr-chip tone="teal" size="sm">nurse</ehr-chip>
            <time>12 Nov 2026, 10:15:02</time>
          </p>
        </li>
        <li ehrTimelineItem icon="clipboard-list">
          <p><strong>Dr Nathan Harrison</strong> placed a medication order</p>
          <p class="ehr-timeline-meta">
            <ehr-chip tone="blue" size="sm">doctor</ehr-chip>
            <time>12 Nov 2026, 09:58:41</time>
          </p>
        </li>
        <li ehrTimelineItem icon="flask">
          <p><strong>Dr Nathan Harrison</strong> imported lab results</p>
          <p class="ehr-timeline-meta">
            <ehr-chip tone="blue" size="sm">doctor</ehr-chip>
            <time>11 Nov 2026, 16:20:05</time>
          </p>
        </li>
      </ol>
    `,
  }),
};
