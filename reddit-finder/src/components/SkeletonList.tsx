export function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div className="post-list" aria-label="Loading posts" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton-vote" />
          <div className="skeleton-lines">
            <div className="skeleton-line short" />
            <div className="skeleton-line wide" />
            <div className="skeleton-line medium" />
            <div className="skeleton-line short" />
          </div>
        </div>
      ))}
    </div>
  )
}
