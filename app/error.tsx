"use client";

import Button from "@/components/Button";

// Shown automatically by Next.js if anything on a page throws and the page has no error.tsx of its own.
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-red-300 bg-white px-6 py-10 text-center">
      <h3 className="text-lg font-semibold text-slate-700">Something went wrong</h3>
      <p className="mt-2 text-sm text-slate-500">This page could not be loaded. Please try again.</p>
      <div className="mt-4">
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
