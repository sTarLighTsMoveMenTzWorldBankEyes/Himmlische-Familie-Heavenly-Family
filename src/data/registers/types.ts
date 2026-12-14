import originalPdfsRaw from './originalPdfs.json';
import atlasArchitectureRaw from './atlasArchitecture.json';
import earthZeroPointsRaw from './earthZeroPoints.json';
import focusCountriesRaw from './focusCountries.json';
import germanStatesRaw from './germanStates.json';
import oversightBodiesRaw from './oversightBodies.json';
import governmentsRegistryRaw from './governmentsRegistry.json';
import statesMasterRaw from './statesMaster.json';
import bordersMatrixRaw from './bordersMatrix.json';
import dpMasterbookRaw from './dpMasterbook.json';

export interface OriginalPdfRecord {
  id: string;
  order: number;
  code: string;
  titleDe: string;
  titleEn: string;
  date: string;
  timestamp: string;
  pages: number;
  sizeBytes: number;
  filename: string;
  url: string;
  category: 'masterbook' | 'atlas' | 'governance' | 'geodesy';
  categoryLabelDe: string;
  previewable?: boolean;
  summaryDe: string;
  summaryEn: string;
  sections: string[];
}

export interface AtlasPillar {
  id: string;
  roman: string;
  title: string;
  description: string;
  metric: string;
}

export interface InternationalNetwork {
  name: string;
  status: string;
  url: string;
}

export interface AtlasArchitectureData {
  edition: string;
  pillars: AtlasPillar[];
  planetEarth: {
    name: string;
    population2024: string;
    surfaceAreaKm2: string;
    landAreaWithoutAntarcticaKm2: string;
    densityTotal: string;
    densityWithoutAntarctica: string;
  };
  obergremiumPrinciple: {
    title: string;
    body: string;
  };
  germanFourPillars: {
    title: string;
    pillars: Array<{ step: string; label: string; detail: string }>;
  };
  internationalNetworks: InternationalNetwork[];
  governmentsLegend: string[];
  bordersLegend: string[];
}

export interface EarthZeroPointCategory {
  id: string;
  number: number;
  title: string;
  count: number;
}

export interface EarthZeroPoint {
  id: number;
  categoryId: string;
  categoryLabel: string;
  name: string;
  locationOrCode: string;
  description: string;
}

export interface EarthZeroPointsData {
  subtitle: string;
  stand: string;
  intro: string;
  completenessNote: string;
  categories: EarthZeroPointCategory[];
  points: EarthZeroPoint[];
}

export interface FocusOversightBody {
  name: string;
  url: string;
  httpStatus: string;
  chair: string;
  mandate: string;
}

export interface FocusCountryDossier {
  rank: number;
  country: string;
  iso: string;
  masterbookId: number;
  verifiedAt: string;
  government: string;
  capitalAndStats: string;
  zeroPoints: string;
  borders: string;
  oversightBodies: FocusOversightBody[];
  partnerPortals: string[];
  devApis: string[];
}

export interface GermanFederalStateRecord {
  index: number;
  bundesland: string;
  oversightBodies: string;
  supervisedService: string;
  portalDomain: string;
  portalUrl: string;
}

export interface OversightBodyRecord {
  id: number;
  category: string;
  categoryRaw: string;
  name: string;
  countryRegion: string;
  mandate: string;
}

export interface GovernmentRegistryRecord {
  id: number;
  state: string;
  status: string;
  government: string;
  inOfficeSince: string;
  citationRef: string;
  citationUrl: string;
  capital: string;
  population2024: string;
  areaKm2: string;
  iso3: string;
  iso2: string;
  tld: string;
  placementAndBorders: string;
  oversightAndParliament: string;
  devApiAndPartners: string;
  officialPortal: string;
}

export interface StateMasterRecord {
  nr: string;
  state: string;
  longName: string;
  capital: string;
  population2024: string;
  areaKm2: string;
  densityPerKm2: string;
  iso3: string;
  iso2: string;
  tld: string;
  englishName: string;
  nativeName: string;
}

export interface BorderMatrixRecord {
  index: number;
  state: string;
  countRecognized: number;
  countTotal: number;
  neighborsAndNotes: string;
}

export interface MasterbookSourceDoc {
  id: string;
  source: string;
  expected: string;
  available: string;
  status: string;
}

export interface MasterbookChapter {
  number: number;
  code: string;
  title: string;
  shortName: string;
  stats: string;
  wordCount: number;
  content: string;
}

export interface MasterbookIndexCItem {
  number: number;
  concept: string;
  chapter: string;
  startPage: string;
  approxPages: string;
  words: string;
}

export interface MasterbookCrossRefOutgoing {
  from: string;
  references: string[];
}

export interface MasterbookCrossRefIncoming {
  concept: string;
  referencedBy: string[];
}

export interface MasterbookRawConcept {
  id: string;
  filename: string;
  fileType: 'pdf' | 'txt' | 'md' | 'html' | string;
  approxPages: string;
  words: string;
  startPage: string;
}

export interface MasterbookCorpusRecord {
  name: string;
  docId: string;
  expected: string;
  available: string;
  approxPages: string;
  words: string;
}

export interface MasterbookRotaVaticanArea {
  code: string;
  area: string;
  documents: number;
  words: string;
  approxPages: string;
  archives: number;
}

export interface DpMasterbookData {
  meta: {
    documentId: string;
    version: string;
    author: string;
    visionLabel: string;
    checkUpRef: string;
    created: string;
    license: string;
    creationSupport: string;
    foreword: string;
    downloadUrl: string;
    downloadFilename: string;
  };
  nineSourceDocs: MasterbookSourceDoc[];
  chapters: MasterbookChapter[];
  indexC: MasterbookIndexCItem[];
  crossReferences: {
    outgoing: MasterbookCrossRefOutgoing[];
    incoming: MasterbookCrossRefIncoming[];
  };
  sources: {
    primarySource: string;
    secondarySource: string;
    archives: Array<{ name: string; path: string }>;
    methodology: string[];
  };
  rawConcepts: MasterbookRawConcept[];
  corpora: MasterbookCorpusRecord[];
  rotaVatican: MasterbookRotaVaticanArea[];
}

export const ORIGINAL_PDFS = originalPdfsRaw as OriginalPdfRecord[];
export const ATLAS_ARCHITECTURE = atlasArchitectureRaw as AtlasArchitectureData;
export const EARTH_ZERO_POINTS = earthZeroPointsRaw as EarthZeroPointsData;
export const FOCUS_COUNTRIES = focusCountriesRaw as FocusCountryDossier[];
export const GERMAN_STATES = germanStatesRaw as GermanFederalStateRecord[];
export const OVERSIGHT_BODIES = oversightBodiesRaw as OversightBodyRecord[];
export const GOVERNMENTS_REGISTRY = governmentsRegistryRaw as GovernmentRegistryRecord[];
export const STATES_MASTER = statesMasterRaw as StateMasterRecord[];
export const BORDERS_MATRIX = bordersMatrixRaw as BorderMatrixRecord[];
export const DP_MASTERBOOK = dpMasterbookRaw as DpMasterbookData;
