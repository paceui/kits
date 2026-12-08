import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  MonidError,
  apiBaseUrl,
  getRedditComments,
  getRedditPost,
  isConfigured,
  redditConfig,
  searchRedditPosts,
} from './monid.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const port = Number(process.env.PORT || 5174)
const host = process.env.HOST || '127.0.0.1'
const isProduction = process.env.NODE_ENV === 'production'

loadEnvFiles()

function loadEnvFiles() {
  if (typeof process.loadEnvFile !== 'function') return
  for (const file of ['.env.local', '.env']) {
    try {
      process.loadEnvFile(path.join(root, file))
    } catch (error) {
      if (error?.code !== 'ENOENT') {
        console.warn(`Could not load ${file}: ${error.message}`)
      }
    }
  }
}

function sendError(response, error) {
  const status = error instanceof MonidError ? error.status : 500
  const message = error instanceof Error ? error.message : 'Something went wrong.'
  response.status(status).json({
    message,
    code: error?.code || '',
    hint: error?.hint || '',
  })
}

function normalizeSubreddit(value) {
  return String(value || '').trim().replace(/^r\//i, '').replace(/^\/+|\/+$/g, '')
}

function cleanPostInput(body) {
  const url = String(body?.url || '').trim()
  const id = String(body?.id || '').trim()
  if (!url && !id) return null
  if (url && !/^https?:\/\//i.test(url)) return null
  if (url.length > 2_000 || id.length > 300) return null
  return { url: url || undefined, id: id || undefined }
}

const app = express()
app.disable('x-powered-by')
app.use((request, response, next) => {
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.setHeader('Referrer-Policy', 'no-referrer')
  next()
})

app.get('/api/status', (request, response) => {
  const config = redditConfig()
  response.json({
    configured: isConfigured(),
    apiBase: apiBaseUrl(),
    node: process.version,
    local: true,
    provider: config.provider,
    endpoints: {
      search: config.search,
      post: config.post,
      comments: config.comments,
    },
  })
})

app.post('/api/reddit/search', express.json({ limit: '32kb' }), async (request, response) => {
  const topic = String(request.body?.topic || '').trim()
  const subreddit = normalizeSubreddit(request.body?.subreddit)
  const sort = String(request.body?.sort || 'relevance').trim()
  const time = String(request.body?.time || 'month').trim()

  if (!topic) {
    response.status(400).json({ message: 'Add a topic before searching Reddit.' })
    return
  }
  if (topic.length > 300) {
    response.status(400).json({ message: 'Keep the topic under 300 characters.' })
    return
  }
  if (subreddit.length > 100) {
    response.status(400).json({ message: 'Keep the subreddit name under 100 characters.' })
    return
  }
  if (!['relevance', 'hot', 'top', 'new', 'comments'].includes(sort)) {
    response.status(400).json({ message: 'Choose a valid sort order.' })
    return
  }
  if (!['hour', 'day', 'week', 'month', 'year', 'all'].includes(time)) {
    response.status(400).json({ message: 'Choose a valid time window.' })
    return
  }
  if (!isConfigured()) {
    response.status(401).json({
      message: 'No API key found. Add MONID_API_KEY to .env.local and restart the server.',
      code: 'NOT_CONFIGURED',
    })
    return
  }

  try {
    const result = await searchRedditPosts({ topic, subreddit, sort, time })
    response.json({
      posts: result.posts,
      meta: {
        query: topic,
        subreddit,
        sort,
        time,
        resultCount: result.posts.length,
        fetchedAt: result.meta.fetchedAt,
        runId: result.meta.runId,
        cost: result.meta.cost,
        source: 'monid',
      },
      warnings: [],
    })
  } catch (error) {
    sendError(response, error)
  }
})

app.post('/api/reddit/post', express.json({ limit: '16kb' }), async (request, response) => {
  const input = cleanPostInput(request.body)
  if (!input) {
    response.status(400).json({ message: 'A Reddit post URL or id is required.' })
    return
  }

  try {
    response.json(await getRedditPost(input))
  } catch (error) {
    sendError(response, error)
  }
})

app.post('/api/reddit/comments', express.json({ limit: '16kb' }), async (request, response) => {
  const input = cleanPostInput(request.body)
  if (!input) {
    response.status(400).json({ message: 'A Reddit post URL or id is required.' })
    return
  }

  try {
    response.json(await getRedditComments(input))
  } catch (error) {
    sendError(response, error)
  }
})

app.use('/api', (request, response) => {
  response.status(404).json({ message: 'Unknown local API route.', code: 'NOT_FOUND' })
})

app.use((error, request, response, next) => {
  if (response.headersSent) {
    next(error)
    return
  }
  if (error?.type === 'entity.too.large') {
    response.status(413).json({ message: 'That request is too large.' })
    return
  }
  sendError(response, error)
})

let listenTarget = app

if (isProduction) {
  const dist = path.join(root, 'dist')
  app.use(express.static(dist, { index: false }))
  app.use((request, response, next) => {
    if (request.method !== 'GET' || request.path.startsWith('/api/')) {
      next()
      return
    }
    response.sendFile(path.join(dist, 'index.html'))
  })
} else {
  const http = await import('node:http')
  const { createServer: createViteServer } = await import('vite')
  const httpServer = http.createServer(app)
  const vite = await createViteServer({
    root,
    appType: 'spa',
    server: {
      middlewareMode: true,
      hmr: { server: httpServer },
    },
  })
  app.use(vite.middlewares)
  listenTarget = httpServer
}

listenTarget.listen(port, host, () => {
  const mode = isProduction ? 'production' : 'development'
  console.log(`\n  threadline · local Reddit post finder (${mode})`)
  console.log(`  http://${host}:${port}`)
  console.log(`  Monid: ${isConfigured() ? 'key found' : 'not connected yet'}`)
  console.log(`  Data: saved posts live in your browser · no database\n`)
})
