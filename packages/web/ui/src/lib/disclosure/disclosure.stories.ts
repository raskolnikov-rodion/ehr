import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { Disclosure } from './disclosure';

interface DisclosureArgs {
  open: boolean;
}

const meta: Meta<DisclosureArgs> = {
  title: 'UI/Disclosure',
  decorators: [moduleMetadata({ imports: [Disclosure, Button, Icon] })],
  args: { open: false },
  render: (args) => ({
    props: args,
    template: `
      <details ehrDisclosure [open]="open">
        <summary>
          <ehr-icon class="ehr-disclosure-chevron" name="chevron-right" [size]="18" />
          <h2>Access history</h2>
        </summary>
        <div class="ehr-disclosure-body">
          <div class="ehr-disclosure-toolbar">
            <p>Last updated at 10:15:02</p>
            <button type="button" ehrButton size="sm">Refresh</button>
          </div>
          <p>Who opened this record, newest first.</p>
        </div>
      </details>
    `,
  }),
};

export default meta;
type Story = StoryObj<DisclosureArgs>;

export const Closed: Story = {};

export const Open: Story = { args: { open: true } };
