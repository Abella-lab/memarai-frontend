import Link from "next/link";

export function WorkspaceCard({ workspaceId, title, subject }: { workspaceId: string; title: string; subject: string }) {
  return (
    <article className="card">
      <h2>{title}</h2>
      <p>{subject}</p>
      <Link href={`/workspace/${workspaceId}`}>Open</Link>
    </article>
  );
}

