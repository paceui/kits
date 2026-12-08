import { useCallback, useEffect, useState, type MouseEvent } from 'react'

export type PageRoute = '/profile' | '/jobs' | '/saved'

const ROUTE_TITLES: Record<PageRoute, string> = {
  '/profile': 'Kit — Profile',
  '/jobs': 'Kit — Jobs',
  '/saved': 'Kit — Saved',
}

export function routeFromPath(pathname: string): PageRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  if (normalized === '/jobs') return '/jobs'
  if (normalized === '/saved') return '/saved'
  return '/profile'
}

export function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

export function useRoute() {
  const [route, setRoute] = useState<PageRoute>(() => routeFromPath(window.location.pathname))

  useEffect(() => {
    document.title = ROUTE_TITLES[route]
  }, [route])

  useEffect(() => {
    const normalized = window.location.pathname.replace(/\/+$/, '') || '/'
    if (normalized === '/' || normalized === '/resume') {
      window.history.replaceState(null, '', '/profile')
    }

    function handlePopState() {
      setRoute(routeFromPath(window.location.pathname))
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((next: PageRoute) => {
    const current = routeFromPath(window.location.pathname)
    if (current !== next || window.location.pathname !== next) {
      window.history.pushState(null, '', next)
    }
    setRoute(next)
    window.scrollTo({ top: 0 })
  }, [])

  return { route, navigate }
}
