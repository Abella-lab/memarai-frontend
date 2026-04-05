"use client";

import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StoryQuestion } from "@/lib/mock-data";

interface StoryQuestionCardProps {
  answer: string;
  question: StoryQuestion;
  onAnswerChange: (value: string) => void;
}

export function StoryQuestionCard({
  answer,
  question,
  onAnswerChange,
}: StoryQuestionCardProps) {
  return (
    <Card className="border-white/10 bg-card/80">
      <CardHeader>
        <CardTitle className="text-xl leading-7">{question.prompt}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {question.type === "short-answer" ? (
          <Input
            onChange={(event) => onAnswerChange(event.target.value)}
            placeholder="Write a short response..."
            value={answer}
          />
        ) : (
          <div className="space-y-3">
            {question.options?.map((option) => (
              <label
                className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-background/60 p-4"
                key={option}
              >
                <input
                  checked={answer === option}
                  className="mt-1 h-4 w-4 accent-primary"
                  name={question.id}
                  onChange={() => onAnswerChange(option)}
                  type="radio"
                />
                <span className="text-sm leading-6 text-foreground">{option}</span>
              </label>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
