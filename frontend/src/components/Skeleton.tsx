export function DishCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="aspect-square animate-pulse bg-gray-200" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
        <div className="flex items-end justify-between">
          <div className="h-5 w-16 animate-pulse rounded bg-gray-200" />
          <div className="h-9 w-9 animate-pulse rounded-full bg-gray-200" />
        </div>
      </div>
    </div>
  );
}

export function OrderCardSkeleton() {
  return (
    <div className="card space-y-3 p-4">
      <div className="flex items-center justify-between">
        <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
        <div className="h-6 w-16 animate-pulse rounded-full bg-gray-200" />
      </div>
      <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
      <div className="flex items-center justify-between">
        <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
        <div className="h-5 w-14 animate-pulse rounded bg-gray-200" />
      </div>
    </div>
  );
}
