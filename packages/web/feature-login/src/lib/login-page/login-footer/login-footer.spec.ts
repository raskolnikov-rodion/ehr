import { TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';
import { LoginFooter } from './login-footer';

describe('LoginFooter', () => {
  it('creates', () => {
    const fixture = TestBed.createComponent(LoginFooter);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.nativeElement.querySelector('footer')).toBeTruthy();
  });

  it('has no accessibility violations', async () => {
    const fixture = TestBed.createComponent(LoginFooter);
    fixture.detectChanges();

    expect(await axe(fixture.nativeElement)).toHaveNoViolations();
  });
});
