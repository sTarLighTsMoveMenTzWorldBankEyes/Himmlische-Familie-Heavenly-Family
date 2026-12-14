import { jsPDF } from 'jspdf';
import {
  COMPENDIUM_CATALOG,
  CORE_VALUES,
  CompendiumDocument,
  DEDICATION_SHORT,
  NON_BINDING_NOTICE,
} from '../data/valuesAndCompendiums';
import {
  buildCombinedAtlasPdfModel,
  buildCompendiumPdfModel,
  PdfDocumentModel,
} from './compendiumLogic';

/**
 * Converts typographic dashes/quotes outside standard Latin-1 so built-in PDF fonts
 * render cleanly while preserving all German umlauts (ä, ö, ü, Ä, Ö, Ü, ß).
 */
function sanitizePdfText(text: string): string {
  return text
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u201E\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\u2022/g, '-');
}

function renderStandardCompendiumPdf(model: PdfDocumentModel): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 20;
  const maxWidth = pageWidth - marginX * 2;
  let cursorY = 22;

  const drawPageFrame = () => {
    doc.setDrawColor(196, 162, 92);
    doc.setLineWidth(0.35);
    doc.rect(11, 11, pageWidth - 22, pageHeight - 22);
  };

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - 24) {
      doc.addPage();
      drawPageFrame();
      cursorY = 22;
    }
  };

  drawPageFrame();

  // Header kicker
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(148, 114, 48);
  doc.text(sanitizePdfText(model.headerSubtitle), marginX, cursorY);
  cursorY += 7;

  // Title
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(18, 26, 46);
  const titleLines = doc.splitTextToSize(sanitizePdfText(model.title), maxWidth);
  doc.text(titleLines, marginX, cursorY);
  cursorY += titleLines.length * 7.2 + 2;

  // Subtitle
  doc.setFont('times', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(76, 84, 102);
  const subLines = doc.splitTextToSize(sanitizePdfText(model.subtitle), maxWidth);
  doc.text(subLines, marginX, cursorY);
  cursorY += subLines.length * 5.2 + 5;

  // Divider
  doc.setDrawColor(214, 188, 130);
  doc.setLineWidth(0.4);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
  cursorY += 7;

  // Non-Binding Disclaimer Box
  doc.setFillColor(249, 246, 238);
  doc.setDrawColor(214, 188, 130);
  const discDeLines = doc.splitTextToSize(sanitizePdfText(model.disclaimerDe), maxWidth - 10);
  const discEnLines = doc.splitTextToSize(sanitizePdfText(model.disclaimerEn), maxWidth - 10);
  const boxHeight = 12 + (discDeLines.length + discEnLines.length) * 4.4 + 4;
  ensureSpace(boxHeight + 6);

  doc.roundedRect(marginX, cursorY, maxWidth, boxHeight, 2, 2, 'FD');
  let boxY = cursorY + 6.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(130, 96, 36);
  doc.text(sanitizePdfText(model.disclaimerHeading), marginX + 5, boxY);
  boxY += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(44, 52, 68);
  doc.text(discDeLines, marginX + 5, boxY);
  boxY += discDeLines.length * 4.3 + 2.5;

  doc.setFont('helvetica', 'italic');
  doc.setTextColor(72, 80, 96);
  doc.text(discEnLines, marginX + 5, boxY);

  cursorY += boxHeight + 9;

  // Sections
  for (const section of model.sections) {
    ensureSpace(16);
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(22, 32, 56);
    doc.text(sanitizePdfText(section.heading), marginX, cursorY);
    cursorY += 6.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(40, 46, 58);

    for (const para of section.paragraphs) {
      const lines = doc.splitTextToSize(sanitizePdfText(para), maxWidth);
      ensureSpace(lines.length * 4.7 + 3);
      doc.text(lines, marginX, cursorY);
      cursorY += lines.length * 4.7 + 2.8;
    }

    cursorY += 4;
  }

  // Dedication Footer Block
  const dedDeLines = doc.splitTextToSize(sanitizePdfText(model.dedicationDe), maxWidth - 10);
  const dedEnLines = doc.splitTextToSize(sanitizePdfText(model.dedicationEn), maxWidth - 10);
  const dedHeight = 14 + (dedDeLines.length + dedEnLines.length) * 4.6;
  ensureSpace(dedHeight + 8);

  doc.setDrawColor(196, 162, 92);
  doc.setLineWidth(0.35);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
  cursorY += 7;

  doc.setFont('times', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(30, 38, 56);
  doc.text(dedDeLines, marginX + 5, cursorY);
  cursorY += dedDeLines.length * 4.6 + 3;

  doc.setTextColor(74, 82, 98);
  doc.text(dedEnLines, marginX + 5, cursorY);

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(125, 130, 142);
    doc.text(
      sanitizePdfText(`Unverbindliche Orientierungssammlung - Seite ${p} / ${totalPages}`),
      pageWidth / 2,
      pageHeight - 14,
      { align: 'center' },
    );
  }

  doc.save(model.filename);
}

export function downloadSingleCompendiumPdf(compendium: CompendiumDocument): void {
  const model = buildCompendiumPdfModel(compendium);
  renderStandardCompendiumPdf(model);
}

export function downloadCombinedAtlasPdf(
  compendiums: readonly CompendiumDocument[] = COMPENDIUM_CATALOG,
): void {
  const model = buildCombinedAtlasPdfModel(compendiums);
  renderStandardCompendiumPdf(model);
}

export function downloadDedicationCertificatePdf(): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Double gold ceremonial border
  doc.setDrawColor(186, 146, 72);
  doc.setLineWidth(0.6);
  doc.rect(14, 14, pageWidth - 28, pageHeight - 28);
  doc.setLineWidth(0.2);
  doc.rect(17, 17, pageWidth - 34, pageHeight - 34);

  let y = 30;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(152, 116, 48);
  doc.text(
    sanitizePdfText('FRIEDEN & HIMMLISCHE FAMILIE  |  MYVISION: FROM DANIEL POHL'),
    pageWidth / 2,
    y,
    { align: 'center' },
  );
  y += 11;

  doc.setFont('times', 'bold');
  doc.setFontSize(21);
  doc.setTextColor(20, 28, 48);
  doc.text(sanitizePdfText('Widmung & Wertebekenntnis'), pageWidth / 2, y, {
    align: 'center',
  });
  y += 7;

  doc.setFont('times', 'italic');
  doc.setFontSize(12);
  doc.setTextColor(96, 104, 120);
  doc.text(sanitizePdfText('Dedication & Statement of Shared Values'), pageWidth / 2, y, {
    align: 'center',
  });
  y += 10;

  doc.setDrawColor(214, 184, 120);
  doc.line(55, y, pageWidth - 55, y);
  y += 10;

  // German Dedication
  doc.setFont('times', 'italic');
  doc.setFontSize(12);
  doc.setTextColor(24, 32, 50);
  const deLines = doc.splitTextToSize(sanitizePdfText(DEDICATION_SHORT.de), 146);
  doc.text(deLines, pageWidth / 2, y, { align: 'center' });
  y += deLines.length * 6 + 7;

  // English Dedication
  doc.setFont('times', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(72, 80, 98);
  const enLines = doc.splitTextToSize(sanitizePdfText(DEDICATION_SHORT.en), 146);
  doc.text(enLines, pageWidth / 2, y, { align: 'center' });
  y += enLines.length * 5.6 + 10;

  doc.setDrawColor(214, 184, 120);
  doc.line(55, y, pageWidth - 55, y);
  y += 10;

  // Five Core Values list
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(142, 108, 44);
  doc.text(
    sanitizePdfText('DIE FÜNF VERBINDENDEN GRUNDWERTE  /  FIVE UNIFYING CORE VALUES'),
    pageWidth / 2,
    y,
    { align: 'center' },
  );
  y += 9;

  for (const val of CORE_VALUES) {
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(24, 32, 50);
    doc.text(sanitizePdfText(`${val.deTitle} / ${val.enTitle}`), pageWidth / 2, y, {
      align: 'center',
    });
    y += 4.8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(64, 72, 88);
    const valLines = doc.splitTextToSize(sanitizePdfText(val.deBody), 148);
    doc.text(valLines, pageWidth / 2, y, { align: 'center' });
    y += valLines.length * 4.1 + 4;
  }

  // Footer Non-Binding Notice
  y = pageHeight - 44;
  doc.setDrawColor(214, 184, 120);
  doc.line(30, y, pageWidth - 30, y);
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(96, 102, 114);
  const footLines = doc.splitTextToSize(
    sanitizePdfText(`${NON_BINDING_NOTICE.bodyDe}  (${NON_BINDING_NOTICE.bodyEn})`),
    154,
  );
  doc.text(footLines, pageWidth / 2, y, { align: 'center' });

  doc.save('Widmungs_Urkunde_Himmlische_Familie_DE_EN.pdf');
}
