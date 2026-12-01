export function slugifyName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function generateChallengeSlug(name: string): string {
  const base = slugifyName(name).slice(0, 60).replace(/-$/, "") || "challenge";
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => b.toString(36).padStart(2, "0"))
    .join("")
    .slice(0, 5);
  return `${base}-${suffix}`;
}

/** Local `YYYY-MM-DD` for comparing against `<input type="date" />` values. */
export function todayDateInput(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** True for today or any later day. */
export function isTodayOrFutureDateInput(date: string): boolean {
  return date >= todayDateInput();
}

/** Every challenge can be edited except an archived one. */
export function canEditChallenge(status: string): boolean {
  return status !== "archived";
}

/** Earliest start date for a new challenge: today. */
export function minStartDateInput(): string {
  return todayDateInput();
}

export function minEndDateInput(startsAt: string): string {
  const baseline = minStartDateInput();
  if (!startsAt) return baseline;

  const d = new Date(`${startsAt}T12:00:00`);
  d.setDate(d.getDate() + 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const dayAfterStart = `${year}-${month}-${day}`;

  return dayAfterStart > baseline ? dayAfterStart : baseline;
}

export function dateInputToRangeIso(startsAt: string, endsAt: string): {
  startsAt: string;
  endsAt: string;
} {
  return {
    startsAt: new Date(`${startsAt}T00:00:00.000Z`).toISOString(),
    endsAt: new Date(`${endsAt}T23:59:59.999Z`).toISOString(),
  };
}

/** `YYYY-MM-DD` for `<input type="date" />` from an ISO timestamp. */
export function isoToDateInput(iso: string): string {
  return iso.slice(0, 10);
}
