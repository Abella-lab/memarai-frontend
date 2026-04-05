"use client";

import { cn } from "@/lib/utils";

interface ChatMessageProps {
  content: string;
  role: "assistant" | "user";
}

export function ChatMessage({ content, role }: ChatMessageProps) {
  return (
    <div className={cn("flex", role === "user" ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm",
          role === "user"
            ? "bg-primary text-primary-foreground"
            : "border border-white/10 bg-card text-card-foreground"
        )}
      >
        {content}
      </div>
    </div>
  );
}
