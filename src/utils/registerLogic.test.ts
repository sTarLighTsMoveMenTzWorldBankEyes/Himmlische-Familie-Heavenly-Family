import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ATLAS_ARCHITECTURE,
  BORDERS_MATRIX,
  DP_MASTERBOOK,
  EARTH_ZERO_POINTS,
  FOCUS_COUNTRIES,
  GERMAN_STATES,
  GOVERNMENTS_REGISTRY,
  ORIGINAL_PDFS,
  OVERSIGHT_BODIES,
  STATES_MASTER,
} from '../data/registers/types.ts';
import { BUILTIN_TRANSLATION_PACKS } from '../data/builtinTranslations.ts';
import {
  CHRONOLOGICAL_UPLOADED_DOCUMENTS,
  detectFileFormat,
  filterChronologicalDocuments,
  findChronologicalDocIdByOriginalPdfId,
  formatChronologicalTimestamp,
  sortDocumentsChronologically,
} from '../data/chronologicalDocuments.ts';
import {
  AUTHOR_VISION,
  DEDICATION_SHORT,
  EDITORIAL_TITLE_VARIANTS,
} from '../data/valuesAndCompendiums.ts';
import {
  filterOfficialLanguages,
  OFFICIAL_LANGUAGE_LETTERS,
  WORLD_OFFICIAL_LANGUAGES,
} from '../data/worldOfficialLanguages.ts';
import {
  countGovernmentStatuses,
  filterBordersMatrix,
  filterGovernments,
  filterMasterbookChapters,
  filterOversightBodies,
  filterRawConcepts,
  filterStatesMaster,
  filterZeroPoints,
  paginateItems,
} from './registerLogic.ts';

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|json|css)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

test('zero contact email addresses exist anywhere in the portal source, data modules, or downloadable Masterbook', () => {
  const emailRegex = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  const srcRoot = path.join(process.cwd(), 'src');
  const files = collectSourceFiles(srcRoot);
  const violations: Array<{ file: string; matches: string[] }> = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const matches = content.match(emailRegex);
    if (matches && matches.length > 0) {
      violations.push({ file: path.relative(process.cwd(), file), matches });
    }
  }

  // Also verify EVERY markdown file in public/assets/aistudio/ has zero email addresses
  const assetsDir = path.join(process.cwd(), 'public/assets/aistudio');
  for (const entry of fs.readdirSync(assetsDir)) {
    if (entry.toLowerCase().endsWith('.md')) {
      const fullPath = path.join(assetsDir, entry);
      const mdMatches = fs.readFileSync(fullPath, 'utf-8').match(emailRegex);
      if (mdMatches && mdMatches.length > 0) {
        violations.push({ file: path.relative(process.cwd(), fullPath), matches: mdMatches });
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Found unexpected contact email addresses in portal: ${JSON.stringify(violations)}`,
  );
  assert.equal(
    fs.existsSync(path.join(srcRoot, 'data/registers/validatedEmails.json')),
    false,
    'validatedEmails.json must be removed completely',
  );
});

test('all 8 original attached PDFs and the prepended Preamble PDF exist on disk cleanly', () => {
  assert.equal(ORIGINAL_PDFS.length, 8);
  for (const pdf of ORIGINAL_PDFS) {
    assert.ok(pdf.url.startsWith('/assets/aistudio/'));
    const diskPath = path.join(process.cwd(), 'public', pdf.url);
    assert.ok(fs.existsSync(diskPath), `Missing PDF on disk: ${diskPath}`);
    assert.ok(pdf.pages > 0);
    assert.ok(pdf.sizeBytes > 10000);
  }
  const bundle = ORIGINAL_PDFS.find((p) => p.id === 'gesamtbuendelung-all-in-one');
  assert.ok(bundle, 'Gesamtbündelung PDF record must exist');
  assert.equal(bundle.pages, 51);
  assert.ok(bundle.url.endsWith('Gesamtbuendelung_All_In_One_mit_Praeambel.pdf'));
  assert.ok(
    bundle.sections[0].includes('Himmlische Familie / Heavenly Family'),
    'First section of Gesamtbündelung must be the Preamble cover sheet',
  );
  const standalonePreamble = path.join(
    process.cwd(),
    'public/assets/aistudio/Praeambel_Vorschaltseite_Himmlische_Familie_DE_EN.pdf',
  );
  assert.ok(fs.existsSync(standalonePreamble), 'Standalone Preamble PDF must exist on disk');
});

test('DP Masterbook v2.3 dataset is completely and losslessly integrated with zero corrupted header rows', () => {
  assert.equal(DP_MASTERBOOK.meta.documentId, 'DP-DOC-BOOK-0001');
  assert.equal(DP_MASTERBOOK.meta.author, 'Daniel Pohl');
  assert.equal(DP_MASTERBOOK.meta.visionLabel, 'MyVision: from Daniel Pohl');
  assert.equal(DP_MASTERBOOK.meta.checkUpRef, '7488c816-f362-4dc4-bb45-dcf48f9c2375');

  assert.equal(DP_MASTERBOOK.nineSourceDocs.length, 9);
  assert.equal(DP_MASTERBOOK.chapters.length, 27);
  assert.equal(DP_MASTERBOOK.indexC.length, 27);
  assert.equal(DP_MASTERBOOK.crossReferences.outgoing.length, 26);
  assert.equal(DP_MASTERBOOK.crossReferences.incoming.length, 24);
  assert.equal(DP_MASTERBOOK.rawConcepts.length, 133);
  assert.equal(DP_MASTERBOOK.corpora.length, 3);
  assert.equal(DP_MASTERBOOK.rotaVatican.length, 18);

  // Every chapter 1..27 present with full text
  for (let i = 0; i < DP_MASTERBOOK.chapters.length; i += 1) {
    const ch = DP_MASTERBOOK.chapters[i];
    assert.equal(ch.number, i + 1);
    assert.ok(ch.title.length > 0);
    assert.ok(ch.content.length > 200, `Chapter ${ch.number} content unexpectedly short`);
  }

  // Incoming cross-references must not contain leaked markdown table headers
  assert.ok(
    DP_MASTERBOOK.crossReferences.incoming.every((r) => /^Konzept \d+/.test(r.concept)),
    'Cross-reference incoming rows must all match Konzept NN',
  );

  // Raw concepts RK-001..RK-133
  assert.equal(DP_MASTERBOOK.rawConcepts[0].id, 'RK-001');
  assert.equal(DP_MASTERBOOK.rawConcepts[132].id, 'RK-133');

  // Filter helpers
  const pniaHits = filterMasterbookChapters(DP_MASTERBOOK.chapters, 'PNIA');
  assert.ok(pniaHits.some((c) => c.number === 1));

  const pdfRawHits = filterRawConcepts(DP_MASTERBOOK.rawConcepts, '', 'pdf');
  assert.ok(pdfRawHits.length > 0);
  assert.ok(pdfRawHits.every((r) => r.fileType === 'pdf'));

  const kryptoHit = filterRawConcepts(DP_MASTERBOOK.rawConcepts, 'Krypto-Fiat', 'all');
  assert.ok(kryptoHit.some((r) => r.id === 'RK-001'));
});

test('all extracted PDF datasets match exact lossless row counts and vision/title metadata', () => {
  assert.equal(ATLAS_ARCHITECTURE.pillars.length, 6);
  assert.equal(EARTH_ZERO_POINTS.points.length, 50);
  assert.equal(FOCUS_COUNTRIES.length, 8);
  assert.equal(GERMAN_STATES.length, 16);
  assert.equal(OVERSIGHT_BODIES.length, 132);
  assert.equal(GOVERNMENTS_REGISTRY.length, 208);
  assert.equal(STATES_MASTER.length, 206); // Erde + 205 Staaten/Gebiete
  assert.equal(BORDERS_MATRIX.length, 204);

  assert.ok(AUTHOR_VISION.author.includes('Daniel Pohl'));
  assert.ok(AUTHOR_VISION.visionTitle.includes('MyVision: from Daniel Pohl'));
  assert.equal(EDITORIAL_TITLE_VARIANTS.length, 4);

  // Verify exact verbatim bilingual heading used on the 3D Live-Sync Circular Banner, below the Angel & Portal headers
  assert.equal(
    DEDICATION_SHORT.de,
    'Keine neue Religion, sondern ein gemeinsames Band der Liebe: In höchstem Respekt und herzlicher Verbundenheit mit allen Religionen, Konfessionen und Glaubensgemeinschaften – vereint als eine Himmlische Familie in Frieden, Freiheit, Vergebung, Nächstenliebe, Hoffnung und Zuversicht.',
  );
  assert.equal(
    DEDICATION_SHORT.en,
    'Not a new religion, but a shared bond of love: In the utmost respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence.',
  );

  const expectedCounts: Record<string, number> = {
    'global-geographic': 9,
    'geodetic-fundamental': 8,
    'vertical-elevation': 7,
    'kilometre-zero': 16,
    'scientific-systems': 10,
  };
  for (const [catId, expected] of Object.entries(expectedCounts)) {
    assert.equal(
      filterZeroPoints(EARTH_ZERO_POINTS.points, '', catId).length,
      expected,
      `Zero points mismatch for ${catId}`,
    );
  }

  const counts = countGovernmentStatuses(GOVERNMENTS_REGISTRY);
  assert.equal(counts.total, 208);
  assert.equal(counts.sovereign, 192);
  assert.equal(counts.deFacto, 12);
  assert.equal(counts.parallel, 4);

  for (let i = 0; i < GOVERNMENTS_REGISTRY.length; i += 1) {
    assert.equal(GOVERNMENTS_REGISTRY[i].id, i + 1);
    assert.ok(GOVERNMENTS_REGISTRY[i].state.length > 0);
    assert.ok(GOVERNMENTS_REGISTRY[i].government.length > 0);
    assert.ok(GOVERNMENTS_REGISTRY[i].officialPortal.length > 0);
  }
  for (let i = 0; i < OVERSIGHT_BODIES.length; i += 1) {
    assert.equal(OVERSIGHT_BODIES[i].id, i + 1);
    assert.ok(OVERSIGHT_BODIES[i].name.length > 0);
  }
  for (let i = 0; i < GERMAN_STATES.length; i += 1) {
    assert.equal(GERMAN_STATES[i].index, i + 1);
    assert.ok(GERMAN_STATES[i].portalUrl.startsWith('https://'));
  }
  assert.equal(STATES_MASTER[0].state, 'Erde');
  for (let i = 1; i < STATES_MASTER.length; i += 1) {
    assert.equal(STATES_MASTER[i].nr, String(i));
    assert.ok(STATES_MASTER[i].state.length > 0);
  }

  const serialized = JSON.stringify({
    GOVERNMENTS_REGISTRY,
    STATES_MASTER,
    BORDERS_MATRIX,
    OVERSIGHT_BODIES,
    EARTH_ZERO_POINTS,
    FOCUS_COUNTRIES,
    GERMAN_STATES,
  });
  assert.equal(serialized.includes('weitere Einträge folgen'), false);
  assert.equal(serialized.includes('TODO'), false);
});

test('search, filter, and pagination logic work accurately across registers', () => {
  const deGovs = filterGovernments(GOVERNMENTS_REGISTRY, 'Merz', 'Souveräner Staat');
  assert.ok(deGovs.some((g) => g.state === 'Deutschland' && g.id === 38));

  const parallel = filterGovernments(GOVERNMENTS_REGISTRY, '', 'Parallele Regierung');
  assert.equal(parallel.length, 4);

  const swiss = filterStatesMaster(STATES_MASTER, 'Schweiz');
  assert.ok(swiss.some((s) => s.iso3 === 'CHE' && s.tld === '.ch'));

  const islands = filterBordersMatrix(BORDERS_MATRIX, '', 'island');
  assert.ok(islands.length > 30);
  assert.ok(islands.every((b) => b.countTotal === 0));

  const specialBorders = filterBordersMatrix(BORDERS_MATRIX, 'Dänemark', 'special');
  assert.ok(specialBorders.some((b) => b.countRecognized === 1 && b.countTotal === 3));

  const ukrat = filterOversightBodies(OVERSIGHT_BODIES, 'Unabhängiger Kontrollrat', 'all');
  assert.ok(ukrat.some((o) => o.id === 4));

  const page2 = paginateItems(GOVERNMENTS_REGISTRY, 2, 50);
  assert.equal(page2.items.length, 50);
  assert.equal(page2.startIndex, 51);
  assert.equal(page2.endIndex, 100);
  assert.equal(page2.totalPages, 5);

  const all = paginateItems(GOVERNMENTS_REGISTRY, 1, 'all');
  assert.equal(all.items.length, 208);
  assert.equal(all.totalPages, 1);
});

test('all 237 official world languages A-Z are losslessly included with unique IDs, RTL metadata, and instant built-in packs', () => {
  assert.equal(WORLD_OFFICIAL_LANGUAGES.length, 237);

  // Unique IDs and all 26 letters A-Z covered
  const ids = new Set(WORLD_OFFICIAL_LANGUAGES.map((l) => l.id));
  assert.equal(ids.size, WORLD_OFFICIAL_LANGUAGES.length);
  for (const letter of OFFICIAL_LANGUAGE_LETTERS) {
    assert.ok(
      WORLD_OFFICIAL_LANGUAGES.some((l) => l.letter === letter),
      `Missing official languages for letter ${letter}`,
    );
  }

  // Spot-check every single tricky / regional / indigenous / cross-ref language from A to Z
  const mustExistNames = [
    'Abasinisch', 'Adygeisch', 'Afrikaans', 'Albanisch', 'Amharisch', 'Arabisch',
    'Aranesisch', 'Araona', 'Armenisch', 'Aseri', 'Assamesisch', 'Awarisch', 'Aymara',
    'Balkarisch', 'Baskisch', 'Baschkirisch', 'Baure', 'Belarussisch', 'Bengalisch',
    'Bésiro', 'Bhutia', 'Birmanisch', 'Bislama (englisches Kreolisch)', 'Bodo', 'Bosnisch',
    'Bulgarisch', 'Burgenlandkroatisch', 'Burjatisch',
    'Canichana', 'Cavineño', 'Cayubaba', 'Chácobo', 'Chakassisch', 'Chamorro', 'Chichewa',
    'Chimán', '(Hoch-)Chinesisch (Putonghua)', 'Chipaya', 'Chuukesisch', 'Cook Islands Maori',
    'Dänisch', 'Deutsch', 'Dhivehi', 'Dogri', 'Dzongkha',
    'Englisch', 'Ese ejja', 'Estnisch',
    'Färöisch', 'Fidschi', 'Filipino', 'Finnisch', 'Französisch',
    'Gagausisch', 'Galicisch', 'Garo', 'Gascognisch (siehe Aranesisch)', 'Georgisch',
    'Griechisch', 'Grönländisch', 'Guaraní', 'Guarayu', 'Gujarati', 'Gurung',
    'Haitianisch-Kreolisch', 'Hawaiisch', 'Hebräisch', 'Hindi',
    'Indonesisch', 'Inguschisch', 'Inuinnaqtun', 'Inuktitut', 'Irisch', 'Isländisch', 'Italienisch', 'Itonama',
    'Jakutisch', 'Japanisch',
    'Kabardinisch', 'Kalaallisut (siehe Grönländisch)', 'Kalmückisch', 'Kannada', 'Kantonesisch',
    'Karakalpakisch', 'Karatschaiisch', 'Karolinisch', 'Kasachisch', 'Kashmiri',
    'Kastilisch (siehe Spanisch)', 'Katalanisch', 'Khasi', 'Khmer', 'Kichwa (siehe Quechua)',
    'Kinyarwanda', 'Kirgisisch', 'Kiribatisch', 'Kirundi', 'Kiswahili', 'Kokborok', 'Komi',
    'Konkani', 'Koreanisch', 'Kosraeanisch', 'Kroatisch', 'Kurdisch',
    'Ladinisch', 'Laotisch', 'Latein', 'Leco', 'Lepcha', 'Lettisch', 'Limbu', 'Litauisch', 'Luxemburgisch',
    'Machajuyai-Kallawaya', 'Machineri', 'Malagasy', 'Malaiisch', 'Malayalam', 'Maltesisch',
    'Mangar', 'Maori', 'Marathi', 'Mari', 'Marokkanisches Tamazight', 'Maropa', 'Marshallesisch',
    'Mazedonisch', 'Meitei', 'Mizo', 'Mojeño-trinitario', 'Mojeño-ignaciano',
    'Moldauisch (siehe Rumänisch)', 'Mongolisch', 'Montenegrinisch', 'Mordwinisch', 'Moré', 'Mosetén', 'Movima',
    'Nauruisch', 'Ndebele', 'Nepali', 'Neuseeländische Gebärdensprache', 'Newari', 'Niederdeutsch',
    'Niederländisch', 'Niedersorbisch', 'Niueanisch', 'Nord-Sotho', 'Norwegisch',
    'Obersorbisch', 'Okzitanisch (siehe Aranesisch)', 'Oriya', 'Ossetisch',
    'Pacawara', 'Palauisch', 'Panjabi', 'Papiamento', 'Paschtu', "Pauserna-Guarasug'wä",
    'Persisch', 'Pohnpeanisch', 'Polnisch', 'Portugiesisch',
    'Quechua',
    'Rai', 'Rarotongaisch (siehe Cook Islands Maori)', 'Rätoromanisch (Bündnerromanisch)',
    'Rumänisch', 'Russisch', 'Russinisch',
    'Samoanisch', 'Sango', 'Santali', 'Schottisch-Gälisch', 'Schwedisch', 'Serbisch',
    'Serbokroatisch (siehe Bosnisch, Kroatisch, Montenegrinisch, Serbisch)', 'Sesotho',
    'Seychellen-Kreolisch', 'Sherpa', 'Shona', 'Shuar', 'Singhalesisch', 'Sirionó', 'Siswati',
    'Slowakisch', 'Slowenisch', 'Sorani', 'Sorbisch (siehe Niedersorbisch und Obersorbisch)',
    'Spanisch (Kastilisch)', 'Sunwar', 'Swahili',
    'Tacana', 'Tadschikisch', 'Tamang', 'Tamazight', 'Tamilisch', 'Tapiete', 'Tatarisch',
    'Telugu', 'Tetum', 'Thai', 'Tibetisch', 'Tigrinja', 'Tongaisch', 'Toromona', 'Tschechisch',
    'Tschetschenisch', 'Tschuwaschisch', 'Tsonga', 'Tswana', 'Türkisch', 'Turkmenisch',
    'Tuvaluisch', 'Tuwinisch',
    'Udmurtisch', 'Uigurisch', 'Ukrainisch', 'Ulithisch', 'Ungarisch', 'Urdu', 'Usbekisch',
    'Venda', 'Vietnamesisch',
    'Walisisch', 'Weenhayek', 'Westfriesisch', 'Woleaianisch',
    'Xhosa',
    'Yapesisch', 'Yawanawá', 'Yuki', 'Yuracaré',
    'Zamuco', 'Zhuang', 'Zulu',
  ];

  const existingNames = new Set(WORLD_OFFICIAL_LANGUAGES.map((l) => l.nameDe));
  for (const name of mustExistNames) {
    assert.ok(existingNames.has(name), `Forgotten official language: ${name}`);
  }
  assert.equal(mustExistNames.length, 237);

  // Filter helpers
  assert.ok(filterOfficialLanguages(WORLD_OFFICIAL_LANGUAGES, 'Bolivien', 'ALL').length >= 30);
  assert.ok(filterOfficialLanguages(WORLD_OFFICIAL_LANGUAGES, 'Sikkim', 'ALL').length >= 10);
  assert.equal(filterOfficialLanguages(WORLD_OFFICIAL_LANGUAGES, '', 'Q').length, 1);
  assert.equal(filterOfficialLanguages(WORLD_OFFICIAL_LANGUAGES, '', 'X').length, 1);

  // Built-in instant packs integrity (all 19 requested world & cultural heritage editions)
  const requiredBuiltins = [
    'deutsch',
    'englisch',
    'latein',
    'spanisch',
    'italienisch',
    'schweizerdeutsch',
    'portugiesisch',
    'irisch',
    'schwedisch',
    'finnisch',
    'daenisch',
    'chinesisch',
    'japanisch',
    'tao-klassisch',
    'germanisch',
    'nordisch',
    'keltisch',
    'arabisch',
    'franzoesisch',
  ];
  for (const id of requiredBuiltins) {
    const pack = BUILTIN_TRANSLATION_PACKS[id];
    assert.ok(pack, `Missing required built-in language pack: ${id}`);
    assert.equal(pack.coreValues.length, 5, `Pack ${id} must have 5 core values`);
    assert.ok(pack.bannerDedication.length > 25, `Pack ${id} bannerDedication too short`);
    assert.ok(pack.bannerTranscription.length > 25, `Pack ${id} bannerTranscription too short`);
    assert.ok(pack.pipButtonLabel, `Pack ${id} missing pipButtonLabel`);
    assert.ok(pack.hideControlsLabel, `Pack ${id} missing hideControlsLabel`);
  }
  assert.equal(BUILTIN_TRANSLATION_PACKS.arabisch.direction, 'rtl');
  assert.equal(BUILTIN_TRANSLATION_PACKS['tao-klassisch'].isNonLatin, true);
  assert.equal(BUILTIN_TRANSLATION_PACKS.chinesisch.isNonLatin, true);
});

test('chronological PiP archive includes all 11 uploaded files with valid timestamps, disk integrity, and multi-format helpers', () => {
  assert.equal(CHRONOLOGICAL_UPLOADED_DOCUMENTS.length, 11);

  const ids = new Set<string>();
  for (const doc of CHRONOLOGICAL_UPLOADED_DOCUMENTS) {
    assert.ok(!ids.has(doc.id), `Duplicate chronological document id: ${doc.id}`);
    ids.add(doc.id);
    const diskPath = path.join(process.cwd(), 'public', doc.url);
    assert.ok(fs.existsSync(diskPath), `Missing chronological asset on disk: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 0, `Empty asset on disk: ${diskPath}`);
    assert.ok(Number.isFinite(Date.parse(doc.timestampIso)), `Invalid ISO timestamp: ${doc.timestampIso}`);
  }

  // DP Masterbook Lettre (17,033 pages / 35.5 MB) streams directly as PDF in both PiP and OriginalPdfsView
  const lettreDoc = CHRONOLOGICAL_UPLOADED_DOCUMENTS.find((d) => d.id === 'doc-08-dp-masterbook-lettre');
  assert.ok(lettreDoc);
  assert.equal(lettreDoc.previewKind, 'pdf');
  const lettreOrig = ORIGINAL_PDFS.find((p) => p.id === 'dp-masterbook-lettre');
  assert.ok(lettreOrig);
  assert.equal(lettreOrig.previewable, true);

  // Every Original PDF maps to a chronological PiP document
  for (const pdf of ORIGINAL_PDFS) {
    assert.ok(
      findChronologicalDocIdByOriginalPdfId(pdf.id),
      `Missing chronological PiP mapping for Original PDF: ${pdf.id}`,
    );
  }

  // Chronological sorting asc vs desc
  const asc = sortDocumentsChronologically(CHRONOLOGICAL_UPLOADED_DOCUMENTS, 'asc');
  const desc = sortDocumentsChronologically(CHRONOLOGICAL_UPLOADED_DOCUMENTS, 'desc');
  assert.equal(asc[0].id, 'doc-01-global-earth-zero-points');
  assert.equal(asc[asc.length - 1].id, 'doc-11-gesamtbuendelung-mit-praeambel');
  assert.equal(desc[0].id, 'doc-11-gesamtbuendelung-mit-praeambel');
  assert.equal(desc[desc.length - 1].id, 'doc-01-global-earth-zero-points');

  // Filtering by format and query
  assert.equal(filterChronologicalDocuments(CHRONOLOGICAL_UPLOADED_DOCUMENTS, '', 'MD').length, 1);
  assert.equal(filterChronologicalDocuments(CHRONOLOGICAL_UPLOADED_DOCUMENTS, '', 'PDF').length, 10);
  const preambleHits = filterChronologicalDocuments(
    CHRONOLOGICAL_UPLOADED_DOCUMENTS,
    'Präambel',
    'ALL',
  );
  assert.ok(preambleHits.some((d) => d.id === 'doc-10-praeambel-vorschaltseite'));
  assert.ok(preambleHits.some((d) => d.id === 'doc-11-gesamtbuendelung-mit-praeambel'));

  // Multi-format detection
  assert.deepEqual(detectFileFormat('report.pdf'), { format: 'PDF', previewKind: 'pdf' });
  assert.deepEqual(detectFileFormat('DP_MASTERBOOK.md'), { format: 'MD', previewKind: 'markdown' });
  assert.deepEqual(detectFileFormat('notes.txt'), { format: 'TXT', previewKind: 'text' });
  assert.deepEqual(detectFileFormat('data.json'), { format: 'JSON', previewKind: 'text' });
  assert.deepEqual(detectFileFormat('photo.webp'), { format: 'IMAGE', previewKind: 'image' });
  assert.deepEqual(detectFileFormat('angel.glb'), { format: 'GLB', previewKind: 'other' });

  // Timestamp formatting
  const formatted = formatChronologicalTimestamp('2026-12-14T18:38:19Z');
  assert.equal(formatted.dateLabel, '14.12.2026');
  assert.equal(formatted.timeLabel, '18:38:19 UTC');
});
