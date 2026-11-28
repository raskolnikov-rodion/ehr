import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { axe } from 'vitest-axe';
import { App } from './app';
import { appRoutes } from './app.routes';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(appRoutes)],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('renders the EHR heading', () => {
    expect(element.querySelector('h1')?.textContent?.trim()).toBe('EHR');
  });

  it('renders a main landmark with a router outlet', () => {
    expect(element.querySelector('main router-outlet')).toBeTruthy();
  });

  it('has no accessibility violations', async () => {
    expect(await axe(element)).toHaveNoViolations();
  });
});
