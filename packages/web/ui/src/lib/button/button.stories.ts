import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { Icon } from '../icon/icon';
import { Button, type ButtonSize, type ButtonVariant } from './button';

interface ButtonArgs {
  variant: ButtonVariant;
  size: ButtonSize;
  label: string;
  busy: boolean;
  disabled: boolean;
}

const meta: Meta<ButtonArgs> = {
  title: 'UI/Button',
  decorators: [moduleMetadata({ imports: [Button, Icon] })],
  args: {
    variant: 'primary',
    size: 'md',
    label: 'Import',
    busy: false,
    disabled: false,
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'tertiary'],
    },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    busy: { description: 'Sets `aria-disabled`; the button stays focusable.' },
  },
  render: (args) => ({
    props: args,
    template: `
      <button
        type="button"
        [ehrButton]="variant"
        [size]="size"
        [disabled]="disabled"
        [attr.aria-disabled]="busy || null"
      >{{ label }}</button>
    `,
  }),
};

export default meta;
type Story = StoryObj<ButtonArgs>;

export const Primary: Story = {};

export const Secondary: Story = {
  args: { variant: 'secondary', label: 'Use example file' },
};

export const Tertiary: Story = {
  args: { variant: 'tertiary', label: 'Refresh' },
};

export const Busy: Story = { args: { busy: true } };

export const Disabled: Story = { args: { disabled: true } };

export const WithIcon: Story = {
  render: (args) => ({
    props: args,
    template: `
      <button
        type="button"
        [ehrButton]="variant"
        [size]="size"
        [disabled]="disabled"
        [attr.aria-disabled]="busy || null"
      >
        <ehr-icon name="upload" />{{ label }}
      </button>
    `,
  }),
};

export const Link: Story = {
  args: { variant: 'secondary', size: 'sm', label: 'A link as a button' },
  // A link can't be disabled; busy still sets aria-disabled.
  argTypes: { disabled: { table: { disable: true } } },
  render: (args) => ({
    props: args,
    template: `
      <a
        href="#"
        [ehrButton]="variant"
        [size]="size"
        [attr.aria-disabled]="busy || null"
      >{{ label }}</a>
    `,
  }),
};
