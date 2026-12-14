import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { PortalTranslationPack } from './src/types/portalTranslation.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Server-side in-memory cache so repeated selections of any language are instantaneous
const translationCache = new Map<string, PortalTranslationPack>();

let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

const PORTAL_TRANSLATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    nativeLanguageName: { type: Type.STRING },
    scriptName: { type: Type.STRING },
    direction: { type: Type.STRING },
    isNonLatin: { type: Type.BOOLEAN },
    bannerDedication: { type: Type.STRING },
    bannerTranscription: { type: Type.STRING },
    brandTitle: { type: Type.STRING },
    navValues: { type: Type.STRING },
    navCompendiums: { type: Type.STRING },
    navPipeline: { type: Type.STRING },
    headerActionLabel: { type: Type.STRING },
    languageButtonLabel: { type: Type.STRING },
    peaceButtonTitle: { type: Type.STRING },
    peaceButtonSubtitle: { type: Type.STRING },
    cameraSanctuary: { type: Type.STRING },
    cameraBanner: { type: Type.STRING },
    cameraWings: { type: Type.STRING },
    cameraZeroPoints: { type: Type.STRING },
    cameraHalo: { type: Type.STRING },
    pauseLabel: { type: Type.STRING },
    resumeLabel: { type: Type.STRING },
    flowSlowLabel: { type: Type.STRING },
    flowHarmonicLabel: { type: Type.STRING },
    flowFlowingLabel: { type: Type.STRING },
    modalSubtitle: { type: Type.STRING },
    tabValues: { type: Type.STRING },
    tabCompendiums: { type: Type.STRING },
    tabPipeline: { type: Type.STRING },
    foundationHeading: { type: Type.STRING },
    foundationLead: { type: Type.STRING },
    foundationInclusivity: { type: Type.STRING },
    coreValues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          body: { type: Type.STRING },
          transcription: { type: Type.STRING },
        },
        required: ['id', 'title', 'body', 'transcription'],
      },
    },
    dedicationHeading: { type: Type.STRING },
    dedicationSubline: { type: Type.STRING },
    dedicationText: { type: Type.STRING },
    dedicationTranscription: { type: Type.STRING },
    nonBindingTitle: { type: Type.STRING },
    nonBindingBody: { type: Type.STRING },
    preambleKicker: { type: Type.STRING },
    authorFraming: { type: Type.STRING },
    pipelineHeading: { type: Type.STRING },
    pipelineIntro: { type: Type.STRING },
    transcriptionNote: { type: Type.STRING },
    pipButtonLabel: { type: Type.STRING },
    hideControlsLabel: { type: Type.STRING },
    showControlsLabel: { type: Type.STRING },
  },
  required: [
    'nativeLanguageName',
    'scriptName',
    'direction',
    'isNonLatin',
    'bannerDedication',
    'bannerTranscription',
    'brandTitle',
    'navValues',
    'navCompendiums',
    'navPipeline',
    'headerActionLabel',
    'languageButtonLabel',
    'peaceButtonTitle',
    'peaceButtonSubtitle',
    'cameraSanctuary',
    'cameraBanner',
    'cameraWings',
    'cameraZeroPoints',
    'cameraHalo',
    'pauseLabel',
    'resumeLabel',
    'flowSlowLabel',
    'flowHarmonicLabel',
    'flowFlowingLabel',
    'modalSubtitle',
    'tabValues',
    'tabCompendiums',
    'tabPipeline',
    'foundationHeading',
    'foundationLead',
    'foundationInclusivity',
    'coreValues',
    'dedicationHeading',
    'dedicationSubline',
    'dedicationText',
    'dedicationTranscription',
    'nonBindingTitle',
    'nonBindingBody',
    'preambleKicker',
    'authorFraming',
    'pipelineHeading',
    'pipelineIntro',
    'transcriptionNote',
    'pipButtonLabel',
    'hideControlsLabel',
    'showControlsLabel',
  ],
};

function buildTranslationPrompt(
  languageNameDe: string,
  autonym: string,
  regions: string,
  direction: 'ltr' | 'rtl',
  scriptType: 'latin' | 'non-latin',
): string {
  return `Translate and transcribe the entire "Himmlische Familie – Friedensportal" (Heavenly Family Peace Portal) into the target official language:
- Target language (German name): ${languageNameDe}
- Native / local name (Autonym): ${autonym}
- Official regions/countries: ${regions}
- Expected writing direction: ${direction}
- Expected script type: ${scriptType}

CRITICAL RULES:
1. Preserve the respectful, dignified, inclusive, interfaith peace tone ("Himmlische Familie / Heavenly Family") with deep respect for all religions, denominations, faith communities, and non-religious people.
2. For non-Latin scripts (e.g. Arabic, Cyrillic, Chinese, Japanese, Korean, Devanagari, Tibetan, Ethiopic, Georgian, Armenian, Greek, Hebrew, Thaana, Thai, Khmer, Myanmar, Tamil, Telugu, Kannada, Malayalam, Bengali, Gurmukhi, Odia, Inuktitut syllabics, Ol Chiki, etc.):
   - Write the authentic native script in all translated fields.
   - ALSO provide a clean, accurate, pronounceable Latin phonetic transcription (Transkription / Romanisierung) in "bannerTranscription", "dedicationTranscription", and each core value's "transcription".
3. For Latin-script languages (including indigenous languages such as Quechua, Aymara, Guaraní, Araona, Baure, Chipaya, Maori, Zulu, Xhosa, Basque, Welsh, etc.):
   - Write the authentic translation in the target language.
   - Set "bannerTranscription" to a clear German/English bilingual gloss or readable phonetic pronunciation guide for the dedication sentence.
4. For Sign Language ("Neuseeländische Gebärdensprache" / NZSL):
   - Provide respectful NZSL Gloss notation in uppercase (e.g. "RESPECT DEEP ALL RELIGION FAITH COMMUNITY TOGETHER ONE HEAVENLY FAMILY PEACE FREEDOM FORGIVENESS LOVE HOPE") in bannerDedication/dedicationText, and a warm natural-language explanatory transcription in bannerTranscription/dedicationTranscription.
5. For endangered or low-resource indigenous official languages (e.g., Bolivian Amazonian/Andean or small Micronesian/Caucasian languages), translate as faithfully and respectfully as known linguistics allow, and transparently note in "transcriptionNote" if closely related regional orthography or respectful bilingual glossing was used.
6. NEVER include any email addresses, URLs, or markdown formatting in any JSON string.
7. Keep UI labels (nav*, camera*, tab*, flow*, pause*, resume*, brandTitle, headerActionLabel) concise so they fit cleanly in single-line buttons.

SOURCE TEXTS TO TRANSLATE (German + English reference):
- brandTitle: "Himmlische Familie" / "Heavenly Family"
- navValues: "Wertebekenntnis" / "Statement of Values"
- navCompendiums: "PDF-Kompendien" / "PDF Compendiums"
- navPipeline: "3D & Open3D"
- headerActionLabel: "Masterbook & 8 PDFs"
- languageButtonLabel: Short label for the language button (e.g., native name of this language)
- peaceButtonTitle: "Frieden & Himmlische Familie" / "Peace & Heavenly Family"
- peaceButtonSubtitle: "Werte, Masterbook & 8 PDFs" / "Values, Masterbook & 8 PDFs"
- cameraSanctuary: "Gesamtansicht" / "Full View"
- cameraBanner: "Live-Banner" / "Live Banner"
- cameraWings: "Flügel" / "Wings"
- cameraZeroPoints: "Zero Points"
- cameraHalo: "Nimbus" / "Halo"
- pauseLabel: "Ruhe" / "Pause"
- resumeLabel: "Fortsetzen" / "Resume"
- flowSlowLabel: "Sanft" / "Gentle"
- flowHarmonicLabel: "Harmonisch" / "Harmonic"
- flowFlowingLabel: "Fließend" / "Flowing"
- modalSubtitle: "Unverbindliche Wissens- und Friedenssammlung" / "Non-Binding Knowledge & Peace Collection"
- tabValues: "Wertebekenntnis & Widmung" / "Values & Dedication"
- tabCompendiums: "PDF-Kompendien & Register (Unverbindlich)" / "PDF Compendiums & Registers (Non-Binding)"
- tabPipeline: "3D-Engel & Open3D" / "3D Angel & Open3D"
- bannerDedication & dedicationText (EXACT MEANING):
  DE: "Keine neue Religion, sondern ein gemeinsames Band der Liebe: In höchstem Respekt und herzlicher Verbundenheit mit allen Religionen, Konfessionen und Glaubensgemeinschaften – vereint als eine Himmlische Familie in Frieden, Freiheit, Vergebung, Nächstenliebe, Hoffnung und Zuversicht."
  EN: "Not a new religion, but a shared bond of love: In the utmost respect and heartfelt solidarity with all religions, denominations, and faith communities—united as one Heavenly Family in Peace, Freedom, Forgiveness, Neighborly Love, Hope, and Confidence."
- foundationHeading: "Gemeinsames Fundament & Wertebekenntnis" / "Shared Foundation & Statement of Values"
- foundationLead: "Dieses Kompendium versteht die gesamte Menschheit als eine untrennbar verbundene Gemeinschaft – getragen von gegenseitiger Achtung, unantastbarer Würde und der Vision einer friedlichen Himmlischen Familie."
- foundationInclusivity: "Ausdrückliche Klarstellung: Dies ist keine neue Religion, keine neue Glaubenslehre und kein Ersatz für irgendeinen Glauben. Vielmehr würdigt und respektiert dieses Werk alle bestehenden Religionen, Konfessionen, Glaubensgemeinschaften sowie weltanschaulichen Überzeugungen als gleichberechtigte Teile einer großen menschlichen Gemeinsamkeit."
- coreValues (exact 5 items with exact IDs):
  1. id="peace": Frieden — als gelebte Verständigung, Versöhnung und Gewaltfreiheit zwischen allen Völkern, Nationen und Gemeinschaften.
  2. id="freedom": Freiheit — als unantastbare Würde, Gewissensfreiheit und Selbstbestimmung jedes einzelnen Menschen.
  3. id="forgiveness": Vergebung — als heilende Kraft zur Überwindung von Trennung und zum gemeinsamen Neuanfang.
  4. id="neighborly-love": Nächstenliebe — als tätige Fürsorge, Solidarität, Mitgefühl und aufrichtige Liebe für alle Menschen.
  5. id="hope-confidence": Hoffnung & Zuversicht — als gemeinsamer Blick nach vorn im Vertrauen auf eine gerechte, friedliche und lebenswerte Zukunft für alle.
- dedicationHeading: "Kurze Widmungs-Version" / "Short Dedication Edition"
- dedicationSubline: "Für Portal-Button, Urkunden & Deckblätter" / "For portal button, certificates & cover sheets"
- nonBindingTitle: "Unverbindlicher Orientierungs- und Friedenshinweis" / "Non-Binding Orientation & Peace Notice"
- nonBindingBody: "Alle in diesem Portal und in den PDF-Kompendien zusammengeführten geodätischen Daten, Übersichten, Register und Texte werden rein informativ und vollkommen unverbindlich bereitgestellt. Sie dienen ausschließlich der allgemeinen Verständigung, der sachlichen Orientierung und dem friedlichen Miteinander. Es wird ausdrücklich keinerlei amtlicher, rechtlicher, institutioneller oder hoheitlicher Anspruch erhoben."
- preambleKicker: "Vorschaltseite (Präambel) · Himmlische Familie"
- authorFraming: "Dieses gemeinsame Fundament und Wertebekenntnis steht bewusst vor dem DP Masterbook v2.3, der 6-Pillar Architecture, den Global Earth Zero Points und allen weltweiten Übersichten."
- pipelineHeading: "3D-Engelsmodell verwalten" / "Manage 3D Angel Model"
- pipelineIntro: "Standardmäßig schwebt der integrierte geometrische Licht-Engel mit Earth-Zero-Points-Sphäre. Sie können jederzeit eine über Open3D vorbereitete .glb-Datei direkt im Browser laden."
- transcriptionNote: A brief 1-sentence note in German explaining the script & transcription choice for this language.
- pipButtonLabel: Short label for "Bild-in-Bild" / "Picture-in-Picture"
- hideControlsLabel: Short label for "Ansichten ausblenden" / "Hide Views"
- showControlsLabel: Short label for "3D-Ansichten einblenden" / "Show 3D Views"

Return ONLY valid JSON matching the schema.`;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(getGeminiClient()),
      cachedLanguages: translationCache.size,
    });
  });

  app.post('/api/translate-portal', async (req, res) => {
    const body = req.body as Partial<{
      languageId: string;
      languageNameDe: string;
      autonym: string;
      regions: string;
      direction: 'ltr' | 'rtl';
      scriptType: 'latin' | 'non-latin';
    }>;

    const languageId = typeof body.languageId === 'string' ? body.languageId.trim().slice(0, 80) : '';
    const languageNameDe =
      typeof body.languageNameDe === 'string' ? body.languageNameDe.trim().slice(0, 120) : '';
    const autonym =
      typeof body.autonym === 'string' ? body.autonym.trim().slice(0, 120) : languageNameDe;
    const regions =
      typeof body.regions === 'string' ? body.regions.trim().slice(0, 400) : '';
    const direction = body.direction === 'rtl' ? 'rtl' : 'ltr';
    const scriptType = body.scriptType === 'non-latin' ? 'non-latin' : 'latin';

    if (!languageId || !languageNameDe) {
      res.status(400).json({
        error: 'Sprach-ID und Sprachname sind erforderlich.',
      });
      return;
    }

    const cached = translationCache.get(languageId);
    if (cached) {
      res.json({ pack: cached, cached: true });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Die Live-Transkription benötigt einen konfigurierten Gemini API-Schlüssel im Bereich Settings > Secrets.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: buildTranslationPrompt(
          languageNameDe,
          autonym,
          regions,
          direction,
          scriptType,
        ),
        config: {
          systemInstruction:
            'You are a master multilingual philologist, translator, and phonetic transcriber specializing in all official and indigenous languages of the world. Always output clean, faithful JSON with zero email addresses.',
          responseMimeType: 'application/json',
          responseSchema: PORTAL_TRANSLATION_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: `Leere Antwort bei der Transkription für ${languageNameDe}. Bitte erneut versuchen.`,
        });
        return;
      }

      const parsed = JSON.parse(rawText) as Omit<
        PortalTranslationPack,
        'languageId' | 'languageNameDe'
      >;

      // Strip any accidental email strings defensively
      const sanitize = (val: string) =>
        String(val ?? '').replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '');

      const pack: PortalTranslationPack = {
        languageId,
        languageNameDe,
        nativeLanguageName: sanitize(parsed.nativeLanguageName) || autonym,
        scriptName: sanitize(parsed.scriptName) || (scriptType === 'non-latin' ? 'Originalschrift' : 'Lateinisch'),
        direction: parsed.direction === 'rtl' ? 'rtl' : direction,
        isNonLatin: Boolean(parsed.isNonLatin ?? scriptType === 'non-latin'),
        bannerDedication: sanitize(parsed.bannerDedication),
        bannerTranscription: sanitize(parsed.bannerTranscription),
        brandTitle: sanitize(parsed.brandTitle),
        navValues: sanitize(parsed.navValues),
        navCompendiums: sanitize(parsed.navCompendiums),
        navPipeline: sanitize(parsed.navPipeline),
        headerActionLabel: sanitize(parsed.headerActionLabel),
        languageButtonLabel: sanitize(parsed.languageButtonLabel) || autonym,
        peaceButtonTitle: sanitize(parsed.peaceButtonTitle),
        peaceButtonSubtitle: sanitize(parsed.peaceButtonSubtitle),
        cameraSanctuary: sanitize(parsed.cameraSanctuary),
        cameraBanner: sanitize(parsed.cameraBanner),
        cameraWings: sanitize(parsed.cameraWings),
        cameraZeroPoints: sanitize(parsed.cameraZeroPoints),
        cameraHalo: sanitize(parsed.cameraHalo),
        pauseLabel: sanitize(parsed.pauseLabel),
        resumeLabel: sanitize(parsed.resumeLabel),
        flowSlowLabel: sanitize(parsed.flowSlowLabel),
        flowHarmonicLabel: sanitize(parsed.flowHarmonicLabel),
        flowFlowingLabel: sanitize(parsed.flowFlowingLabel),
        modalSubtitle: sanitize(parsed.modalSubtitle),
        tabValues: sanitize(parsed.tabValues),
        tabCompendiums: sanitize(parsed.tabCompendiums),
        tabPipeline: sanitize(parsed.tabPipeline),
        foundationHeading: sanitize(parsed.foundationHeading),
        foundationLead: sanitize(parsed.foundationLead),
        foundationInclusivity: sanitize(parsed.foundationInclusivity),
        coreValues: Array.isArray(parsed.coreValues)
          ? parsed.coreValues.slice(0, 5).map((v) => ({
              id: sanitize(v.id),
              title: sanitize(v.title),
              body: sanitize(v.body),
              transcription: sanitize(v.transcription ?? ''),
            }))
          : [],
        dedicationHeading: sanitize(parsed.dedicationHeading),
        dedicationSubline: sanitize(parsed.dedicationSubline),
        dedicationText: sanitize(parsed.dedicationText),
        dedicationTranscription: sanitize(parsed.dedicationTranscription),
        nonBindingTitle: sanitize(parsed.nonBindingTitle),
        nonBindingBody: sanitize(parsed.nonBindingBody),
        preambleKicker: sanitize(parsed.preambleKicker),
        authorFraming: sanitize(parsed.authorFraming),
        pipelineHeading: sanitize(parsed.pipelineHeading),
        pipelineIntro: sanitize(parsed.pipelineIntro),
        transcriptionNote: sanitize(parsed.transcriptionNote),
        pipButtonLabel: sanitize(parsed.pipButtonLabel ?? '') || 'Bild-in-Bild',
        hideControlsLabel: sanitize(parsed.hideControlsLabel ?? '') || 'Ansichten ausblenden',
        showControlsLabel: sanitize(parsed.showControlsLabel ?? '') || '3D-Ansichten einblenden',
      };

      translationCache.set(languageId, pack);
      res.json({ pack, cached: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unbekannter Fehler';
      console.error('[translate-portal] Error:', message);
      res.status(502).json({
        error: `Die Transkription für „${languageNameDe}“ konnte derzeit nicht abgeschlossen werden (${message}).`,
      });
    }
  });

  const httpServer = http.createServer(app);

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Himmlische Familie server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
