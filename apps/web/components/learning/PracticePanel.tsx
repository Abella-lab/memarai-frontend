"use client";

import { QuizQuestionCard } from "@/components/learning/QuizQuestionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { ConceptLearningContent } from "@/lib/mock-data";
import { useQuiz } from "@/hooks/useQuiz";

interface PracticePanelProps {
  conceptId: string;
  learningContent: ConceptLearningContent;
}

export function PracticePanel({ conceptId, learningContent }: PracticePanelProps) {
  const { answers, feedback, progressValue, score, setAnswer, submitQuiz, submitted } = useQuiz(
    conceptId,
    learningContent.quizQuestions
  );

  return (
    <div className="space-y-6">
      <Card className="border-white/10 bg-card/80">
        <CardContent className="space-y-3 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-muted-foreground">
              Answer each question, then submit to get immediate feedback.
            </span>
            <span className="font-medium text-foreground">
              {submitted
                ? `Score: ${score}/${learningContent.quizQuestions.length}`
                : "Ready when you are"}
            </span>
          </div>
          <Progress value={progressValue} />
        </CardContent>
      </Card>

      <div className="space-y-4">
        {learningContent.quizQuestions.map((question) => (
          <QuizQuestionCard
            feedback={feedback[question.id]}
            isSubmitted={submitted}
            key={question.id}
            onChange={(value) => setAnswer(question.id, value)}
            question={question}
            value={answers[question.id] ?? (question.type === "multiple" ? [] : "")}
          />
        ))}
      </div>

      <Button onClick={submitQuiz} type="button">
        Submit Quiz
      </Button>
    </div>
  );
}
