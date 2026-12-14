import {
  COMPENDIUM_CATALOG,
  CORE_VALUES,
  CompendiumCategory,
  CompendiumDocument,
  DEDICATION_SHORT,
  LanguageMode,
  NON_BINDING_NOTICE,
  SHARED_FOUNDATION_DE,
  SHARED_FOUNDATION_EN,
} from '../data/valuesAndCompendiums';

export interface Vector3Like {
  x: number;
  y: number;
  z: number;
}

export interface NormalizationTransform {
  offset: Vector3Like;
  scale: number;
}

export interface PdfSectionBlock {
  heading: string;
  paragraphs: string[];
}

export interface PdfDocumentModel {
  filename: string;
  headerSubtitle: string;
  title: string;
  subtitle: string;
  disclaimerHeading: string;
  disclaimerDe: string;
  disclaimerEn: string;
  sections: PdfSectionBlock[];
  dedicationDe: string;
  dedicationEn: string;
}

/**
 * Filters compendiums by category and case-insensitive bilingual keyword query.
 */
export function filterCompendiums(
  items: readonly CompendiumDocument[],
  query: string,
  category: CompendiumCategory,
): CompendiumDocument[] {
  const normalizedQuery = query.trim().toLowerCase();

  return items.filter((item) => {
    if (category !== 'all' && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      item.code,
      item.titleDe,
      item.titleEn,
      item.subtitleDe,
      item.subtitleEn,
      item.summaryDe,
      item.summaryEn,
      item.categoryLabelDe,
      item.categoryLabelEn,
      ...item.chapters.flatMap((c) => [c.titleDe, c.titleEn, c.noteDe, c.noteEn]),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

/**
 * Returns formatted clipboard text for the short dedication edition.
 */
export function formatDedicationClipboardText(mode: LanguageMode): string {
  if (mode === 'de') {
    return DEDICATION_SHORT.de;
  }
  if (mode === 'en') {
    return DEDICATION_SHORT.en;
  }
  return `Deutsch:\n${DEDICATION_SHORT.de}\n\nEnglish:\n${DEDICATION_SHORT.en}`;
}

/**
 * Mirrors the Open3D centering and uniform height normalization math in TypeScript
 * so uploaded custom .glb models are automatically centered at (0, 0, 0) and scaled.
 */
export function computeNormalizationTransform(
  boundsMin: Vector3Like,
  boundsMax: Vector3Like,
  targetHeight = 2.6,
): NormalizationTransform {
  const sizeX = Math.max(0, boundsMax.x - boundsMin.x);
  const sizeY = Math.max(0, boundsMax.y - boundsMin.y);
  const sizeZ = Math.max(0, boundsMax.z - boundsMin.z);
  const maxDim = Math.max(sizeX, sizeY, sizeZ);

  const centerX = (boundsMin.x + boundsMax.x) * 0.5;
  const centerY = (boundsMin.y + boundsMax.y) * 0.5;
  const centerZ = (boundsMin.z + boundsMax.z) * 0.5;

  const scale = maxDim > 1e-6 ? targetHeight / maxDim : 1;

  return {
    offset: {
      x: -centerX * scale,
      y: -centerY * scale,
      z: -centerZ * scale,
    },
    scale,
  };
}

/**
 * Builds the structured bilingual document data for a single non-binding compendium PDF.
 */
export function buildCompendiumPdfModel(doc: CompendiumDocument): PdfDocumentModel {
  return {
    filename: doc.filename,
    headerSubtitle: `HIMMLISCHE FAMILIE  |  UNVERBINDLICHE ORIENTIERUNGSSAMMLUNG (${doc.code.toUpperCase()})`,
    title: doc.titleDe,
    subtitle: `${doc.subtitleDe}  /  ${doc.subtitleEn}`,
    disclaimerHeading: `${NON_BINDING_NOTICE.titleDe} / ${NON_BINDING_NOTICE.titleEn}`,
    disclaimerDe: NON_BINDING_NOTICE.bodyDe,
    disclaimerEn: NON_BINDING_NOTICE.bodyEn,
    sections: [
      {
        heading: '1. Einordnung & Persönliche Intention (DE / EN)',
        paragraphs: [
          `Deutsch: ${doc.summaryDe}`,
          `Persönliche Botschaft: ${doc.personalNoteDe}`,
          `English: ${doc.summaryEn}`,
          `Personal Intention: ${doc.personalNoteEn}`,
        ],
      },
      {
        heading: '2. Inhalte & Struktur dieses Kompendiums',
        paragraphs: doc.chapters.map(
          (ch) =>
            `${ch.number}. ${ch.titleDe} (${ch.titleEn}) — ${ch.noteDe} / ${ch.noteEn}`,
        ),
      },
      {
        heading: `3. ${SHARED_FOUNDATION_DE.heading}`,
        paragraphs: [
          SHARED_FOUNDATION_DE.lead,
          SHARED_FOUNDATION_DE.inclusivity,
          ...CORE_VALUES.map((v) => `• ${v.deTitle} – ${v.deBody}`),
        ],
      },
      {
        heading: `4. ${SHARED_FOUNDATION_EN.heading}`,
        paragraphs: [
          SHARED_FOUNDATION_EN.lead,
          SHARED_FOUNDATION_EN.inclusivity,
          ...CORE_VALUES.map((v) => `• ${v.enTitle} – ${v.enBody}`),
        ],
      },
    ],
    dedicationDe: DEDICATION_SHORT.de,
    dedicationEn: DEDICATION_SHORT.en,
  };
}

/**
 * Builds the structured bilingual document data for the unified 7-compendium overview PDF.
 */
export function buildCombinedAtlasPdfModel(
  docs: readonly CompendiumDocument[] = COMPENDIUM_CATALOG,
): PdfDocumentModel {
  return {
    filename: 'Himmlische_Familie_Gesamtkompendium_Alle_7_PDF_Unverbindlich.pdf',
    headerSubtitle: 'HIMMLISCHE FAMILIE  |  GESAMTKOMPENDIUM ALLER 7 SCHRIFTEN (UNVERBINDLICH)',
    title: 'Frieden & Himmlische Familie – Unverbindliches Gesamtkompendium',
    subtitle:
      'Zweisprachiges Wertebekenntnis (DE/EN) & unverbindliche Zusammenführung aller sieben PDF-Kompendien',
    disclaimerHeading: `${NON_BINDING_NOTICE.titleDe} / ${NON_BINDING_NOTICE.titleEn}`,
    disclaimerDe: NON_BINDING_NOTICE.bodyDe,
    disclaimerEn: NON_BINDING_NOTICE.bodyEn,
    sections: [
      {
        heading: `1. ${SHARED_FOUNDATION_DE.heading}`,
        paragraphs: [
          SHARED_FOUNDATION_DE.lead,
          SHARED_FOUNDATION_DE.inclusivity,
          ...CORE_VALUES.map((v) => `• ${v.deTitle} – ${v.deBody}`),
        ],
      },
      {
        heading: `2. ${SHARED_FOUNDATION_EN.heading}`,
        paragraphs: [
          SHARED_FOUNDATION_EN.lead,
          SHARED_FOUNDATION_EN.inclusivity,
          ...CORE_VALUES.map((v) => `• ${v.enTitle} – ${v.enBody}`),
        ],
      },
      {
        heading: '3. Zusammenführung der sieben unverbindlichen PDF-Kompendien',
        paragraphs: docs.map(
          (item) =>
            `${item.code} – ${item.titleDe} (${item.categoryLabelDe}): ${item.summaryDe} [${item.summaryEn}]`,
        ),
      },
    ],
    dedicationDe: DEDICATION_SHORT.de,
    dedicationEn: DEDICATION_SHORT.en,
  };
}
