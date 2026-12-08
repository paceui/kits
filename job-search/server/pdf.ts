import { PDFParse } from 'pdf-parse'
import { MonidError } from './monid.ts'

export interface ExtractedPdf {
  text: string
  pages: number
}

export interface PdfTextExtractor {
  extract(buffer: Buffer): Promise<ExtractedPdf>
}

export async function extractPdfText(buffer: Buffer): Promise<ExtractedPdf> {
  let parser: PDFParse | undefined
  try {
    parser = new PDFParse({ data: new Uint8Array(buffer) })
    const result = await parser.getText()
    return {
      text: result.text || '',
      pages: result.total,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown parser error'
    throw new MonidError(`Could not read that PDF: ${message}`, {
      status: 422,
      code: 'PDF_PARSE_FAILED',
    })
  } finally {
    await parser?.destroy().catch(() => {})
  }
}

export const pdfTextExtractor: PdfTextExtractor = {
  extract: extractPdfText,
}
