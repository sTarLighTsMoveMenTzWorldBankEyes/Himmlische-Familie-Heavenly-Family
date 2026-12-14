export type LanguageMode = 'both' | 'de' | 'en';

export type CompendiumCategory =
  | 'all'
  | 'atlas'
  | 'governance'
  | 'dialogue'
  | 'dedication';

export interface CoreValueItem {
  id: string;
  indexLabel: string;
  deTitle: string;
  deBody: string;
  enTitle: string;
  enBody: string;
}

export interface CompendiumChapter {
  number: string;
  titleDe: string;
  titleEn: string;
  noteDe: string;
  noteEn: string;
}

export interface CompendiumDocument {
  id: string;
  order: number;
  code: string;
  category: Exclude<CompendiumCategory, 'all'>;
  categoryLabelDe: string;
  categoryLabelEn: string;
  titleDe: string;
  titleEn: string;
  subtitleDe: string;
  subtitleEn: string;
  summaryDe: string;
  summaryEn: string;
  personalNoteDe: string;
  personalNoteEn: string;
  chapters: CompendiumChapter[];
  filename: string;
}

export const SHARED_FOUNDATION_TITLE = {
  title: 'Himmlische Familie / Heavenly Family',
  subtitle:
    'Gemeinsames Fundament in Frieden, Freiheit, Vergebung, Nächstenliebe, Hoffnung und Zuversicht · Shared Foundation in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence',
};

export const SHARED_FOUNDATION_DE = {
  heading: 'Gemeinsames Fundament & Wertebekenntnis (DE)',
  lead: 'Dieses Kompendium versteht die gesamte Menschheit als eine untrennbar verbundene Gemeinschaft – getragen von gegenseitiger Achtung, unantastbarer Würde und der Vision einer friedlichen Himmlischen Familie.',
  clarificationLabel: 'Ausdrückliche Klarstellung:',
  clarification:
    'Dies ist keine neue Religion, keine neue Glaubenslehre und kein Ersatz für irgendeinen Glauben. Vielmehr würdigt und respektiert dieses Werk alle bestehenden Religionen, Konfessionen, Glaubensgemeinschaften sowie weltanschaulichen Überzeugungen als gleichberechtigte Teile einer großen menschlichen Gemeinsamkeit. Es begegnet jedem einzelnen Glauben und jedem Menschen mit höchstem Respekt, aufrichtiger Demut und herzlicher Liebe – im Bewusstsein, dass das Verbindende uns alle eint.',
  inclusivity:
    'Als universelle, gemeinschaftliche Grundwerte stehen über allen geodätischen Koordinaten, staatlichen Strukturen und Systemen:',
};

export const SHARED_FOUNDATION_EN = {
  heading: 'Shared Foundation & Statement of Values (EN)',
  lead: 'This compendium recognizes all of humanity as one inseparably connected community—upheld by mutual respect, inviolable dignity, and the vision of a peaceful Heavenly Family.',
  clarificationLabel: 'Explicit Clarification:',
  clarification:
    'This is not a new religion, not a new doctrine, and not a substitute for any faith. Rather, this work honors and respects all existing religions, denominations, faith communities, and worldviews as equal parts of one great human commonality. It meets every individual faith and every human being with the utmost respect, genuine humility, and heartfelt love—in the shared spirit of what unites us all.',
  inclusivity:
    'Standing above all geodetic coordinates, state institutions, and governance frameworks as universal, unifying core values are:',
};

export const CORE_VALUES: CoreValueItem[] = [
  {
    id: 'peace',
    indexLabel: '01',
    deTitle: 'Frieden',
    deBody:
      'als gelebte Verständigung, Versöhnung und Gewaltfreiheit zwischen allen Völkern, Nationen und Gemeinschaften.',
    enTitle: 'Peace',
    enBody:
      'as lived understanding, reconciliation, and non-violence among all peoples, nations, and communities.',
  },
  {
    id: 'freedom',
    indexLabel: '02',
    deTitle: 'Freiheit',
    deBody:
      'als unantastbare Würde, Gewissensfreiheit und Selbstbestimmung jedes einzelnen Menschen.',
    enTitle: 'Freedom',
    enBody:
      'as the inviolable dignity, freedom of conscience, and self-determination of every human being.',
  },
  {
    id: 'forgiveness',
    indexLabel: '03',
    deTitle: 'Vergebung',
    deBody:
      'als heilende Kraft zur Überwindung von Trennung und zum gemeinsamen Neuanfang.',
    enTitle: 'Forgiveness',
    enBody:
      'as a healing force to overcome division and enable a shared new beginning.',
  },
  {
    id: 'neighborly-love',
    indexLabel: '04',
    deTitle: 'Nächstenliebe',
    deBody:
      'als tätige Fürsorge, Solidarität, Mitgefühl und aufrichtige Liebe für alle Menschen.',
    enTitle: 'Neighborly Love',
    enBody:
      'as active care, solidarity, compassion, and genuine love for all people.',
  },
  {
    id: 'hope-confidence',
    indexLabel: '05',
    deTitle: 'Hoffnung & Zuversicht',
    deBody:
      'als gemeinsamer Blick nach vorn im Vertrauen auf eine gerechte, friedliche und lebenswerte Zukunft für alle.',
    enTitle: 'Hope & Confidence',
    enBody:
      'as a shared outlook toward the future, rooted in trust in a just, peaceful, and livable world for all.',
  },
];

export const DEDICATION_SHORT = {
  headingDe: 'Kurze Widmungs-Version',
  headingEn: 'Short Dedication Edition',
  sublineDe: 'Für Portal-Button, Urkunden & Deckblätter',
  sublineEn: 'For portal button, certificates & cover sheets',
  de: 'Keine neue Religion, sondern ein gemeinsames Band der Liebe: In höchstem Respekt und herzlicher Verbundenheit mit allen Religionen, Konfessionen und Glaubensgemeinschaften – vereint als eine Himmlische Familie in Frieden, Freiheit, Vergebung, Nächstenliebe, Hoffnung und Zuversicht.',
  en: 'Not a new religion, but a shared bond of love: In the utmost respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
};

export const NON_BINDING_NOTICE = {
  titleDe: 'Unverbindlicher Orientierungs- und Friedenshinweis',
  titleEn: 'Non-Binding Orientation & Peace Notice',
  bodyDe:
    'Alle in diesem Portal und in den PDF-Kompendien zusammengeführten geodätischen Daten, Übersichten, Register und Texte werden rein informativ und vollkommen unverbindlich bereitgestellt. Sie dienen ausschließlich der allgemeinen Verständigung, der sachlichen Orientierung und dem friedlichen Miteinander. Es wird ausdrücklich keinerlei amtlicher, rechtlicher, institutioneller oder hoheitlicher Anspruch erhoben. Kontakt-E-Mail-Adressen wurden aus Gründen des Respekts und des Datenschutzes vollständig aus diesem Portal entfernt.',
  bodyEn:
    'All geodetic references, overviews, registers, and texts gathered in this portal and across the PDF compendiums are provided strictly for informational purposes in a completely non-binding manner. They exist solely to foster general understanding, factual orientation, and peaceful coexistence. No official, legal, institutional, or sovereign authority or claim is asserted whatsoever. All contact email addresses have been completely removed from this portal out of respect and privacy.',
};

export const AUTHOR_VISION = {
  visionTitle: 'MyVision: from Daniel Pohl · My Vision Wish for the Global Worlds',
  author: 'Daniel Pohl – DP Masterbook v2.3',
  checkUpRef: '7488c816-f362-4dc4-bb45-dcf48f9c2375',
  framingDe:
    'Dieses gemeinsame Fundament und Wertebekenntnis steht bewusst vor dem DP Masterbook v2.3, der 6-Pillar Architecture, den Global Earth Zero Points und allen weltweiten Übersichten.',
  framingEn:
    'This shared foundation and statement of values deliberately precedes DP Masterbook v2.3, the 6-Pillar Architecture, Global Earth Zero Points, and all global directories.',
};

export interface EditorialTitleVariant {
  id: string;
  order: string;
  labelDe: string;
  usageDe: string;
  de: string;
  en: string;
}

export const EDITORIAL_TITLE_VARIANTS: EditorialTitleVariant[] = [
  {
    id: 'classic',
    order: '01',
    labelDe: 'Klassisch & Würdevoll',
    usageDe: 'Hauptüberschrift / Deckblatt-Titel',
    de: 'Eine Himmlische Familie – Vereint in Frieden, Freiheit, Vergebung, Nächstenliebe, Hoffnung und Zuversicht',
    en: 'One Heavenly Family – United in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence',
  },
  {
    id: 'concise',
    order: '02',
    labelDe: 'Kurz & Prägnant',
    usageDe: 'Portal-Header, Buttons oder Banner',
    de: 'Himmlische Familie: Gemeinsam in Frieden, Freiheit, Vergebung, Nächstenliebe, Hoffnung & Zuversicht',
    en: 'Heavenly Family: Together in Peace, Freedom, Forgiveness, Neighborly Love, Hope & Confidence',
  },
  {
    id: 'interfaith',
    order: '03',
    labelDe: 'Verbindend & Überkonfessionell',
    usageDe: 'Fokus auf alle Religionen und Glaubensgemeinschaften',
    de: 'In Respekt vor allen Religionen und Glaubensgemeinschaften – Eine Himmlische Familie in Frieden, Freiheit & Nächstenliebe',
    en: 'In Respect for All Religions and Faith Communities – One Heavenly Family in Peace, Freedom & Neighborly Love',
  },
  {
    id: 'editorial',
    order: '04',
    labelDe: 'Kompakt-Titel mit Untertitel',
    usageDe: 'Editorial-Stil für das DP Masterbook',
    de: 'Himmlische Familie / Heavenly Family — Gemeinsames Fundament in Frieden, Freiheit, Vergebung, Nächstenliebe, Hoffnung und Zuversicht',
    en: 'Himmlische Familie / Heavenly Family — Shared Foundation in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence',
  },
];

export const COMPENDIUM_CATALOG: CompendiumDocument[] = [
  {
    id: 'dp-masterbook',
    order: 1,
    code: 'Kompendium I',
    category: 'atlas',
    categoryLabelDe: 'Welt- & Strukturatlas',
    categoryLabelEn: 'Earth & Structure Atlas',
    titleDe: 'DP Masterbook – Universal Earth & Governance Atlas',
    titleEn: 'DP Masterbook – Universal Earth & Governance Atlas',
    subtitleDe: 'Übergeordnete Gesamtschau unter dem Vorrang menschlicher Würde',
    subtitleEn: 'Overarching synthesis guided by the primacy of human dignity',
    summaryDe:
      'Verbindet weltweite geodätische Bezugspunkte und institutionelle Übersichten unter einem gemeinsamen ethischen Leitbild. Alle Einträge sind rein informativ und stellen Frieden, Freiheit und gegenseitige Achtung über jede kartografische oder staatliche Struktur.',
    summaryEn:
      'Brings together global geodetic reference points and institutional overviews under one shared ethical vision. All entries are purely informational and place peace, freedom, and mutual respect above any cartographic or governmental structure.',
    personalNoteDe:
      'Dieses Werk möchte eine ruhige, transparente Gesamtorientierung anbieten – ohne Anspruch auf Vollständigkeit oder amtliche Geltung, getragen von dem Wunsch nach weltweiter Verständigung.',
    personalNoteEn:
      'This work seeks to offer calm, transparent orientation—without claiming completeness or official standing, carried by the wish for worldwide understanding.',
    chapters: [
      {
        number: '01',
        titleDe: 'Ethisches Vorwort & Himmlische Familie',
        titleEn: 'Ethical Foreword & Heavenly Family',
        noteDe: 'Die fünf universellen Grundwerte als verbindende Klammer vor allen Daten.',
        noteEn: 'The five universal core values as the unifying frame preceding all data.',
      },
      {
        number: '02',
        titleDe: 'Globale Erd- und Koordinaten-Übersicht',
        titleEn: 'Global Earth & Coordinate Overview',
        noteDe: 'Kontinentale Bezugsrahmen als friedliche Wissens- und Orientierungskarte.',
        noteEn: 'Continental reference frames presented as a peaceful map of orientation.',
      },
      {
        number: '03',
        titleDe: 'Strukturelle Orientierung öffentlicher Ordnung',
        titleEn: 'Structural Orientation of Public Frameworks',
        noteDe: 'Unverbindliche Einordnung internationaler und nationaler Institutionen.',
        noteEn: 'Non-binding framing of international and national public institutions.',
      },
    ],
    filename: '01_DP_Masterbook_Universal_Earth_Governance_Atlas_Unverbindlich.pdf',
  },
  {
    id: 'global-earth-zero-points',
    order: 2,
    code: 'Kompendium II',
    category: 'atlas',
    categoryLabelDe: 'Geodäsie & Nullpunkte',
    categoryLabelEn: 'Geodesy & Zero Points',
    titleDe: 'Global Earth Zero Points',
    titleEn: 'Global Earth Zero Points',
    subtitleDe: 'Geodätische Referenzpunkte, Meridiane und gemeinsame Erde',
    subtitleEn: 'Geodetic reference points, meridians, and our shared Earth',
    summaryDe:
      'Dokumentiert bedeutende geodätische Nullpunkte, Referenzmeridiane und Höhenbezugsflächen weltweit als Ausdruck gemeinsamer wissenschaftlicher Orientierung. Die Erde wird als ein gemeinsames Zuhause betrachtet, das alle Menschen verbindet.',
    summaryEn:
      'Documents notable geodetic zero points, reference meridians, and vertical datums worldwide as an expression of shared scientific orientation. The Earth is viewed as a single shared home uniting all people.',
    personalNoteDe:
      'Koordinaten und Nullpunkte dienen hier nicht der Abgrenzung, sondern erinnern daran, dass wir alle auf derselben Erde stehen und einander in Achtung begegnen dürfen.',
    personalNoteEn:
      'Coordinates and zero points serve not to divide, but to remind us that we all stand upon the same Earth and may meet one another with respect.',
    chapters: [
      {
        number: '01',
        titleDe: 'Nullmeridian & Globale Referenzsysteme (WGS84 / ITRF)',
        titleEn: 'Prime Meridian & Global Reference Frames (WGS84 / ITRF)',
        noteDe: 'Einführende, unverbindliche Erläuterung internationaler Koordinatenbezüge.',
        noteEn: 'Introductory, non-binding overview of international coordinate frames.',
      },
      {
        number: '02',
        titleDe: 'Historische & Regionale Fundamentalpunkte',
        titleEn: 'Historical & Regional Fundamental Points',
        noteDe: 'Überblick über Vermessungspunkte in Europa, Asien, Afrika, Amerika und Ozeanien.',
        noteEn: 'Survey of fundamental geodetic markers across Europe, Asia, Africa, the Americas, and Oceania.',
      },
      {
        number: '03',
        titleDe: 'Symbolik des Nullpunkts im 3D-Friedensportal',
        titleEn: 'Symbolism of the Origin Point in the 3D Peace Portal',
        noteDe: 'Räumliche Zentrierung (0, 0, 0) als Sinnbild einer geeinten Menschheitsfamilie.',
        noteEn: 'Spatial centering (0, 0, 0) as a quiet symbol of one united human family.',
      },
    ],
    filename: '02_Global_Earth_Zero_Points_Unverbindlich.pdf',
  },
  {
    id: 'state-governments-list',
    order: 3,
    code: 'Kompendium III',
    category: 'governance',
    categoryLabelDe: 'Staatenübersicht',
    categoryLabelEn: 'State Directory',
    titleDe: 'Liste der aktuellen Staatsregierungen',
    titleEn: 'Directory of Current State Governments',
    subtitleDe: 'Rein informative Übersicht internationaler Regierungsstrukturen',
    subtitleEn: 'Purely informational overview of international government structures',
    summaryDe:
      'Eine sachliche, unverbindliche Zusammenstellung öffentlich bekannter Staats- und Regierungsstrukturen zur allgemeinen Orientierung. Sie erhebt keinerlei diplomatischen, rechtlichen oder amtlichen Anspruch und respektiert die Selbstbestimmung aller Völker.',
    summaryEn:
      'A factual, non-binding compilation of publicly known state and government frameworks for general orientation. It makes no diplomatic, legal, or official claim and respects the self-determination of all peoples.',
    personalNoteDe:
      'Hinter jeder staatlichen Struktur stehen Menschen, Familien und Lebensgeschichten. Diese Übersicht soll ausschließlich dem friedlichen Verständnis und Dialog dienen.',
    personalNoteEn:
      'Behind every state structure are human beings, families, and lived stories. This overview is offered solely in the spirit of peaceful understanding and dialogue.',
    chapters: [
      {
        number: '01',
        titleDe: 'Unverbindliche Methodik & Quellenverständnis',
        titleEn: 'Non-Binding Methodology & Scope',
        noteDe: 'Klarstellung des rein privaten, informativen Charakters ohne amtliche Bindung.',
        noteEn: 'Clarification of the strictly private, informational character without official authority.',
      },
      {
        number: '02',
        titleDe: 'Regionale Gliederung nach Weltregionen',
        titleEn: 'Regional Organization Across World Regions',
        noteDe: 'Alphabetische und regionale Orientierungshilfe für friedliche Bildung und Recherche.',
        noteEn: 'Alphabetical and regional orientation guide for peaceful study and research.',
      },
      {
        number: '03',
        titleDe: 'Brücken der Verständigung zwischen Nationen',
        titleEn: 'Bridges of Understanding Between Nations',
        noteDe: 'Leitgedanken zu gewaltfreiem Dialog, Achtung und internationaler Versöhnung.',
        noteEn: 'Guiding reflections on non-violent dialogue, respect, and international reconciliation.',
      },
    ],
    filename: '03_Liste_der_aktuellen_Staatsregierungen_Unverbindlich.pdf',
  },
  {
    id: 'oversight-register',
    order: 4,
    code: 'Kompendium IV',
    category: 'governance',
    categoryLabelDe: 'Kontroll- & Prüfregister',
    categoryLabelEn: 'Oversight Registry',
    titleDe: 'Complete Kontrollgremien-Register',
    titleEn: 'Complete Oversight & Governance Bodies Register',
    subtitleDe: 'Unverbindliches Orientierungsverzeichnis öffentlicher Aufsichtsgremien',
    subtitleEn: 'Non-binding orientation registry of public oversight bodies',
    summaryDe:
      'Fasst öffentlich bekannte Prüf-, Kontroll-, Ethik- und Aufsichtsgremien aus dem nationalen und internationalen Raum in einer rein informativen Orientierungssammlung zusammen – ohne Prüfungs-, Mandats- oder Hoheitsanspruch.',
    summaryEn:
      'Collects publicly known audit, oversight, ethics, and supervisory institutions across national and international domains in a purely informational orientation guide—without asserting any mandate or authority.',
    personalNoteDe:
      'Transparenz und Verantwortungsbewusstsein stärken das Vertrauen zwischen Menschen und Institutionen. Dieses Register versteht sich als friedlicher Wissensbeitrag.',
    personalNoteEn:
      'Transparency and responsibility strengthen trust between people and institutions. This register is offered purely as a peaceful knowledge contribution.',
    chapters: [
      {
        number: '01',
        titleDe: 'Abgrenzung & Unverbindlichkeitsklausel',
        titleEn: 'Scope & Non-Binding Clause',
        noteDe: 'Keine amtliche Registerfunktion; rein persönliche, friedliche Informationssammlung.',
        noteEn: 'No official registry status; strictly personal, peaceful informational compilation.',
      },
      {
        number: '02',
        titleDe: 'Internationale Aufsichts- & Ethikgremien',
        titleEn: 'International Oversight & Ethics Bodies',
        noteDe: 'Übersicht über überstaatliche Gremien zur Wahrung von Menschenwürde und Recht.',
        noteEn: 'Overview of supranational bodies dedicated to human dignity and fairness.',
      },
      {
        number: '03',
        titleDe: 'Nationale Rechnungs-, Prüf- und Ombudsstellen',
        titleEn: 'National Audit, Review & Ombuds Institutions',
        noteDe: 'Sachliche Orientierung über öffentlich dokumentierte Kontrollinstitutionen.',
        noteEn: 'Factual orientation covering publicly documented review institutions.',
      },
    ],
    filename: '04_Complete_Kontrollgremien_Register_Unverbindlich.pdf',
  },
  {
    id: 'peace-reconciliation-charter',
    order: 5,
    code: 'Kompendium V',
    category: 'dialogue',
    categoryLabelDe: 'Friedens- & Versöhnungsrahmen',
    categoryLabelEn: 'Peace & Reconciliation',
    titleDe: 'Kompendium für Frieden, Vergebung & Gewaltfreiheit',
    titleEn: 'Compendium for Peace, Forgiveness & Non-Violence',
    subtitleDe: 'Leitgedanken zur Überwindung von Trennung und zum gemeinsamen Neuanfang',
    subtitleEn: 'Guiding reflections on overcoming division and enabling new beginnings',
    summaryDe:
      'Vertieft die fünf Grundwerte Frieden, Freiheit, Vergebung, Nächstenliebe sowie Hoffnung & Zuversicht als praktische Orientierung für Begegnung, Versöhnung und gegenseitige Fürsorge im Alltag und zwischen Gemeinschaften.',
    summaryEn:
      'Deepens the five core values—Peace, Freedom, Forgiveness, Neighborly Love, and Hope & Confidence—as practical orientation for encounter, reconciliation, and mutual care in everyday life and between communities.',
    personalNoteDe:
      'Vergebung und Nächstenliebe sind keine theoretischen Begriffe, sondern lebendige Einladungen, Trennendes zu heilen und miteinander nach vorn zu blicken.',
    personalNoteEn:
      'Forgiveness and neighborly love are not abstract ideals, but living invitations to heal division and look forward together.',
    chapters: [
      {
        number: '01',
        titleDe: 'Frieden als gelebte Gewaltfreiheit',
        titleEn: 'Peace as Lived Non-Violence',
        noteDe: 'Wege der Verständigung und des respektvollen Zuhörens.',
        noteEn: 'Paths of understanding and respectful listening.',
      },
      {
        number: '02',
        titleDe: 'Freiheit, Gewissen und unantastbare Würde',
        titleEn: 'Freedom, Conscience, and Inviolable Dignity',
        noteDe: 'Selbstbestimmung jedes einzelnen Menschen ohne Zwang oder Ausgrenzung.',
        noteEn: 'Self-determination of every human being without coercion or exclusion.',
      },
      {
        number: '03',
        titleDe: 'Vergebung, Nächstenliebe & Zuversicht',
        titleEn: 'Forgiveness, Neighborly Love & Confidence',
        noteDe: 'Heilung von Spaltung und gemeinsamer Aufbruch in eine gerechte Zukunft.',
        noteEn: 'Healing division and stepping together toward a just future.',
      },
    ],
    filename: '05_Kompendium_Frieden_Vergebung_Gewaltfreiheit_Unverbindlich.pdf',
  },
  {
    id: 'world-faiths-dialogue',
    order: 6,
    code: 'Kompendium VI',
    category: 'dialogue',
    categoryLabelDe: 'Religionen & Weltanschauungen',
    categoryLabelEn: 'Faiths & Worldviews',
    titleDe: 'Brücken zwischen Religionen, Konfessionen & Weltanschauungen',
    titleEn: 'Bridges Across Religions, Denominations & Worldviews',
    subtitleDe: 'Wertschätzung aller Glaubensgemeinschaften und nicht-religiöser Menschen',
    subtitleEn: 'Appreciation for all faith communities and non-religious individuals',
    summaryDe:
      'Begegnet allen Weltreligionen, christlichen und weiteren Konfessionen, spirituellen Traditionen sowie säkularen und humanistischen Weltanschauungen mit aufrichtiger Demut. Niemand wird ausgeschlossen oder missioniert.',
    summaryEn:
      'Meets all world religions, Christian and other denominations, spiritual traditions, as well as secular and humanist worldviews with genuine humility. No one is excluded or proselytized.',
    personalNoteDe:
      'Unsere Vielfalt an Sprachen, Überzeugungen und Traditionen ist ein Reichtum. Die Vision der Himmlischen Familie lädt jeden Menschen auf Augenhöhe ein.',
    personalNoteEn:
      'Our diversity of languages, convictions, and traditions is a treasure. The vision of the Heavenly Family welcomes every human being as an equal.',
    chapters: [
      {
        number: '01',
        titleDe: 'Demut, Respekt und gegenseitige Anerkennung',
        titleEn: 'Humility, Respect, and Mutual Recognition',
        noteDe: 'Warum dieses Portal frei von Missionierung und Ausgrenzung bleibt.',
        noteEn: 'Why this portal remains entirely free from proselytizing and exclusion.',
      },
      {
        number: '02',
        titleDe: 'Die gemeinsame menschliche Basis',
        titleEn: 'Our Shared Human Foundation',
        noteDe: 'Verbindende Werte über religiöse, kulturelle und säkulare Grenzen hinweg.',
        noteEn: 'Unifying values across religious, cultural, and secular boundaries.',
      },
      {
        number: '03',
        titleDe: 'Einladung zum friedlichen Gespräch',
        titleEn: 'Invitation to Peaceful Conversation',
        noteDe: 'Offener, unverbindlicher Raum der Begegnung für alle Menschen.',
        noteEn: 'An open, non-binding space of encounter for every person.',
      },
    ],
    filename: '06_Bruecken_Religionen_Weltanschauungen_Unverbindlich.pdf',
  },
  {
    id: 'dedication-cover-charter',
    order: 7,
    code: 'Kompendium VII',
    category: 'dedication',
    categoryLabelDe: 'Widmung & Deckblatt',
    categoryLabelEn: 'Dedication & Cover Sheet',
    titleDe: 'Zweisprachige Widmungs- & Leitbild-Urkunde (DE / EN)',
    titleEn: 'Bilingual Dedication & Values Cover Sheet (DE / EN)',
    subtitleDe: 'Begleitblatt, Widmungstext und unverbindlicher Gesamtrahmen',
    subtitleEn: 'Accompanying cover sheet, dedication text, and non-binding framework',
    summaryDe:
      'Enthält das vollständige zweisprachige Wertebekenntnis, die kurze Widmungs-Version für Urkunden und Deckblätter sowie den unverbindlichen Gesamthinweis als gemeinsames Titelblatt für alle zugehörigen PDF-Dokumente.',
    summaryEn:
      'Contains the complete bilingual Statement of Values, the short dedication edition for certificates and cover pages, and the overarching non-binding notice serving as a unified cover sheet for all accompanying PDF documents.',
    personalNoteDe:
      'Dieses Begleitdokument kann jeder Sammlung, jedem Druckwerk und jeder digitalen Ausgabe vorangestellt werden, um die friedliche, menschliche Intention auf einen Blick sichtbar zu machen.',
    personalNoteEn:
      'This accompanying document may preface any compilation, printed edition, or digital release to make its peaceful, human intention immediately visible.',
    chapters: [
      {
        number: '01',
        titleDe: 'Kurze Widmungs-Version (DE & EN)',
        titleEn: 'Short Dedication Edition (DE & EN)',
        noteDe: 'Wortgetreue Fassung für Urkunden, Deckblätter und Begleittexte.',
        noteEn: 'Verbatim edition for certificates, cover pages, and accompanying notes.',
      },
      {
        number: '02',
        titleDe: 'Vollständiges Wertebekenntnis (DE & EN)',
        titleEn: 'Complete Statement of Values (DE & EN)',
        noteDe: 'Zweisprachige Gegenüberstellung aller fünf universellen Grundwerte.',
        noteEn: 'Bilingual side-by-side presentation of all five universal core values.',
      },
      {
        number: '03',
        titleDe: 'Unverbindlicher Gesamthinweis',
        titleEn: 'Overarching Non-Binding Notice',
        noteDe: 'Klare Einordnung sämtlicher Daten als rein informative Orientierung.',
        noteEn: 'Clear framing of all data as purely informational orientation.',
      },
    ],
    filename: '07_Widmungs_und_Leitbild_Urkunde_DE_EN_Unverbindlich.pdf',
  },
];

export const OPEN3D_PIPELINE_SCRIPT = `"""
Open3D 3D-Modell-Aufbereitung: Himmlischer Engel -> Web-GLB
Zentrierung auf den räumlichen Nullpunkt (0, 0, 0), einheitliche Skalierung,
Normalen-Glättung, mobile Polygon-Optimierung & warm-goldene Grundfarbgebung.
"""

import numpy as np
import open3d as o3d


def prepare_heavenly_angel_glb(
    input_path: str = "angel_raw.obj",
    output_path: str = "heavenly_angel_optimized.glb",
    target_height: float = 2.6,
    target_triangles: int = 24000,
) -> None:
    # 1. Mesh einlesen & bereinigen
    mesh = o3d.io.read_triangle_mesh(input_path)
    if mesh.is_empty():
        raise ValueError(f"Leeres oder ungültiges 3D-Modell: {input_path}")

    mesh.remove_duplicated_vertices()
    mesh.remove_degenerate_triangles()
    mesh.remove_duplicated_triangles()

    # 2. Exakt auf den räumlichen Nullpunkt (0, 0, 0) zentrieren
    bbox = mesh.get_axis_aligned_bounding_box()
    center = bbox.get_center()
    mesh.translate(-center)

    # 3. Auf einheitliche Größe skalieren (mobil- & kamerafreundlich)
    extent = bbox.get_extent()
    max_dim = float(np.max(extent))
    if max_dim > 0:
        scale_factor = target_height / max_dim
        mesh.scale(scale_factor, center=(0.0, 0.0, 0.0))

    # 4. Polygonzahl für Smartphones & WebGL flüssig reduzieren
    if len(mesh.triangles) > target_triangles:
        mesh = mesh.simplify_quadric_decimation(
            target_number_of_triangles=target_triangles
        )

    # 5. Oberflächennormalen glätten & warm-goldene bis lichtweiße Tönung setzen
    mesh = mesh.filter_smooth_taubin(number_of_iterations=5)
    mesh.compute_vertex_normals()
    mesh.paint_uniform_color([0.96, 0.91, 0.78])  # Lichtweiß-Warmgold

    # 6. Als standardisiertes GLB für das Three.js-Friedensportal exportieren
    o3d.io.write_triangle_mesh(output_path, mesh, write_triangle_uvs=True)
    print(f"Erfolgreich exportiert: {output_path} ({len(mesh.triangles)} Dreiecke)")


if __name__ == "__main__":
    prepare_heavenly_angel_glb()
`;
