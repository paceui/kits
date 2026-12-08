import http from 'node:http'
import express from 'express'
import { createServer as createViteServer } from 'vite'
import { getServerConfig, loadEnvFiles } from './config.ts'
import { monidJobProvider } from './monid.ts'
import { pdfTextExtractor } from './pdf.ts'
import { parseResumeText } from './resume.ts'
import { apiErrorHandler, createApiRouter } from './routes.ts'

loadEnvFiles()
const config = getServerConfig()

const app = express()
app.disable('x-powered-by')
app.use((_request, response, next) => {
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.setHeader('Referrer-Policy', 'no-referrer')
  next()
})

app.use(
  '/api',
  createApiRouter({
    jobProvider: monidJobProvider,
    pdfExtractor: pdfTextExtractor,
    parseResume: parseResumeText,
    isMock: config.isMock,
  }),
)

app.use(apiErrorHandler)

const httpServer = http.createServer(app)
const vite = await createViteServer({
  root: config.rootDir,
  appType: 'spa',
  server: {
    middlewareMode: true,
    hmr: { server: httpServer },
  },
})
app.use(vite.middlewares)

httpServer.listen(config.port, config.host, () => {
  console.log(`\n  orbit · local job search`)
  console.log(`  http://${config.host}:${config.port}`)
  console.log(`  Monid: ${monidJobProvider.isConfigured() ? 'key found' : 'not connected yet'}`)
  console.log(`  Data: resume PDFs parsed on this machine · no database\n`)
})
