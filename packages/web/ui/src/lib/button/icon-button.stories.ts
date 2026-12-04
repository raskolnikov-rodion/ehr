import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icons';
import { Tooltip } from '../tooltip/tooltip';
import { IconButton, type IconButtonTone } from './icon-button';

interface IconButtonArgs {
  label: string;
  tone: IconButtonTone;
  icon: IconName;
}

const meta: Meta<IconButtonArgs> = {
  title: 'UI/Icon button',
  decorators: [moduleMetadata({ imports: [IconButton, Icon, Tooltip] })],
  args: { label: 'Back to patients', tone: 'default', icon: 'arrow-left' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['default', 'chrome'] },
    label: { description: "The button's accessible name." },
  },
  render: (args) => ({
    props: args,
    template: `
      <button type="button" ehrIconButton [label]="label" [tone]="tone">
        <ehr-icon [name]="icon" [size]="20" />
      </button>
    `,
  }),
};

export default meta;
type Story = StoryObj<IconButtonArgs>;

export const Default: Story = {};

/** For the dark side rail; shown on its background. */
export const Chrome: Story = {
  args: { label: 'Switch to dark theme', tone: 'chrome', icon: 'moon' },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: inline-flex; padding: 8px; background: var(--color-chrome-bg)">
        <button type="button" ehrIconButton [label]="label" [tone]="tone" [ehrTooltip]="label">
          <ehr-icon [name]="icon" [size]="18" />
        </button>
      </div>
    `,
  }),
};
