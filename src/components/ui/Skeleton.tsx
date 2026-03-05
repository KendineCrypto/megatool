'use client'

export function Skeleton({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={`shimmer ${className}`} style={{ height: 20, ...style }} />
}

export function StatSkeleton() {
  return (
    <div className="stat-box flex flex-col gap-2">
      <Skeleton style={{ width: '60%', height: 14 }} />
      <Skeleton style={{ width: '40%', height: 28 }} />
    </div>
  )
}
