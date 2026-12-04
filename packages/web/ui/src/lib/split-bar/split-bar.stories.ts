import type { Meta, StoryObj } from '@storybook/angular';
import { SplitBar } from './split-bar';

const meta: Meta<SplitBar> = {
  title: 'UI/Split bar',
  component: SplitBar,
  args: {
    segments: [
      { label: 'Accepted', count: 8, tone: 'success' },
      { label: 'Duplicates', count: 1, tone: 'neutral' },
      { label: 'Rejected', count: 2, tone: 'error' },
    ],
  },
};

export default meta;
type Story = StoryObj<SplitBar>;

export const Default: Story = {};

export const AllAccepted: Story = {
  args: {
    segments: [
      { label: 'Accepted', count: 11, tone: 'success' },
      { label: 'Duplicates', count: 0, tone: 'neutral' },
      { label: 'Rejected', count: 0, tone: 'error' },
    ],
  },
};
