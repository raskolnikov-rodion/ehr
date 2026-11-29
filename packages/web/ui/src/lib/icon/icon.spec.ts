import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectAccessibleInBothThemes } from '../../testing/axe';
import { Icon } from './icon';
import { type IconName, ICONS, type IconSize } from './icons';

@Component({
  imports: [Icon],
  template: `<ehr-icon [name]="name()" [size]="size()" [label]="label()" />`,
})
class Host {
  readonly name = signal<IconName>('search');
  readonly size = signal<IconSize>(16);
  readonly label = signal<string | undefined>(undefined);
}

describe('Icon', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const icon = fixture.nativeElement.querySelector('ehr-icon') as HTMLElement;
    return { fixture, icon, svg: icon.querySelector('svg') as SVGElement };
  }

  it('has all 20 icons from the handoff', () => {
    expect(Object.keys(ICONS)).toHaveLength(20);
  });

  it('draws the named icon at the given size', () => {
    const { fixture, svg } = render();
    fixture.componentInstance.size.set(20);
    fixture.componentInstance.name.set('sun');
    fixture.detectChanges();

    expect(svg.getAttribute('width')).toBe('20');
    expect(svg.getAttribute('height')).toBe('20');
    expect(svg.querySelectorAll('path')).toHaveLength(ICONS.sun.paths.length);
    expect(svg.getAttribute('stroke')).toBe('currentColor');
  });

  it('defaults to 16px', () => {
    const { svg } = render();

    expect(svg.getAttribute('width')).toBe('16');
  });

  it('uses the pulse mark’s heavier stroke', () => {
    const { fixture, svg } = render();
    fixture.componentInstance.name.set('pulse');
    fixture.detectChanges();

    expect(svg.getAttribute('stroke-width')).toBe('2.5');
  });

  it('is hidden from assistive technology when decorative', () => {
    const { icon } = render();

    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.getAttribute('role')).toBeNull();
  });

  it('is a named image when labelled', () => {
    const { fixture, icon } = render();
    fixture.componentInstance.label.set('Warning');
    fixture.detectChanges();

    expect(icon.getAttribute('aria-hidden')).toBeNull();
    expect(icon.getAttribute('role')).toBe('img');
    expect(icon.getAttribute('aria-label')).toBe('Warning');
  });

  it('has no accessibility violations, decorative or labelled', async () => {
    const { fixture } = render();
    await expectAccessibleInBothThemes(fixture.nativeElement);

    fixture.componentInstance.label.set('Warning');
    fixture.detectChanges();
    await expectAccessibleInBothThemes(fixture.nativeElement);
  });
});
