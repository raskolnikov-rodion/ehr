import type { Observation, Patient } from '@org/models';

const HEART_RATE = { code: '8867-4', display: 'Heart rate', unit: 'beats/min' };
const SYSTOLIC_BP = {
  code: '8480-6',
  display: 'Systolic blood pressure',
  unit: 'mmHg',
};
const DIASTOLIC_BP = {
  code: '8462-4',
  display: 'Diastolic blood pressure',
  unit: 'mmHg',
};
const BODY_TEMPERATURE = {
  code: '8310-5',
  display: 'Body temperature',
  unit: '°C',
};

/** The latest set of vitals is taken at 08:00 UTC on this day. */
const LATEST_ROUND = Date.UTC(2026, 10, 27, 8, 0);
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/**
 * 3–6 vital-sign observations per patient, worked out from the patient's
 * position in the list, so the demo looks the same after every restart.
 * Values are plausible for an adult, but not clinically meaningful.
 */
export function seedObservations(patients: readonly Patient[]): Observation[] {
  return patients.flatMap((patient, i) => {
    // Rounds are a few minutes apart from patient to patient.
    const latest = LATEST_ROUND + i * 6 * MINUTE;
    const earlier = latest - 4 * HOUR;
    const temperature = 36.2 + ((i * 3) % 13) / 10;

    const readings = [
      { ...SYSTOLIC_BP, value: 108 + ((i * 11) % 45), at: latest },
      { ...DIASTOLIC_BP, value: 64 + ((i * 5) % 26), at: latest },
      { ...HEART_RATE, value: 58 + ((i * 7) % 35), at: latest },
      { ...BODY_TEMPERATURE, value: temperature, at: latest },
      { ...HEART_RATE, value: 62 + ((i * 13) % 31), at: earlier },
      { ...BODY_TEMPERATURE, value: temperature + 0.3, at: earlier },
    ].slice(0, 3 + (i % 4));

    return readings.map(({ at, value, ...vital }, n): Observation => ({
      id: `obs-${patient.id}-${n + 1}`,
      patientId: patient.id,
      ...vital,
      value: Math.round(value * 10) / 10,
      effectiveAt: new Date(at).toISOString(),
      source: 'seed',
    }));
  });
}
