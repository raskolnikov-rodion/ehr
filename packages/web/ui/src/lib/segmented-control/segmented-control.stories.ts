import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { SegmentedControl, StepLabel } from './segmented-control';

const meta: Meta = {
  title: 'UI/Segmented control',
  decorators: [moduleMetadata({ imports: [SegmentedControl, StepLabel] })],
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    template: `
      <fieldset>
        <legend [ehrStepLabel]="1">Choose the lab</legend>
        <div ehrSegmentedControl>
          <label>
            <input type="radio" name="lab" value="lab-a" checked />
            Lab A <span class="ehr-segment-hint">CSV</span>
          </label>
          <label>
            <input type="radio" name="lab" value="lab-b" />
            Lab B <span class="ehr-segment-hint">JSON</span>
          </label>
        </div>
      </fieldset>
    `,
  }),
};

/** A numbered step title, as the `<legend>` of the step's fieldset. */
export const StepLabelStory: Story = {
  name: 'Step label',
  render: () => ({
    template: `
      <fieldset>
        <legend [ehrStepLabel]="2">Choose a CSV file</legend>
      </fieldset>
    `,
  }),
};
