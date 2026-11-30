import { TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';
import { LoginIntro } from './login-intro';

describe('LoginIntro', () => {
  it('creates, with the given id on its heading', () => {
    const fixture = TestBed.createComponent(LoginIntro);
    fixture.componentRef.setInput('headingId', 'some-heading');
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.nativeElement.querySelector('h1').id).toBe('some-heading');
  });

  it('has no accessibility violations', async () => {
    const fixture = TestBed.createComponent(LoginIntro);
    fixture.componentRef.setInput('headingId', 'some-heading');
    fixture.detectChanges();

    expect(await axe(fixture.nativeElement)).toHaveNoViolations();
  });
});
