import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectAccessibleInBothThemes } from '../../testing/axe';
import { SplitBar, type SplitSegment } from './split-bar';

@Component({
  imports: [SplitBar],
  template: `<ehr-split-bar [segments]="segments()" />`,
})
class Host {
  readonly segments = signal<SplitSegment[]>([
    { label: 'Accepted', count: 8, tone: 'success' },
    { label: 'Duplicates', count: 1, tone: 'neutral' },
    { label: 'Rejected', count: 2, tone: 'error' },
  ]);
}

describe('SplitBar', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const bars = () =>
      Array.from(
        element.querySelectorAll<HTMLElement>('.ehr-split-bar-track span'),
      ).map((bar) => [bar.dataset['tone'], bar.style.flexGrow]);
    return { fixture, element, bars };
  }

  /** Read the same way as the lab import page's spec reads its counts. */
  function counts(element: HTMLElement): Record<string, string> {
    return Object.fromEntries(
      [...element.querySelectorAll('dl div')].map((pair) => [
        pair.querySelector('dt')?.textContent?.trim(),
        pair.querySelector('dd')?.textContent?.trim(),
      ]),
    );
  }

  it('lists each label and count in the legend', () => {
    const { element } = render();

    expect(counts(element)).toEqual({
      Accepted: '8',
      Duplicates: '1',
      Rejected: '2',
    });
  });

  it('sizes each segment by its count, hidden from assistive technology', () => {
    const { element, bars } = render();

    expect(bars()).toEqual([
      ['success', '8'],
      ['neutral', '1'],
      ['error', '2'],
    ]);
    expect(
      element
        .querySelector('.ehr-split-bar-track')
        ?.getAttribute('aria-hidden'),
    ).toBe('true');
  });

  it('leaves empty segments out of the bar but keeps them in the legend', () => {
    const { fixture, element, bars } = render();
    fixture.componentInstance.segments.set([
      { label: 'Accepted', count: 10, tone: 'success' },
      { label: 'Duplicates', count: 0, tone: 'neutral' },
      { label: 'Rejected', count: 0, tone: 'error' },
    ]);
    fixture.detectChanges();

    expect(bars()).toEqual([['success', '10']]);
    expect(counts(element)).toEqual({
      Accepted: '10',
      Duplicates: '0',
      Rejected: '0',
    });
  });

  it('has no accessibility violations', async () => {
    const { element } = render();

    await expectAccessibleInBothThemes(element);
  });
});
