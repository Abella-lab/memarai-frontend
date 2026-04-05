"use client";

interface WorkspaceErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function WorkspaceError({ error, reset }: WorkspaceErrorProps) {
  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight">Workspace unavailable</h2>
        <p className="text-sm text-muted-foreground">
          {error.message || "Something went wrong while loading this workspace."}
        </p>
      </div>
      <button
        className="rounded-lg border border-input px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
        onClick={reset}
        type="button"
      >
        Try again
      </button>
    </section>
  );
}
