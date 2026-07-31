export function LoadingState({ label = "Loading operational data" }: { label?: string }) {
  return (
    <div className="flex min-h-48 items-center justify-center text-sm text-stone-500" role="status">
      <span className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-stone-300 border-t-forest" />
      {label}
    </div>
  );
}

