"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { workspaceApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { WorkspaceSummary } from "@/types/api";

export function WorkspaceSidebar() {
  const pathname = usePathname();
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);

  useEffect(() => {
    workspaceApi.list().then((r) => setWorkspaces(r.workspaces)).catch(() => {});
  }, []);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="border-b border-white/10 px-3 py-3">
        <Button
          asChild
          className="w-full justify-start gap-2 bg-white/10 text-white hover:bg-white/15"
          size="sm"
          type="button"
        >
          <Link href="/workspace/create">
            <Plus className="h-4 w-4" />
            New Workspace
          </Link>
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-3">
        <p className="mb-1.5 px-2 text-xs font-medium uppercase tracking-wider text-slate-500">Workspaces</p>
        <div className="space-y-0.5">
          {workspaces.length === 0 && (
            <p className="px-2 py-4 text-xs text-muted-foreground">No workspaces yet. Create one to get started.</p>
          )}
          {workspaces.map((ws) => {
            const href = `/workspace/${ws.id}`;
            const isActive = pathname.startsWith(href);
            return (
              <Link
                className={cn(
                  "flex rounded-lg px-2 py-2 text-sm transition-colors",
                  isActive ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
                )}
                href={href}
                key={ws.id}
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{ws.name}</p>
                  <p className="truncate text-xs text-slate-400">{ws.subject} · {ws.status}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
