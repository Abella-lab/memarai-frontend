"use client";

import { useEffect, useRef, useState } from "react";
import { learningApi, progressApi } from "@/lib/api";
import { useWorkspaceStore } from "@/store/workspaceStore";
import type { TutorMessage } from "@/types/api";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
}

export function useChat(scrollViewportRef: React.RefObject<HTMLDivElement | null>) {
  const { workspace, selectedConceptId, setConceptStatus } = useWorkspaceStore();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "init", role: "assistant", content: "I'm your MemarAI tutor. Ask me anything about this concept." },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const conceptRef = useRef<string | null>(null);

  // Reset when concept changes
  useEffect(() => {
    if (conceptRef.current !== selectedConceptId) {
      conceptRef.current = selectedConceptId;
      setMessages([{ id: "init", role: "assistant", content: "I'm your MemarAI tutor. Ask me anything about this concept." }]);
      setInput("");
    }
  }, [selectedConceptId]);

  useEffect(() => {
    const el = scrollViewportRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, scrollViewportRef]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || !workspace?.id || !selectedConceptId || sending) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const history: TutorMessage[] = messages
        .filter((m) => m.id !== "init")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await learningApi.tutor(workspace.id, selectedConceptId, trimmed, history);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "assistant", content: res.reply }]);

      setConceptStatus(selectedConceptId, "in-progress");
      progressApi.update(workspace.id, selectedConceptId, "in-progress", "tutor").catch(() => {});
    } catch {
      setMessages((prev) => [...prev, { id: `err-${Date.now()}`, role: "assistant", content: "Sorry, I couldn't reach the server. Please try again." }]);
    } finally {
      setSending(false);
    }
  };

  return { messages, input, setInput, sendMessage, sending };
}
