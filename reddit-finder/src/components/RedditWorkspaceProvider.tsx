'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Layers, Loader2Icon, OctagonXIcon } from '@/components/icons'
import { AppLayout } from '@/components/layout/AppLayout'
import {
  getStatus,
  loadComments as fetchComments,
  loadPost as fetchPost,
  searchReddit,
} from '@/lib/api'
import {
  readLastSearch,
  readSavedPosts,
  readSavedTopics,
  writeLastSearch,
  writeSavedPosts,
  writeSavedTopics,
} from '@/lib/storage'
import type {
  ApiStatus,
  RedditComment,
  RedditPost,
  SavedTopic,
  SearchFilters,
  SearchMeta,
} from '@/types/reddit'

const defaultFilters: SearchFilters = {
  topic: '',
  subreddit: '',
  sort: 'top',
  time: 'month',
}

interface RedditWorkspaceContextValue {
  connected: boolean
  filters: SearchFilters
  patchFilters: (patch: Partial<SearchFilters>) => void
  posts: RedditPost[]
  meta: SearchMeta | null
  searching: boolean
  searchError: string
  warnings: string[]
  runSearch: (overrides?: Partial<SearchFilters>) => void
  savedPosts: RedditPost[]
  savedIds: readonly string[]
  toggleSave: (post: RedditPost) => void
  savedTopics: SavedTopic[]
  addTopic: (filters: SearchFilters) => void
  runTopic: (topic: SavedTopic) => void
  deleteTopic: (id: string) => void
  commentsByPost: Record<string, RedditComment[] | null>
  commentsLoading: Record<string, boolean>
  commentsError: Record<string, string>
  loadPostComments: (post: RedditPost) => Promise<void>
  loadPostDetail: (post: RedditPost) => Promise<void>
}

const RedditWorkspaceContext = createContext<RedditWorkspaceContextValue | null>(null)

export function useRedditWorkspace(): RedditWorkspaceContextValue {
  const ctx = useContext(RedditWorkspaceContext)
  if (!ctx) {
    throw new Error('useRedditWorkspace must be used inside RedditWorkspaceProvider.')
  }
  return ctx
}

export function RedditWorkspaceProvider({ children }: { children: ReactNode }) {
  const router = useRouter()

  const [status, setStatus] = useState<ApiStatus | null>(null)
  const [booting, setBooting] = useState(true)
  const [hydrated, setHydrated] = useState(false)
  const [serverError, setServerError] = useState('')

  const [filters, setFilters] = useState<SearchFilters>(defaultFilters)
  const [posts, setPosts] = useState<RedditPost[]>([])
  const [meta, setMeta] = useState<SearchMeta | null>(null)
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [warnings, setWarnings] = useState<string[]>([])

  const [savedPosts, setSavedPosts] = useState<RedditPost[]>([])
  const [savedTopics, setSavedTopics] = useState<SavedTopic[]>([])

  const [commentsByPost, setCommentsByPost] = useState<Record<string, RedditComment[] | null>>({})
  const [commentsLoading, setCommentsLoading] = useState<Record<string, boolean>>({})
  const [commentsError, setCommentsError] = useState<Record<string, string>>({})
  const detailFetchedRef = useRef<Set<string>>(new Set())

  const connected = Boolean(status?.configured)
  const savedIds = useMemo(() => savedPosts.map((post) => post.id), [savedPosts])

  useEffect(() => {
    let cancelled = false
    const lastSearch = readLastSearch()
    if (lastSearch) {
      setFilters(lastSearch.filters)
      setPosts(lastSearch.posts)
      setMeta(lastSearch.meta)
    }
    setSavedPosts(readSavedPosts())
    setSavedTopics(readSavedTopics())
    setHydrated(true)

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
    if (!hydrated) return
    writeSavedPosts(savedPosts)
  }, [hydrated, savedPosts])

  useEffect(() => {
    if (!hydrated) return
    writeSavedTopics(savedTopics)
  }, [hydrated, savedTopics])

  const patchFilters = useCallback((patch: Partial<SearchFilters>) => {
    setFilters((current) => ({ ...current, ...patch }))
  }, [])

  const runSearch = useCallback(
    (overrides?: Partial<SearchFilters>) => {
      void (async () => {
        const next: SearchFilters = {
          ...filters,
          ...overrides,
          topic: (overrides?.topic ?? filters.topic).trim(),
          subreddit: (overrides?.subreddit ?? filters.subreddit).trim(),
        }
        setFilters(next)

        if (!next.topic) {
          setSearchError('Add a topic before searching Reddit.')
          router.push('/')
          return
        }

        setSearching(true)
        setSearchError('')
        setWarnings([])

        try {
          const result = await searchReddit(next)
          setPosts(result.posts)
          setMeta(result.meta)
          setWarnings(result.warnings)
          writeLastSearch({ filters: next, posts: result.posts, meta: result.meta })
          if (result.posts.length === 0) {
            setSearchError('No public posts matched. Try a broader topic or a wider time window.')
          }
        } catch (error) {
          setSearchError(error instanceof Error ? error.message : 'The search failed.')
          setPosts([])
          setMeta(null)
        } finally {
          setSearching(false)
          router.push('/')
        }
      })()
    },
    [filters, router],
  )

  const toggleSave = useCallback((post: RedditPost) => {
    setSavedPosts((current) => {
      const exists = current.some((saved) => saved.id === post.id)
      const next = exists
        ? current.filter((saved) => saved.id !== post.id)
        : [post, ...current]
      toast.success(exists ? 'Removed from saved threads' : 'Saved to your shortlist')
      return next
    })
  }, [])

  const addTopic = useCallback((next: SearchFilters) => {
    setSavedTopics((current) => {
      const exists = current.some(
        (topic) => topic.topic.toLowerCase() === next.topic.toLowerCase()
          && topic.subreddit.toLowerCase() === next.subreddit.toLowerCase(),
      )
      if (exists) {
        toast.info('That topic is already saved')
        return current
      }
      const topic: SavedTopic = {
        id: typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : String(Date.now()),
        topic: next.topic,
        subreddit: next.subreddit,
        sort: next.sort,
        time: next.time,
        createdAt: new Date().toISOString(),
        lastRunAt: null,
      }
      toast.success('Topic saved')
      return [topic, ...current]
    })
  }, [])

  const runTopic = useCallback(
    (topic: SavedTopic) => {
      setSavedTopics((current) => current.map((item) =>
        item.id === topic.id ? { ...item, lastRunAt: new Date().toISOString() } : item,
      ))
      runSearch({
        topic: topic.topic,
        subreddit: topic.subreddit,
        sort: topic.sort,
        time: topic.time,
      })
    },
    [runSearch],
  )

  const deleteTopic = useCallback((id: string) => {
    setSavedTopics((current) => current.filter((topic) => topic.id !== id))
    toast.success('Topic removed')
  }, [])

  const loadPostComments = useCallback(
    async (post: RedditPost) => {
      if (commentsByPost[post.id] !== undefined) return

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
    },
    [commentsByPost],
  )

  // Search results come back without score, date, or body text; the detail
  // endpoint fills those in. Fetch once per post and merge into the lists.
  const loadPostDetail = useCallback(async (post: RedditPost) => {
    if (detailFetchedRef.current.has(post.id)) return
    detailFetchedRef.current.add(post.id)
    try {
      const { post: full } = await fetchPost({ url: post.permalink, id: post.id })
      if (!full) return
      const merge = (list: RedditPost[]) =>
        list.map((item) => (item.id === post.id ? { ...item, ...full } : item))
      setPosts(merge)
      setSavedPosts(merge)
    } catch {
      detailFetchedRef.current.delete(post.id)
    }
  }, [])

  const value = useMemo<RedditWorkspaceContextValue>(() => ({
    connected,
    filters,
    patchFilters,
    posts,
    meta,
    searching,
    searchError,
    warnings,
    runSearch,
    savedPosts,
    savedIds,
    toggleSave,
    savedTopics,
    addTopic,
    runTopic,
    deleteTopic,
    commentsByPost,
    commentsLoading,
    commentsError,
    loadPostComments,
    loadPostDetail,
  }), [
    addTopic,
    commentsByPost,
    commentsError,
    commentsLoading,
    connected,
    deleteTopic,
    filters,
    loadPostComments,
    loadPostDetail,
    meta,
    patchFilters,
    posts,
    runSearch,
    runTopic,
    savedIds,
    savedPosts,
    savedTopics,
    searchError,
    searching,
    toggleSave,
    warnings,
  ])

  if (booting) {
    return (
      <div className="boot-screen">
        <span className="brand-mark" style={{ width: 42, height: 42 }}><Layers size={22} /></span>
        <div>
          <strong>Reddit Finder<span className="brand-period">.</span></strong>
          <p><Loader2Icon size={13} className="spin" /> Starting the local workspace…</p>
        </div>
      </div>
    )
  }

  return (
    <RedditWorkspaceContext.Provider value={value}>
      <AppLayout savedCount={savedPosts.length} topicCount={savedTopics.length}>
        {serverError && (
          <div className="banner banner-error" role="alert">
            <OctagonXIcon size={14} />
            <span>{serverError}</span>
          </div>
        )}
        {children}
      </AppLayout>
    </RedditWorkspaceContext.Provider>
  )
}
