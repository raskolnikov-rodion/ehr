import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { Chip, type ChipSize, type ChipTone, Count, DemoPill } from './chip';

interface ChipArgs {
  tone: ChipTone;
  size: ChipSize;
  text: string;
}

const meta: Meta<ChipArgs> = {
  title: 'UI/Chip',
  decorators: [moduleMetadata({ imports: [Chip, Count, DemoPill] })],
  args: { tone: 'neutral', size: 'md', text: '85 years' },
  argTypes: {
    tone: {
      control: 'select',
      options: ['neutral', 'blue', 'teal', 'amber', 'red', 'green'],
    },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
  },
  render: (args) => ({
    props: args,
    template: `<ehr-chip [tone]="tone" [size]="size">{{ text }}</ehr-chip>`,
  }),
};

export default meta;
type Story = StoryObj<ChipArgs>;

export const Default: Story = {};

export const Small: Story = {
  args: { tone: 'teal', size: 'sm', text: 'nurse' },
};

export const Tones: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 8px">
        <ehr-chip>Female</ehr-chip>
        <ehr-chip tone="blue">doctor</ehr-chip>
        <ehr-chip tone="teal">nurse</ehr-chip>
        <ehr-chip tone="amber">Demo</ehr-chip>
        <ehr-chip tone="red">Rejected</ehr-chip>
        <ehr-chip tone="green">Accepted</ehr-chip>
      </div>
    `,
  }),
};

export const DemoPillStory: Story = {
  name: 'Demo pill',
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `<ehr-demo-pill>Demo environment</ehr-demo-pill>`,
  }),
};

/**
 * A number after a heading. It is `aria-hidden`, so state the count
 * elsewhere, as the app's status line does.
 */
export const CountStory: Story = {
  name: 'Count',
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <h2>Patients <ehr-count>12</ehr-count></h2>
      <p role="status">12 patients</p>
    `,
  }),
};
