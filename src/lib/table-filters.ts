/** Client-side helpers for list pages using TableFilterBar. */

const SENSITIVE_KEY = /password|token|secret|hash/i;

function collectDefaultSearchValues(row: unknown): string[] {
  if (row === null || typeof row !== "object") return [];
  const values: string[] = [];
  for (const [key, value] of Object.entries(row as Record<string, unknown>)) {
    if (SENSITIVE_KEY.test(key)) continue;
    if (key === "id" || key.endsWith("Id")) continue;
    if (typeof value === "string" || typeof value === "number") {
      values.push(String(value));
    }
  }
  return values;
}

function readField(row: unknown, path: string): unknown {
  let current: unknown = row;
  for (const part of path.split(".")) {
    if (current === null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

/**
 * Case-insensitive search. Pass `fields` (dot paths such as "user.email") to
 * search only those fields. Without `fields`, only top-level string and number
 * values are searched, skipping ids and anything that looks like a secret.
 */
export function rowMatchesSearch(
  row: unknown,
  query: string,
  fields?: readonly string[],
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = fields
    ? fields.map((f) => readField(row, f)).filter(
        (v): v is string | number =>
          typeof v === "string" || typeof v === "number",
      ).map(String)
    : collectDefaultSearchValues(row);
  return haystack.some((v) => v.toLowerCase().includes(q));
}

function toLocalDayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Parses `YYYY-MM-DD` as a local calendar day (not UTC). */
function parseFilterDate(filterDate: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(filterDate);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(filterDate);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * When `filterDate` is empty, all rows pass.
 * When a date is chosen, rows without a valid date do not match.
 */
export function rowMatchesDateField(
  iso: string | null | undefined,
  filterDate: string,
): boolean {
  if (!filterDate) return true;
  if (!iso) return false;
  const rowDate = new Date(iso);
  const filter = parseFilterDate(filterDate);
  if (Number.isNaN(rowDate.getTime()) || !filter) return false;
  return toLocalDayKey(rowDate) === toLocalDayKey(filter);
}
