import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@org/data';
import { axe } from 'vitest-axe';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  let fixture: ComponentFixture<LoginPage>;
  let element: HTMLElement;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);
    element = fixture.nativeElement;
    httpTesting = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  const buttons = () => Array.from(element.querySelectorAll('button'));

  // TC-7: the cards' accessible names are the old labels; their visible text
  // shows the name and the role.
  it('shows one button per demo user', () => {
    expect(buttons().map((b) => b.getAttribute('aria-label'))).toEqual([
      'Sign in as Dr Nathan Harrison — doctor',
      'Sign in as Nurse Ariel Porter — nurse',
    ]);
    const [doctor, nurse] = buttons().map((b) => b.textContent ?? '');
    expect(doctor).toContain('Dr Nathan Harrison');
    expect(doctor).toContain('doctor');
    expect(nurse).toContain('Nurse Ariel Porter');
    expect(nurse).toContain('nurse');
  });

  it('signs in as the chosen user and navigates to the patient list', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');

    element.querySelectorAll('button')[1].click();
    const req = httpTesting.expectOne('/api/auth/login');
    expect(req.request.body).toEqual({ userId: 'nurse-ariel' });
    req.flush({
      token: 't',
      user: { id: 'nurse-ariel', name: 'Nurse Ariel Porter', role: 'nurse' },
    });
    await fixture.whenStable();

    expect(TestBed.inject(AuthService).currentUser()?.id).toBe('nurse-ariel');
    expect(navigate).toHaveBeenCalledWith('/patients');
  });

  it('shows an error when sign-in fails', async () => {
    element.querySelector('button')?.click();
    httpTesting
      .expectOne('/api/auth/login')
      .flush(null, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    expect(element.querySelector('[role="alert"]')).toBeTruthy();
  });

  it('has no accessibility violations', async () => {
    expect(await axe(element)).toHaveNoViolations();
  });
});
