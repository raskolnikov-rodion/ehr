import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { Icon } from '../icon/icon';
import { IconButton } from '../button/icon-button';
import { Tooltip } from './tooltip';

interface TooltipArgs {
  text: string;
}

const meta: Meta<TooltipArgs> = {
  title: 'UI/Tooltip',
  decorators: [moduleMetadata({ imports: [Tooltip, IconButton, Icon] })],
  args: { text: 'Back to patients' },
};

export default meta;
type Story = StoryObj<TooltipArgs>;

/** Hover or tab to the button to show the tooltip; Escape hides it. */
export const OnIconButton: Story = {
  render: (args) => ({
    props: args,
    template: `
      <button type="button" ehrIconButton [label]="text" [ehrTooltip]="text">
        <ehr-icon name="arrow-left" [size]="20" />
      </button>
    `,
  }),
};
