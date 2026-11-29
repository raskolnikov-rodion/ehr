import {
  ChangeDetectionStrategy,
  Component,
  type OnDestroy,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StyleLoader } from './style-loader';

let created = 0;
let destroyed = 0;

/**
 * Stands in for a styles component. Angular registers a component's styles
 * when it's created, so counting creations is what matters here. (This test
 * setup doesn't load component stylesheets into jsdom.)
 */
@Component({
  selector: 'ehr-test-styles',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestStyles implements OnDestroy {
  constructor() {
    created++;
  }

  ngOnDestroy(): void {
    destroyed++;
  }
}

describe('StyleLoader', () => {
  beforeEach(() => {
    created = 0;
    destroyed = 0;
  });

  it('creates a styles component once, however often it is loaded', () => {
    const loader = TestBed.inject(StyleLoader);

    loader.load(TestStyles);
    loader.load(TestStyles);

    expect(created).toBe(1);
    expect(destroyed).toBe(0);
  });

  it('keeps it, and its styles, until the application is destroyed', () => {
    TestBed.inject(StyleLoader).load(TestStyles);

    TestBed.resetTestingModule();

    expect(destroyed).toBe(1);
  });
});
