import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { LabImportResult } from '@org/models';
import { PageHeader } from '@org/ui';
import { axe } from 'vitest-axe';
import { LabImportPage } from './lab-import-page';

const summary: LabImportResult = {
  importId: 'imp-1',
  accepted: 8,
  duplicates: 1,
  rejected: [
    { row: 10, reason: 'Unknown test code "CRP"' },
    { row: 12, reason: 'Value "haemolysed" is not a number' },
  ],
};

describe('LabImportPage', () => {
  let fixture: ComponentFixture<LabImportPage>;
  let element: HTMLElement;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LabImportPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(LabImportPage);
    element = fixture.nativeElement;
    httpTesting = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => httpTesting.verify());

  async function settle(): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function button(name: string): HTMLButtonElement {
    const found = [...element.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === name,
    );
    if (!found) throw new Error(`No button named ${name}`);
    return found;
  }

  function radio(name: string): HTMLInputElement {
    const label = [...element.querySelectorAll('label')].find((l) =>
      l.textContent?.includes(name),
    );
    const input = label?.querySelector('input');
    if (!input) throw new Error(`No radio button for ${name}`);
    return input;
  }

  function fileInput(): HTMLInputElement {
    const input = element.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) throw new Error('No file input');
    return input;
  }

  function textFile(text: string, name: string): File {
    const file = new File([text], name);
    // jsdom has no Blob.text(), which every current browser has.
    Object.defineProperty(file, 'text', { value: async () => text });
    return file;
  }

  function chooseFile(file: File): void {
    Object.defineProperty(fileInput(), 'files', {
      value: [file],
      configurable: true,
    });
    fileInput().dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  /** Clicks Import, then answers the request for the example file. */
  async function importExample(name: string, text: string): Promise<void> {
    button('Use example file').click();
    button('Import').click();
    httpTesting.expectOne(`/fixtures/labs/${name}`).flush(text);
    await settle();
  }

  function cells(): string[][] {
    return [...element.querySelectorAll('tbody tr')].map((row) =>
      [...row.querySelectorAll('td')].map((td) => td.textContent?.trim() ?? ''),
    );
  }

  function expectSummaryOf(fileName: string): void {
    const result = element.querySelector<HTMLElement>(
      'section[aria-labelledby]',
    );
    const heading = result?.querySelector(
      `#${result.getAttribute('aria-labelledby')}`,
    );
    expect(heading?.tagName).toBe('H2');
    expect(heading?.textContent?.trim()).toBe('Import finished');
    expect(result?.textContent).toContain(`Summary of ${fileName}`);
  }

  function counts(): Record<string, string> {
    return Object.fromEntries(
      [...element.querySelectorAll('dl div')].map((pair) => [
        pair.querySelector('dt')?.textContent?.trim(),
        pair.querySelector('dd')?.textContent?.trim(),
      ]),
    );
  }

  it('starts with Lab A chosen, and asks for a CSV file', () => {
    expect(radio('Lab A').checked).toBe(true);
    expect(radio('Lab B').checked).toBe(false);
    expect(fileInput().accept).toBe('.csv,text/csv');
    expect(element.textContent).toContain('Choose a CSV file');
  });

  it('asks for a JSON file once Lab B is chosen', () => {
    radio('Lab B').click();
    fixture.detectChanges();

    expect(fileInput().accept).toBe('.json,application/json');
  });

  it('asks for a file, and sends nothing, when none is chosen', () => {
    button('Import').click();
    fixture.detectChanges();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'Choose a file, or use the example file.',
    );
    expect(fileInput().getAttribute('aria-describedby')).toBe(
      'lab-import-missing',
    );
    httpTesting.expectNone(() => true);
  });

  it("imports the chosen lab's example file and shows the summary", async () => {
    await importExample('lab-a.csv', 'example csv');
    const req = httpTesting.expectOne('/api/labs/lab-a/import');
    expect(req.request.body).toBe('example csv');
    req.flush(summary);
    await settle();

    // TC-18: the results section's heading is "Import finished".
    expectSummaryOf('lab-a.csv');
    expect(counts()).toEqual({
      Accepted: '8',
      Duplicates: '1',
      Rejected: '2',
    });
    // TC-20: the quotes are removed, and the value is highlighted.
    expect(cells()).toEqual([
      ['10', 'Unknown test code CRP'],
      ['12', 'Value haemolysed is not a number'],
    ]);
    expect(
      [...element.querySelectorAll('tbody mark.flagged')].map(
        (mark) => mark.textContent,
      ),
    ).toEqual(['CRP', 'haemolysed']);
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'Import finished.',
    );
  });

  it('shows a reason with no quoted value unchanged', async () => {
    await importExample('lab-a.csv', 'csv');
    httpTesting.expectOne('/api/labs/lab-a/import').flush({
      ...summary,
      rejected: [{ row: 3, reason: 'Expected 8 columns, found 5' }],
    });
    await settle();

    expect(cells()).toEqual([['3', 'Expected 8 columns, found 5']]);
    expect(element.querySelector('tbody mark')).toBeNull();
  });

  it("uses Lab B's example file when Lab B is chosen", async () => {
    radio('Lab B').click();
    fixture.detectChanges();

    await importExample('lab-b.json', '[]');
    httpTesting.expectOne('/api/labs/lab-b/import').flush(summary);
    await settle();

    expect(counts()['Accepted']).toBe('8');
  });

  it('imports a chosen file as it is', async () => {
    chooseFile(textFile('a,b,c\n1,2,3', 'results.csv'));

    button('Import').click();
    await settle();
    const req = httpTesting.expectOne('/api/labs/lab-a/import');
    expect(req.request.body).toBe('a,b,c\n1,2,3');
    req.flush({ ...summary, rejected: [] });
    await settle();

    // TC-18
    expectSummaryOf('results.csv');
    expect(counts()['Rejected']).toBe('0');
    expect(element.querySelector('table')).toBeNull();
  });

  it('forgets a chosen file when the example is used instead', () => {
    chooseFile(textFile('x', 'results.csv'));

    button('Use example file').click();
    fixture.detectChanges();

    expect(fileInput().value).toBe('');
    // TC-21: the file field shows the example file.
    const field = element.querySelector('ehr-file-field');
    expect(field?.textContent).toContain('lab-a.csv');
    expect(field?.textContent).toContain('Example file for Lab A');
  });

  it('ignores Import while an import is in flight', async () => {
    button('Use example file').click();
    button('Import').click();
    fixture.detectChanges();

    expect(button('Import').getAttribute('aria-disabled')).toBe('true');
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'Importing…',
    );
    button('Import').click();

    // Only one request for the example file.
    httpTesting.expectOne('/fixtures/labs/lab-a.csv').flush('csv');
    await settle();
    httpTesting.expectOne('/api/labs/lab-a/import').flush(summary);
    await settle();

    expect(button('Import').getAttribute('aria-disabled')).toBeNull();
  });

  it("shows the API's reason when it can't read the file", async () => {
    await importExample('lab-a.csv', 'not csv');
    httpTesting
      .expectOne('/api/labs/lab-a/import')
      .flush(
        { message: 'The file is empty' },
        { status: 400, statusText: 'Bad Request' },
      );
    await settle();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'The file could not be imported: The file is empty.',
    );
    expect(element.querySelector('dl')).toBeNull();
  });

  it('shows a general error when the import fails for another reason', async () => {
    await importExample('lab-a.csv', 'csv');
    httpTesting
      .expectOne('/api/labs/lab-a/import')
      .flush(null, { status: 500, statusText: 'Server Error' });
    await settle();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'Could not import the file. Please try again.',
    );
  });

  it("sets the shell's title", () => {
    expect(TestBed.inject(PageHeader).heading()).toEqual({
      title: 'Import lab results',
      mobileTitle: 'Lab results',
    });
  });

  it('has no accessibility violations', async () => {
    expect(await axe(element)).toHaveNoViolations();
  });

  it('has no accessibility violations with a summary', async () => {
    await importExample('lab-a.csv', 'csv');
    httpTesting.expectOne('/api/labs/lab-a/import').flush(summary);
    await settle();

    expect(await axe(element)).toHaveNoViolations();
  });
});
