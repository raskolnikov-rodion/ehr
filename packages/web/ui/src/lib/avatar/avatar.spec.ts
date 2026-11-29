import { userInitials } from './avatar';

describe('userInitials', () => {
  it.each([
    ['Dr Nathan Harrison', 'NH'],
    ['Nurse Ariel Porter', 'AP'],
    ['  ariel   van porter ', 'AP'],
    ['Margaret', 'M'],
    ['Nurse', 'N'],
    ['', ''],
  ])('turns "%s" into "%s"', (name, initials) => {
    expect(userInitials(name)).toBe(initials);
  });
});
