import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";

import { SUBJECT_BG } from "@/components/subject-style";
import {
  OPTION_LETTERS,
  getQuestions,
  getSubjectMeta,
  isQuizKey,
  scoreAnswers,
  starsFor,
  toFa,
  type QuizKey,
} from "@/lib/quiz";
import type { Question } from "@/lib/quiz-data";
import { SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/quiz/$subject")({
  loader: ({ params }) => {
    if (!isQuizKey(params.subject)) throw notFound();
    return { key: params.subject };
  },
  head: ({ params }) => {
    const title = isQuizKey(params.subject) ? getSubjectMeta(params.subject).title : "آزمون";
    const description = `آزمون چهارگزینه‌ای ${title} در آزمونک، با نمره و پاسخ‌نامه.`;
    return {
      meta: [
        { title: `آزمون ${title} — آزمونک` },
        { name: "description", content: description },
        { property: "og:title", content: `آزمون ${title} — آزمونک` },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: QuizPage,
});

function QuizPage() {
  const { key } = Route.useLoaderData();
  // Remount on subject change so state resets cleanly.
  return (
    <SiteLayout>
      <div data-quiz-theme>
        <Quiz key={key} quizKey={key} />
      </div>
    </SiteLayout>
  );
}

function Quiz({ quizKey }: { quizKey: QuizKey }) {
  const meta = getSubjectMeta(quizKey);
  const questions = getQuestions(quizKey);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const restart = () => {
    setIndex(0);
    setAnswers({});
    setFinished(false);
  };

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col px-4 py-6 sm:py-10">
      <nav className="mb-6 flex items-center justify-between gap-3">
        <Link to="/quiz" className="sticker press px-4 py-2 text-sm font-bold">
          → درس‌ها
        </Link>
        <div className="flex items-center gap-2">
          <span
            className={`${SUBJECT_BG[quizKey]} grid size-10 place-items-center rounded-xl border-2 border-ink text-xl`}
            aria-hidden
          >
            {meta.emoji}
          </span>
          <span className="font-display text-2xl">{meta.title}</span>
        </div>
      </nav>

      {finished ? (
        <Results questions={questions} answers={answers} onRestart={restart} />
      ) : (
        <QuestionCard
          key={questions[index]?.id}
          question={questions[index]!}
          number={index + 1}
          total={questions.length}
          chosen={answers[questions[index]!.id]}
          onChoose={(choice) => setAnswers((a) => ({ ...a, [questions[index]!.id]: choice }))}
          onNext={() => (index + 1 < questions.length ? setIndex(index + 1) : setFinished(true))}
          isLast={index + 1 === questions.length}
        />
      )}
    </main>
  );
}

function QuestionCard({
  question,
  number,
  total,
  chosen,
  onChoose,
  onNext,
  isLast,
}: {
  question: Question;
  number: number;
  total: number;
  chosen: number | undefined;
  onChoose: (choice: number) => void;
  onNext: () => void;
  isLast: boolean;
}) {
  const answered = chosen !== undefined;
  const correct = chosen === question.answer;

  return (
    <section className="flex flex-col gap-5">
      <div>
        <div className="mb-2 flex justify-between text-sm font-bold text-muted-foreground">
          <span>
            سؤال {toFa(number)} از {toFa(total)}
          </span>
        </div>
        <div
          className="h-4 overflow-hidden rounded-full border-2 border-ink bg-card"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={number}
        >
          <div
            className="h-full bg-primary transition-[width] duration-500"
            style={{ width: `${(number / total) * 100}%` }}
          />
        </div>
      </div>

      <div className="sticker animate-pop p-5 sm:p-7">
        <h2 className="text-xl leading-loose font-bold sm:text-2xl">{question.prompt}</h2>
        {question.detail && (
          <p className="mt-3 rounded-xl bg-secondary px-4 py-3 text-lg font-medium">
            {question.detail}
          </p>
        )}
      </div>

      <ul className="grid gap-3" aria-label="گزینه‌ها">
        {question.options.map((option, i) => {
          const isAnswer = i === question.answer;
          const isChosen = i === chosen;
          let tone = "bg-card";
          if (answered && isAnswer) tone = "bg-success text-success-foreground";
          else if (answered && isChosen)
            tone = "bg-destructive text-destructive-foreground animate-wiggle";
          else if (answered) tone = "bg-card opacity-60";
          return (
            <li key={option}>
              <button
                type="button"
                disabled={answered}
                onClick={() => onChoose(i)}
                className={`sticker flex w-full items-center gap-3 p-3 text-right text-lg font-medium ${tone} ${answered ? "" : "press hover:-translate-y-0.5 hover:bg-accent"}`}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-background text-base font-bold text-foreground">
                  {OPTION_LETTERS[i]}
                </span>
                <span className="flex-1">{option}</span>
                {answered && isAnswer && <span aria-label="درست">✓</span>}
                {answered && isChosen && !isAnswer && <span aria-label="نادرست">✗</span>}
              </button>
            </li>
          );
        })}
      </ul>

      {answered && (
        <div className="animate-pop flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-bold" role="status">
            {correct ? "آفرین! درست بود 🎉" : `جواب درست: ${question.options[question.answer]}`}
            {question.explanation && (
              <span className="mt-1 block text-base font-normal text-muted-foreground">
                {question.explanation}
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={onNext}
            className="sticker press shrink-0 bg-primary px-6 py-3 text-lg font-bold text-primary-foreground"
          >
            {isLast ? "دیدن نمره" : "سؤال بعدی ←"}
          </button>
        </div>
      )}
    </section>
  );
}

function Results({
  questions,
  answers,
  onRestart,
}: {
  questions: Question[];
  answers: Record<string, number>;
  onRestart: () => void;
}) {
  const score = scoreAnswers(questions, answers);
  const total = questions.length;
  const stars = starsFor(score, total);
  const messages = [
    "دوباره تلاش کن، می‌توانی!",
    "خوب بود، کمی بیشتر تمرین کن!",
    "خیلی خوب! نزدیک بود!",
    "عالی! همه را درست زدی!",
  ];

  return (
    <section className="flex flex-col gap-6">
      <div className="sticker animate-pop bg-accent p-6 text-center sm:p-8">
        <p className="text-3xl tracking-widest" aria-label={`${toFa(stars)} ستاره از ۳`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < stars ? "" : "opacity-25 grayscale"}>
              ⭐
            </span>
          ))}
        </p>
        <p className="mt-3 font-display text-6xl">
          {toFa(score)} <span className="text-3xl">از {toFa(total)}</span>
        </p>
        <p className="mt-2 text-lg font-bold">{messages[stars]}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="sticker press bg-primary px-6 py-3 text-lg font-bold text-primary-foreground"
          >
            دوباره امتحان کن
          </button>
          <Link to="/quiz" className="sticker press px-6 py-3 text-lg font-bold">
            درس دیگر
          </Link>
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-display text-2xl">پاسخ‌نامه</h2>
        <ol className="flex flex-col gap-3">
          {questions.map((q, i) => {
            const ok = answers[q.id] === q.answer;
            const given = answers[q.id];
            return (
              <li key={q.id} className="sticker flex gap-3 p-4">
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink font-bold ${ok ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"}`}
                >
                  {ok ? "✓" : "✗"}
                </span>
                <div className="min-w-0">
                  <p className="font-bold">
                    {toFa(i + 1)}. {q.prompt}
                  </p>
                  {q.detail && <p className="text-muted-foreground">{q.detail}</p>}
                  <p className="mt-1 text-sm">
                    جواب درست: <strong>{q.options[q.answer]}</strong>
                    {!ok && given !== undefined && (
                      <span className="text-muted-foreground"> — جواب تو: {q.options[given]}</span>
                    )}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
