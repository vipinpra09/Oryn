import { BadRequestError } from '../../utils/errors.js';

export const MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB limit for hackathon prototype
export const MAX_TEXT_LENGTH = 45000;

const ALLOWED_PDF_MIMES = new Set(['application/pdf', 'application/x-pdf']);

export function validatePdfFile(file: Express.Multer.File): void {
  if (!ALLOWED_PDF_MIMES.has(file.mimetype)) {
    throw new BadRequestError('Only PDF files are supported for file upload');
  }
  if (file.size <= 0) {
    throw new BadRequestError('Uploaded PDF file is empty');
  }
  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new BadRequestError('PDF file exceeds the 5 MB size limit');
  }
  // Check PDF magic bytes (%PDF-)
  const header = file.buffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    throw new BadRequestError('Invalid PDF file signature');
  }
}

export function cleanEducationalText(raw: string): string {
  const normalized = raw
    .replace(/\r\n/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (normalized.length > MAX_TEXT_LENGTH) {
    return normalized.slice(0, MAX_TEXT_LENGTH);
  }
  return normalized;
}

export async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  try {
    if (typeof (globalThis as Record<string, unknown>).DOMMatrix === 'undefined') {
      (globalThis as Record<string, unknown>).DOMMatrix = class DOMMatrixStub {
        a = 1; b = 0; c = 0; d = 1; e = 0; f = 0;
      };
    }
    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const uint8 = new Uint8Array(buffer);
    const loadingTask = pdfjsLib.getDocument({
      data: uint8,
      useSystemFonts: true,
      disableFontFace: true,
    });
    const pdf = await loadingTask.promise;
    const maxPages = Math.min(pdf.numPages, 40);
    const pages: string[] = [];

    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const strings = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .filter(Boolean);
      pages.push(strings.join(' '));
    }

    const combined = cleanEducationalText(pages.join('\n\n'));
    if (combined.length < 30) {
      throw new BadRequestError(
        'Could not extract sufficient readable text from this PDF. Please paste text or upload a text-based PDF.'
      );
    }

    return combined;
  } catch (err) {
    if (err instanceof BadRequestError) throw err;
    throw new BadRequestError(
      'Failed to parse PDF document. Ensure it is a valid, unencrypted PDF.'
    );
  }
}
