'use client'

import { useRef, useState, type DragEvent } from 'react'
import { FileText, Loader2, UploadCloud } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

type ResumeDropzoneProps = {
  uploading: boolean
  onFile: (file: File) => void
  onValidationError: (message: string) => void
}

const MAX_PDF_BYTES = 15 * 1024 * 1024

export function ResumeDropzone({ uploading, onFile, onValidationError }: ResumeDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  function accept(file: File | undefined) {
    if (!file) return
    onValidationError('')
    if (file.type && file.type !== 'application/pdf') {
      onValidationError('Please select a PDF file.')
      return
    }
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      onValidationError('Please select a PDF file.')
      return
    }
    if (file.size > MAX_PDF_BYTES) {
      onValidationError('File exceeds 15 MB.')
      return
    }
    onFile(file)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    accept(event.dataTransfer.files?.[0])
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[15px]">Upload resume</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          className={`dropzone ${dragging ? 'is-dragging' : ''} ${uploading ? 'is-uploading' : ''}`}
          onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => { if (!uploading) inputRef.current?.click() }}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              inputRef.current?.click()
            }
          }}
          aria-label="Upload resume PDF"
        >
          <Input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only !w-px"
            onChange={(event) => {
              accept(event.target.files?.[0])
              event.target.value = ''
            }}
          />
          <span className="dropzone-icon">
            {uploading ? <Loader2 size={20} className="spin" /> : <UploadCloud size={20} />}
          </span>
          <div className="dropzone-copy">
            <strong>{uploading ? 'Parsing PDF…' : 'Drop resume PDF here'}</strong>
            <span>{uploading ? 'Extracting text locally.' : 'PDF up to 15 MB, parsed locally'}</span>
          </div>
          {!uploading && (
            <Button type="button" variant="outline" size="sm" tabIndex={-1}>
              <FileText size={15} /> Choose PDF
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
