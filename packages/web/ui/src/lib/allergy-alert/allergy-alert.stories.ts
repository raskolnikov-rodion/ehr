import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { AllergyAlert, type AllergyAlertTone } from './allergy-alert';

interface AllergyAlertArgs {
  tone: AllergyAlertTone;
}

const meta: Meta<AllergyAlertArgs> = {
  title: 'UI/Allergy alert',
  decorators: [moduleMetadata({ imports: [AllergyAlert] })],
  args: { tone: 'alert' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['alert', 'neutral'] },
  },
};

export default meta;
type Story = StoryObj<AllergyAlertArgs>;

export const Allergies: Story = {
  render: (args) => ({
    props: args,
    template: `
      <section aria-labelledby="allergies" ehrAllergyAlert [tone]="tone">
        <h2 id="allergies">Allergies</h2>
        <ul>
          <li>Penicillin</li>
          <li>Latex</li>
        </ul>
      </section>
    `,
  }),
};

export const NoKnownAllergies: Story = {
  args: { tone: 'neutral' },
  render: (args) => ({
    props: args,
    template: `
      <div ehrAllergyAlert [tone]="tone">
        <h2>Allergies</h2>
        <p>No known allergies</p>
      </div>
    `,
  }),
};
