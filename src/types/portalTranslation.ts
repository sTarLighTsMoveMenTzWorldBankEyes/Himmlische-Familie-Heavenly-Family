export type BannerFlowSpeed = 'slow' | 'harmonic' | 'flowing';

export interface OfficialLanguageEntry {
  id: string;
  letter: string;
  nameDe: string;
  autonym: string;
  scriptType: 'latin' | 'non-latin';
  direction: 'ltr' | 'rtl';
  regions: string;
  seeAlsoId?: string;
}

export interface TranslatedCoreValue {
  id: string;
  title: string;
  body: string;
  transcription?: string;
}

export interface PortalTranslationPack {
  languageId: string;
  languageNameDe: string;
  nativeLanguageName: string;
  scriptName: string;
  direction: 'ltr' | 'rtl';
  isNonLatin: boolean;
  bannerDedication: string;
  bannerTranscription: string;
  brandTitle: string;
  navValues: string;
  navCompendiums: string;
  navPipeline: string;
  headerActionLabel: string;
  languageButtonLabel: string;
  peaceButtonTitle: string;
  peaceButtonSubtitle: string;
  cameraSanctuary: string;
  cameraBanner: string;
  cameraWings: string;
  cameraZeroPoints: string;
  cameraHalo: string;
  pauseLabel: string;
  resumeLabel: string;
  flowSlowLabel: string;
  flowHarmonicLabel: string;
  flowFlowingLabel: string;
  modalSubtitle: string;
  tabValues: string;
  tabCompendiums: string;
  tabPipeline: string;
  foundationHeading: string;
  foundationLead: string;
  foundationInclusivity: string;
  coreValues: TranslatedCoreValue[];
  dedicationHeading: string;
  dedicationSubline: string;
  dedicationText: string;
  dedicationTranscription: string;
  nonBindingTitle: string;
  nonBindingBody: string;
  preambleKicker: string;
  authorFraming: string;
  pipelineHeading: string;
  pipelineIntro: string;
  transcriptionNote: string;
  pipButtonLabel?: string;
  hideControlsLabel?: string;
  showControlsLabel?: string;
}
