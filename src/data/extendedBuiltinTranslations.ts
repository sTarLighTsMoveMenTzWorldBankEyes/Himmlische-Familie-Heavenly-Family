import type { OfficialLanguageEntry, PortalTranslationPack } from '../types/portalTranslation';

/**
 * Additional cultural, regional, and historical heritage language traditions
 * explicitly requested alongside the complete 237 official world languages (A–Z).
 */
export const HERITAGE_AND_CULTURAL_LANGUAGES: OfficialLanguageEntry[] = [
  {
    id: 'schweizerdeutsch',
    letter: 'S',
    nameDe: 'Schweizerdeutsch (Schweiz)',
    autonym: 'Schwyzerdütsch',
    scriptType: 'latin',
    direction: 'ltr',
    regions: 'Schweiz (Alemannische Sprachkultur der Deutschschweiz)',
  },
  {
    id: 'tao-klassisch',
    letter: 'T',
    nameDe: 'TAO · Daoistische Klassik (Asiatisch)',
    autonym: '道 · 文言文 (Dào)',
    scriptType: 'non-latin',
    direction: 'ltr',
    regions: 'Ostasiatische Dao-Weisheitstradition · Klassisches Chinesisch mit Pinyin-Transkription',
  },
  {
    id: 'germanisch',
    letter: 'G',
    nameDe: 'Germanisch (Altgermanisch)',
    autonym: 'Þiudisk / Altgermanisch',
    scriptType: 'latin',
    direction: 'ltr',
    regions: 'Kontinental- & Westgermanische Sprach- und Kulturtradition',
  },
  {
    id: 'nordisch',
    letter: 'N',
    nameDe: 'Nordisch (Altnordisch)',
    autonym: 'Norrœnt mál',
    scriptType: 'latin',
    direction: 'ltr',
    regions: 'Nordeuropa & Skandinavische Sprachkultur (Altnordisch / Nordisch)',
  },
  {
    id: 'keltisch',
    letter: 'K',
    nameDe: 'Keltisch (Keltische Tradition)',
    autonym: 'Ceilteach · Sean-Ghaeilge',
    scriptType: 'latin',
    direction: 'ltr',
    regions: 'Irland, Schottland, Wales, Bretagne, Isle of Man, Cornwall (Keltischer Kulturraum)',
  },
];

interface CompactPackSeed {
  languageId: string;
  languageNameDe: string;
  nativeLanguageName: string;
  scriptName: string;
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
  coreValues: PortalTranslationPack['coreValues'];
  dedicationHeading: string;
  dedicationSubline: string;
  nonBindingTitle: string;
  nonBindingBody: string;
  preambleKicker: string;
  authorFraming: string;
  pipelineHeading: string;
  pipelineIntro: string;
  transcriptionNote: string;
  pipButtonLabel: string;
  hideControlsLabel: string;
  showControlsLabel: string;
}

function buildPack(seed: CompactPackSeed): PortalTranslationPack {
  return {
    ...seed,
    direction: 'ltr',
    dedicationText: seed.bannerDedication,
    dedicationTranscription: seed.bannerTranscription,
  };
}

/**
 * Curated instant built-in translations & transcriptions for every language and heritage
 * edition requested by the user: Latin, Italian, Swiss German, Portuguese, Irish, Swedish,
 * Finnish, Danish, Chinese (Asian), TAO (Classical Daoist), Germanic, Nordic, and Celtic.
 */
export const EXTENDED_BUILTIN_TRANSLATION_PACKS: Record<string, PortalTranslationPack> = {
  latein: buildPack({
    languageId: 'latein',
    languageNameDe: 'Latein',
    nativeLanguageName: 'Lingua Latina',
    scriptName: 'Lateinisch',
    isNonLatin: false,
    bannerDedication:
      'Cum summa reverentia et cordiali coniunctione erga omnes religiones, confessiones et communitates fidei – uniti tamquam una Familia Caelestis in Pace, Libertate, Venia, Caritate proximi, Spe et Fiducia.',
    bannerTranscription:
      'In profound respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
    brandTitle: 'Familia Caelestis',
    navValues: 'Charta Virtutum',
    navCompendiums: 'Compendia PDF',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDF',
    languageButtonLabel: 'Latina',
    peaceButtonTitle: 'Pax et Familia Caelestis',
    peaceButtonSubtitle: 'Virtutes, DP Masterbook & VIII Compendia PDF',
    cameraSanctuary: 'Prospectus',
    cameraBanner: 'Vexillum Vivum',
    cameraWings: 'Alae',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Nimbus',
    pauseLabel: 'Quies',
    resumeLabel: 'Perge',
    flowSlowLabel: 'Lenis',
    flowHarmonicLabel: 'Harmonicus',
    flowFlowingLabel: 'Fluens',
    modalSubtitle: 'Familia Caelestis · Compendium scientiae et pacis non obligatorium',
    tabValues: 'Charta Virtutum & Dedicatio',
    tabCompendiums: 'Compendia PDF & Registra',
    tabPipeline: 'Angelus 3D & Open3D',
    foundationHeading: 'Fundamentum Commune & Declaratio Virtutum',
    foundationLead:
      'Hoc compendium universam humanitatem agnoscit tamquam unam communitatem inseparabiliter coniunctam – mutua reverentia, inviolabili dignitate et visione pacificae Familiae Caelestis sustentatam.',
    foundationInclusivity:
      'Sine discrimine originis, culturae, confessionis aut religionis omnibus communitatibus fidei et singulis hominibus summa reverentia, sincera humilitate et cordiali aestimatione occurrimus.',
    coreValues: [
      { id: 'peace', title: 'Pax', body: 'Intellectus vivus, reconciliatio et absentia violentiae inter omnes populos, nationes et communitates.' },
      { id: 'freedom', title: 'Libertas', body: 'Inviolabilis dignitas, libertas conscientiae et sui ipsius determinatio uniuscuiusque hominis.' },
      { id: 'forgiveness', title: 'Venia', body: 'Vis sanans ad divisionem superandam et novum commune initium aperiendum.' },
      { id: 'neighborly-love', title: 'Caritas Proximi', body: 'Cura activa, solidarietas et misericordia erga proximum.' },
      { id: 'hope-confidence', title: 'Spes & Fiducia', body: 'Commune consilium futurum in fiducia mundi iusti, pacifici et habitabilis omnibus.' },
    ],
    dedicationHeading: 'Dedicatio Universalis',
    dedicationSubline: 'Familia Caelestis · Pax, Libertas, Venia, Caritas, Spes et Fiducia',
    nonBindingTitle: 'Nota de natura non obligatoria',
    nonBindingBody:
      'Omnia compendia PDF, tabulae geodeticae et registra hic collecta meram documentationem non obligatoriam et concordiam inter homines promovent.',
    preambleKicker: 'Praeambulum · My Vision Wish for the Global Worlds',
    authorFraming: 'Editio litteraria non obligatoria · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Angelus Caelestis 3D & Open3D',
    pipelineIntro:
      'Importa exemplar proprium .glb vel utere figura lucis 3D cum vexillo circulari vivo.',
    transcriptionNote: 'Versio classica Latina · Fundamentum commune omnium gentium.',
    pipButtonLabel: 'Imago in Imagine',
    hideControlsLabel: 'Visus abscondere',
    showControlsLabel: 'Visus 3D ostendere',
  }),

  italienisch: buildPack({
    languageId: 'italienisch',
    languageNameDe: 'Italienisch',
    nativeLanguageName: 'Italiano',
    scriptName: 'Lateinisch',
    isNonLatin: false,
    bannerDedication:
      'Con profondo rispetto e sincera vicinanza verso tutte le religioni, confessioni e comunità di fede – uniti come una sola Famiglia Celeste nella Pace, Libertà, Perdono, Amore per il prossimo, Speranza e Fiducia.',
    bannerTranscription:
      'In profound respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
    brandTitle: 'Famiglia Celeste',
    navValues: 'Carta dei Valori',
    navCompendiums: 'Compendi PDF',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDF',
    languageButtonLabel: 'Italiano',
    peaceButtonTitle: 'Pace & Famiglia Celeste',
    peaceButtonSubtitle: 'Valori, DP Masterbook & 8 Compendi PDF',
    cameraSanctuary: 'Panoramica',
    cameraBanner: 'Banner Live',
    cameraWings: 'Ali',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Nimbo',
    pauseLabel: 'Pausa',
    resumeLabel: 'Riprendi',
    flowSlowLabel: 'Dolce',
    flowHarmonicLabel: 'Armonico',
    flowFlowingLabel: 'Fluido',
    modalSubtitle: 'Famiglia Celeste · Raccolta non vincolante di pace e conoscenza',
    tabValues: 'Valori & Dedica',
    tabCompendiums: 'Compendi PDF & Registri',
    tabPipeline: 'Angelo 3D & Open3D',
    foundationHeading: 'Fondamento Comune & Dichiarazione dei Valori',
    foundationLead:
      'Questo compendio riconosce l’intera umanità come una comunità indissolubilmente unita, sostenuta dal rispetto reciproco, dalla dignità inviolabile e dalla visione di una pacifica Famiglia Celeste.',
    foundationInclusivity:
      'Indipendentemente da origine, cultura, confessione o religione, incontriamo ogni comunità di fede e ogni persona con il massimo rispetto, autentica umiltà e profonda stima.',
    coreValues: [
      { id: 'peace', title: 'Pace', body: 'Comprensione vissuta, riconciliazione e non violenza tra tutti i popoli, le nazioni e le comunità.' },
      { id: 'freedom', title: 'Libertà', body: 'Dignità inviolabile, libertà di coscienza e autodeterminazione di ogni essere umano.' },
      { id: 'forgiveness', title: 'Perdono', body: 'Forza risanatrice per superare le divisioni e aprire un nuovo inizio condiviso.' },
      { id: 'neighborly-love', title: 'Amore per il Prossimo', body: 'Cura attiva, solidarietà e compassione reciproca.' },
      { id: 'hope-confidence', title: 'Speranza & Fiducia', body: 'Sguardo comune verso il futuro nella fiducia di un mondo giusto, pacifico e vivibile per tutti.' },
    ],
    dedicationHeading: 'Dedica Universale',
    dedicationSubline: 'Famiglia Celeste · Pace, Libertà, Perdono, Amore, Speranza e Fiducia',
    nonBindingTitle: 'Nota sul carattere non vincolante',
    nonBindingBody:
      'Tutti i compendi PDF e i registri hanno scopo puramente informativo, documentario e di pace, senza carattere legale vincolante.',
    preambleKicker: 'Preambolo · My Vision Wish for the Global Worlds',
    authorFraming: 'Contributo libero e non vincolante · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Angelo Celeste 3D & Open3D',
    pipelineIntro:
      'Carica il tuo modello .glb locale o esplora l’Angelo di Luce con il banner circolare dal vivo.',
    transcriptionNote: 'Edizione completa in italiano con banner circolare sincronizzato.',
    pipButtonLabel: 'Picture-in-Picture',
    hideControlsLabel: 'Nascondi viste',
    showControlsLabel: 'Mostra viste 3D',
  }),

  schweizerdeutsch: buildPack({
    languageId: 'schweizerdeutsch',
    languageNameDe: 'Schweizerdeutsch (Schweiz)',
    nativeLanguageName: 'Schwyzerdütsch',
    scriptName: 'Lateinisch',
    isNonLatin: false,
    bannerDedication:
      'In tüüfem Respäkt und härzlicher Verbundeheit mit allne Religione, Konfessione und Glaubensgmeinschafte – vereint als ei Himmlischi Familie in Fride, Freiheit, Vergeh, Nöchschteliebi, Hoffnig und Zueversicht.',
    bannerTranscription:
      'In profound respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
    brandTitle: 'Himmlischi Familie',
    navValues: 'Wärtbekenntnis',
    navCompendiums: 'PDF-Kompendie',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDFs',
    languageButtonLabel: 'Schwyzerdütsch',
    peaceButtonTitle: 'Fride & Himmlischi Familie',
    peaceButtonSubtitle: 'Wärt, DP Masterbook & 8 PDF-Kompendie (Schwiiz)',
    cameraSanctuary: 'Gsamtaasicht',
    cameraBanner: 'Live-Banner',
    cameraWings: 'Flügel',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Nimbus',
    pauseLabel: 'Rueh',
    resumeLabel: 'Wytermache',
    flowSlowLabel: 'Sanft',
    flowHarmonicLabel: 'Harmonisch',
    flowFlowingLabel: 'Flüssend',
    modalSubtitle: 'Himmlischi Familie · Unverbindlichi Wüssens- und Frides-Sammlig',
    tabValues: 'Wärtbekenntnis & Widmig',
    tabCompendiums: 'PDF-Kompendie & Regischter',
    tabPipeline: '3D-Ängel & Open3D',
    foundationHeading: 'Gmeinsams Fundamänt & Wärtbekenntnis',
    foundationLead:
      'Das Kompendium verstaht di ganzi Mänschheit als ei untrennbar verbundeni Gmeinschaft – träit vo gägesiitiger Achtig, unantaschtbarer Würdi und de Vision vonere fridliche Himmlische Familie.',
    foundationInclusivity:
      'Unabhängig vo Härkunft, Kultur, Konfession oder Religion begägned mir allne Glaubensgmeinschafte und Mänsche mit höchschtem Respäkt, ufrichtiger Demuet und härzlicher Wärtschätzig.',
    coreValues: [
      { id: 'peace', title: 'Fride', body: 'Gläbti Verständigung, Versöhnig und Gwaltfreiheit zwüsche allne Völker, Natione und Gmeinschafte.' },
      { id: 'freedom', title: 'Freiheit', body: 'Unantaschtbari Würdi, Gwüssensfreiheit und Sälbschtbestimmig vo jedem einzelne Mänsch.' },
      { id: 'forgiveness', title: 'Vergeh', body: 'Heilendi Chraft zum Trännig überwinde und für en gmeinsame Neuaafang.' },
      { id: 'neighborly-love', title: 'Nöchschteliebi', body: 'Tätigi Fürsorg, Solidarität und Mitgfühl für enand.' },
      { id: 'hope-confidence', title: 'Hoffnig & Zueversicht', body: 'Gmeinsame Blick nach vorne im Vertraue uf e grächti, fridlichi und läbeswärti Zuekunft für alli.' },
    ],
    dedicationHeading: 'Widmig für alli Gmeinschafte',
    dedicationSubline: 'Schwyzerdütsch · Fride, Freiheit, Vergeh, Nöchschteliebi, Hoffnig & Zueversicht',
    nonBindingTitle: 'Hiwiis zur Unverbindlichkeit',
    nonBindingBody:
      'Alli PDF-Kompendie und Regischter dienet usschliesslich de unverbindliche Information, Dokumentation und Verständigung.',
    preambleKicker: 'Präambel · My Vision Wish for the Global Worlds',
    authorFraming: 'Unverbindliche Frides- und Wüssensbiitrag · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Himmlische 3D-Ängel & Open3D',
    pipelineIntro:
      'Lad dis eigene .glb-Modäll lokal ine oder entdeck de Liecht-Ängel mit em laufende Kreis-Banner.',
    transcriptionNote: 'Schwiizerdütschi Usgab · Harmonisch im 3D-Live-Banner.',
    pipButtonLabel: 'Bild-in-Bild',
    hideControlsLabel: 'Aasichte usblände',
    showControlsLabel: '3D-Aasichte iiblände',
  }),

  portugiesisch: buildPack({
    languageId: 'portugiesisch',
    languageNameDe: 'Portugiesisch',
    nativeLanguageName: 'Português',
    scriptName: 'Lateinisch',
    isNonLatin: false,
    bannerDedication:
      'Com profundo respeito e sincera solidariedade para com todas as religiões, denominações e comunidades de fé – unidos como uma só Família Celestial em Paz, Liberdade, Perdão, Amor ao próximo, Esperança e Confiança.',
    bannerTranscription:
      'In profound respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
    brandTitle: 'Família Celestial',
    navValues: 'Carta de Valores',
    navCompendiums: 'Compêndios PDF',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDFs',
    languageButtonLabel: 'Português',
    peaceButtonTitle: 'Paz & Família Celestial',
    peaceButtonSubtitle: 'Valores, DP Masterbook & 8 Compêndios PDF',
    cameraSanctuary: 'Vista Geral',
    cameraBanner: 'Faixa Live',
    cameraWings: 'Asas',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Auréola',
    pauseLabel: 'Pausa',
    resumeLabel: 'Retomar',
    flowSlowLabel: 'Suave',
    flowHarmonicLabel: 'Harmónico',
    flowFlowingLabel: 'Fluido',
    modalSubtitle: 'Família Celestial · Compêndio não vinculativo de paz e conhecimento',
    tabValues: 'Valores & Dedicatória',
    tabCompendiums: 'Compêndios PDF & Registos',
    tabPipeline: 'Anjo 3D & Open3D',
    foundationHeading: 'Fundamento Comum & Declaração de Valores',
    foundationLead:
      'Este compêndio reconhece toda a humanidade como uma comunidade inseparavelmente ligada, sustentada pelo respeito mútuo, pela dignidade inviolável e pela visão de uma Família Celestial pacífica.',
    foundationInclusivity:
      'Independentemente da origem, cultura, confissão ou religião, encontramos todas as comunidades de fé e cada ser humano com o maior respeito, humildade sincera e profundo apreço.',
    coreValues: [
      { id: 'peace', title: 'Paz', body: 'Compreensão vivida, reconciliação e não violência entre todos os povos, nações e comunidades.' },
      { id: 'freedom', title: 'Liberdade', body: 'Dignidade inviolável, liberdade de consciência e autodeterminação de cada ser humano.' },
      { id: 'forgiveness', title: 'Perdão', body: 'Força curadora para superar divisões e abrir um novo começo partilhado.' },
      { id: 'neighborly-love', title: 'Amor ao Próximo', body: 'Cuidado ativo, solidariedade e compaixão uns pelos outros.' },
      { id: 'hope-confidence', title: 'Esperança & Confiança', body: 'Olhar comum para o futuro, confiando num mundo justo, pacífico e digno para todos.' },
    ],
    dedicationHeading: 'Dedicatória Universal',
    dedicationSubline: 'Família Celestial · Paz, Liberdade, Perdão, Amor, Esperança e Confiança',
    nonBindingTitle: 'Nota de caráter não vinculativo',
    nonBindingBody:
      'Todos os compêndios PDF e registos servem exclusivamente para informação, documentação e diálogo pacífico, sem efeito jurídico vinculativo.',
    preambleKicker: 'Preâmbulo · My Vision Wish for the Global Worlds',
    authorFraming: 'Obra informativa não vinculativa · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Anjo Celestial 3D & Open3D',
    pipelineIntro:
      'Carregue o seu próprio modelo .glb local ou explore o Anjo de Luz com a faixa circular ao vivo.',
    transcriptionNote: 'Edição completa em português com faixa circular em direto.',
    pipButtonLabel: 'Imagem em Imagem',
    hideControlsLabel: 'Ocultar vistas',
    showControlsLabel: 'Mostrar vistas 3D',
  }),

  irisch: buildPack({
    languageId: 'irisch',
    languageNameDe: 'Irisch (Irland)',
    nativeLanguageName: 'Gaeilge',
    scriptName: 'Lateinisch (Irisch-Gälisch)',
    isNonLatin: false,
    bannerDedication:
      'Le meas domhain agus dlúthpháirtíocht ó chroí do gach reiligiún, aicme agus pobal creidimh – aontaithe mar aon Teaghlach Neamhaí i Síocháin, Saoirse, Maithiúnas, Grá don Chomharsa, Dóchas agus Muinín.',
    bannerTranscription:
      'In profound respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
    brandTitle: 'Teaghlach Neamhaí',
    navValues: 'Cairt Luachanna',
    navCompendiums: 'Coimriúcháin PDF',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDF',
    languageButtonLabel: 'Gaeilge (IE)',
    peaceButtonTitle: 'Síocháin & Teaghlach Neamhaí',
    peaceButtonSubtitle: 'Luachanna, DP Masterbook & 8 PDF (Éire)',
    cameraSanctuary: 'Forbhreathnú',
    cameraBanner: 'Meirge Beo',
    cameraWings: 'Sciatháin',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Luan',
    pauseLabel: 'Sos',
    resumeLabel: 'Lean ar aghaidh',
    flowSlowLabel: 'Mín',
    flowHarmonicLabel: 'Comhchuí',
    flowFlowingLabel: 'Sreabhach',
    modalSubtitle: 'Teaghlach Neamhaí · Bailiúchán neamhcheangailteach síochána agus eolais',
    tabValues: 'Luachanna & Tiomnú',
    tabCompendiums: 'Coimriúcháin PDF & Cláir',
    tabPipeline: 'Aingeal 3D & Open3D',
    foundationHeading: 'Fondúireacht Chomhchoiteann & Ráiteas Luachanna',
    foundationLead:
      'Aithníonn an coimriúchán seo an chine daonna ar fad mar aon phobal amháin ceangailte go do-scartha – á iompar ag comh-mheas, dínit dho-sháraithe agus fís de Theaghlach Neamhaí síochánta.',
    foundationInclusivity:
      'Beag beann ar bhunús, cultúr, creideamh nó dearcadh, buailimid le gach pobal creidimh agus gach duine leis an meas is airde, uirísleacht dhílis agus meas ó chroí.',
    coreValues: [
      { id: 'peace', title: 'Síocháin', body: 'Tuiscint bheo, athmhuintearas agus neamh-fhoréigean idir gach pobal agus náisiún.' },
      { id: 'freedom', title: 'Saoirse', body: 'Dínit dho-sháraithe, saoirse coinsiasa agus féinchinneadh gach duine.' },
      { id: 'forgiveness', title: 'Maithiúnas', body: 'Cumhacht leighis chun deighilt a shárú agus tús nua comhchoiteann a oscailt.' },
      { id: 'neighborly-love', title: 'Grá don Chomharsa', body: 'Cúram gníomhach, dlúthpháirtíocht agus comhbhá dá chéile.' },
      { id: 'hope-confidence', title: 'Dóchas & Muinín', body: 'Radharc comhchoiteann chun tosaigh le muinín i dtodhchaí chóir agus shíochánta do chách.' },
    ],
    dedicationHeading: 'Tiomnú Uilíoch (Gaeilge)',
    dedicationSubline: 'Teaghlach Neamhaí · Síocháin, Saoirse, Maithiúnas, Grá, Dóchas & Muinín',
    nonBindingTitle: 'Fógra Neamhcheangailteach',
    nonBindingBody:
      'Tá na coimriúcháin PDF agus na cláir uile ann ar mhaithe le heolas, doiciméadú agus síocháin amháin.',
    preambleKicker: 'Brollach · My Vision Wish for the Global Worlds',
    authorFraming: 'Eagrán faisnéise neamhcheangailteach · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Aingeal Neamhaí 3D & Open3D',
    pipelineIntro:
      'Lódáil do mhúnla .glb áitiúil nó féach ar an Aingeal Solais leis an meirge ciorclach beo.',
    transcriptionNote: 'Leagan iomlán Gaeilge (Éire) le meirge ciorclach beo.',
    pipButtonLabel: 'Pictiúr i bPictiúr',
    hideControlsLabel: 'Folaigh radhairc',
    showControlsLabel: 'Taispeáin radhairc 3D',
  }),

  schwedisch: buildPack({
    languageId: 'schwedisch',
    languageNameDe: 'Schwedisch',
    nativeLanguageName: 'Svenska',
    scriptName: 'Lateinisch',
    isNonLatin: false,
    bannerDedication:
      'I djup respekt och hjärtlig samhörighet med alla religioner, samfund och trosgemenskaper – förenade som en Himmelsk Familj i Fred, Frihet, Förlåtelse, Nästakärlek, Hopp och Tillförsikt.',
    bannerTranscription:
      'In profound respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
    brandTitle: 'Himmelsk Familj',
    navValues: 'Värdegrund',
    navCompendiums: 'PDF-Kompendier',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDF',
    languageButtonLabel: 'Svenska',
    peaceButtonTitle: 'Fred & Himmelsk Familj',
    peaceButtonSubtitle: 'Värden, DP Masterbook & 8 PDF-kompendier',
    cameraSanctuary: 'Helhetsvy',
    cameraBanner: 'Live-Banderoll',
    cameraWings: 'Vingar',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Gloria',
    pauseLabel: 'Paus',
    resumeLabel: 'Fortsätt',
    flowSlowLabel: 'Lugn',
    flowHarmonicLabel: 'Harmonisk',
    flowFlowingLabel: 'Flytande',
    modalSubtitle: 'Himmelsk Familj · Icke-bindande freds- och kunskapssamling',
    tabValues: 'Värdegrund & Dedikation',
    tabCompendiums: 'PDF-Kompendier & Register',
    tabPipeline: '3D-Ängel & Open3D',
    foundationHeading: 'Gemensam Grund & Värdeförklaring',
    foundationLead:
      'Detta kompendium ser hela mänskligheten som en oskiljaktigt förbunden gemenskap – buren av ömsesidig aktning, okränkbar värdighet och visionen om en fredlig Himmelsk Familj.',
    foundationInclusivity:
      'Oavsett ursprung, kultur, bekännelse eller religion möter vi alla trosgemenskaper och människor med högsta respekt, uppriktig ödmjukhet och varm uppskattning.',
    coreValues: [
      { id: 'peace', title: 'Fred', body: 'Levd förståelse, försoning och icke-våld mellan alla folk, nationer och gemenskaper.' },
      { id: 'freedom', title: 'Frihet', body: 'Okränkbar värdighet, samvetsfrihet och självbestämmande för varje människa.' },
      { id: 'forgiveness', title: 'Förlåtelse', body: 'En läkande kraft för att övervinna splittring och möjliggöra en ny gemensam början.' },
      { id: 'neighborly-love', title: 'Nästakärlek', body: 'Aktiv omsorg, solidaritet och medkänsla för varandra.' },
      { id: 'hope-confidence', title: 'Hopp & Tillförsikt', body: 'En gemensam blick framåt i tillit till en rättvis, fredlig och livsduglig framtid för alla.' },
    ],
    dedicationHeading: 'Universell Dedikation',
    dedicationSubline: 'Himmelsk Familj · Fred, Frihet, Förlåtelse, Nästakärlek, Hopp & Tillförsikt',
    nonBindingTitle: 'Icke-bindande information',
    nonBindingBody:
      'Alla PDF-kompendier och register är rent informativa, dokumentära och fredsfrämjande utan rättsligt bindande verkan.',
    preambleKicker: 'Preambel · My Vision Wish for the Global Worlds',
    authorFraming: 'Icke-bindande kunskaps- och fredsbidrag · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Himmelsk 3D-Ängel & Open3D',
    pipelineIntro:
      'Ladda en lokal .glb-modell eller utforska Ljusängeln med den levande cirkulära banderollen.',
    transcriptionNote: 'Fullständig svensk utgåva med harmoniskt roterande 3D-banderoll.',
    pipButtonLabel: 'Bild-i-Bild',
    hideControlsLabel: 'Dölj vyer',
    showControlsLabel: 'Visa 3D-vyer',
  }),

  finnisch: buildPack({
    languageId: 'finnisch',
    languageNameDe: 'Finnisch (Finnland)',
    nativeLanguageName: 'Suomi',
    scriptName: 'Lateinisch',
    isNonLatin: false,
    bannerDedication:
      'Syvässä kunnioituksessa ja sydämellisessä yhteydessä kaikkiin uskontoihin, kirkkokuntiin ja uskonnollisiin yhteisöihin – yhdistyneinä yhdeksi Taivaalliseksi Perheeksi Rauhassa, Vapaudessa, Anteeksiannossa, Lähimmäisenrakkaudessa, Toivossa ja Luottamuksessa.',
    bannerTranscription:
      'In profound respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
    brandTitle: 'Taivaallinen Perhe',
    navValues: 'Arvoperusta',
    navCompendiums: 'PDF-Kokoelmat',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDF',
    languageButtonLabel: 'Suomi (FI)',
    peaceButtonTitle: 'Rauha & Taivaallinen Perhe',
    peaceButtonSubtitle: 'Arvot, DP Masterbook & 8 PDF-kokoelmaa',
    cameraSanctuary: 'Yleisnäkymä',
    cameraBanner: 'Live-Nauha',
    cameraWings: 'Siivet',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Sädekehä',
    pauseLabel: 'Tauko',
    resumeLabel: 'Jatka',
    flowSlowLabel: 'Lempeä',
    flowHarmonicLabel: 'Harmoninen',
    flowFlowingLabel: 'Sujuva',
    modalSubtitle: 'Taivaallinen Perhe · Ei-sitova rauhan ja tiedon kokoelma',
    tabValues: 'Arvoperusta & Omistus',
    tabCompendiums: 'PDF-Kokoelmat & Rekisterit',
    tabPipeline: '3D-Enkeli & Open3D',
    foundationHeading: 'Yhteinen Perusta & Arvojulistus',
    foundationLead:
      'Tämä kokoelma tunnistaa koko ihmiskunnan erottamattomasti yhteen kuuluvaksi yhteisöksi, jota kannattelevat keskinäinen kunnioitus, loukkaamaton ihmisarvo ja näky rauhanomaisesta Taivaallisesta Perheestä.',
    foundationInclusivity:
      'Alkuperästä, kulttuurista, uskontokunnasta tai maailmankatsomuksesta riippumatta kohtaamme kaikki uskonyhteisöt ja ihmiset suurimmalla kunnioituksella, aidolla nöyryydellä ja lämpimällä arvostuksella.',
    coreValues: [
      { id: 'peace', title: 'Rauha', body: 'Eletty yhteisymmärrys, sovinto ja väkivallattomuus kaikkien kansojen ja yhteisöjen välillä.' },
      { id: 'freedom', title: 'Vapaus', body: 'Jokaisen ihmisen loukkaamaton arvo, omantunnonvapaus ja itsemääräämisoikeus.' },
      { id: 'forgiveness', title: 'Anteeksianto', body: 'Parantava voima erimielisyyksien ylittämiseen ja yhteiseen uuteen alkuun.' },
      { id: 'neighborly-love', title: 'Lähimmäisenrakkaus', body: 'Aktiivinen huolenpito, solidaarisuus ja myötätunto toisiamme kohtaan.' },
      { id: 'hope-confidence', title: 'Toivo & Luottamus', body: 'Yhteinen katse tulevaisuuteen luottaen oikeudenmukaiseen ja rauhalliseen maailmaan kaikille.' },
    ],
    dedicationHeading: 'Yhteinen Omistuskirjoitus',
    dedicationSubline: 'Taivaallinen Perhe · Rauha, Vapaus, Anteeksianto, Lähimmäisenrakkaus, Toivo & Luottamus',
    nonBindingTitle: 'Ei-sitova huomautus',
    nonBindingBody:
      'Kaikki PDF-kokoelmat ja rekisterit on tarkoitettu puhtaasti tiedonjakoon, dokumentointiin ja rauhanomaiseen vuoropuheluun.',
    preambleKicker: 'Johdanto · My Vision Wish for the Global Worlds',
    authorFraming: 'Ei-sitova tieto- ja rauhankokoelma · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Taivaallinen 3D-Enkeli & Open3D',
    pipelineIntro:
      'Tuo paikallinen .glb-malli tai tutki Valon Enkeliä pyörivän 3D-tekstinauhan kera.',
    transcriptionNote: 'Täydellinen suomenkielinen versio (Suomi).',
    pipButtonLabel: 'Kuva kuvassa',
    hideControlsLabel: 'Piilota näkymät',
    showControlsLabel: 'Näytä 3D-näkymät',
  }),

  daenisch: buildPack({
    languageId: 'daenisch',
    languageNameDe: 'Dänisch',
    nativeLanguageName: 'Dansk',
    scriptName: 'Lateinisch',
    isNonLatin: false,
    bannerDedication:
      'I dyb respekt og hjertelig samhørighed med alle religioner, trosretninger og trossamfund – forenet som én Himmelsk Familie i Fred, Frihed, Tilgivelse, Næstekærlighed, Håb og Tillid.',
    bannerTranscription:
      'In profound respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
    brandTitle: 'Himmelsk Familie',
    navValues: 'Værdigrundlag',
    navCompendiums: 'PDF-Kompendier',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDF',
    languageButtonLabel: 'Dansk',
    peaceButtonTitle: 'Fred & Himmelsk Familie',
    peaceButtonSubtitle: 'Værdier, DP Masterbook & 8 PDF-kompendier',
    cameraSanctuary: 'Helhedsvisning',
    cameraBanner: 'Live-Banner',
    cameraWings: 'Vinger',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Glorie',
    pauseLabel: 'Pause',
    resumeLabel: 'Fortsæt',
    flowSlowLabel: 'Blid',
    flowHarmonicLabel: 'Harmonisk',
    flowFlowingLabel: 'Flydende',
    modalSubtitle: 'Himmelsk Familie · Uforpligtende freds- og videnssamling',
    tabValues: 'Værdier & Dedikation',
    tabCompendiums: 'PDF-Kompendier & Registre',
    tabPipeline: '3D-Engel & Open3D',
    foundationHeading: 'Fælles Fundament & Værdierklæring',
    foundationLead:
      'Dette kompendium ser hele menneskeheden som ét uadskilleligt forbundet fællesskab – båret af gensidig agtelse, ukrænkelig værdighed og visionen om en fredelig Himmelsk Familie.',
    foundationInclusivity:
      'Uanset oprindelse, kultur, tro eller livssyn møder vi alle trossamfund og mennesker med den største respekt, oprigtig ydmyghed og varm værdsættelse.',
    coreValues: [
      { id: 'peace', title: 'Fred', body: 'Levet forståelse, forsoning og ikke-vold mellem alle folk, nationer og fællesskaber.' },
      { id: 'freedom', title: 'Frihed', body: 'Ukrænkelig værdighed, samvittighedsfrihed og selvbestemmelse for ethvert menneske.' },
      { id: 'forgiveness', title: 'Tilgivelse', body: 'En helende kraft til at overvinde splittelse og skabe en fælles ny begyndelse.' },
      { id: 'neighborly-love', title: 'Næstekærlighed', body: 'Aktiv omsorg, solidaritet og medfølelse for hinanden.' },
      { id: 'hope-confidence', title: 'Håb & Tillid', body: 'Et fælles blik mod fremtiden i tillid til en retfærdig, fredelig og levedygtig verden for alle.' },
    ],
    dedicationHeading: 'Universel Dedikation',
    dedicationSubline: 'Himmelsk Familie · Fred, Frihed, Tilgivelse, Næstekærlighed, Håb & Tillid',
    nonBindingTitle: 'Uforpligtende oplysning',
    nonBindingBody:
      'Alle PDF-kompendier og registre tjener udelukkende til uforpligtende oplysning, dokumentation og fredelig dialog.',
    preambleKicker: 'Præambel · My Vision Wish for the Global Worlds',
    authorFraming: 'Uforpligtende videns- og fredsbidrag · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Himmelsk 3D-Engel & Open3D',
    pipelineIntro:
      'Indlæs din egen lokale .glb-model eller udforsk Lysenglen med det cirkulerende 3D-banner.',
    transcriptionNote: 'Komplet dansk udgave med harmonisk cirkulerende 3D-banner.',
    pipButtonLabel: 'Billede-i-Billede',
    hideControlsLabel: 'Skjul visninger',
    showControlsLabel: 'Vis 3D-visninger',
  }),

  chinesisch: buildPack({
    languageId: 'chinesisch',
    languageNameDe: 'Chinesisch (Asiatisch)',
    nativeLanguageName: '中文 (普通话)',
    scriptName: 'Chinesisch (Hanzi) + Pinyin',
    isNonLatin: true,
    bannerDedication:
      '怀着对所有宗教、教派与信仰团体的深切敬意与诚挚情谊——在和平、自由、宽恕、仁爱、希望与信心中团结为一个天上的大家庭。',
    bannerTranscription:
      'Huáizhe duì suǒyǒu zōngjiào, jiàopài yǔ xìnyǎng tuántǐ de shēnqiè jìngyì yǔ chéngzhì qíngyì — zài hépíng, zìyóu, kuānshù, rén’ài, xīwàng yǔ xìnxīn zhōng tuánjié wéi yīgè Tiānshàng de Dàjiātíng.',
    brandTitle: '天上大家庭',
    navValues: '价值宪章',
    navCompendiums: 'PDF汇编',
    navPipeline: '3D与Open3D',
    headerActionLabel: '总典与8份PDF',
    languageButtonLabel: '中文 · Asien',
    peaceButtonTitle: '和平与天上大家庭',
    peaceButtonSubtitle: '核心价值 · DP Masterbook 与 8 份 PDF 汇编',
    cameraSanctuary: '全景视图',
    cameraBanner: '环形字幕',
    cameraWings: '光翼',
    cameraZeroPoints: '地球零点',
    cameraHalo: '光环',
    pauseLabel: '静谧',
    resumeLabel: '继续',
    flowSlowLabel: '轻缓',
    flowHarmonicLabel: '和谐',
    flowFlowingLabel: '流畅',
    modalSubtitle: '天上大家庭 · 非约束性和平与全球知识汇编',
    tabValues: '共同价值与献词',
    tabCompendiums: 'PDF汇编与名录',
    tabPipeline: '3D天使与Open3D',
    foundationHeading: '共同根基与价值宣言',
    foundationLead:
      '本汇编将全人类视为不可分割的命运共同体——建立在相互尊重、不可侵犯的尊严以及和平的天上大家庭愿景之上。',
    foundationInclusivity:
      '无论出身、文化、教派或宗教信仰，我们皆以最崇高的敬意、真诚的谦逊与由衷的珍视对待一切信仰团体与每一个人。',
    coreValues: [
      { id: 'peace', title: '和平', body: '各民族、各国与各群体之间切实践行的理解、和解与非暴力。', transcription: 'Hépíng' },
      { id: 'freedom', title: '自由', body: '每个人不可侵犯的尊严、良心自由与自主决定权。', transcription: 'Zìyóu' },
      { id: 'forgiveness', title: '宽恕', body: '弥合分歧、开启共同新篇章的疗愈力量。', transcription: 'Kuānshù' },
      { id: 'neighborly-love', title: '仁爱', body: '彼此之间积极的关怀、团结与慈悲同理。', transcription: 'Rén’ài' },
      { id: 'hope-confidence', title: '希望与信心', body: '面向未来的共同视野，信赖人人享有公正、和平与宜居的明天。', transcription: 'Xīwàng yǔ Xìnxīn' },
    ],
    dedicationHeading: '普世献词与拼音转写',
    dedicationSubline: '中文 · 汉字原文与拉丁拼音同步呈现',
    nonBindingTitle: '非约束性说明',
    nonBindingBody:
      '本门户所载全部PDF汇编与地理名录均仅供和平交流与知识参考，不具有法律约束力。',
    preambleKicker: '序言 · My Vision Wish for the Global Worlds',
    authorFraming: '非约束性知识与和平文献 · Daniel Pohl (DP Masterbook)',
    pipelineHeading: '天上光影天使 3D 与 Open3D',
    pipelineIntro:
      '可加载本地 .glb 模型，或直接观赏环绕动态字幕的3D光影天使。',
    transcriptionNote: '包含中文原文与标准拉丁拼音转写（Pinyin）。',
    pipButtonLabel: '画中画档案',
    hideControlsLabel: '隐藏视图',
    showControlsLabel: '显示3D视图',
  }),

  'tao-klassisch': buildPack({
    languageId: 'tao-klassisch',
    languageNameDe: 'TAO · Daoistische Klassik (Asiatisch)',
    nativeLanguageName: '道 · 文言文 (TAO)',
    scriptName: 'Klassisches Chinesisch (Dao) + Pinyin',
    isNonLatin: true,
    bannerDedication:
      '敬重天下萬教諸宗，謙和相待，合為天下一家；以平和、自在、寬宥、仁愛、明望與篤信同歸於道。',
    bannerTranscription:
      'Jìngzhòng tiānxià wànjiào zhūzōng, qiānhé xiāngdài, hé wéi tiānxià yījiā; yǐ pínghé, zìzài, kuānyòu, rén’ài, míngwàng yǔ dǔxìn tóng guī yú Dào.',
    brandTitle: '天下一家 · 道',
    navValues: '道之五德',
    navCompendiums: '典籍彙編',
    navPipeline: '三維與Open3D',
    headerActionLabel: '總典與八卷PDF',
    languageButtonLabel: 'TAO · 道',
    peaceButtonTitle: '平和與天下一家 (道)',
    peaceButtonSubtitle: '道之五德 · DP Masterbook 與八卷 PDF 典籍',
    cameraSanctuary: '全觀',
    cameraBanner: '環帶生息',
    cameraWings: '光翼',
    cameraZeroPoints: '地極零點',
    cameraHalo: '圓光',
    pauseLabel: '靜止',
    resumeLabel: '運行',
    flowSlowLabel: '徐行',
    flowHarmonicLabel: '和諧',
    flowFlowingLabel: '流暢',
    modalSubtitle: '天下一家 · 順道平和之非約束性知識彙編',
    tabValues: '道基與五德',
    tabCompendiums: '典籍與全球名錄',
    tabPipeline: '光影天使與Open3D',
    foundationHeading: '同根共本 · 道之五德宣言',
    foundationLead:
      '本彙編視天下蒼生為不可分割之一體，承互敬、尊嚴與和合之願，歸於寧靜平和之天上大家庭。',
    foundationInclusivity:
      '不論源流、風土、宗派或信仰，皆以至誠敬意、虛懷謙德與溫厚之心相待，萬流歸宗，和而不同。',
    coreValues: [
      { id: 'peace', title: '平和 (Pínghé)', body: '萬民萬邦之間無爭無暴，相知相和，靜水深流。', transcription: 'Pínghé — Harmonie & Frieden' },
      { id: 'freedom', title: '自在 (Zìzài)', body: '眾生本具不可侵犯之尊嚴、本心自主與清淨自在。', transcription: 'Zìzài — Würde & Freiheit' },
      { id: 'forgiveness', title: '寬宥 (Kuānyòu)', body: '以柔克剛、化解隔閡、重啟清朗新局之療癒德行。', transcription: 'Kuānyòu — Vergebung' },
      { id: 'neighborly-love', title: '仁愛 (Rén’ài)', body: '慈心濟物、休戚與共、潤物無聲之切實關懷。', transcription: 'Rén’ài — Nächstenliebe' },
      { id: 'hope-confidence', title: '明望與篤信 (Míngwàng yǔ Dǔxìn)', body: '心向清平之世，深信萬物共榮、天下可安。', transcription: 'Míngwàng yǔ Dǔxìn — Hoffnung & Zuversicht' },
    ],
    dedicationHeading: '道韻獻詞 · 漢文與拼音',
    dedicationSubline: '道 (TAO) · 和而不同 · 萬教同敬',
    nonBindingTitle: '無為非約束聲明',
    nonBindingBody:
      '本門戶諸典籍與地理名錄皆屬純粹之和平紀錄與知識參照，不具任何強制約束效力。',
    preambleKicker: '道序 · My Vision Wish for the Global Worlds',
    authorFraming: '和平知識彙編（非約束性）· Daniel Pohl (DP Masterbook)',
    pipelineHeading: '三維光影天使與 Open3D',
    pipelineIntro:
      '可導入本地 .glb 模型，或靜觀環繞道韻文字帶之光影天使。',
    transcriptionNote: 'Klassisch-daoistische Fassung (道 · 文言文) mit vollständiger Pinyin-Transkription.',
    pipButtonLabel: '畫中畫典籍',
    hideControlsLabel: '隱去視角',
    showControlsLabel: '展開三維視角',
  }),

  germanisch: buildPack({
    languageId: 'germanisch',
    languageNameDe: 'Germanisch (Altgermanisch)',
    nativeLanguageName: 'Þiudisk · Altgermanisch',
    scriptName: 'Altgermanisch / Lateinisch',
    isNonLatin: false,
    bannerDedication:
      'In tiufer êru inti herzlîcher friuntscefti mit allên gloubôn inti gimeinscaftîn – gieinôt sô ein Himilisk Hîwiski in Fridu, Frîheit, Firgebanî, Nâhistenminnu, Gidingu inti Gitrûwidu.',
    bannerTranscription:
      'In tiefem Respekt und herzlicher Verbundenheit mit allen Religionen und Glaubensgemeinschaften – vereint als eine Himmlische Familie in Frieden, Freiheit, Vergebung, Nächstenliebe, Hoffnung und Zuversicht.',
    brandTitle: 'Himilisk Hîwiski',
    navValues: 'Êra & Tugindi',
    navCompendiums: 'Buoch-Samnunga',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDF',
    languageButtonLabel: 'Germanisch',
    peaceButtonTitle: 'Fridu & Himilisk Hîwiski',
    peaceButtonSubtitle: 'Altgermanische Tradition · Werte, Masterbook & 8 PDFs',
    cameraSanctuary: 'Al-Gisiht',
    cameraBanner: 'Lîb-Bant',
    cameraWings: 'Fedarâ',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Lioht-Ring',
    pauseLabel: 'Rasta',
    resumeLabel: 'Furt-Gân',
    flowSlowLabel: 'Lind',
    flowHarmonicLabel: 'Eben-Hlût',
    flowFlowingLabel: 'Fliozanti',
    modalSubtitle: 'Himilisk Hîwiski · Unverbindliche Wissens- und Friedenssammlung',
    tabValues: 'Fundament & Tugindi',
    tabCompendiums: 'PDF-Kompendien & Register',
    tabPipeline: '3D-Engil & Open3D',
    foundationHeading: 'Gimeini Gruntfesti & Êrbekenntnis',
    foundationLead:
      'Diz buoch forstât alla mennisclîcha giscaft sô eina untrennilîcha gimeinscaft – gitragan fon gimeiner êru, unantastlîcher wirdî inti dero gisiht eines fridusamen Himilisken Hîwiskes.',
    foundationInclusivity:
      'Unabhängig fon kunni, sprâchu, glouben odo sidu bigeginên wir allên gimeinscaftîn mit hôhistêr êru, wârer diomuotî inti herzlîcher achtungu.',
    coreValues: [
      { id: 'peace', title: 'Fridu (Frieden)', body: 'Gilêbtu forstantnissa, suona inti ungwalt untar allên liutîn inti lantîn.' },
      { id: 'freedom', title: 'Frîheit (Freiheit)', body: 'Unantastlîchu wirdî, giwizzanîs-frîheit inti selb-walta eines iogilîchen mennesken.' },
      { id: 'forgiveness', title: 'Firgebanî (Vergebung)', body: 'Heilentu kraft zi ubirwintanne sceidunga inti zi gimeinemo niuwemo anaginne.' },
      { id: 'neighborly-love', title: 'Nâhistenminna (Nächstenliebe)', body: 'Tâtlîchu sorga, gimeinsin inti barmherzida furi den anderan.' },
      { id: 'hope-confidence', title: 'Gidingo & Gitrûwida (Hoffnung & Zuversicht)', body: 'Gimeiner blik furidâr in gitrûwidu an eina rehta, fridusama weralt furi alla.' },
    ],
    dedicationHeading: 'Altgermanische Widmung (Þiudisk)',
    dedicationSubline: 'Himilisk Hîwiski · Fridu, Frîheit, Firgebanî, Nâhistenminna, Gidingo & Gitrûwida',
    nonBindingTitle: 'Hinweis zur Unverbindlichkeit',
    nonBindingBody:
      'Alle PDF-Kompendien und Register dienen ausschließlich der unverbindlichen Dokumentation, Völkerverständigung und Friedenskultur.',
    preambleKicker: 'Vora-Wort · My Vision Wish for the Global Worlds',
    authorFraming: 'Altgermanische Kulturedition (unverbindlich) · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Himilisker 3D-Engil & Open3D',
    pipelineIntro:
      'Lade ein lokales .glb-Modell oder erlebe den Licht-Engel mit dem altgermanischen Kreis-Banner.',
    transcriptionNote: 'Altgermanisch-althochdeutsche Sprachform mit neuhochdeutscher Lesehilfe.',
    pipButtonLabel: 'Bild-in-Bild',
    hideControlsLabel: 'Ansichten bergen',
    showControlsLabel: '3D-Ansichten zeigen',
  }),

  nordisch: buildPack({
    languageId: 'nordisch',
    languageNameDe: 'Nordisch (Altnordisch)',
    nativeLanguageName: 'Norrœnt mál',
    scriptName: 'Altnordisch / Lateinisch',
    isNonLatin: false,
    bannerDedication:
      'Með djúpri virðingu og hjartans samkennd við allar trúarbrögð, játningar og trúarsamfélög – sameinuð sem ein Himnesk Fjölskylda í Friði, Frelsi, Fyrirgefningu, Náungakærleika, Von og Trausti.',
    bannerTranscription:
      'In profound respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
    brandTitle: 'Himnesk Fjölskylda',
    navValues: 'Gildismál',
    navCompendiums: 'PDF-Bækur',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDF',
    languageButtonLabel: 'Norrœnt',
    peaceButtonTitle: 'Friðr & Himnesk Fjölskylda',
    peaceButtonSubtitle: 'Nordische Tradition · Gildi, DP Masterbook & 8 PDF',
    cameraSanctuary: 'Heildarsýn',
    cameraBanner: 'Lifandi Bónd',
    cameraWings: 'Vængir',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Geislabaugur',
    pauseLabel: 'Kyrrð',
    resumeLabel: 'Halda áfram',
    flowSlowLabel: 'Hægt',
    flowHarmonicLabel: 'Samhljóma',
    flowFlowingLabel: 'Flæðandi',
    modalSubtitle: 'Himnesk Fjölskylda · Óskuldbindandi friðar- og þekkingarsafn',
    tabValues: 'Gildi & Tileinkun',
    tabCompendiums: 'PDF-Bækur & Skrár',
    tabPipeline: '3D-Engill & Open3D',
    foundationHeading: 'Sameiginlegur Grunnur & Gildisyfirlýsing',
    foundationLead:
      'Þetta safn lítur á allt mannkyn sem eitt óaðskiljanlegt samfélag – borið uppi af gagnkvæmri virðingu, ósnertanlegri reisn og sýninni um friðsæla Himneska Fjölskyldu.',
    foundationInclusivity:
      'Óháð uppruna, menningu, trúarbrögðum eða lífssýn mætum við öllum trúarsamfélögum og hverri manneskju með hæstu virðingu, einlægri auðmýkt og hlýju þakklæti.',
    coreValues: [
      { id: 'peace', title: 'Friðr (Friður)', body: 'Lifandi skilningur, sátt og ofbeldisleysi meðal allra þjóða og samfélaga.' },
      { id: 'freedom', title: 'Frelsi', body: 'Ósnertanleg reisn, samviskufrelsi og sjálfsákvörðunarréttur sérhverrar manneskju.' },
      { id: 'forgiveness', title: 'Fyrirgefning', body: 'Græðandi kraftur til að sigrast á aðskilnaði og opna sameiginlegt nýtt upphaf.' },
      { id: 'neighborly-love', title: 'Náungakærleikur', body: 'Virk umhyggja, samstaða og samúð hvert með öðru.' },
      { id: 'hope-confidence', title: 'Von & Traust', body: 'Sameiginleg framtíðarsýn í trausti á réttlátan, friðsælan og lífvænlegan heim fyrir alla.' },
    ],
    dedicationHeading: 'Norrœn Tileinkun',
    dedicationSubline: 'Norrœnt · Friðr, Frelsi, Fyrirgefning, Náungakærleikur, Von & Traust',
    nonBindingTitle: 'Óskuldbindandi yfirlýsing',
    nonBindingBody:
      'Öll PDF-söfn og skrár eru eingöngu ætluð til óskuldbindandi fræðslu, skráningar og friðsamlegrar samræðu.',
    preambleKicker: 'Formáli · My Vision Wish for the Global Worlds',
    authorFraming: 'Nordische Kulturedition (unverbindlich) · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Himneskur 3D-Engill & Open3D',
    pipelineIntro:
      'Hladdu inn eigin .glb-líkani eða skoðaðu Ljósengilinn með lifandi hringlaga áletrun.',
    transcriptionNote: 'Altnordisch-nordische Sprachform (Norrœnt / Íslenska) mit englischer Referenzzeile.',
    pipButtonLabel: 'Mynd-í-Mynd',
    hideControlsLabel: 'Fela sýnir',
    showControlsLabel: 'Sýna 3D-sýnir',
  }),

  keltisch: buildPack({
    languageId: 'keltisch',
    languageNameDe: 'Keltisch (Keltische Tradition)',
    nativeLanguageName: 'Ceilteach · Sean-Ghaeilge',
    scriptName: 'Keltisch / Gälisch (Lateinisch)',
    isNonLatin: false,
    bannerDedication:
      'Le urram domhain agus dlùth-cheangal cridhe do gach creideamh, eaglais agus coimhearsnachd spioradail – aonaichte mar aon Teaghlach Nèamhaidh ann an Sìth, Saorsa, Mathanas, Gràdh-coimhearsnaich, Dòchas agus Earbsa.',
    bannerTranscription:
      'In profound respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
    brandTitle: 'Teaghlach Nèamhaidh',
    navValues: 'Cairt Luachan',
    navCompendiums: 'Leabhraichean PDF',
    navPipeline: '3D & Open3D',
    headerActionLabel: 'Masterbook & 8 PDF',
    languageButtonLabel: 'Keltisch',
    peaceButtonTitle: 'Sìth & Teaghlach Nèamhaidh',
    peaceButtonSubtitle: 'Keltische Tradition · Luachan, DP Masterbook & 8 PDF',
    cameraSanctuary: 'Sealladh Iomlan',
    cameraBanner: 'Bratach Bheò',
    cameraWings: 'Sgiathan',
    cameraZeroPoints: 'Zero Points',
    cameraHalo: 'Cearcall Solais',
    pauseLabel: 'Fois',
    resumeLabel: 'Lean air adhart',
    flowSlowLabel: 'Sèimh',
    flowHarmonicLabel: 'Co-sheirm',
    flowFlowingLabel: 'Sruthach',
    modalSubtitle: 'Teaghlach Nèamhaidh · Cruinneachadh neo-cheangailteach sìthe is eòlais',
    tabValues: 'Luachan & Coisrigeadh',
    tabCompendiums: 'Leabhraichean PDF & Clàran',
    tabPipeline: 'Aingeal 3D & Open3D',
    foundationHeading: 'Bunait Choitcheann & Aithris Luachan',
    foundationLead:
      'Tha an cruinneachadh seo a’ tuigsinn a’ chinne-daonna gu lèir mar aon choimhearsnachd do-sgaraichte – air a cumail suas le urram dha chèile, urram daonna do-bhriseadh agus lèirsinn Teaghlaich Nèamhaidh shìtheil.',
    foundationInclusivity:
      'Ge bith dè tùs, cultar, creideamh no sealladh-saoghail, bidh sinn a’ coinneachadh ris a h-uile coimhearsnachd chreidimh agus gach neach leis an urram as àirde, irioslachd dhìleas agus meas bhon chridhe.',
    coreValues: [
      { id: 'peace', title: 'Sìth (Frieden)', body: 'Tuigse bheò, rèite agus neo-fhòirneart am measg a h-uile sluaigh agus nàisean.' },
      { id: 'freedom', title: 'Saorsa (Freiheit)', body: 'Urram do-bhriseadh, saorsa cogais agus fèin-riaghladh gach duine.' },
      { id: 'forgiveness', title: 'Mathanas (Vergebung)', body: 'Cumhachd slànachaidh gus sgaradh a cheannsachadh agus toiseach ùr co-roinnte fhosgladh.' },
      { id: 'neighborly-love', title: 'Gràdh-Coimhearsnaich (Nächstenliebe)', body: 'Cùram gnìomhach, dlùth-phàirt agus co-fhaireachdainn dha chèile.' },
      { id: 'hope-confidence', title: 'Dòchas & Earbsa (Hoffnung & Zuversicht)', body: 'Sealladh coitcheann air adhart le earbsa ann an saoghal cothromach agus sìtheil dha na h-uile.' },
    ],
    dedicationHeading: 'Coisrigeadh Ceilteach',
    dedicationSubline: 'Ceilteach · Sìth, Saorsa, Mathanas, Gràdh-coimhearsnaich, Dòchas & Earbsa',
    nonBindingTitle: 'Fios Neo-Cheangailteach',
    nonBindingBody:
      'Tha a h-uile leabhar PDF agus clàr air a thoirt seachad airson fiosrachadh, clàradh agus còmhradh sìtheil a-mhàin.',
    preambleKicker: 'Ro-ràdh · My Vision Wish for the Global Worlds',
    authorFraming: 'Keltische Kulturedition (unverbindlich) · Daniel Pohl (DP Masterbook)',
    pipelineHeading: 'Aingeal Nèamhaidh 3D & Open3D',
    pipelineIntro:
      'Luchdaich suas do mhodail .glb ionadail no coimhead air Aingeal an t-Solais leis a’ bhratach chearcallach bheò.',
    transcriptionNote: 'Keltisch-gälische Sprachkultur (Ceilteach / Gàidhlig) mit englischer Referenzzeile.',
    pipButtonLabel: 'Dealbh-ann-an-Dealbh',
    hideControlsLabel: 'Falaich seallaidhean',
    showControlsLabel: 'Seall seallaidhean 3D',
  }),
};
