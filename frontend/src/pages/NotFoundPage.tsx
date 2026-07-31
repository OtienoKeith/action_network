import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-2xl font-bold">Operations view not found</h1>
      <Link to="/" className="button-primary mt-5"><ArrowLeft size={16} /> Return to overview</Link>
    </div>
  );
}

