import taranginiData from './tarangini.json';
import type { RawPayload } from '../lib/pipeline/types';

export function buildHighVolumePreset(): RawPayload {
  const filings = [];
  const startYear = 2011;
  const endYear = 2025;

  filings.push({
    id: 'HV1001',
    form: 'Incorporation',
    filed: '2011-05-14',
    financial_year: null,
    directors: ['Rohan Kulkarni', 'Ananya Deshmukh'],
    capital_inr: 500000,
  });

  let seq = 1002;
  for (let yr = startYear; yr <= endYear; yr++) {
    const fy = `${yr}-${String(yr + 1).slice(-2)}`;
    const revLakhs = Math.round((120 * Math.pow(1.24, yr - startYear)) * 10) / 10;
    const margin = yr === 2020 ? -0.04 : 0.06 + (yr - startYear) * 0.004;
    const profLakhs = Math.round(revLakhs * margin * 10) / 10;

    // Skip FY 2019-20 accounts intentionally to show gap handling at scale
    if (yr !== 2019) {
      filings.push({
        id: `HV${seq++}`,
        form: 'Accounts',
        filed: yr === 2017 ? `28/10/${yr + 1}` : `${yr + 1}-10-28`,
        financial_year: fy,
        unit: yr >= 2021 ? 'crores' : 'lakhs',
        revenue: yr >= 2021 ? Math.round((revLakhs / 100) * 100) / 100 : revLakhs,
        profit: yr >= 2021 ? Math.round((profLakhs / 100) * 100) / 100 : profLakhs,
      });
    }

    filings.push({
      id: `HV${seq++}`,
      form: 'Annual return',
      filed: `${yr + 1}-11-22`,
      financial_year: fy,
      shareholders: 2 + Math.floor((yr - startYear) / 2),
    });

    // Generate realistic high-volume filings per year (charge tweaks, allotments, board resolutions, etc.)
    const forms = [
      'Board resolution',
      'Share transfer',
      'Address update',
      'Compliance certificate',
      'Auditor appointment',
      'Charge modification',
    ];
    for (let k = 0; k < 40; k++) {
      const m = String((k % 12) + 1).padStart(2, '0');
      const d = String((k % 27) + 1).padStart(2, '0');
      filings.push({
        id: `HV${seq++}`,
        form: forms[k % forms.length],
        filed: `${yr}-${m}-${d}`,
        financial_year: null,
        note: `Routine statutory record #${k + 1} for ${fy}`,
      });
    }
  }

  return {
    note: 'Synthetic 600+ filing stress test dataset to verify performance and pagination.',
    company: 'Deccan Precision Industries Private Limited',
    filings,
  };
}

export const DATASET_PRESETS = {
  tarangini: {
    label: 'Tarangini Packaging (Default)',
    description: '19 raw filings · 9-year span · all planted anomalies',
    getJson: () => JSON.stringify(taranginiData, null, 2),
  },
  empty: {
    label: 'Empty Filings',
    description: 'Valid JSON envelope with zero filings',
    getJson: () =>
      JSON.stringify(
        {
          company: 'Narmada Ventures LLP',
          filings: [],
        },
        null,
        2
      ),
  },
  invalid: {
    label: 'Broken / Malformed JSON',
    description: 'Syntax error test to verify recovery state',
    getJson: () =>
      `{\n  "company": "Broken Schema Pvt Ltd",\n  "filings": [\n    { "id": "S901", "form": "Accounts", "filed": "2024-10-30", "revenue": 120, }\n  ]\n`,
  },
  stress: {
    label: '630+ Filings Stress Test',
    description: '15-year high-volume company with pagination & mixed units',
    getJson: () => JSON.stringify(buildHighVolumePreset(), null, 2),
  },
} as const;

export type PresetKey = keyof typeof DATASET_PRESETS;
