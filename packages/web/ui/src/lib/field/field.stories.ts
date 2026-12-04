import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { FieldError } from '../message/message';
import {
  FieldInput,
  type FieldInputVariant,
  FieldLabel,
  SearchField,
} from './field';

interface FieldArgs {
  label: string;
  placeholder: string;
  variant: FieldInputVariant;
}

const meta: Meta<FieldArgs> = {
  title: 'UI/Field',
  decorators: [
    moduleMetadata({
      imports: [FieldLabel, FieldInput, FieldError, SearchField],
    }),
  ],
  args: { label: 'Drug', placeholder: 'e.g. Paracetamol', variant: 'default' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'soft'] },
  },
  render: (args) => ({
    props: args,
    template: `
      <label ehrLabel for="field">{{ label }}</label>
      <input ehrInput id="field" [variant]="variant" [placeholder]="placeholder" />
    `,
  }),
};

export default meta;
type Story = StoryObj<FieldArgs>;

export const Default: Story = {};

export const Soft: Story = { args: { label: 'Soft variant', variant: 'soft' } };

export const WithError: Story = {
  args: { label: 'Dose', placeholder: 'e.g. 1 g' },
  render: (args) => ({
    props: args,
    template: `
      <label ehrLabel for="dose">{{ label }}</label>
      <input
        ehrInput
        id="dose"
        [variant]="variant"
        [placeholder]="placeholder"
        aria-invalid="true"
        aria-describedby="dose-error"
      />
      <p id="dose-error" ehrFieldError>Enter a dose.</p>
    `,
  }),
};

export const Search: Story = {
  args: {
    label: 'Search by name or NHS number',
    placeholder: 'For example Ashworth or 999 000 0018',
  },
  render: (args) => ({
    props: args,
    template: `
      <label ehrLabel for="search">{{ label }}</label>
      <ehr-search-field softOnMobile>
        <input
          ehrInput
          id="search"
          type="search"
          [variant]="variant"
          [placeholder]="placeholder"
        />
      </ehr-search-field>
    `,
  }),
};
