import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import type {
  ApiStatus,
  RedditComment,
  RedditPost,
  SavedTopic,
  SearchFilters,
  SearchMeta,
} from '@/types/reddit'
import { getStatus, loadComments as fetchComments, searchReddit } from '@/lib/api'
import { demoCommentsFor } from '@/data/demoComments'
import { demoPosts } from '@/data/demoPosts'
import { filterDemoPosts } from '@/lib/search'
import {
  readDemoMode,
  readLastSearch,
  readSavedPosts,
  readSavedTopics,
  writeDemoMode,
  writeLastSearch,
  writeSavedPosts,
  writeSavedTopics,
} from '@/lib/storage'
import { Loader2Icon, OctagonXIcon, Reddit } from '@/components/icons'
import { Sidebar, type View } from '@/components/Sidebar'
import { Topbar } from '@/components/Topbar'
import { FindView } from '@/components/FindView'
import { SavedView } from '@/components/SavedView'
import { TopicsView } from '@/components/TopicsView'
import { SettingsView } from '@/components/SettingsView'

const initialLastSearch = readLastSearch()

const defaultFilters: SearchFilters = {
  topic: '',
  subreddit: '',
  sort: 'top',
  time: 'month',
}

function App() {
  const [status, setStatus] = useState<ApiStatus | null>(null)
  const [booting, setBooting] = useState(true)
  const [serverError, setServerError] = useState('')
  const [demoPref, setDemoPref] = useState<boolean>(() => readDemoMode())
  const [view, setView] = useState<View>('find')

  const [filters, setFilters] = useState<SearchFilters>(initialLastSearch?.filters || defaultFilters)
  const [posts, setPosts] = useState<RedditPost[]>(initialLastSearch?.posts || [])
  const [meta, setMeta] = useState<SearchMeta | null>(initialLastSearch?.meta || null)
  const [selectedId, setSelectedId] = useState<string | null>(initialLastSearch?.posts?.[0]?.id || null)
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [warnings, setWarnings] = useState<string[]>([])

  const [savedPosts, setSavedPosts] = useState<RedditPost[]>(() => readSavedPosts())
  const [savedTopics, setSavedTopics] = useState<SavedTopic[]>(() => readSavedTopics())

  const [commentsByPost, setCommentsByPost] = useState<Record<string, RedditComment[] | null>>({})
  const [commentsLoading, setCommentsLoading] = useState<Record<string, boolean>>({})
  const [commentsError, setCommentsError] = useState<Record<string, string>>({})

  const connected = Boolean(status?.configured)
  // Without a configured key the app can only show sample content.
  const demoMode = !connected || demoPref

  const savedIds = useMemo(() => savedPosts.map((post) => post.id), [savedPosts])
  const selectedPost = useMemo(() => {
    const pool = view === 'saved' ? savedPosts : posts
    return pool.find((post) => post.id === selectedId) || pool[0] || null
  }, [view, posts, savedPosts, selectedId])

  const selectedComments = selectedPost ? commentsByPost[selectedPost.id] ?? null : null
  const selectedCommentsLoading = selectedPost ? Boolean(commentsLoading[selectedPost.id]) : false
  const selectedCommentsError = selectedPost ? commentsError[selectedPost.id] || '' : ''

  useEffect(() => {
    let cancelled = false

    getStatus()
      .then((next) => { if (!cancelled) setStatus(next) })
      .catch((error) => {
        if (cancelled) return
        setServerError(error instanceof Error ? error.message : 'The local server is not reachable.')
      })
      .finally(() => { if (!cancelled) setBooting(false) })

    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    writeSavedPosts(savedPosts)
  }, [savedPosts])

  useEffect(() => {
    writeSavedTopics(savedTopics)
  }, [savedTopics])

  function goTo(next: View) {
    setSearchError('')
    if (next === 'saved') {
      const target = savedPosts.find((post) => post.id === selectedId) || savedPosts[0]
      setSelectedId(target?.id || null)
    }
    if (next === 'find') {
      const target = posts.find((post) => post.id === selectedId) || posts[0]
      setSelectedId(target?.id || null)
    }
    setView(next)
  }

  function updateFilters(patch: Partial<SearchFilters>) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  async function runSearch(overrides?: Partial<SearchFilters>, forceDemo?: boolean) {
    const next: SearchFilters = {
      ...filters,
      ...overrides,
      topic: (overrides?.topic ?? filters.topic).trim(),
      subreddit: (overrides?.subreddit ?? filters.subreddit).trim(),
    }
    setFilters(next)

    if (!next.topic) {
      setSearchError('Add a topic before searching Reddit.')
      setView('find')
      return
    }

    setSearching(true)
    setSearchError('')
    setWarnings([])
    setView('find')

    const useDemo = forceDemo ?? demoMode
    if (useDemo) {
      const results = filterDemoPosts(next, demoPosts)
      const nextMeta: SearchMeta = {
        query: next.topic,
        subreddit: next.subreddit,
        sort: next.sort,
        time: next.time,
        resultCount: results.length,
        fetchedAt: new Date().toISOString(),
        runId: '',
        cost: 0,
        source: 'sample',
      }
      setPosts(results)
      setMeta(nextMeta)
      setSelectedId(results[0]?.id || null)
      writeLastSearch({ filters: next, posts: results, meta: nextMeta })
      setSearching(false)
      return
    }

    try {
      const result = await searchReddit(next)
      setPosts(result.posts)
      setMeta(result.meta)
      setWarnings(result.warnings)
      setSelectedId(result.posts[0]?.id || null)
      writeLastSearch({ filters: next, posts: result.posts, meta: result.meta })
      if (result.posts.length === 0) {
        setSearchError('No public posts matched. Try a broader topic or a wider time window.')
      }
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : 'The search failed.')
      setPosts([])
      setMeta(null)
      setSelectedId(null)
    } finally {
      setSearching(false)
    }
  }

  function setDemo(value: boolean) {
    setDemoPref(value)
    writeDemoMode(value)
    if (value) {
      void runSearch(
        {
          topic: filters.topic || 'local-first apps',
          subreddit: '',
          sort: 'top',
          time: 'month',
        },
        true,
      )
      setView('find')
    } else if (meta?.source === 'sample') {
      setPosts([])
      setMeta(null)
      setSelectedId(null)
    }
  }

  function toggleSave(post: RedditPost) {
    const exists = savedPosts.some((saved) => saved.id === post.id)
    const next = exists
      ? savedPosts.filter((saved) => saved.id !== post.id)
      : [post, ...savedPosts]
    setSavedPosts(next)
    toast.success(exists ? 'Removed from saved threads' : 'Saved to your shortlist')
  }

  function addTopic(next: SearchFilters) {
    const exists = savedTopics.some(
      (topic) => topic.topic.toLowerCase() === next.topic.toLowerCase()
        && topic.subreddit.toLowerCase() === next.subreddit.toLowerCase(),
    )
    if (exists) {
      toast.info('That topic is already saved')
      return
    }
    const topic: SavedTopic = {
      id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now()),
      topic: next.topic,
      subreddit: next.subreddit,
      sort: next.sort,
      time: next.time,
      createdAt: new Date().toISOString(),
      lastRunAt: null,
    }
    setSavedTopics([topic, ...savedTopics])
    toast.success('Topic saved')
  }

  function runTopic(topic: SavedTopic) {
    setSavedTopics((current) => current.map((item) =>
      item.id === topic.id ? { ...item, lastRunAt: new Date().toISOString() } : item,
    ))
    void runSearch({
      topic: topic.topic,
      subreddit: topic.subreddit,
      sort: topic.sort,
      time: topic.time,
    })
  }

  function deleteTopic(id: string) {
    setSavedTopics((current) => current.filter((topic) => topic.id !== id))
    toast.success('Topic removed')
  }

  function selectPost(post: RedditPost) {
    setSelectedId(post.id)
  }

  async function loadPostComments() {
    if (!selectedPost) return
    const post = selectedPost
    if (commentsByPost[post.id] !== undefined) return

    if (demoMode || post.source === 'sample') {
      setCommentsByPost((current) => ({ ...current, [post.id]: demoCommentsFor(post) }))
      return
    }

    setCommentsLoading((current) => ({ ...current, [post.id]: true }))
    setCommentsError((current) => ({ ...current, [post.id]: '' }))
    try {
      const result = await fetchComments({ url: post.permalink, id: post.id })
      setCommentsByPost((current) => ({ ...current, [post.id]: result.comments }))
    } catch (error) {
      setCommentsError((current) => ({
        ...current,
        [post.id]: error instanceof Error ? error.message : 'Could not load comments.',
      }))
    } finally {
      setCommentsLoading((current) => ({ ...current, [post.id]: false }))
    }
  }

  function browseSample() {
    setDemo(true)
  }

  if (booting) {
    return (
      <div className="boot-screen">
        <span className="brand-mark" style={{ width: 42, height: 42 }}><Reddit size={24} strokeWidth={2} /></span>
        <div>
          <strong>threadline<span className="brand-period">.</span></strong>
          <p><Loader2Icon size={13} className="spin" /> Starting the local workspace…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <Sidebar
        view={view}
        onNavigate={goTo}
        savedCount={savedPosts.length}
        topicCount={savedTopics.length}
        connected={connected}
        demoMode={demoMode}
        onToggleDemo={setDemo}
      />

      <main className="main">
        <Topbar view={view} demoMode={demoMode} searching={searching} />

        <div className="page">
          {serverError && (
            <div className="banner banner-error">
              <OctagonXIcon size={14} />
              <span>{serverError}</span>
            </div>
          )}

          {view === 'find' && (
            <FindView
              filters={filters}
              onFiltersChange={updateFilters}
              onSearch={() => { void runSearch() }}
              searching={searching}
              searchError={searchError}
              warnings={warnings}
              posts={posts}
              meta={meta}
              demoMode={demoMode}
              selectedPost={selectedPost}
              selectedId={selectedId}
              onSelect={selectPost}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              onBrowseSample={browseSample}
              comments={selectedComments}
              commentsLoading={selectedCommentsLoading}
              commentsError={selectedCommentsError}
              onLoadComments={() => { void loadPostComments() }}
            />
          )}

          {view === 'saved' && (
            <SavedView
              posts={savedPosts}
              selectedPost={selectedPost}
              selectedId={selectedId}
              onSelect={selectPost}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              onGoFind={() => goTo('find')}
              comments={selectedComments}
              commentsLoading={selectedCommentsLoading}
              commentsError={selectedCommentsError}
              onLoadComments={() => { void loadPostComments() }}
              demoMode={demoMode}
            />
          )}

          {view === 'topics' && (
            <TopicsView
              topics={savedTopics}
              filters={filters}
              onAdd={addTopic}
              onRun={runTopic}
              onDelete={deleteTopic}
              onGoFind={() => goTo('find')}
            />
          )}

          {view === 'settings' && (
            <SettingsView
              connected={connected}
              demoMode={demoMode}
              savedCount={savedPosts.length}
              topicCount={savedTopics.length}
              onToggleDemo={setDemo}
            />
          )}
        </div>
      </main>
    </div>
  )
}

export default App
