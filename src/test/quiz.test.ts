import { describe, expect, it } from "vitest";

import { getQuestions, scoreAnswers, starsFor } from "@/lib/quiz";
import { QUESTIONS } from "@/lib/quiz-data";

describe("quiz scoring", () => {
  it("gives one point per correct answer and none for wrong or skipped ones", () => {
    const qs = getQuestions("math").slice(0, 3);
    const [a, b] = qs;
    const answers = { [a!.id]: a!.answer, [b!.id]: (b!.answer + 1) % b!.options.length };
    expect(scoreAnswers(qs, answers)).toBe(1);
  });

  it("scores a perfect run as the number of questions", () => {
    const qs = getQuestions("all");
    const answers = Object.fromEntries(qs.map((q) => [q.id, q.answer]));
    expect(scoreAnswers(qs, answers)).toBe(QUESTIONS.length);
  });

  it("awards 3 stars only for a perfect score", () => {
    expect(starsFor(10, 10)).toBe(3);
    expect(starsFor(9, 10)).toBe(2);
  });

  it("every question has 2–4 options and a valid answer", () => {
    for (const q of QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.options.length).toBeLessThanOrEqual(4);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
});
