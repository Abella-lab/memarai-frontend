"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";

import { StoryQuestionCard } from "@/components/learning/StoryQuestionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { ConceptLearningContent } from "@/lib/mock-data";
import { useStory } from "@/hooks/useStory";

interface StoryPanelProps {
  conceptId: string;
  learningContent: ConceptLearningContent;
}

export function StoryPanel({ conceptId, learningContent }: StoryPanelProps) {
  const {
    answer,
    currentQuestion,
    currentQuestionIndex,
    goToNextQuestion,
    goToPreviousQuestion,
    progressValue,
    setAnswer,
  } = useStory(conceptId, learningContent.storyQuestions);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <Card className="border-white/10 bg-card/80">
        <CardHeader>
          <CardTitle className="text-2xl">Scenario</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
          <p>{learningContent.storyScenario}</p>
          <div className="rounded-2xl border border-dashed border-white/10 bg-background/50 p-4">
            Move through the questions one at a time and test your explanation as the story unfolds.
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card className="border-white/10 bg-card/80">
          <CardContent className="space-y-3 p-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Question {currentQuestionIndex + 1} of {learningContent.storyQuestions.length}
              </span>
              <span className="font-medium text-foreground">{Math.round(progressValue)}%</span>
            </div>
            <Progress value={progressValue} />
          </CardContent>
        </Card>

        <StoryQuestionCard
          answer={answer}
          onAnswerChange={setAnswer}
          question={currentQuestion}
        />

        <div className="flex items-center justify-between gap-3">
          <Button
            disabled={currentQuestionIndex === 0}
            onClick={goToPreviousQuestion}
            type="button"
            variant="outline"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            disabled={currentQuestionIndex === learningContent.storyQuestions.length - 1}
            onClick={goToNextQuestion}
            type="button"
          >
            Next
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
