import type {
  BorderMatrixRecord,
  EarthZeroPoint,
  GovernmentRegistryRecord,
  MasterbookChapter,
  MasterbookRawConcept,
  OversightBodyRecord,
  StateMasterRecord,
} from '../data/registers/types.ts';

export type GovernmentStatusFilter =
  | 'all'
  | 'Souveräner Staat'
  | 'De-facto / Umstritten'
  | 'Parallele Regierung';

export type BorderTypeFilter = 'all' | 'land' | 'island' | 'special';

export type RawConceptFileTypeFilter = 'all' | 'md' | 'html' | 'txt' | 'pdf';

export interface PaginationResult<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  startIndex: number;
  endIndex: number;
}

function normalizeQuery(q: string): string {
  return q.trim().toLocaleLowerCase('de-DE');
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number | 'all',
): PaginationResult<T> {
  const totalItems = items.length;
  if (pageSize === 'all' || pageSize <= 0) {
    return {
      items,
      totalItems,
      totalPages: 1,
      currentPage: 1,
      startIndex: totalItems > 0 ? 1 : 0,
      endIndex: totalItems,
    };
  }
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const offset = (currentPage - 1) * pageSize;
  const sliced = items.slice(offset, offset + pageSize);
  return {
    items: sliced,
    totalItems,
    totalPages,
    currentPage,
    startIndex: totalItems > 0 ? offset + 1 : 0,
    endIndex: offset + sliced.length,
  };
}

export function filterGovernments(
  records: GovernmentRegistryRecord[],
  query: string,
  status: GovernmentStatusFilter,
): GovernmentRegistryRecord[] {
  const q = normalizeQuery(query);
  return records.filter((r) => {
    if (status !== 'all' && r.status !== status) return false;
    if (!q) return true;
    const haystack = [
      String(r.id),
      r.state,
      r.status,
      r.government,
      r.inOfficeSince,
      r.capital,
      r.iso3,
      r.iso2,
      r.tld,
      r.placementAndBorders,
      r.oversightAndParliament,
      r.devApiAndPartners,
      r.officialPortal,
    ]
      .join(' ')
      .toLocaleLowerCase('de-DE');
    return haystack.includes(q);
  });
}

export function countGovernmentStatuses(records: GovernmentRegistryRecord[]) {
  let sovereign = 0;
  let deFacto = 0;
  let parallel = 0;
  for (const r of records) {
    if (r.status === 'Souveräner Staat') sovereign += 1;
    else if (r.status === 'De-facto / Umstritten') deFacto += 1;
    else if (r.status === 'Parallele Regierung') parallel += 1;
  }
  return { total: records.length, sovereign, deFacto, parallel };
}

export function filterStatesMaster(
  records: StateMasterRecord[],
  query: string,
): StateMasterRecord[] {
  const q = normalizeQuery(query);
  if (!q) return records;
  return records.filter((r) => {
    const haystack = [
      r.nr,
      r.state,
      r.longName,
      r.capital,
      r.iso3,
      r.iso2,
      r.tld,
      r.englishName,
      r.nativeName,
    ]
      .join(' ')
      .toLocaleLowerCase('de-DE');
    return haystack.includes(q);
  });
}

export function filterBordersMatrix(
  records: BorderMatrixRecord[],
  query: string,
  filterType: BorderTypeFilter,
): BorderMatrixRecord[] {
  const q = normalizeQuery(query);
  return records.filter((r) => {
    if (filterType === 'island' && r.countTotal !== 0) return false;
    if (filterType === 'land' && r.countTotal === 0) return false;
    if (filterType === 'special' && r.countRecognized === r.countTotal) return false;
    if (!q) return true;
    const haystack = `${r.index} ${r.state} ${r.neighborsAndNotes}`.toLocaleLowerCase('de-DE');
    return haystack.includes(q);
  });
}

export function filterZeroPoints(
  points: EarthZeroPoint[],
  query: string,
  categoryId: string,
): EarthZeroPoint[] {
  const q = normalizeQuery(query);
  return points.filter((p) => {
    if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
    if (!q) return true;
    const haystack = `${p.id} ${p.name} ${p.locationOrCode} ${p.description} ${p.categoryLabel}`.toLocaleLowerCase('de-DE');
    return haystack.includes(q);
  });
}

export function filterOversightBodies(
  records: OversightBodyRecord[],
  query: string,
  category: string,
): OversightBodyRecord[] {
  const q = normalizeQuery(query);
  return records.filter((r) => {
    if (category !== 'all' && r.category !== category) return false;
    if (!q) return true;
    const haystack = `${r.id} ${r.category} ${r.name} ${r.countryRegion} ${r.mandate}`.toLocaleLowerCase('de-DE');
    return haystack.includes(q);
  });
}

export function filterMasterbookChapters(
  chapters: MasterbookChapter[],
  query: string,
): MasterbookChapter[] {
  const q = normalizeQuery(query);
  if (!q) return chapters;
  return chapters.filter((ch) => {
    const haystack = `${ch.number} ${ch.code} ${ch.title} ${ch.shortName} ${ch.stats} ${ch.content}`.toLocaleLowerCase('de-DE');
    return haystack.includes(q);
  });
}

export function filterRawConcepts(
  records: MasterbookRawConcept[],
  query: string,
  fileType: RawConceptFileTypeFilter,
): MasterbookRawConcept[] {
  const q = normalizeQuery(query);
  return records.filter((r) => {
    if (fileType !== 'all' && r.fileType !== fileType) return false;
    if (!q) return true;
    const haystack = `${r.id} ${r.filename} ${r.fileType} ${r.startPage} ${r.words}`.toLocaleLowerCase('de-DE');
    return haystack.includes(q);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
