import { Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PageHeader, type PageHeading, pageTitleText } from './page-header';

@Component({ template: '' })
class StaticPage {
  constructor() {
    inject(PageHeader).show({ title: 'Patients' });
  }
}

@Component({ template: '' })
class DynamicPage {
  readonly name = signal<string | null>(null);

  constructor() {
    inject(PageHeader).show(() => {
      const name = this.name();
      return name && { title: name, mobileTitle: 'Patient record' };
    });
  }
}

describe('PageHeader', () => {
  const heading = () => TestBed.inject(PageHeader).heading();

  it('has no heading until a page sets one', () => {
    expect(heading()).toBeNull();
  });

  it("shows a page's heading while the page lives", () => {
    const fixture = TestBed.createComponent(StaticPage);

    expect(heading()).toEqual({ title: 'Patients' });

    fixture.destroy();

    expect(heading()).toBeNull();
  });

  it("follows the page's signals", () => {
    const fixture = TestBed.createComponent(DynamicPage);

    expect(heading()).toBeNull();

    fixture.componentInstance.name.set('Ashworth, Margaret');

    expect(heading()).toEqual<PageHeading>({
      title: 'Ashworth, Margaret',
      mobileTitle: 'Patient record',
    });
  });

  it('keeps the next page’s heading when the previous page goes away', () => {
    const previous = TestBed.createComponent(DynamicPage);
    TestBed.createComponent(StaticPage);

    previous.destroy();

    expect(heading()).toEqual({ title: 'Patients' });
  });

  it('must be called in an injection context', () => {
    const header = TestBed.inject(PageHeader);

    expect(() => header.show({ title: 'Patients' })).toThrow();
  });
});

describe('pageTitleText', () => {
  it('returns a plain title as it is', () => {
    expect(pageTitleText('Patients')).toBe('Patients');
  });

  it('writes a name as "Family, Given"', () => {
    expect(
      pageTitleText({ familyName: 'Ashworth', givenName: 'Margaret' }),
    ).toBe('Ashworth, Margaret');
  });
});
