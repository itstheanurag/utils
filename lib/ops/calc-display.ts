export interface BreakdownRow {
  label: string;
  value: string;
  isPrimary?: boolean;
}

export interface ParsedCalcOutput {
  headlineLabel: string;
  headlineValue: string;
  expressionLine?: string;
  rows: BreakdownRow[];
  notes: string[];
}

const PRIMARY_KEY_PATTERNS = [
  /^result$/i,
  /^monthly payment$/i,
  /^total$/i,
  /^final\b/i,
  /^change$/i,
  /^mean$/i,
  /^median$/i,
  /^mode$/i,
  /^standard deviation$/i,
  /^bmi$/i,
  /^area$/i,
  /^volume$/i,
  /^hypotenuse$/i,
  /^distance$/i,
  /^midpoint$/i,
  /^slope$/i,
  /^probability$/i,
  /^simplified$/i,
  /^roots?$/i,
  /^lcm$/i,
  /^prime\b/i,
  /^factors?$/i,
  /^age$/i,
  /^net\b/i,
  /^profit$/i,
  /^margin$/i,
  /^discount\b/i,
  /^tip\b/i,
  /^future value$/i,
  /^compound/i,
  /^roi$/i,
];

function splitKeyValue(line: string): { label: string; value: string } | null {
  const idx = line.indexOf(":");
  if (idx <= 0 || idx > 36) return null;
  const label = line.slice(0, idx).trim();
  const value = line.slice(idx + 1).trim();
  if (!label || !value) return null;
  // Avoid splitting URLs or clock times like 12:30:00
  if (/^\d+$/.test(label)) return null;
  return { label, value };
}

export function parseCalcOutput(text: string): ParsedCalcOutput {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {
      headlineLabel: "Result",
      headlineValue: "—",
      rows: [],
      notes: [],
    };
  }

  // Single-line equation like "15% of 200 = 30"
  if (lines.length === 1) {
    const line = lines[0];
    const eqIdx = line.lastIndexOf("=");
    if (eqIdx > 0 && eqIdx < line.length - 1) {
      const lhs = line.slice(0, eqIdx).trim();
      const rhs = line.slice(eqIdx + 1).trim();
      return {
        headlineLabel: "Result",
        headlineValue: rhs,
        expressionLine: `${lhs} =`,
        rows: [
          { label: "Expression", value: lhs },
          { label: "Result", value: rhs, isPrimary: true },
        ],
        notes: [],
      };
    }

    const kv = splitKeyValue(line);
    if (kv) {
      return {
        headlineLabel: kv.label,
        headlineValue: kv.value,
        rows: [{ label: kv.label, value: kv.value, isPrimary: true }],
        notes: [],
      };
    }

    return {
      headlineLabel: "Result",
      headlineValue: line,
      rows: [],
      notes: [],
    };
  }

  const rows: BreakdownRow[] = [];
  const notes: string[] = [];

  for (const line of lines) {
    const kv = splitKeyValue(line);
    if (kv) {
      rows.push({ label: kv.label, value: kv.value });
    } else {
      notes.push(line);
    }
  }

  if (rows.length > 0) {
    let primaryIdx = -1;
    for (const pattern of PRIMARY_KEY_PATTERNS) {
      const found = rows.findIndex((row) => pattern.test(row.label));
      if (found !== -1) {
        primaryIdx = found;
        break;
      }
    }
    if (primaryIdx === -1) primaryIdx = 0;

    rows[primaryIdx] = { ...rows[primaryIdx], isPrimary: true };
    return {
      headlineLabel: rows[primaryIdx].label,
      headlineValue: rows[primaryIdx].value,
      rows,
      notes,
    };
  }

  return {
    headlineLabel: "Result",
    headlineValue: notes[0],
    rows: [],
    notes: notes.slice(1),
  };
}
