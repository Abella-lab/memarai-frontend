import { AppLayout } from "@/components/layout/AppLayout";
import { WorkspaceSidebar } from "@/components/layout/WorkspaceSidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function WorkspaceListPage() {
  return (
    <AppLayout sidebar={<WorkspaceSidebar />}>
      <div className="flex h-full items-center justify-center">
        <Card className="w-full max-w-lg border-white/10 bg-card/80">
          <CardHeader className="space-y-3 text-center">
            <div className="space-y-1.5">
              <CardTitle className="text-2xl tracking-tight">Select a Workspace</CardTitle>
              <CardDescription className="text-sm leading-6">
                Choose a workspace from the sidebar to open its concept map and continue learning.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-dashed border-white/10 bg-background/50 px-4 py-8 text-center">
              <p className="text-sm font-medium text-foreground">Your workspaces are ready</p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Open any workspace on the left to view concepts, switch modes, and track progress.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
