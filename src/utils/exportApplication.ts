import { Document, Packer, Paragraph, TextRun } from 'docx';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { CategoryId, GeneratedApplication, Language } from '../types';
import { getCategoryFilenameSlug } from '../data/templates';
import { sanitizeBanglaApplication } from './banglaSafety';

export function buildExportFilename(
  studentId: string,
  category: CategoryId,
  ext: 'pdf' | 'docx'
): string {
  const safeId = (studentId || 'Student').trim().replace(/[^a-zA-Z0-9_-]+/g, '_');
  const categorySlug = getCategoryFilenameSlug(category);
  return `Attendance_Application_${safeId}_${categorySlug}.${ext}`;
}

export function buildPlainTextApplication(
  app: GeneratedApplication,
  bodyText: string,
  language: Language = 'en',
  sectionValue = ''
): string {
  const safe =
    language === 'bn'
      ? sanitizeBanglaApplication(app, bodyText, sectionValue)
      : { application: app, bodyText };

  return [
    safe.application.dateLine,
    '',
    ...safe.application.toLines,
    '',
    safe.application.subject,
    '',
    safe.application.salutation,
    '',
    safe.bodyText.trim(),
    '',
    safe.application.closingTitle,
    ...safe.application.closingLines,
  ].join('\n');
}

export async function exportToDocx(params: {
  app: GeneratedApplication;
  bodyText: string;
  language: Language;
  studentId: string;
  category: CategoryId;
  sectionValue?: string;
}): Promise<void> {
  const { language, studentId, category, sectionValue = '' } = params;
  const safe =
    language === 'bn'
      ? sanitizeBanglaApplication(params.app, params.bodyText, sectionValue)
      : { application: params.app, bodyText: params.bodyText };
  const app = safe.application;
  const bodyText = safe.bodyText;

  const fontName = language === 'bn' ? 'Nirmala UI' : 'Calibri';
  const fontSize = 23; // 11.5pt
  const lineSpacing = 312; // ~1.3x

  const makeRun = (text: string, bold = false) =>
    new TextRun({
      text,
      bold,
      font: {
        ascii: fontName,
        hAnsi: fontName,
        cs: fontName,
        eastAsia: fontName,
      },
      size: fontSize,
      color: '0F172A',
    });

  const makeParagraph = (
    text: string,
    options?: { bold?: boolean; spaceAfter?: number; spaceBefore?: number }
  ) =>
    new Paragraph({
      spacing: {
        after: options?.spaceAfter ?? 120,
        before: options?.spaceBefore ?? 0,
        line: lineSpacing,
      },
      children: [makeRun(text, options?.bold)],
    });

  const children: Paragraph[] = [
    makeParagraph(app.dateLine, { spaceAfter: 200 }),
    ...app.toLines.map((line, idx) =>
      makeParagraph(line, {
        spaceAfter: idx === app.toLines.length - 1 ? 220 : 40,
      })
    ),
    makeParagraph(app.subject, { bold: true, spaceAfter: 220 }),
    makeParagraph(app.salutation, { spaceAfter: 160 }),
  ];

  const paragraphs = bodyText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  paragraphs.forEach((para) => {
    const subLines = para.split('\n').map((l) => l.trim()).filter(Boolean);
    children.push(
      new Paragraph({
        spacing: {
          after: 180,
          line: lineSpacing,
        },
        children: subLines.flatMap((line, i) =>
          i === 0
            ? [makeRun(line)]
            : [new TextRun({ break: 1 }), makeRun(line)]
        ),
      })
    );
  });

  children.push(makeParagraph(app.closingTitle, { spaceBefore: 160, spaceAfter: 180 }));
  app.closingLines.forEach((line, idx) => {
    children.push(
      makeParagraph(line, {
        bold: idx === 0,
        spaceAfter: idx === app.closingLines.length - 1 ? 0 : 40,
      })
    );
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width in twips (210mm)
              height: 16838, // A4 height in twips (297mm)
            },
            margin: {
              top: 1440,
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildExportFilename(studentId, category, 'docx');
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function exportToPdf(params: {
  app: GeneratedApplication;
  bodyText: string;
  language: Language;
  studentId: string;
  category: CategoryId;
  sectionValue?: string;
}): Promise<void> {
  const { language, studentId, category, sectionValue = '' } = params;
  const safe =
    language === 'bn'
      ? sanitizeBanglaApplication(params.app, params.bodyText, sectionValue)
      : { application: params.app, bodyText: params.bodyText };
  const app = safe.application;
  const bodyText = safe.bodyText;

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Create an isolated pure-inline-styled A4 node so Tailwind v4 oklch styles never interfere with html2canvas
  const container = document.createElement('div');
  container.id = 'aag-pdf-render-root';
  container.style.position = 'fixed';
  container.style.left = '-99999px';
  container.style.top = '0';
  container.style.width = '794px'; // A4 width at 96 DPI
  container.style.minHeight = '1123px'; // A4 height at 96 DPI
  container.style.backgroundColor = '#ffffff';
  container.style.color = '#0f172a';
  container.style.padding = '72px 76px';
  container.style.boxSizing = 'border-box';
  container.style.fontFamily =
    language === 'bn'
      ? '"Noto Sans Bengali", "Plus Jakarta Sans", sans-serif'
      : '"Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
  container.style.fontSize = language === 'bn' ? '14.5px' : '14px';
  container.style.lineHeight = '1.7';
  container.style.letterSpacing = '0px';

  const appendBlock = (
    text: string,
    styles: Partial<CSSStyleDeclaration> = {}
  ) => {
    const p = document.createElement('p');
    p.textContent = text;
    p.style.margin = '0';
    p.style.color = '#0f172a';
    p.style.letterSpacing = '0px';
    Object.assign(p.style, styles);
    container.appendChild(p);
  };

  appendBlock(app.dateLine, { marginBottom: '20px' });

  app.toLines.forEach((line, idx) => {
    appendBlock(line, {
      marginBottom: idx === app.toLines.length - 1 ? '20px' : '3px',
    });
  });

  appendBlock(app.subject, {
    fontWeight: '700',
    marginBottom: '20px',
  });

  appendBlock(app.salutation, { marginBottom: '14px' });

  const bodyParagraphs = bodyText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  bodyParagraphs.forEach((para) => {
    const el = document.createElement('p');
    el.style.margin = '0 0 14px 0';
    el.style.color = '#0f172a';
    el.style.whiteSpace = 'pre-wrap';
    el.style.letterSpacing = '0px';
    el.textContent = para;
    container.appendChild(el);
  });

  appendBlock(app.closingTitle, { marginTop: '24px', marginBottom: '18px' });

  app.closingLines.forEach((line, idx) => {
    appendBlock(line, {
      fontWeight: idx === 0 ? '600' : '400',
      marginBottom: idx === app.closingLines.length - 1 ? '0' : '3px',
    });
  });

  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      onclone: (clonedDoc) => {
        // Remove Tailwind v4 stylesheets in the cloned document to avoid oklch color-function parse errors,
        // while keeping @font-face stylesheets intact for Bangla & English fonts.
        const styleTags = Array.from(clonedDoc.querySelectorAll('style'));
        styleTags.forEach((tag) => {
          const content = tag.textContent || '';
          if (content.includes('oklch') || content.includes('--tw-')) {
            // Preserve only @font-face blocks if present
            const fontFaceMatches = content.match(/@font-face\s*\{[^}]*\}/g);
            tag.textContent = fontFaceMatches ? fontFaceMatches.join('\n') : '';
          }
        });
      },
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm
    const pdfHeight = pdf.internal.pageSize.getHeight(); // 297mm
    const imgData = canvas.toDataURL('image/png');
    const imgHeightMm = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeightMm;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeightMm);
    heightLeft -= pdfHeight;

    while (heightLeft > 2) {
      position -= pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeightMm);
      heightLeft -= pdfHeight;
    }

    pdf.save(buildExportFilename(studentId, category, 'pdf'));
  } finally {
    container.remove();
  }
}
