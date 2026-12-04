import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { Avatar } from '../avatar/avatar';
import { FlaggedPipe } from '../flagged/flagged';
import { Table } from './table';

const patients = [
  {
    id: 'pat-001',
    initials: 'AM',
    name: 'Ashworth, Margaret',
    nhs: '999 000 0018',
    dob: '14 Jun 1941',
    age: 85,
  },
  {
    id: 'pat-002',
    initials: 'OD',
    name: 'Okonkwo, Daniel',
    nhs: '999 000 0026',
    dob: '2 Nov 1978',
    age: 48,
  },
];

const rejected = [
  { row: 10, reason: 'Unknown test code "CRP"' },
  { row: 12, reason: 'Value "haemolysed" is not a number' },
  { row: 15, reason: 'Expected 8 columns, found 5' },
];

interface TableArgs {
  cards: boolean;
}

const meta: Meta<TableArgs> = {
  title: 'UI/Table',
  decorators: [moduleMetadata({ imports: [Table, Avatar, FlaggedPipe] })],
  args: { cards: false },
  argTypes: {
    cards: { description: 'Below 768px, shows each row as a card.' },
  },
};

export default meta;
type Story = StoryObj<TableArgs>;

/** Whole-row links: the row's main link has `ehr-row-link`. */
export const Patients: Story = {
  args: { cards: true },
  render: (args) => ({
    props: { ...args, patients },
    template: `
      <div class="ehr-table-scroll">
        <table ehrTable [cards]="cards" aria-label="Patients">
          <thead>
            <tr>
              <th scope="col">Patient</th>
              <th scope="col">NHS number</th>
              <th scope="col">Date of birth</th>
              <th scope="col" class="ehr-align-end">Age</th>
            </tr>
          </thead>
          <tbody>
            @for (patient of patients; track patient.id) {
              <tr>
                <td>
                  <span style="display: inline-flex; gap: 12px; align-items: center">
                    <ehr-avatar [initials]="patient.initials" />
                    <a class="ehr-row-link" href="#">{{ patient.name }}</a>
                  </span>
                </td>
                <td class="ehr-num">{{ patient.nhs }}</td>
                <td class="ehr-date">{{ patient.dob }}</td>
                <td class="ehr-num ehr-align-end">{{ patient.age }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
};

/** Row-number pills, with the quoted value in each reason flagged. */
export const RejectedRows: Story = {
  render: (args) => ({
    props: { ...args, rejected },
    template: `
      <div class="ehr-table-scroll">
        <table ehrTable [cards]="cards" aria-label="Rejected rows">
          <thead>
            <tr>
              <th scope="col">Row</th>
              <th scope="col">Reason</th>
            </tr>
          </thead>
          <tbody>
            @for (row of rejected; track row.row) {
              <tr>
                <td><span class="ehr-row-number">{{ row.row }}</span></td>
                <td>
                  @for (part of row.reason | flagged; track $index) {
                    @if (part.flagged) {
                      <mark class="flagged">{{ part.text }}</mark>
                    } @else {
                      <span>{{ part.text }}</span>
                    }
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
};
