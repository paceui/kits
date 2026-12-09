export type PageRoute = '/profile' | '/jobs' | '/saved'

export function routeFromPath(pathname: string): PageRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  if (normalized === '/jobs') return '/jobs'
  if (normalized === '/saved') return '/saved'
  return '/profile'
}
