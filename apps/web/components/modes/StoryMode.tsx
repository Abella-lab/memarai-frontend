"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useStory } from "@/hooks/useStory";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";

export function StoryMode() {
  const { data, loading, error, currentQuestion, currentQuestionIndex, totalQuestions, answer, progressValue, setAnswer, goNext, goPrev } = useStory();

  if (loading) return <p className="text-sm text-muted-foreground">Generating story…</p>;
  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!data) return null;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <Card className="border-white/10 bg-card/80">
        <CardHeader><CardTitle className="text-2xl">Scenario</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
          <p>{data.scenario}</p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card className="border-white/10 bg-card/80">
          <CardContent className="space-y-3 p-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Question {currentQuestionIndex + 1} of {totalQuestions}</span>
              <span className="font-medium text-foreground">{Math.round(progressValue)}%</span>
            </div>
            <Progress value={progressValue} />
          </CardContent>
        </Card>

        {currentQuestion && (
          <Card className="border-white/10 bg-card/80">
            <CardHeader><CardTitle className="text-xl leading-7">{currentQuestion.prompt}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {currentQuestion.type === "short-answer" ? (
                <Input onChange={(e) => setAnswer(e.target.value)} placeholder="Write a short response…" value={answer} />
              ) : (
                <div className="space-y-3">
                  {currentQuestion.options?.map((option) => (
                    <label key={option} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-background/60 p-4">
                      <input checked={answer === option} className="mt-1 h-4 w-4 accent-primary" name={currentQuestion.id} onChange={() => setAnswer(option)} type="radio" />
                      <span className="text-sm leading-6 text-foreground">{option}</span>
                    </label>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between gap-3">
          <Button disabled={currentQuestionIndex === 0} onClick={goPrev} type="button" variant="outline">
            <ArrowLeft className="h-4 w-4" /> Previous
          </Button>
          <Button disabled={currentQuestionIndex === totalQuestions - 1} onClick={goNext} type="button">
            Next <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
