"use client";

import { useRef } from "react";
import { useChat } from "@/hooks/useChat";
import { useConcept } from "@/hooks/useConcept";
import { ChatInput } from "@/components/learning/ChatInput";
import { ChatMessage } from "@/components/learning/ChatMessage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function TutorMode() {
  const scrollViewportRef = useRef<HTMLDivElement | null>(null);
  const { conceptName, concept } = useConcept();
  const { messages, input, setInput, sendMessage, sending } = useChat(scrollViewportRef);

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card className="border-white/10 bg-card/80">
        <CardHeader><CardTitle className="text-2xl">Concept</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
          <p className="font-medium text-foreground">{conceptName}</p>
          {concept?.description && <p>{concept.description}</p>}
          {concept?.summary && <p>{concept.summary}</p>}
        </CardContent>
      </Card>

      <Card className="flex h-[70vh] min-h-[36rem] flex-col border-white/10 bg-card/80">
        <CardHeader><CardTitle className="text-2xl">Tutor Chat</CardTitle></CardHeader>
        <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1" ref={scrollViewportRef}>
            {messages.map((m) => (
              <ChatMessage key={m.id} content={m.content} role={m.role} />
            ))}
            {sending && (
              <ChatMessage key="typing" content="…" role="assistant" />
            )}
          </div>
          <ChatInput input={input} onChange={setInput} onSubmit={sendMessage} />
        </CardContent>
      </Card>
    </div>
  );
}
