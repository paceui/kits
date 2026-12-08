import express from 'express'
import type { ErrorRequestHandler, Request, Response } from 'express'
import type { ApiStatus, Job, ParsedProfile, RemoteFilter, SearchResponse } from '../src/types/job.ts'
import { MonidError, reportedCostValue } from './monid.ts'
import type { JobSearchProvider, SearchLinkedInJobsResult } from './monid.ts'
import type { PdfTextExtractor } from './pdf.ts'
import type { ParseResumeOptions } from './resume.ts'

const ALLOWED_REMOTE_FILTERS = new Set<RemoteFilter>(['all', 'onsite', 'remote', 'hybrid'])

export interface ApiDependencies {
  jobProvider: JobSearchProvider
  pdfExtractor: PdfTextExtractor
  parseResume: (text: string, options?: ParseResumeOptions) => ParsedProfile
  isMock: boolean
}

function dedupeJobs(jobs: Job[]): Job[] {
  const seen = new Set<string>()
  const result: Job[] = []
  for (const job of jobs) {
    const key = `${job.id}|${job.url}`
    if (seen.has(key)) continue
    seen.add(key)
    result.push(job)
  }
  return result
}

function sortNewestFirst(jobs: Job[]): Job[] {
  return [...jobs].sort((left, right) => {
    const leftDate = left.postedAt ? Date.parse(left.postedAt) : 0
    const rightDate = right.postedAt ? Date.parse(right.postedAt) : 0
    return rightDate - leftDate
  })
}

export function sendError(response: Response, error: unknown): void {
  const status = error instanceof MonidError ? error.status : 500
  const message = error instanceof Error ? error.message : 'Something went wrong.'
  const code = error instanceof MonidError ? error.code : ''
  const hint = error instanceof MonidError ? error.hint : ''

  response.status(status).json({ message, code, hint })
}

export function createApiRouter(deps: ApiDependencies): express.Router {
  const router = express.Router()

  router.get('/status', (_request: Request, response: Response<ApiStatus>) => {
    response.json({
      configured: deps.jobProvider.isConfigured(),
      mock: deps.isMock,
      node: process.version,
      local: true,
    })
  })

  router.post(
    '/resume/parse',
    express.raw({ type: ['application/pdf', 'application/octet-stream'], limit: '15mb' }),
    async (request: Request, response: Response) => {
      const buffer: unknown = request.body
      if (!Buffer.isBuffer(buffer) || buffer.length < 5) {
        response.status(400).json({ message: 'Send a PDF file as the request body.' })
        return
      }
      if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
        response.status(400).json({ message: 'That file is not a valid PDF.' })
        return
      }

      try {
        const { text, pages } = await deps.pdfExtractor.extract(buffer)
        if (!text.trim()) {
          response.status(422).json({
            message:
              'This PDF has no selectable text. It may be a scan or an image. Try exporting your resume as a text-based PDF.',
            code: 'EMPTY_PDF_TEXT',
          })
          return
        }

        const profile = deps.parseResume(text, { pages })
        const warning = profile.parsed.fields.fullName
          ? ''
          : 'We read the PDF, but could not confidently find a name. Fill in the missing fields below.'

        response.json({
          profile,
          text: text.slice(0, 24_000),
          warning,
        })
      } catch (error) {
        sendError(response, error)
      }
    },
  )

  router.post(
    '/jobs/search',
    express.json({ limit: '32kb' }),
    async (request: Request, response: Response) => {
      const body = (request.body ?? {}) as Record<string, unknown>
      const query = String(body.query ?? '').trim()
      const location = String(body.location ?? '').trim()
      const remoteInput = String(body.remote ?? 'all').trim() as RemoteFilter
      const pages = Number(body.pages ?? 1)

      if (!query) {
        response.status(400).json({ message: 'Add a role or keyword to search for.' })
        return
      }
      if (query.length > 500 || location.length > 500) {
        response.status(400).json({ message: 'Keep the role and location under 500 characters.' })
        return
      }
      if (!ALLOWED_REMOTE_FILTERS.has(remoteInput)) {
        response.status(400).json({ message: 'Choose a valid workplace filter.' })
        return
      }
      if (!Number.isInteger(pages) || pages < 1 || pages > 4) {
        response.status(400).json({ message: 'Choose between 1 and 4 pages (10 to 40 listings).' })
        return
      }

      if (!deps.jobProvider.isConfigured()) {
        response.status(401).json({
          message:
            'Monid API key is not configured. Set MONID_API_KEY in .env.local or server/config.ts, then restart the server.',
          code: 'NOT_CONFIGURED',
        })
        return
      }

      try {
        const settled = await Promise.allSettled(
          Array.from({ length: pages }, (_, index) =>
            deps.jobProvider.searchJobs({
              query,
              location,
              remote: remoteInput,
              page: index + 1,
            }),
          ),
        )

        const fulfilled: SearchLinkedInJobsResult[] = []
        const rejected: PromiseRejectedResult[] = []
        for (const result of settled) {
          if (result.status === 'fulfilled') {
            fulfilled.push(result.value)
          } else {
            rejected.push(result)
          }
        }

        if (fulfilled.length === 0) {
          throw rejected[0]?.reason ?? new MonidError('Monid returned no result pages.')
        }

        const jobs = sortNewestFirst(dedupeJobs(fulfilled.flatMap((result) => result.jobs)))
        const runs = fulfilled.map((result) => result.run)
        const totalCost = runs.reduce((sum, run) => sum + reportedCostValue(run.cost), 0)
        const warnings = rejected.map((result) =>
          result.reason instanceof Error ? result.reason.message : 'One result page failed.',
        )

        const payload: SearchResponse = {
          jobs,
          runs,
          totalCost,
          warnings,
          search: { query, location, remote: remoteInput, pages },
        }
        response.json(payload)
      } catch (error) {
        sendError(response, error)
      }
    },
  )

  router.post(
    '/jobs/detail',
    express.json({ limit: '16kb' }),
    async (request: Request, response: Response) => {
      const body = (request.body ?? {}) as Record<string, unknown>
      const jobId = String(body.jobId ?? '').replace(/\D/g, '')
      if (!jobId) {
        response.status(400).json({ message: 'A numeric LinkedIn job id is required.' })
        return
      }

      try {
        const result = await deps.jobProvider.getJobDetail(jobId)
        response.json(result)
      } catch (error) {
        sendError(response, error)
      }
    },
  )

  router.use((_request: Request, response: Response) => {
    response.status(404).json({ message: 'Unknown local API route.', code: 'NOT_FOUND' })
  })

  return router
}

export const apiErrorHandler: ErrorRequestHandler = (error, _request, response, next) => {
  if (response.headersSent) {
    next(error)
    return
  }
  if (
    error &&
    typeof error === 'object' &&
    'type' in error &&
    (error as { type?: unknown }).type === 'entity.too.large'
  ) {
    response.status(413).json({ message: 'That upload is too large. Keep PDFs under 15 MB.' })
    return
  }
  sendError(response, error)
}
