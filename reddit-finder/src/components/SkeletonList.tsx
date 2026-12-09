import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div className="post-list" aria-label="Loading posts" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} className="py-4">
          <CardContent className="px-4">
            <div className="skeleton-row">
              <div className="skeleton-vote" />
              <div className="skeleton-lines">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-3 w-40" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
