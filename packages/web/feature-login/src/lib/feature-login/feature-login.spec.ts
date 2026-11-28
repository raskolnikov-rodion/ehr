import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FeatureLogin } from './feature-login';
import { axe } from 'vitest-axe';

describe('FeatureLogin', () => {
  let component: FeatureLogin;
  let fixture: ComponentFixture<FeatureLogin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeatureLogin],
    }).compileComponents();

    fixture = TestBed.createComponent(FeatureLogin);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have no accessibility violations', async () => {
    expect(await axe(fixture.nativeElement)).toHaveNoViolations();
  });
});
