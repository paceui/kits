export type PageRoute = '/' | '/saved' | '/topics' | '/settings'

export function routeFromPath(pathname: string): PageRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  if (normalized === '/saved') return '/saved'
  if (normalized === '/topics') return '/topics'
  if (normalized === '/settings') return '/settings'
  return '/'
}
