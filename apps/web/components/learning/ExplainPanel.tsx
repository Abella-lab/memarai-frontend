"use client";

import { useRef } from "react";

import { ChatInput } from "@/components/learning/ChatInput";
import { ChatMessage } from "@/components/learning/ChatMessage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ConceptLearningContent } from "@/lib/mock-data";
import { useChat } from "@/hooks/useChat";

interface ExplainPanelProps {
  conceptId: string;
  learningContent: ConceptLearningContent;
}

export function ExplainPanel({ conceptId, learningContent }: ExplainPanelProps) {
  const scrollViewportRef = useRef<HTMLDivElement | null>(null);
  const { input, messages, sendMessage, setInput } = useChat(
    conceptId,
    learningContent.tutorSeedMessages,
    scrollViewportRef
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card className="border-white/10 bg-card/80">
        <CardHeader>
          <CardTitle className="text-2xl">Concept Material</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
          <p>{learningContent.tutorText}</p>
          <div className="rounded-2xl border border-dashed border-white/10 bg-background/50 p-4">
            Use the tutor to ask for analogies, examples, simpler explanations, or quick checks.
          </div>
        </CardContent>
      </Card>

      <Card className="flex h-[70vh] min-h-[36rem] flex-col border-white/10 bg-card/80">
        <CardHeader>
          <CardTitle className="text-2xl">Tutor Chat</CardTitle>
        </CardHeader>
        <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1" ref={scrollViewportRef}>
            {messages.map((message) => (
              <ChatMessage content={message.content} key={message.id} role={message.role} />
            ))}
          </div>

          <ChatInput input={input} onChange={setInput} onSubmit={sendMessage} />
        </CardContent>
      </Card>
    </div>
  );
}
