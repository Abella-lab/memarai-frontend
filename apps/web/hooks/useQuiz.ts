"use client";

import { useEffect, useState } from "react";
import { learningApi, progressApi } from "@/lib/api";
import { useWorkspaceStore } from "@/store/workspaceStore";
import type { QuizQuestion, QuizResponse } from "@/types/api";

type QuizAnswer = string | string[];

export function useQuiz() {
  const { workspace, selectedConceptId, setConceptStatus } = useWorkspaceStore();
  const [data, setData] = useState<QuizResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({});
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [score, setScore] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!workspace?.id || !selectedConceptId) return;
    setLoading(true);
    setAnswers({});
    setFeedback({});
    setSubmitted(false);
    learningApi
      .quiz(workspace.id, selectedConceptId)
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [workspace?.id, selectedConceptId]);

  const setAnswer = (questionId: string, value: QuizAnswer) =>
    setAnswers((prev) => ({ ...prev, [questionId]: value }));

  const submitQuiz = async () => {
    if (!data) return;
    let nextScore = 0;
    const nextFeedback: Record<string, string> = {};

    for (const q of data.questions) {
      const answer = answers[q.id] ?? (q.type === "multiple" ? [] : "");
      let correct = false;

      if (q.type === "single") {
        const selected = (answer as string).trim().toUpperCase().charAt(0);
        correct = q.answer_key.some((k) => k.trim().toUpperCase().charAt(0) === selected);
      } else if (q.type === "multiple") {
        const sel = (answer as string[]).map((a) => a.trim().toUpperCase().charAt(0)).sort();
        const key = q.answer_key.map((k) => k.trim().toUpperCase().charAt(0)).sort();
        correct = sel.length === key.length && sel.every((v, i) => v === key[i]);
      } else {
        correct = (answer as string).trim().length >= 10;
      }

      if (correct) nextScore++;
      nextFeedback[q.id] = `${correct ? "✓ Correct." : "✗ Not quite."} ${q.explanation}`;
    }

    setScore(nextScore);
    setFeedback(nextFeedback);
    setSubmitted(true);

    if (workspace?.id && selectedConceptId) {
      const scoreVal = nextScore / data.questions.length;
      const status = scoreVal >= 0.8 ? "mastered" : "in-progress";
      setConceptStatus(selectedConceptId, status);
      progressApi.update(workspace.id, selectedConceptId, status, "quiz", scoreVal).catch(() => {});
    }
  };

  const progressValue = data
    ? (Object.keys(answers).filter((id) => {
        const a = answers[id];
        return Array.isArray(a) ? a.length > 0 : Boolean((a as string)?.trim());
      }).length /
        data.questions.length) *
      100
    : 0;

  return { data, loading, error, answers, feedback, progressValue, score, setAnswer, submitQuiz, submitted };
}
