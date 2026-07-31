import { Inbox } from "lucide-react";

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-sm text-stone-500">
      <Inbox size={24} aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

