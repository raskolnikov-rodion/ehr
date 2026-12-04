import type { Meta, StoryObj } from '@storybook/angular';
import { Icon } from './icon';
import { ICONS, type IconName } from './icons';

const names = Object.keys(ICONS) as IconName[];

const meta: Meta<Icon> = {
  title: 'UI/Icon',
  component: Icon,
  args: { name: 'upload', size: 24 },
  argTypes: {
    name: { control: 'select', options: names },
    size: { control: 'inline-radio', options: [12, 14, 16, 18, 20, 24] },
    label: {
      control: 'text',
      description: 'Names a meaningful icon; without it the icon is hidden.',
    },
  },
};

export default meta;
type Story = StoryObj<Icon>;

export const Default: Story = {};

export const Labelled: Story = { args: { name: 'flask', label: 'Lab result' } };

export const All: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { names },
    template: `
      <ul style="display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 16px; list-style: none; padding: 0">
        @for (name of names; track name) {
          <li style="display: flex; flex-direction: column; align-items: center; gap: 4px">
            <ehr-icon [name]="name" [size]="24" />
            <span>{{ name }}</span>
          </li>
        }
      </ul>
    `,
  }),
};
