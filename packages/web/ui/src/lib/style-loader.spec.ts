import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StyleLoader } from './style-loader';

@Component({
  selector: 'ehr-test-styles',
  template: '',
  styles: '.ehr-style-loader-test { color: red; }',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestStyles {}

const sheets = () =>
  Array.from(document.head.querySelectorAll('style')).filter((style) =>
    style.textContent?.includes('.ehr-style-loader-test'),
  );

describe('StyleLoader', () => {
  it('adds a styles component’s stylesheet to the page once', () => {
    const loader = TestBed.inject(StyleLoader);

    loader.load(TestStyles);
    loader.load(TestStyles);

    expect(sheets()).toHaveLength(1);
  });

  it('removes the stylesheet when the application is destroyed', () => {
    TestBed.inject(StyleLoader).load(TestStyles);

    TestBed.resetTestingModule();

    expect(sheets()).toHaveLength(0);
  });
});
