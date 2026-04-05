"use client";

import { SendHorizonal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ChatInputProps {
  input: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function ChatInput({ input, onChange, onSubmit }: ChatInputProps) {
  return (
    <div className="flex gap-3">
      <Input
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onSubmit();
          }
        }}
        placeholder="Ask your tutor to explain, compare, or give an example..."
        value={input}
      />
      <Button className="shrink-0" onClick={onSubmit} type="button">
        Send
        <SendHorizonal className="h-4 w-4" />
      </Button>
    </div>
  );
}
