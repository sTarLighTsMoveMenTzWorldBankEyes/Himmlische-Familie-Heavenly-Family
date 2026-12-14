import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPENDIUM_CATALOG, CORE_VALUES } from '../data/valuesAndCompendiums';
import {
  buildCombinedAtlasPdfModel,
  buildCompendiumPdfModel,
  computeNormalizationTransform,
  filterCompendiums,
  formatDedicationClipboardText,
} from './compendiumLogic';

test('catalog contains all seven non-binding PDF compendiums and five core values', () => {
  assert.equal(COMPENDIUM_CATALOG.length, 7);
  assert.equal(CORE_VALUES.length, 5);
  assert.ok(
    COMPENDIUM_CATALOG.some((c) => c.titleDe.includes('DP Masterbook')),
    'DP Masterbook must be included',
  );
  assert.ok(
    COMPENDIUM_CATALOG.some((c) => c.titleDe.includes('Global Earth Zero Points')),
    'Global Earth Zero Points must be included',
  );
  assert.ok(
    COMPENDIUM_CATALOG.some((c) => c.titleDe.includes('Staatsregierungen')),
    'Liste der aktuellen Staatsregierungen must be included',
  );
  assert.ok(
    COMPENDIUM_CATALOG.some((c) => c.titleDe.includes('Kontrollgremien-Register')),
    'Complete Kontrollgremien-Register must be included',
  );
});

test('filterCompendiums filters cleanly by category and bilingual search query', () => {
  const atlasItems = filterCompendiums(COMPENDIUM_CATALOG, '', 'atlas');
  assert.equal(atlasItems.length, 2);

  const zeroPointSearch = filterCompendiums(COMPENDIUM_CATALOG, 'zero points', 'all');
  assert.equal(zeroPointSearch.length, 1);
  assert.equal(zeroPointSearch[0].id, 'global-earth-zero-points');

  const oversightSearch = filterCompendiums(COMPENDIUM_CATALOG, 'Kontrollgremien', 'governance');
  assert.equal(oversightSearch.length, 1);
  assert.equal(oversightSearch[0].id, 'oversight-register');

  const noMatch = filterCompendiums(COMPENDIUM_CATALOG, 'nonexistent-xyz', 'all');
  assert.equal(noMatch.length, 0);
});

test('formatDedicationClipboardText respects DE, EN, and bilingual modes', () => {
  const deOnly = formatDedicationClipboardText('de');
  assert.ok(deOnly.includes('Himmlische Familie'));
  assert.ok(!deOnly.includes('Heavenly Family'));

  const enOnly = formatDedicationClipboardText('en');
  assert.ok(enOnly.includes('Heavenly Family'));
  assert.ok(!enOnly.includes('Himmlische Familie'));

  const both = formatDedicationClipboardText('both');
  assert.ok(both.includes('Himmlische Familie'));
  assert.ok(both.includes('Heavenly Family'));
});

test('computeNormalizationTransform centers geometry at origin and scales to target height', () => {
  const result = computeNormalizationTransform(
    { x: 2, y: 1, z: -4 },
    { x: 6, y: 9, z: 0 },
    2.0,
  );
  // Size is (4, 8, 4), maxDim = 8 -> scale = 2.0 / 8 = 0.25
  // Center is (4, 5, -2) -> offset = (-1, -1.25, 0.5)
  assert.equal(result.scale, 0.25);
  assert.equal(result.offset.x, -1);
  assert.equal(result.offset.y, -1.25);
  assert.equal(result.offset.z, 0.5);

  // Degenerate zero-size bounding box gracefully defaults to scale 1
  const zeroBox = computeNormalizationTransform(
    { x: 0, y: 0, z: 0 },
    { x: 0, y: 0, z: 0 },
    2.6,
  );
  assert.equal(zeroBox.scale, 1);
});

test('PDF document builders include explicit non-binding disclaimer and all values', () => {
  const single = buildCompendiumPdfModel(COMPENDIUM_CATALOG[0]);
  assert.ok(single.disclaimerDe.includes('keinerlei amtlicher'));
  assert.ok(single.disclaimerEn.includes('No official, legal'));
  assert.equal(single.sections.length, 4);

  const combined = buildCombinedAtlasPdfModel(COMPENDIUM_CATALOG);
  assert.equal(combined.sections[2].paragraphs.length, 7);
  assert.ok(combined.filename.endsWith('.pdf'));
});
