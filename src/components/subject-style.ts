import type { QuizKey } from "@/lib/quiz";

/** Static class names so Tailwind picks every subject color up. */
export const SUBJECT_BG: Record<QuizKey, string> = {
  math: "bg-subject-math",
  science: "bg-subject-science",
  social: "bg-subject-social",
  religion: "bg-subject-religion",
  farsi: "bg-subject-farsi",
  all: "bg-subject-all",
};
