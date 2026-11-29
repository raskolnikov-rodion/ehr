import { splitFlagged } from './flagged';

describe('splitFlagged', () => {
  it('flags a quoted value in the middle, without its quotes', () => {
    expect(splitFlagged('Value "haemolysed" is not a number')).toEqual([
      { text: 'Value ', flagged: false },
      { text: 'haemolysed', flagged: true },
      { text: ' is not a number', flagged: false },
    ]);
  });

  it('flags a quoted value at the end', () => {
    expect(splitFlagged('Unknown test code "CRP"')).toEqual([
      { text: 'Unknown test code ', flagged: false },
      { text: 'CRP', flagged: true },
    ]);
  });

  it('flags a quoted value at the start', () => {
    expect(splitFlagged('"abc" is not a date')).toEqual([
      { text: 'abc', flagged: true },
      { text: ' is not a date', flagged: false },
    ]);
  });

  it('passes a reason with no quotes through unchanged', () => {
    expect(splitFlagged('Expected 8 columns, found 5')).toEqual([
      { text: 'Expected 8 columns, found 5', flagged: false },
    ]);
  });

  it('flags only the first quoted value', () => {
    expect(splitFlagged('Unit "mg" does not match "mmol/L"')).toEqual([
      { text: 'Unit ', flagged: false },
      { text: 'mg', flagged: true },
      { text: ' does not match "mmol/L"', flagged: false },
    ]);
  });

  it('leaves empty quotes as they are, rather than flagging nothing', () => {
    expect(splitFlagged('Value "" is not a number')).toEqual([
      { text: 'Value "" is not a number', flagged: false },
    ]);
  });

  it('leaves a lone quote as it is', () => {
    expect(splitFlagged('Unclosed "quote')).toEqual([
      { text: 'Unclosed "quote', flagged: false },
    ]);
  });
});
