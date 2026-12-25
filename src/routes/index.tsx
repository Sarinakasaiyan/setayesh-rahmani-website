import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Mail,
  Award,
  FlaskConical,
  CalendarDays,
  Sparkles,
  Brain,
  Network,
  Cpu,
  Activity,
  Scan,
  Layers,
} from "lucide-react";
import { ScrollReveal } from "@/components/site/ScrollReveal";
import { NeuralCanvas } from "@/components/site/NeuralCanvas";
import { FeaturedCategory } from "@/components/site/FeaturedCategory";
import { AcademicJourney } from "@/components/site/AcademicJourney";
import { buildJourney } from "@/lib/journey";
import { SiteLayout } from "@/components/site/SiteLayout";
import heroPortrait from "../../image/37459495-A76B-4C95-93EF-008B825A4EB0.jpeg";
import { ArticleCard } from "@/components/site/ArticleCard";
import { ArticleCardSkeleton, EmptyState } from "@/components/site/States";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getAbout,
  getCategories,
  getPublishedArticles,
  getAwards,
  getResearchActivities,
  formatDateFa,
  type Award as AwardRecord,
  type ResearchActivity,
} from "@/lib/data";

type Highlight = Pick<AwardRecord | ResearchActivity, "title" | "description" | "date">;

function HighlightCard({ item, kind }: { item: Highlight; kind: "activity" | "award" }) {
  const Icon = kind === "award" ? Award : FlaskConical;

  return (
    <Card className="group h-full rounded-2xl border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg">
      <CardContent className="flex gap-4 p-5 md:p-6">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/15 via-primary/10 to-transparent text-primary transition-transform duration-300 group-hover:scale-105">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <h4 className="min-w-0 flex-1 text-sm font-bold leading-7 text-foreground md:text-base md:leading-8">
              {item.title}
            </h4>
            {item.date && (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/70 bg-muted/60 px-2.5 py-1 text-[0.7rem] font-medium text-muted-foreground">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                {formatDateFa(item.date)}
              </span>
            )}
          </div>
          {item.description && (
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function HighlightGroup({
  title,
  description,
  kind,
  items,
  loading,
  emptyMessage,
}: {
  title: string;
  description: string;
  kind: "activity" | "award";
  items: Highlight[];
  loading: boolean;
  emptyMessage: string;
}) {
  const Icon = kind === "award" ? Award : FlaskConical;
  const headingId = kind === "award" ? "awards-heading" : "activities-heading";

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-[1.75rem] border border-border/70 bg-background/65 p-4 shadow-sm md:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 text-primary ring-1 ring-inset ring-primary/10">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 id={headingId} className="text-lg font-extrabold text-foreground md:text-xl">
              {title}
            </h3>
            <p className="mt-1 text-xs leading-6 text-muted-foreground md:text-sm">{description}</p>
          </div>
        </div>
        {!loading && (
          <span className="shrink-0 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
            {items.length.toLocaleString("fa-IR")} مورد
          </span>
        )}
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true" aria-label={`در حال دریافت ${title}`}>
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-background/50 px-5 py-8 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <ScrollReveal key={`${kind}-${item.title}-${index}`}>
              <HighlightCard item={item} kind={kind} />
            </ScrollReveal>
          ))}
        </div>
      )}
    </section>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ستایش رحمانی | پژوهشگر و مدرس دانشگاه" },
      {
        name: "description",
        content:
          "وب‌سایت شخصی، آموزشی و پژوهشی ستایش رحمانی — مقالات علمی، فعالیت‌های پژوهشی و افتخارات.",
      },
      { property: "og:title", content: "ستایش رحمانی | پژوهشگر و مدرس دانشگاه" },
      {
        property: "og:description",
        content:
          "وب‌سایت شخصی، آموزشی و پژوهشی ستایش رحمانی — مقالات علمی، فعالیت‌های پژوهشی و افتخارات.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const about = useQuery({ queryKey: ["about"], queryFn: getAbout });
  const articles = useQuery({ queryKey: ["articles", "published"], queryFn: getPublishedArticles });
  const awards = useQuery({ queryKey: ["awards"], queryFn: getAwards });
  const activities = useQuery({ queryKey: ["activities"], queryFn: getResearchActivities });

  const categories = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const categoryIcons = [Brain, Cpu, Network, Layers, Scan, Activity];
  const featuredCategories = (categories.data ?? [])
    .filter((category) => category.featured)
    .sort((a, b) => a.sort_order - b.sort_order)
    .slice(0, 6);
  const latestArticles = (articles.data ?? []).slice(0, 3);
  const milestones = buildJourney(
    about.data,
    articles.data ?? [],
    activities.data ?? [],
    awards.data ?? [],
  );

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="hero-scene relative isolate overflow-hidden">
        <NeuralCanvas />
        <div className="hero-content relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-10 px-4 py-16 text-center md:flex-row md:justify-between md:gap-12 md:py-20 md:text-right">
          <div className="hero-copy animate-fade-up flex-1">
            <span className="hero-eyebrow inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
              <span className="hero-eyebrow__dot" aria-hidden="true" />
              {about.data?.tagline ?? "پژوهشگر و مدرس دانشگاه"}
            </span>
            <h1 className="hero-title mt-5 text-4xl font-extrabold leading-tight text-foreground md:text-6xl">
              ستایش <span>رحمانی</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-muted-foreground md:mx-0 md:text-lg md:leading-9">
              {about.data?.short_bio
                ? about.data.short_bio
                : about.data?.bio
                  ? about.data.bio.slice(0, 180) + (about.data.bio.length > 180 ? "…" : "")
                  : "معرفی فعالیت‌های علمی، مقالات پژوهشی و دستاوردهای آکادمیک."}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Button asChild size="lg" className="hero-primary-button gap-2">
                <Link to="/research">
                  مشاهده پژوهش‌ها
                  <ArrowLeft className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2">
                <Link to="/contact">
                  <Mail className="size-4" />
                  تماس با من
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="gap-2">
                <Link to="/quiz">آزمون آنلاین</Link>
              </Button>
            </div>
            {(articles.data || categories.data) && (
              <div className="hero-stats mt-9 flex flex-wrap justify-center gap-x-8 gap-y-4 md:justify-start">
                {articles.data && (
                  <div className="hero-stat">
                    <strong>{articles.data.length.toLocaleString("fa-IR")}</strong>
                    <span>مقالهٔ پژوهشی</span>
                  </div>
                )}
                {categories.data && (
                  <div className="hero-stat">
                    <strong>{featuredCategories.length.toLocaleString("fa-IR")}</strong>
                    <span>حوزهٔ پژوهشی</span>
                  </div>
                )}
              </div>
            )}
          </div>
          <div
            className="hero-visual-column animate-fade-up shrink-0"
            style={{ animationDelay: "0.15s" }}
          >
            <div className="hero-visual-stage">
              <div className="hero-orbit hero-orbit--outer" aria-hidden="true" />
              <div className="hero-orbit hero-orbit--inner" aria-hidden="true" />
              <span className="hero-orbit-dot hero-orbit-dot--one" aria-hidden="true" />
              <span className="hero-orbit-dot hero-orbit-dot--two" aria-hidden="true" />
              <div className="hero-profile-card">
                <img
                  src={about.data?.image_url || heroPortrait}
                  alt="ستایش رحمانی"
                  width={320}
                  height={320}
                  fetchPriority="high"
                  decoding="async"
                  className="size-full object-cover"
                />
              </div>
              {featuredCategories[0] && (
                <div className="hero-topic-chip">
                  <span className="hero-topic-chip__icon" aria-hidden="true">
                    <Activity className="size-4" />
                  </span>
                  <span>
                    <small>حوزهٔ پژوهشی</small>
                    <strong>{featuredCategories[0].name}</strong>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
        <a className="hero-scroll-cue" href="#research-areas">
          <span>برای کشف بیشتر اسکرول کنید</span>
          <span className="hero-scroll-cue__track" aria-hidden="true">
            <span />
          </span>
        </a>
      </section>

      <ScrollReveal>
        <section id="research-areas" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
          <h2 className="mb-6 text-2xl font-bold">حوزه‌های پژوهشی</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCategories.map((c, i) => (
              <ScrollReveal key={c.id}>
                <FeaturedCategory category={c} icon={categoryIcons[i] ?? Brain} />
              </ScrollReveal>
            ))}
          </div>
        </section>
      </ScrollReveal>
      {/* Latest articles */}
      <ScrollReveal>
        <section className="mx-auto max-w-6xl px-4 py-14">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground">آخرین مقالات پژوهشی</h2>
            <Button asChild variant="ghost" className="gap-1 text-primary">
              <Link to="/research">
                همه مقالات
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          </div>
          {articles.isLoading ? (
            <div className="grid gap-6 md:grid-cols-3">
              <ArticleCardSkeleton />
              <ArticleCardSkeleton />
              <ArticleCardSkeleton />
            </div>
          ) : latestArticles.length === 0 ? (
            <EmptyState title="هنوز مقاله‌ای منتشر نشده است" />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map((a) => (
                <ScrollReveal key={a.id}>
                  <ArticleCard article={a} />
                </ScrollReveal>
              ))}
            </div>
          )}
        </section>
      </ScrollReveal>

      <AcademicJourney
        milestones={milestones}
        loading={about.isLoading || articles.isLoading || activities.isLoading || awards.isLoading}
        failed={about.isError || articles.isError || activities.isError || awards.isError}
      />

      <section
        aria-labelledby="highlights-heading"
        className="border-y border-border bg-secondary/35 py-14 md:py-16"
      >
        <div className="mx-auto max-w-6xl px-4">
          <ScrollReveal>
            <div className="mb-9 flex flex-col gap-3">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5" aria-hidden="true" />
                کارنامه علمی
              </span>
              <div>
                <h2
                  id="highlights-heading"
                  className="text-2xl font-bold leading-relaxed text-foreground md:text-3xl"
                >
                  دستاوردها و فعالیت‌های پژوهشی
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
                  مروری بر پروژه‌ها، مشارکت‌ها و افتخارات ثبت‌شده در مسیر علمی.
                </p>
              </div>
            </div>
          </ScrollReveal>

          <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-6">
            <HighlightGroup
              title="فعالیت‌های پژوهشی"
              description="پروژه‌ها و مشارکت‌های علمی"
              kind="activity"
              items={(activities.data ?? []).slice(0, 4)}
              loading={activities.isLoading}
              emptyMessage="فعالیت پژوهشی ثبت‌شده‌ای وجود ندارد."
            />
            <HighlightGroup
              title="افتخارات و جوایز"
              description="دستاوردها و تقدیرهای علمی"
              kind="award"
              items={(awards.data ?? []).slice(0, 4)}
              loading={awards.isLoading}
              emptyMessage="افتخار یا جایزه‌ای ثبت‌شده نیست."
            />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
