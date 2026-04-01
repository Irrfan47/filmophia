import { cn } from '@/lib/utils';

export function MovieCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex-shrink-0 w-[180px] sm:w-[200px] md:w-[220px] lg:w-[240px]", className)}>
      <div className="skeleton-shimmer rounded-xl aspect-[2/3]" />
      <div className="mt-2 space-y-1.5">
        <div className="skeleton-shimmer h-3 w-3/4 rounded" />
        <div className="skeleton-shimmer h-2.5 w-1/2 rounded" />
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative h-[70vh] min-h-[500px] skeleton-shimmer">
      <div className="absolute bottom-20 left-8 md:left-16 space-y-4 max-w-xl">
        <div className="skeleton-shimmer h-10 w-96 rounded-lg" />
        <div className="skeleton-shimmer h-4 w-80 rounded" />
        <div className="skeleton-shimmer h-4 w-64 rounded" />
        <div className="flex gap-3">
          <div className="skeleton-shimmer h-12 w-36 rounded-xl" />
          <div className="skeleton-shimmer h-12 w-36 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="skeleton-shimmer h-[60vh]" />
      <div className="max-w-6xl mx-auto px-6 -mt-32 relative z-10 space-y-6">
        <div className="skeleton-shimmer h-12 w-96 rounded-lg" />
        <div className="skeleton-shimmer h-4 w-64 rounded" />
        <div className="skeleton-shimmer h-20 w-full rounded-lg" />
      </div>
    </div>
  );
}
