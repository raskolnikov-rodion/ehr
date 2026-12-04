import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { Count } from '../chip/chip';
import { Panel, SectionHeading } from './panel';

interface PanelArgs {
  flush: boolean;
}

const meta: Meta<PanelArgs> = {
  title: 'UI/Panel',
  decorators: [moduleMetadata({ imports: [Panel, SectionHeading, Count] })],
  args: { flush: false },
  argTypes: {
    flush: { description: 'Drops the padding, for content that fills it.' },
  },
  render: (args) => ({
    props: args,
    template: `
      <section ehrPanel [flush]="flush" aria-labelledby="orders">
        <div ehrSectionHeading>
          <h2 id="orders">Medication orders <ehr-count>3</ehr-count></h2>
          <p class="ehr-section-meta">Newest first</p>
        </div>
        <p>Panel content.</p>
      </section>
    `,
  }),
};

export default meta;
type Story = StoryObj<PanelArgs>;

export const Default: Story = {};

export const Flush: Story = { args: { flush: true } };
