"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, UploadCloud, X } from "lucide-react";

import { AppLayout } from "@/components/layout/AppLayout";
import { WorkspaceSidebar } from "@/components/layout/WorkspaceSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { workspaceApi } from "@/lib/api";

export default function CreateWorkspacePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
  };

  const pollUntilReady = async (workspaceId: string) => {
    for (let i = 0; i < 60; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      try {
        const s = await workspaceApi.getStatus(workspaceId);
        if (s.status === "ready") return;
        if (s.status === "error") throw new Error("Processing failed on the server.");
      } catch (e) {
        if (e instanceof Error && e.message.includes("Processing failed")) throw e;
      }
    }
    throw new Error("Processing timed out.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError("Workspace name is required.");
    if (!subject.trim()) return setError("Subject is required.");
    if (!file) return setError("Please upload a document.");

    setLoading(true);
    try {
      setStatusMsg("Creating workspace…");
      const { workspace } = await workspaceApi.create(name.trim(), subject.trim());

      setStatusMsg("Uploading and processing document…");
      await workspaceApi.upload(workspace.id, file);

      setStatusMsg("Waiting for concept extraction…");
      await pollUntilReady(workspace.id);

      router.push(`/workspace/${workspace.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
      setStatusMsg(null);
    }
  };

  return (
    <AppLayout sidebar={<WorkspaceSidebar />}>
      <div className="flex h-full flex-col items-center justify-center px-4">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">New Workspace</h1>
            <p className="text-sm text-muted-foreground">
              Give your workspace a name, pick a subject, and upload one document to get started.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="workspace-name">Workspace Name</Label>
              <Input
                id="workspace-name"
                placeholder="e.g. Physics – Grade 11"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="e.g. Physics"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Document</Label>
              {file ? (
                <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-card/80 px-3 py-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate text-sm text-foreground">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="shrink-0 text-muted-foreground hover:text-foreground"
                    aria-label="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-white/10 bg-background/50 px-4 py-8 text-center transition-colors hover:border-white/20 hover:bg-background/70"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
                >
                  <UploadCloud className="h-6 w-6 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">Click or drag to upload</p>
                  <p className="text-xs text-muted-foreground">PDF, TXT, or MD — one file per workspace</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {statusMsg && <p className="text-sm text-muted-foreground">{statusMsg}</p>}
            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button className="w-full" disabled={loading} type="submit">
              {loading ? statusMsg ?? "Working…" : "Create Workspace"}
            </Button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
