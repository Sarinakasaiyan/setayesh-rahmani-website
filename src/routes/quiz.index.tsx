import { Link, createFileRoute } from "@tanstack/react-router";

import { SUBJECT_BG } from "@/components/subject-style";
import { ALL_SUBJECT, getQuestions, toFa, type QuizKey } from "@/lib/quiz";
import { SUBJECTS } from "@/lib/quiz-data";
import { SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/quiz/")({
  head: () => ({
    meta: [
      { title: "آزمونک — یک درس انتخاب کن و آزمون بده" },
      {
        name: "description",
        content:
          "آزمون چهارگزینه‌ای ریاضی، علوم، فارسی، مطالعات اجتماعی و هدیه‌های آسمان با نمره و پاسخ‌نامه.",
      },
      { property: "og:title", content: "آزمونک — یک درس انتخاب کن و آزمون بده" },
      {
        property: "og:description",
        content:
          "آزمون چهارگزینه‌ای ریاضی، علوم، فارسی، مطالعات اجتماعی و هدیه‌های آسمان با نمره و پاسخ‌نامه.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function SubjectCard({
  id,
  title,
  emoji,
  blurb,
  wide,
}: {
  id: QuizKey;
  title: string;
  emoji: string;
  blurb: string;
  wide?: boolean;
}) {
  const count = getQuestions(id).length;
  return (
    <Link
      to="/quiz/$subject"
      params={{ subject: id }}
      className={`sticker press group flex items-center gap-4 p-4 hover:-translate-y-0.5 ${wide ? "sm:col-span-2" : ""}`}
    >
      <span
        className={`${SUBJECT_BG[id]} grid size-16 shrink-0 place-items-center rounded-2xl border-[2.5px] border-ink text-3xl transition-transform group-hover:rotate-6`}
        aria-hidden
      >
        {emoji}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-2xl leading-tight">{title}</span>
        <span className="text-sm text-muted-foreground">{blurb}</span>
      </span>
      <span className="rounded-full border-2 border-ink bg-secondary px-3 py-1 text-sm font-bold">
        {toFa(count)} سؤال
      </span>
    </Link>
  );
}

function Home() {
  return (
    <SiteLayout>
      <div data-quiz-theme>
        <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col px-4 py-10 sm:py-16">
          <header className="mb-10 text-center">
            <div className="mx-auto mb-4 inline-block -rotate-2 rounded-2xl border-[2.5px] border-ink bg-accent px-5 py-1 shadow-chunky-sm">
              <h1 className="font-display text-5xl sm:text-6xl">آزمونک</h1>
            </div>
            <p className="text-lg text-muted-foreground">
              یک درس انتخاب کن، به سؤال‌ها جواب بده و نمره‌ات را ببین!
            </p>
          </header>

          <section className="grid gap-4 sm:grid-cols-2" aria-label="درس‌ها">
            {SUBJECTS.map((s) => (
              <SubjectCard key={s.id} {...s} />
            ))}
            <SubjectCard {...ALL_SUBJECT} wide />
          </section>
        </main>
      </div>
    </SiteLayout>
  );
}
