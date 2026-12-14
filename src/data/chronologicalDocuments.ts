export type DocumentFileFormat =
  | 'PDF'
  | 'MD'
  | 'TXT'
  | 'JSON'
  | 'CSV'
  | 'HTML'
  | 'IMAGE'
  | 'GLB'
  | 'OTHER';

export type DocumentPreviewKind =
  | 'pdf'
  | 'pdf-large'
  | 'markdown'
  | 'text'
  | 'image'
  | 'other';

export type ChronologicalSortOrder = 'asc' | 'desc';

export interface ChronologicalDocumentItem {
  id: string;
  orderCode: string;
  titleDe: string;
  titleEn: string;
  filename: string;
  url: string;
  format: DocumentFileFormat;
  previewKind: DocumentPreviewKind;
  /** Exact ISO-8601 timestamp used for chronological sorting and display */
  timestampIso: string;
  /** Human-readable timestamp provenance (document date vs upload timestamp) */
  timestampSourceDe: string;
  sizeBytes: number;
  pages?: number;
  detailLabelDe: string;
  summaryDe: string;
  source: 'uploaded-archive' | 'local-session';
  /** Optional mapping to ORIGINAL_PDFS id for deep linking from OriginalPdfsView */
  originalPdfId?: string;
}

/**
 * Complete chronological archive of ALL uploaded & integrated documents across every file format
 * (10 PDFs + 1 sanitized Markdown Masterbook = 11 files, zero omitted).
 */
export const CHRONOLOGICAL_UPLOADED_DOCUMENTS: ChronologicalDocumentItem[] = [
  {
    id: 'doc-01-global-earth-zero-points',
    orderCode: 'DOC 01',
    titleDe: 'Global Earth Zero Points',
    titleEn: 'Global Earth Zero Points',
    filename: 'Global_Earth_Zero_Points.pdf',
    url: '/assets/aistudio/Global_Earth_Zero_Points_b3f3ca16.pdf',
    format: 'PDF',
    previewKind: 'pdf',
    timestampIso: '2026-11-26T08:00:00+01:00',
    timestampSourceDe: 'Dokumentstand 26.11.2026 · Upload 14.12.2026 17:51 UTC',
    sizeBytes: 225567,
    pages: 3,
    detailLabelDe: '3 Seiten · 50 Nullpunkte',
    summaryDe:
      'Vollständige Referenz aller 50 geografischen, geodätischen, Höhen-, Kilometer- und wissenschaftlichen Nullpunkte der Erde.',
    source: 'uploaded-archive',
    originalPdfId: 'global-earth-zero-points',
  },
  {
    id: 'doc-02-liste-staatsregierungen',
    orderCode: 'DOC 02',
    titleDe: 'Liste aktueller Staatsregierungen',
    titleEn: 'List of Current State Governments',
    filename: 'Liste_aktueller_Staatsregierungen.pdf',
    url: '/assets/aistudio/Liste_aktueller_Staatsregierungen_f78a1f6f.pdf',
    format: 'PDF',
    previewKind: 'pdf',
    timestampIso: '2026-11-26T09:00:00+01:00',
    timestampSourceDe: 'Dokumentstand 26.11.2026 · Upload 14.12.2026 17:51 UTC',
    sizeBytes: 570028,
    pages: 7,
    detailLabelDe: '7 Seiten · 208 Einträge',
    summaryDe:
      'Weltweites Register aller 208 Staatsregierungen (192 souveräne Staaten, 12 De-facto-Gebiete, 4 Parallelregierungen) mit offiziellen Webportalen.',
    source: 'uploaded-archive',
    originalPdfId: 'liste-aktueller-staatsregierungen',
  },
  {
    id: 'doc-03-staaten-und-earth-zero-points',
    orderCode: 'DOC 03',
    titleDe: 'Staaten der Erde & Earth Zero Points',
    titleEn: 'States of the Earth & Earth Zero Points',
    filename: 'Staaten_und_Earth_Zero_Points.pdf',
    url: '/assets/aistudio/Staaten_und_Earth_Zero_Points_d7890c36.pdf',
    format: 'PDF',
    previewKind: 'pdf',
    timestampIso: '2026-11-26T10:00:00+01:00',
    timestampSourceDe: 'Dokumentstand 26.11.2026 · Upload 14.12.2026 17:51 UTC',
    sizeBytes: 2399686,
    pages: 21,
    detailLabelDe: '21 Seiten · 206 Staaten & 204 Grenzen',
    summaryDe:
      'Stammdatenregister Erde + 205 Staaten/Gebiete (ISO-2/ISO-3/TLD), vollständige Nachbarstaaten-Matrix (204 Staaten) sowie Earth Zero Points.',
    source: 'uploaded-archive',
    originalPdfId: 'staaten-und-earth-zero-points',
  },
  {
    id: 'doc-04-universal-earth-governance-atlas',
    orderCode: 'DOC 04',
    titleDe: 'Universal Earth & Governance Atlas',
    titleEn: 'Universal Earth & Governance Atlas',
    filename: 'Universal_Earth_and_Governance_Atlas.pdf',
    url: '/assets/aistudio/Universal_Earth_and_Governance_Atlas_5994eecd.pdf',
    format: 'PDF',
    previewKind: 'pdf',
    timestampIso: '2026-11-26T11:00:00+01:00',
    timestampSourceDe: 'Dokumentstand 26.11.2026 · Upload 14.12.2026 17:51 UTC',
    sizeBytes: 1523929,
    pages: 18,
    detailLabelDe: '18 Seiten · 6-Pillar Architecture',
    summaryDe:
      '6-Säulen-Architektur des Universal Earth & Governance Atlas, 8 Fokus-Länderprofile, 16 deutsche Bundesländer und Kern-Nullpunkte.',
    source: 'uploaded-archive',
    originalPdfId: 'universal-earth-governance-atlas',
  },
  {
    id: 'doc-05-gesamtbuendelung-original',
    orderCode: 'DOC 05',
    titleDe: 'Gesamtbündelung All-in-One (Originalfassung)',
    titleEn: 'All-in-One Combined Edition (Original)',
    filename: 'Gesamtbuendelung_All_In_One.pdf',
    url: '/assets/aistudio/Gesamtbuendelung_All_In_One_72dc8eb7.pdf',
    format: 'PDF',
    previewKind: 'pdf',
    timestampIso: '2026-11-26T12:00:00+01:00',
    timestampSourceDe: 'Dokumentstand 26.11.2026 · Upload 14.12.2026 17:51 UTC',
    sizeBytes: 2118781,
    pages: 50,
    detailLabelDe: '50 Seiten · Original-Gesamtband',
    summaryDe:
      'Ursprünglich hochgeladene 50-seitige Gesamtbündelung aller vier Einzelkompendien vor dem Voranstellen der zweisprachigen Präambel.',
    source: 'uploaded-archive',
  },
  {
    id: 'doc-06-dp-masterbook-kontrollgremien',
    orderCode: 'DOC 06',
    titleDe: 'DP Masterbook — Kontrollgremien (All-in-One Complete)',
    titleEn: 'DP Masterbook — Oversight Bodies (All-in-One Complete)',
    filename: 'DP_Masterbook_All_in_One_Complete_Kontrollgremien_2026-12-04.pdf',
    url: '/assets/aistudio/DP_Masterbook_All_in_One_Complete_Kontrollgremien_2026-12-04_1df625f0.pdf',
    format: 'PDF',
    previewKind: 'pdf',
    timestampIso: '2026-12-04T08:32:03+01:00',
    timestampSourceDe: 'Erstellt 04.12.2026 08:32:03 CET · Upload 14.12.2026 17:51 UTC',
    sizeBytes: 2632072,
    pages: 70,
    detailLabelDe: '70 Seiten · 132 Kontrollgremien',
    summaryDe:
      'Vollständiges All-in-One-Register der 132 deutschen, europäischen und internationalen Kontroll-, Aufsichts- und Verfassungsgremien.',
    source: 'uploaded-archive',
    originalPdfId: 'dp-masterbook-complete-kontrollgremien',
  },
  {
    id: 'doc-07-dp-masterbook-validated',
    orderCode: 'DOC 07',
    titleDe: 'DP Masterbook — Kontrollgremien (Validated Edition)',
    titleEn: 'DP Masterbook — Oversight Bodies (Validated Edition)',
    filename: 'DP_Masterbook_All_in_One_Complete_Kontrollgremien_Validated_2026-12-04.pdf',
    url: '/assets/aistudio/DP_Masterbook_All_in_One_Complete_Kontrollgremien_Validated_2026-12-04_92c60962.pdf',
    format: 'PDF',
    previewKind: 'pdf',
    timestampIso: '2026-12-04T08:40:36+01:00',
    timestampSourceDe: 'Validiert 04.12.2026 08:40:36 CET · Upload 14.12.2026 17:51 UTC',
    sizeBytes: 3490170,
    pages: 79,
    detailLabelDe: '79 Seiten · Validierte Ausgabe',
    summaryDe:
      'Validierte Gesamtausgabe der 132 Kontrollgremien inklusive Länderprofile, Bundesländer und geprüfter Strukturreferenzen.',
    source: 'uploaded-archive',
    originalPdfId: 'dp-masterbook-validated',
  },
  {
    id: 'doc-08-dp-masterbook-lettre',
    orderCode: 'DOC 08',
    titleDe: 'DP Masterbook Lettre (Gesamtarchiv)',
    titleEn: 'DP Masterbook Lettre (Complete Archive)',
    filename: '3e09aca2-28a0-4305-ab00-c47fb11b73c9-DP_MASTERBOOK_LETTRE.pdf',
    url: '/assets/aistudio/3e09aca2-28a0-4305-ab00-c47fb11b73c9-DP_MASTERBOOK_LETTRE_0bc30d81.pdf',
    format: 'PDF',
    previewKind: 'pdf',
    timestampIso: '2026-12-14T18:07:39Z',
    timestampSourceDe: 'Upload 14.12.2026 18:07:39 UTC',
    sizeBytes: 37181698,
    pages: 17033,
    detailLabelDe: '17.033 Seiten · 35,5 MB Großarchiv',
    summaryDe:
      'Vollständiges PDF-Gesamtarchiv „MyVision: from Daniel Pohl — DP MASTERBOOK LETTRE“ (CheckUp 7488c816-f362-4dc4-bb45-dcf48f9c2375) – direkt seitenweise im Stream lesbar.',
    source: 'uploaded-archive',
    originalPdfId: 'dp-masterbook-lettre',
  },
  {
    id: 'doc-09-dp-masterbook-markdown',
    orderCode: 'DOC 09',
    titleDe: 'DP Masterbook v2.3 — MyVision: from Daniel Pohl (Markdown)',
    titleEn: 'DP Masterbook v2.3 — MyVision: from Daniel Pohl (Markdown)',
    filename: 'DP_MASTERBOOK_v2.3_MyVision_Daniel_Pohl.md',
    url: '/assets/aistudio/DP_MASTERBOOK_v2.3_MyVision_Daniel_Pohl.md',
    format: 'MD',
    previewKind: 'markdown',
    timestampIso: '2026-12-14T18:23:25Z',
    timestampSourceDe: 'Upload & Bereinigung 14.12.2026 18:23:25 UTC',
    sizeBytes: 187376,
    detailLabelDe: 'Markdown (.md) · 27 Kapitel & 133 Rohkonzepte',
    summaryDe:
      'Vollständige textliche Masterbook-Quelle im Markdown-Format (ohne Kontakt-E-Mail-Adressen) mit allen 27 Kapiteln, 9 Quell-PDFs, Index C und 133 Rohkonzepten.',
    source: 'uploaded-archive',
  },
  {
    id: 'doc-10-praeambel-vorschaltseite',
    orderCode: 'DOC 10',
    titleDe: 'Präambel-Vorschaltseite — Himmlische Familie (DE / EN)',
    titleEn: 'Preamble Cover Sheet — Heavenly Family (DE / EN)',
    filename: 'Praeambel_Vorschaltseite_Himmlische_Familie_DE_EN.pdf',
    url: '/assets/aistudio/Praeambel_Vorschaltseite_Himmlische_Familie_DE_EN.pdf',
    format: 'PDF',
    previewKind: 'pdf',
    timestampIso: '2026-12-14T18:38:10Z',
    timestampSourceDe: 'Erstellt 14.12.2026 18:38:10 UTC',
    sizeBytes: 72497,
    pages: 1,
    detailLabelDe: '1 Seite · Zweisprachige Vorschaltseite',
    summaryDe:
      'Eigenständige zweisprachige Vorschaltseite (Präambel) mit Wertebekenntnis, den fünf verbindenden Grundwerten und unverbindlichem Friedenshinweis.',
    source: 'uploaded-archive',
  },
  {
    id: 'doc-11-gesamtbuendelung-mit-praeambel',
    orderCode: 'DOC 11',
    titleDe: 'Gesamtbündelung All-in-One inkl. Präambel-Vorschaltseite',
    titleEn: 'All-in-One Combined Edition incl. Preamble Cover Sheet',
    filename: 'Gesamtbuendelung_All_In_One_mit_Praeambel.pdf',
    url: '/assets/aistudio/Gesamtbuendelung_All_In_One_mit_Praeambel.pdf',
    format: 'PDF',
    previewKind: 'pdf',
    timestampIso: '2026-12-14T18:38:19Z',
    timestampSourceDe: 'Erstellt 14.12.2026 18:38:19 UTC',
    sizeBytes: 1449240,
    pages: 51,
    detailLabelDe: '51 Seiten · Präambel + Gesamtband',
    summaryDe:
      'Aktuelle 51-seitige Gesamtbündelung: Seite 1 trägt die zweisprachige Präambel „Himmlische Familie / Heavenly Family“, gefolgt von allen 50 Seiten der Gesamtkompendien.',
    source: 'uploaded-archive',
    originalPdfId: 'gesamtbuendelung-all-in-one',
  },
];

export function detectFileFormat(filename: string, mimeType = ''): {
  format: DocumentFileFormat;
  previewKind: DocumentPreviewKind;
} {
  const lower = filename.trim().toLowerCase();
  const mime = mimeType.trim().toLowerCase();

  if (lower.endsWith('.pdf') || mime === 'application/pdf') {
    return { format: 'PDF', previewKind: 'pdf' };
  }
  if (lower.endsWith('.md') || lower.endsWith('.markdown') || mime === 'text/markdown') {
    return { format: 'MD', previewKind: 'markdown' };
  }
  if (lower.endsWith('.txt') || lower.endsWith('.log') || mime === 'text/plain') {
    return { format: 'TXT', previewKind: 'text' };
  }
  if (lower.endsWith('.json') || mime === 'application/json') {
    return { format: 'JSON', previewKind: 'text' };
  }
  if (lower.endsWith('.csv') || mime === 'text/csv') {
    return { format: 'CSV', previewKind: 'text' };
  }
  if (lower.endsWith('.html') || lower.endsWith('.htm') || mime === 'text/html') {
    return { format: 'HTML', previewKind: 'text' };
  }
  if (
    /\.(png|jpe?g|webp|gif|svg|bmp|avif)$/.test(lower) ||
    mime.startsWith('image/')
  ) {
    return { format: 'IMAGE', previewKind: 'image' };
  }
  if (lower.endsWith('.glb') || lower.endsWith('.gltf')) {
    return { format: 'GLB', previewKind: 'other' };
  }
  return { format: 'OTHER', previewKind: 'other' };
}

export function sortDocumentsChronologically(
  docs: ChronologicalDocumentItem[],
  order: ChronologicalSortOrder = 'asc',
): ChronologicalDocumentItem[] {
  const factor = order === 'asc' ? 1 : -1;
  return [...docs].sort((a, b) => {
    const timeA = Date.parse(a.timestampIso);
    const timeB = Date.parse(b.timestampIso);
    if (Number.isFinite(timeA) && Number.isFinite(timeB) && timeA !== timeB) {
      return (timeA - timeB) * factor;
    }
    return a.id.localeCompare(b.id) * factor;
  });
}

export function filterChronologicalDocuments(
  docs: ChronologicalDocumentItem[],
  query: string,
  formatFilter: 'ALL' | DocumentFileFormat | 'LOCAL',
): ChronologicalDocumentItem[] {
  const q = query.trim().toLocaleLowerCase('de-DE');
  return docs.filter((doc) => {
    if (formatFilter === 'LOCAL' && doc.source !== 'local-session') {
      return false;
    }
    if (formatFilter !== 'ALL' && formatFilter !== 'LOCAL' && doc.format !== formatFilter) {
      return false;
    }
    if (!q) return true;
    const hay = `${doc.orderCode} ${doc.titleDe} ${doc.titleEn} ${doc.filename} ${doc.format} ${doc.timestampIso} ${doc.summaryDe}`.toLocaleLowerCase('de-DE');
    return hay.includes(q);
  });
}

export function formatChronologicalTimestamp(isoString: string): {
  dateLabel: string;
  timeLabel: string;
  fullLabel: string;
} {
  const ms = Date.parse(isoString);
  if (!Number.isFinite(ms)) {
    return { dateLabel: isoString, timeLabel: '', fullLabel: isoString };
  }
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  const dateLabel = `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
  const timeLabel = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC`;
  return {
    dateLabel,
    timeLabel,
    fullLabel: `${dateLabel} · ${timeLabel}`,
  };
}

export function findChronologicalDocIdByOriginalPdfId(originalPdfId: string): string | null {
  const match = CHRONOLOGICAL_UPLOADED_DOCUMENTS.find(
    (d) => d.originalPdfId === originalPdfId,
  );
  return match ? match.id : null;
}
