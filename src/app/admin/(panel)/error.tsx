"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  const isDb = /DATABASE_URL|connect|fetch failed|relation .* does not exist/i.test(error.message);
  return (
    <div className="mx-auto max-w-lg rounded-xl border bg-card p-8 text-center">
      <AlertTriangle className="mx-auto mb-4 size-10 text-destructive" aria-hidden="true" />
      <h1 className="mb-2 text-xl font-bold">Something went wrong</h1>
      <p className="mb-6 text-muted-foreground">
        {isDb
          ? "The admin panel can't reach the database. Check DATABASE_URL in .env.local and run npm run db:push and npm run db:seed."
          : "An unexpected error happened. Please try again."}
      </p>
      <Button onClick={reset}>
        <RotateCcw /> Try again
      </Button>
    </div>
  );
}
