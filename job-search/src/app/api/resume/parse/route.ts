import { NextResponse } from 'next/server'
import { errorJsonResponse } from '@/server/apiHelpers'
import { pdfTextExtractor } from '@/server/pdf'
import { parseResumeText } from '@/server/resume'

export const runtime = 'nodejs'

const MAX_PDF_BYTES = 15 * 1024 * 1024

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (Number.isFinite(contentLength) && contentLength > MAX_PDF_BYTES) {
    return NextResponse.json(
      { message: 'That upload is too large. Keep PDFs under 15 MB.' },
      { status: 413 },
    )
  }

  let buffer: Buffer
  try {
    const arrayBuffer = await request.arrayBuffer()
    if (arrayBuffer.byteLength > MAX_PDF_BYTES) {
      return NextResponse.json(
        { message: 'That upload is too large. Keep PDFs under 15 MB.' },
        { status: 413 },
      )
    }
    buffer = Buffer.from(arrayBuffer)
  } catch {
    return NextResponse.json({ message: 'Send a PDF file as the request body.' }, { status: 400 })
  }

  if (buffer.length < 5) {
    return NextResponse.json({ message: 'Send a PDF file as the request body.' }, { status: 400 })
  }
  if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
    return NextResponse.json({ message: 'That file is not a valid PDF.' }, { status: 400 })
  }

  try {
    const { text, pages } = await pdfTextExtractor.extract(buffer)
    if (!text.trim()) {
      return NextResponse.json(
        {
          message:
            'This PDF has no selectable text. It may be a scan or an image. Try exporting your resume as a text-based PDF.',
          code: 'EMPTY_PDF_TEXT',
        },
        { status: 422 },
      )
    }

    const profile = parseResumeText(text, { pages })
    const warning = profile.parsed.fields.fullName
      ? ''
      : 'We read the PDF, but could not confidently find a name. Fill in the missing fields below.'

    return NextResponse.json({
      profile,
      text: text.slice(0, 24_000),
      warning,
    })
  } catch (error) {
    return errorJsonResponse(error)
  }
}
