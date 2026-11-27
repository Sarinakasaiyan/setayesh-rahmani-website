import { QUESTIONS, SUBJECTS, type Question, type Subject, type SubjectId } from "./quiz-data";

export type QuizKey = SubjectId | "all";

export const ALL_SUBJECT: { id: "all"; title: string; emoji: string; blurb: string } = {
  id: "all",
  title: "همهٔ درس‌ها",
  emoji: "⭐",
  blurb: "همهٔ سؤال‌ها پشت سر هم",
};

export function isQuizKey(value: string): value is QuizKey {
  return value === "all" || SUBJECTS.some((s) => s.id === value);
}

export function getSubjectMeta(key: QuizKey): Pick<Subject, "title" | "emoji" | "blurb"> {
  if (key === "all") return ALL_SUBJECT;
  const subject = SUBJECTS.find((s) => s.id === key);
  if (!subject) throw new Error(`Unknown subject ${key}`);
  return subject;
}

export function getQuestions(key: QuizKey): Question[] {
  return key === "all" ? QUESTIONS : QUESTIONS.filter((q) => q.subject === key);
}

/** One point per correctly answered question; unanswered questions earn nothing. */
export function scoreAnswers(questions: Question[], answers: Record<string, number>): number {
  return questions.reduce((total, q) => (answers[q.id] === q.answer ? total + 1 : total), 0);
}

/** Stars out of 3: all correct = 3, at least 70% = 2, at least 40% = 1. */
export function starsFor(score: number, total: number): number {
  if (total === 0) return 0;
  const ratio = score / total;
  if (ratio === 1) return 3;
  if (ratio >= 0.7) return 2;
  if (ratio >= 0.4) return 1;
  return 0;
}

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
export function toFa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

export const OPTION_LETTERS = ["الف", "ب", "ج", "د"];
