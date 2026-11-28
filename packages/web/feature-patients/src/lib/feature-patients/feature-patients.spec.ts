import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FeaturePatients } from './feature-patients';

describe('FeaturePatients', () => {
  let component: FeaturePatients;
  let fixture: ComponentFixture<FeaturePatients>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeaturePatients],
    }).compileComponents();

    fixture = TestBed.createComponent(FeaturePatients);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
