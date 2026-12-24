import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Mail,
  Award,
  FlaskConical,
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
import {
  getAbout,
  getCategories,
  getPublishedArticles,
  getAwards,
  getResearchActivities,
  formatDateFa,
} from "@/lib/data";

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
          <div className="hero-visual-column animate-fade-up shrink-0" style={{ animationDelay: "0.15s" }}>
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

      {/* Research activities */}
      <ScrollReveal>
        <section className="bg-secondary/50 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="mb-8 flex items-center gap-2 text-2xl font-bold text-foreground">
              <FlaskConical className="size-6 text-primary" />
              فعالیت‌های پژوهشی
            </h2>
            {activities.isLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                <ArticleCardSkeleton />
                <ArticleCardSkeleton />
              </div>
            ) : (activities.data ?? []).length === 0 ? (
              <EmptyState title="فعالیتی ثبت نشده است" />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {(activities.data ?? []).slice(0, 4).map((act) => (
                  <Card
                    key={act.id}
                    className="transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-bold text-foreground">{act.title}</h3>
                        {act.date && (
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {formatDateFa(act.date)}
                          </span>
                        )}
                      </div>
                      {act.description && (
                        <p className="mt-2 text-sm leading-7 text-muted-foreground">
                          {act.description}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>
      </ScrollReveal>

      {/* Awards */}
      <ScrollReveal>
        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="mb-8 flex items-center gap-2 text-2xl font-bold text-foreground">
            <Award className="size-6 text-primary" />
            افتخارات و جوایز
          </h2>
          {awards.isLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              <ArticleCardSkeleton />
              <ArticleCardSkeleton />
            </div>
          ) : (awards.data ?? []).length === 0 ? (
            <EmptyState title="افتخاری ثبت نشده است" />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {(awards.data ?? []).map((award) => (
                <Card
                  key={award.id}
                  className="transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <CardContent className="flex gap-4 p-5">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                      <Award className="size-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-foreground">{award.title}</h3>
                        {award.date && (
                          <span className="text-xs text-muted-foreground">
                            {formatDateFa(award.date)}
                          </span>
                        )}
                      </div>
                      {award.description && (
                        <p className="mt-1 text-sm leading-7 text-muted-foreground">
                          {award.description}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </ScrollReveal>
    </SiteLayout>
  );
}
