import { parseFilingDate } from './dates';
import { normalizeUnit } from './units';
import type { RawFiling, RawPayload, ValidationIssue } from './types';

export interface ParseValidationResult {
  ok: boolean;
  empty: boolean;
  companyName: string;
  disclaimerNote: string | null;
  filings: RawFiling[];
  issues: ValidationIssue[];
  fatalError: string | null;
}

export function parseAndValidateInput(input: string | RawPayload | null | undefined): ParseValidationResult {
  const issues: ValidationIssue[] = [];

  if (input === null || input === undefined) {
    return {
      ok: false,
      empty: true,
      companyName: 'Untitled Company',
      disclaimerNote: null,
      filings: [],
      issues: [],
      fatalError: null,
    };
  }

  let parsed: unknown;
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) {
      return {
        ok: true,
        empty: true,
        companyName: 'No dataset loaded',
        disclaimerNote: null,
        filings: [],
        issues: [],
        fatalError: null,
      };
    }

    try {
      parsed = JSON.parse(trimmed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Syntax error while parsing JSON';
      return {
        ok: false,
        empty: false,
        companyName: 'Invalid Input',
        disclaimerNote: null,
        filings: [],
        issues: [
          {
            level: 'error',
            path: '$',
            message: `Invalid JSON syntax: ${msg}`,
          },
        ],
        fatalError: `Could not parse the input as valid JSON (${msg}). Check for missing quotes, trailing commas, or truncated brackets.`,
      };
    }
  } else {
    parsed = input;
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      empty: false,
      companyName: 'Invalid Input',
      disclaimerNote: null,
      filings: [],
      issues: [
        {
          level: 'error',
          path: '$',
          message: 'Root JSON value must be an object containing "company" and "filings".',
        },
      ],
      fatalError:
        'Expected a JSON object with a "company" string and a "filings" array. Arrays, strings, or numbers at the root cannot be processed directly.',
    };
  }

  const obj = parsed as RawPayload;
  const companyName =
    typeof obj.company === 'string' && obj.company.trim()
      ? obj.company.trim()
      : 'Unnamed Entity';

  const disclaimerNote =
    typeof obj.note === 'string' && obj.note.trim() ? obj.note.trim() : null;

  if (!('filings' in obj)) {
    if (Object.keys(obj).length === 0) {
      return {
        ok: true,
        empty: true,
        companyName: 'Empty Dataset',
        disclaimerNote: null,
        filings: [],
        issues: [],
        fatalError: null,
      };
    }
    return {
      ok: false,
      empty: false,
      companyName,
      disclaimerNote,
      filings: [],
      issues: [
        {
          level: 'error',
          path: '$.filings',
          message: 'Missing required "filings" array.',
        },
      ],
      fatalError:
        'The JSON object is missing the required "filings" array. Each entry in "filings" should represent a single corporate filing record.',
    };
  }

  if (!Array.isArray(obj.filings)) {
    return {
      ok: false,
      empty: false,
      companyName,
      disclaimerNote,
      filings: [],
      issues: [
        {
          level: 'error',
          path: '$.filings',
          message: `"filings" must be an array, received ${typeof obj.filings}.`,
        },
      ],
      fatalError: `"filings" must be an array of filing objects, but received ${typeof obj.filings}.`,
    };
  }

  if (obj.filings.length === 0) {
    return {
      ok: true,
      empty: true,
      companyName,
      disclaimerNote,
      filings: [],
      issues: [],
      fatalError: null,
    };
  }

  const validFilings: RawFiling[] = [];
  let nonObjectCount = 0;

  obj.filings.forEach((item, index) => {
    const path = `$.filings[${index}]`;
    if (item === null || typeof item !== 'object' || Array.isArray(item)) {
      nonObjectCount++;
      if (issues.length < 50) {
        issues.push({
          level: 'error',
          path,
          message: `Skipped non-object entry at index ${index}.`,
        });
      }
      return;
    }

    const row = item as RawFiling;

    if (typeof row.id !== 'string' || !row.id.trim()) {
      if (issues.length < 50) {
        issues.push({
          level: 'warning',
          path: `${path}.id`,
          message: `Missing or non-string filing ID; assigned fallback ID "ROW-${index + 1}".`,
        });
      }
    }

    if (typeof row.form !== 'string' || !row.form.trim()) {
      if (issues.length < 50) {
        issues.push({
          level: 'error',
          path: `${path}.form`,
          message: `Filing ${typeof row.id === 'string' ? row.id : `#${index + 1}`} is missing a "form" type.`,
        });
      }
      return;
    }

    const parsedDate = parseFilingDate(row.filed);
    if (!parsedDate.iso) {
      if (issues.length < 50) {
        issues.push({
          level: 'warning',
          path: `${path}.filed`,
          message: `Filing ${String(row.id ?? `#${index + 1}`)} has an unreadable or missing date (${String(row.filed ?? 'empty')}).`,
        });
      }
    }

    const formLower = row.form.trim().toLowerCase();
    if (formLower === 'accounts') {
      if (row.unit !== undefined && row.unit !== null && !normalizeUnit(row.unit)) {
        if (issues.length < 50) {
          issues.push({
            level: 'warning',
            path: `${path}.unit`,
            message: `Filing ${String(row.id ?? `#${index + 1}`)} specifies unknown currency unit "${String(row.unit)}".`,
          });
        }
      }
      if (row.revenue !== undefined && row.revenue !== null && (typeof row.revenue !== 'number' || !Number.isFinite(row.revenue))) {
        if (issues.length < 50) {
          issues.push({
            level: 'warning',
            path: `${path}.revenue`,
            message: `Filing ${String(row.id ?? `#${index + 1}`)} has non-numeric revenue (${String(row.revenue)}).`,
          });
        }
      }
      if (typeof row.revenue === 'number' && row.revenue < 0) {
        if (issues.length < 50) {
          issues.push({
            level: 'warning',
            path: `${path}.revenue`,
            message: `Filing ${String(row.id ?? `#${index + 1}`)} reports negative revenue (${row.revenue}).`,
          });
        }
      }
    }

    validFilings.push(row);
  });

  if (validFilings.length === 0) {
    return {
      ok: false,
      empty: false,
      companyName,
      disclaimerNote,
      filings: [],
      issues,
      fatalError: `Found ${obj.filings.length} entr${obj.filings.length === 1 ? 'y' : 'ies'} in "filings", but none were valid filing objects with a "form" field (${nonObjectCount} non-object).`,
    };
  }

  if (typeof obj.company !== 'string' || !obj.company.trim()) {
    issues.unshift({
      level: 'warning',
      path: '$.company',
      message: 'Missing "company" name; displaying "Unnamed Entity".',
    });
  }

  return {
    ok: true,
    empty: false,
    companyName,
    disclaimerNote,
    filings: validFilings,
    issues,
    fatalError: null,
  };
}
