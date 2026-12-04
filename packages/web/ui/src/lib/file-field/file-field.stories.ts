import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { FileField } from './file-field';

interface FileFieldArgs {
  fileName: string | null;
  hint: string;
}

const meta: Meta<FileFieldArgs> = {
  title: 'UI/File field',
  decorators: [moduleMetadata({ imports: [FileField] })],
  args: { fileName: null, hint: 'Example file for Lab A' },
  render: (args) => ({
    props: args,
    template: `
      <ehr-file-field inputId="file" [fileName]="fileName" [hint]="hint">
        <input id="file" type="file" accept=".csv" aria-label="Choose a CSV file" />
      </ehr-file-field>
    `,
  }),
};

export default meta;
type Story = StoryObj<FileFieldArgs>;

export const Empty: Story = {};

export const Chosen: Story = { args: { fileName: 'lab-a.csv' } };
