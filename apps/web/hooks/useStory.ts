"use client";

import { useEffect, useState } from "react";
import { learningApi, progressApi } from "@/lib/api";
import { useWorkspaceStore } from "@/store/workspaceStore";
import type { StoryResponse } from "@/types/api";

export function useStory() {
  const { workspace, selectedConceptId, setConceptStatus } = useWorkspaceStore();
  const [data, setData] = useState<StoryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!workspace?.id || !selectedConceptId) return;
    setLoading(true);
    setAnswers({});
    setIndex(0);
    learningApi
      .story(workspace.id, selectedConceptId)
      .then((d) => {
        setData(d);
        if (workspace?.id && selectedConceptId) {
          setConceptStatus(selectedConceptId, "in-progress");
          progressApi.update(workspace.id, selectedConceptId, "in-progress", "story").catch(() => {});
        }
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [workspace?.id, selectedConceptId]);

  const questions = data?.questions ?? [];
  const safeIndex = Math.min(index, Math.max(0, questions.length - 1));
  const currentQuestion = questions[safeIndex];

  return {
    data,
    loading,
    error,
    currentQuestion,
    currentQuestionIndex: safeIndex,
    totalQuestions: questions.length,
    answer: currentQuestion ? (answers[currentQuestion.id] ?? "") : "",
    progressValue: questions.length ? ((safeIndex + 1) / questions.length) * 100 : 0,
    setAnswer: (value: string) => currentQuestion && setAnswers((p) => ({ ...p, [currentQuestion.id]: value })),
    goNext: () => setIndex((i) => Math.min(i + 1, questions.length - 1)),
    goPrev: () => setIndex((i) => Math.max(i - 1, 0)),
  };
}
