"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Upload } from "lucide-react";

import { AppLayout } from "@/components/layout/AppLayout";
import { Sidebar } from "@/components/layout/Sidebar";
import { MicroLessonsMode } from "@/components/modes/MicroLessonsMode";
import { MindmapMode } from "@/components/modes/MindmapMode";
import { QuizMode } from "@/components/modes/QuizMode";
import { StoryMode } from "@/components/modes/StoryMode";
import { TutorMode } from "@/components/modes/TutorMode";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { workspaceApi } from "@/lib/api";
import { useWorkspaceStore } from "@/store/workspaceStore";

interface WorkspaceLayoutProps {
  children?: React.ReactNode;
}

export function WorkspaceLayout({ children }: WorkspaceLayoutProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const { workspace, concepts, graph, selectedConceptId, selectedMode, setWorkspaceData, setMode, progress } = useWorkspaceStore();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !workspace) return;
    e.target.value = "";
    setUploading(true);
    setUploadError(null);
    try {
      const result = await workspaceApi.upload(workspace.id, file);
      // Refresh full workspace after upload
      const full = await workspaceApi.getFull(workspace.id);
      setWorkspaceData(full.workspace, full.concepts, full.graph, full.progress);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const renderContent = () => {
    if (children) return children;

    if (!selectedConceptId) {
      return (
        <Card className="border-dashed border-white/10 bg-card/50">
          <CardContent className="space-y-2 p-8">
            <p className="text-lg font-semibold text-foreground">Select a concept to start learning</p>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Choose a concept from the sidebar to unlock its learning modes.
            </p>
          </CardContent>
        </Card>
      );
    }

    if (!selectedMode) {
      return (
        <Card className="border-dashed border-white/10 bg-card/50">
          <CardContent className="space-y-4 p-8">
            <p className="text-lg font-semibold text-foreground">Select a learning mode</p>
            <Button asChild className="w-fit">
              <Link href={`/workspace/${workspace?.id}/concept/${selectedConceptId}/modes`}>
                Open mode selection
              </Link>
            </Button>
          </CardContent>
        </Card>
      );
    }

    switch (selectedMode) {
      case "story": return <StoryMode />;
      case "tutor": return <TutorMode />;
      case "quiz": return <QuizMode />;
      case "micro-lessons": return <MicroLessonsMode />;
      case "mindmap": return <MindmapMode />;
      default: return null;
    }
  };

  return (
    <AppLayout sidebar={<Sidebar />}>
      <div className="space-y-4">
        <Card className="border-white/10 bg-card/80">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1.5">
                <CardTitle className="text-2xl tracking-tight">{workspace?.name}</CardTitle>
                <CardDescription className="text-sm leading-6">{workspace?.subject}</CardDescription>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <span className="rounded-full border border-white/10 bg-background/60 px-2.5 py-0.5 text-xs text-muted-foreground">
                    {concepts.length} concepts
                  </span>
                  <span className="rounded-full border border-white/10 bg-background/60 px-2.5 py-0.5 text-xs text-muted-foreground">
                    {workspace?.status}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-start gap-2">
                <input className="hidden" accept=".pdf,.txt,.md" onChange={handleFileUpload} ref={fileInputRef} type="file" />
                <Button onClick={() => fileInputRef.current?.click()} size="sm" type="button" variant="outline" disabled={uploading}>
                  <Upload className="h-4 w-4" />
                  {uploading ? "Uploading…" : "Upload file"}
                </Button>
                {uploadError && <p className="text-xs text-destructive">{uploadError}</p>}
              </div>
            </div>
          </CardHeader>
        </Card>

        <div>{renderContent()}</div>
      </div>
    </AppLayout>
  );
}
