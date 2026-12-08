import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

export function ResultsSkeleton() {
  return (
    <div className="results-layout" aria-busy="true" aria-label="Searching for jobs">
      <section className="job-list">
        {[0, 1, 2, 3].map((index) => (
          <Card key={index} className="py-4">
            <CardContent className="px-4">
              <div className="skeleton-row">
                <Skeleton className="size-9 shrink-0 rounded-[4px]" />
                <div className="skeleton-lines">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-4 w-52" />
                  <Skeleton className="h-3 w-36" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
      <Card className="detail-panel py-5">
        <CardContent className="px-5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-4 h-6 w-64" />
          <Skeleton className="mt-3 h-3 w-44" />
          <Separator className="my-4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="mt-2 h-3 w-11/12" />
          <Skeleton className="mt-2 h-3 w-4/5" />
        </CardContent>
      </Card>
    </div>
  )
}
