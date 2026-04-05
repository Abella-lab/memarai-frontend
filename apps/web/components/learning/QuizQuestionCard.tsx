"use client";

import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { QuizQuestion } from "@/lib/mock-data";

interface QuizQuestionCardProps {
  feedback?: string;
  isSubmitted: boolean;
  question: QuizQuestion;
  value: string | string[];
  onChange: (value: string | string[]) => void;
}

export function QuizQuestionCard({
  feedback,
  isSubmitted,
  question,
  value,
  onChange,
}: QuizQuestionCardProps) {
  const selectedValues = Array.isArray(value) ? value : [];

  return (
    <Card className="border-white/10 bg-card/80">
      <CardHeader>
        <CardTitle className="text-lg leading-7">{question.prompt}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {question.type === "short" ? (
          <Input
            onChange={(event) => onChange(event.target.value)}
            placeholder="Type your answer..."
            value={typeof value === "string" ? value : ""}
          />
        ) : (
          <div className="space-y-3">
            {question.options?.map((option) => {
              const checked =
                question.type === "single" ? value === option : selectedValues.includes(option);

              return (
                <label
                  className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-background/60 p-4"
                  key={option}
                >
                  <input
                    checked={checked}
                    className="mt-1 h-4 w-4 accent-primary"
                    name={question.id}
                    onChange={() => {
                      if (question.type === "single") {
                        onChange(option);
                        return;
                      }

                      const nextValue = checked
                        ? selectedValues.filter((item) => item !== option)
                        : [...selectedValues, option];

                      onChange(nextValue);
                    }}
                    type={question.type === "single" ? "radio" : "checkbox"}
                  />
                  <span className="text-sm leading-6 text-foreground">{option}</span>
                </label>
              );
            })}
          </div>
        )}

        {isSubmitted && feedback ? (
          <div className="rounded-2xl border border-white/10 bg-background/60 p-4 text-sm leading-6 text-muted-foreground">
            {feedback}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
