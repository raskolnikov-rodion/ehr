import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { InlineMessage, type MessageTone } from './message';

interface MessageArgs {
  tone: MessageTone;
  text: string;
}

const meta: Meta<MessageArgs> = {
  title: 'UI/Message',
  decorators: [moduleMetadata({ imports: [InlineMessage] })],
  args: { tone: 'error', text: 'Could not load patients. Please try again.' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['error', 'success', 'info'] },
  },
  render: (args) => ({
    props: args,
    template: `<p [ehrMessage]="tone">{{ text }}</p>`,
  }),
};

export default meta;
type Story = StoryObj<MessageArgs>;

export const Error: Story = {};

export const Success: Story = {
  args: { tone: 'success', text: 'Order placed.' },
};

export const Info: Story = {
  args: { tone: 'info', text: 'No medication orders.' },
};
