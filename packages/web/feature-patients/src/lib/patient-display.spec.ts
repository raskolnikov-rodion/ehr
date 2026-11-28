import { ageOn, auditActionLabel, formatNhsNumber } from './patient-display';

describe('formatNhsNumber', () => {
  it('groups 10 digits as 3-3-4', () => {
    expect(formatNhsNumber('9990000018')).toBe('999 000 0018');
  });

  it('leaves anything else alone', () => {
    expect(formatNhsNumber('12345')).toBe('12345');
  });
});

describe('ageOn', () => {
  it.each([
    ['1980-06-15', '2026-06-14', 45],
    ['1980-06-15', '2026-06-15', 46],
    ['1980-06-15', '2026-12-01', 46],
    ['1988-02-29', '2026-02-28', 37],
    ['1988-02-29', '2026-03-01', 38],
    ['1988-02-29', '2028-02-29', 40],
  ])('born %s, on %s, is %i', (dateOfBirth, today, age) => {
    const [y, m, d] = today.split('-').map(Number);
    expect(ageOn(dateOfBirth, new Date(y, m - 1, d))).toBe(age);
  });
});

describe('auditActionLabel', () => {
  it.each([
    ['view-list', 'Viewed the patient list'],
    ['view-patient', 'Viewed the record'],
    ['import-labs', 'Imported lab results'],
    ['create-order', 'Placed a medication order'],
  ] as const)('describes %s as "%s"', (action, label) => {
    expect(auditActionLabel(action)).toBe(label);
  });
});
