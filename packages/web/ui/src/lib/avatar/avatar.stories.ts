import type { Meta, StoryObj } from '@storybook/angular';
import { Avatar } from './avatar';

const meta: Meta<Avatar> = {
  title: 'UI/Avatar',
  component: Avatar,
  args: { initials: 'AM', size: 36, tone: 'blue' },
  argTypes: {
    size: { control: 'inline-radio', options: [32, 36, 56, 72] },
    tone: { control: 'inline-radio', options: ['blue', 'teal', 'chrome'] },
  },
};

export default meta;
type Story = StoryObj<Avatar>;

export const Default: Story = {};

export const Large: Story = { args: { initials: 'NH', size: 72 } };

export const Teal: Story = { args: { initials: 'AP', size: 72, tone: 'teal' } };

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: flex; gap: 12px; align-items: center">
        <ehr-avatar initials="NH" [size]="32" />
        <ehr-avatar initials="AM" />
        <ehr-avatar initials="AM" [size]="56" />
        <ehr-avatar initials="NH" [size]="72" />
      </div>
    `,
  }),
};
