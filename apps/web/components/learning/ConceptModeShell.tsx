import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { Card, CardContent } from "@/components/ui/card";
import type { WorkspaceDetail } from "@/lib/mock-data";
import type { ConceptItem, TopicItem } from "@/lib/mock-data";

interface ConceptModeShellProps {
  workspace: WorkspaceDetail;
  topic: TopicItem;
  concept: ConceptItem;
  modeLabel: string;
  description: string;
  children: React.ReactNode;
}

export function ConceptModeShell({
  workspace,
  topic,
  concept,
  modeLabel,
  description,
  children,
}: ConceptModeShellProps) {
  return (
    <WorkspaceLayout
      description="Choose a learning mode or stay in one mode for a deeper session. The sidebar remains available so you can move between concepts easily."
      initialSelectedConceptId={concept.id}
      workspaceId={workspace.id}
      workspaceName={workspace.name}
    >
      <div className="min-w-0 space-y-4">
        <Card className="border-white/10 bg-card/80">
          <CardContent className="space-y-2 p-4">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <span>{workspace.name}</span>
              <span>/</span>
              <span>{topic.name}</span>
              <span>/</span>
              <span>{concept.name}</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{modeLabel}</h1>
            <p className="text-sm leading-6 text-muted-foreground">{description}</p>
          </CardContent>
        </Card>

        {children}
      </div>
    </WorkspaceLayout>
  );
}
