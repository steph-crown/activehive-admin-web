import type { PaginatedResponse } from "@/lib/types";

const MAX_PAGES = 50;

/**
 * Collects every page of a paginated endpoint, for lists that are filtered and
 * paged in the browser. Accepts a bare array too, in case an endpoint is not paged.
 */
export async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<PaginatedResponse<T> | T[]>,
): Promise<T[]> {
  const first = await fetchPage(1);
  if (Array.isArray(first)) return first;

  const rows = [...first.data];
  const totalPages = Math.min(first.pagination?.totalPages ?? 1, MAX_PAGES);
  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchPage(page);
    if (Array.isArray(next)) {
      rows.push(...next);
      break;
    }
    rows.push(...next.data);
  }
  return rows;
}
