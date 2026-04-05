"use client";

import { useQuiz } from "@/hooks/useQuiz";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";

export function QuizMode() {
  const { data, loading, error, answers, feedback, progressValue, score, setAnswer, submitQuiz, submitted } = useQuiz();

  if (loading) return <p className="text-sm text-muted-foreground">Generating quiz…</p>;
  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <Card className="border-white/10 bg-card/80">
        <CardContent className="space-y-3 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-muted-foreground">Answer each question, then submit for feedback.</span>
            <span className="font-medium text-foreground">
              {submitted ? `Score: ${score}/${data.questions.length}` : `Difficulty: ${data.difficulty}`}
            </span>
          </div>
          <Progress value={progressValue} />
        </CardContent>
      </Card>

      <div className="space-y-4">
        {data.questions.map((q) => {
          const value = answers[q.id] ?? (q.type === "multiple" ? [] : "");
          const selectedValues = Array.isArray(value) ? value : [];

          return (
            <Card key={q.id} className="border-white/10 bg-card/80">
              <CardHeader>
                <CardTitle className="text-lg leading-7">{q.prompt}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {q.type === "short" ? (
                  <Input
                    onChange={(e) => setAnswer(q.id, e.target.value)}
                    placeholder="Type your answer…"
                    value={typeof value === "string" ? value : ""}
                    disabled={submitted}
                  />
                ) : (
                  <div className="space-y-3">
                    {q.options?.map((option) => {
                      const checked = q.type === "single" ? value === option : selectedValues.includes(option);
                      return (
                        <label key={option} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-background/60 p-4">
                          <input
                            checked={checked}
                            className="mt-1 h-4 w-4 accent-primary"
                            name={q.id}
                            onChange={() => {
                              if (q.type === "single") { setAnswer(q.id, option); return; }
                              const next = checked ? selectedValues.filter((i) => i !== option) : [...selectedValues, option];
                              setAnswer(q.id, next);
                            }}
                            type={q.type === "single" ? "radio" : "checkbox"}
                            disabled={submitted}
                          />
                          <span className="text-sm leading-6 text-foreground">{option}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
                {submitted && feedback[q.id] && (
                  <div className="rounded-2xl border border-white/10 bg-background/60 p-4 text-sm leading-6 text-muted-foreground">
                    {feedback[q.id]}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {!submitted && (
        <Button onClick={submitQuiz} type="button">Submit Quiz</Button>
      )}
    </div>
  );
}
