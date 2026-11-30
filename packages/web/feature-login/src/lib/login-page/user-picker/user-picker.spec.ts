import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { User } from '@org/models';
import { axe } from 'vitest-axe';
import { UserPicker } from './user-picker';

const users: readonly User[] = [
  { id: 'dr-nathan', name: 'Dr Nathan Harrison', role: 'doctor' },
  { id: 'nurse-ariel', name: 'Nurse Ariel Porter', role: 'nurse' },
];

describe('UserPicker', () => {
  let fixture: ComponentFixture<UserPicker>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(UserPicker);
    fixture.componentRef.setInput('users', users);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  const buttons = () => [...element.querySelectorAll('button')];

  it('names each button after its user and role', () => {
    expect(buttons().map((b) => b.getAttribute('aria-label'))).toEqual([
      'Sign in as Dr Nathan Harrison — doctor',
      'Sign in as Nurse Ariel Porter — nurse',
    ]);
  });

  it('shows initials and a role chip, in the tone for the role', () => {
    const cards = buttons().map((button) => {
      const avatar = button.querySelector<HTMLElement>('ehr-avatar');
      const chip = button.querySelector<HTMLElement>('ehr-chip');
      return [
        avatar?.textContent?.trim(),
        avatar?.dataset['tone'],
        chip?.textContent?.trim(),
        chip?.dataset['tone'],
      ];
    });

    expect(cards).toEqual([
      ['NH', 'blue', 'doctor', 'blue'],
      ['AP', 'teal', 'nurse', 'teal'],
    ]);
  });

  it('reports the id of the picked user', () => {
    const picked = vi.fn();
    fixture.componentInstance.picked.subscribe(picked);

    buttons()[1].click();

    expect(picked.mock.calls).toEqual([['nurse-ariel']]);
  });

  it('disables every button and reports nothing while disabled', () => {
    const picked = vi.fn();
    fixture.componentInstance.picked.subscribe(picked);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    buttons().forEach((button) => button.click());

    expect(buttons().map((b) => b.disabled)).toEqual([true, true]);
    expect(picked).not.toHaveBeenCalled();
  });

  it('has no accessibility violations', async () => {
    expect(await axe(element)).toHaveNoViolations();
  });
});
