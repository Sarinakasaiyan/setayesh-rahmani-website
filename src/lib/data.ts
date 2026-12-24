import { contactSchema } from "@/lib/contact-schema";
import { supabase } from "@/integrations/supabase/client";
import brainImage from "@/assets/neuroscience.jpg";
import learningImage from "@/assets/deep-learning.jpg";
import computationalImage from "@/assets/computational.jpg";
import precisionFmriImage from "@/assets/precision-fmri.jpg";
import scalpEegImage from "@/assets/scalp-eeg.jpg";
import qualitativeAnalysisImage from "@/assets/qualitative-analysis.jpg";
import researchMethodsImage from "@/assets/research-methods.jpg";
import { STATIC_ARTICLES } from "@/lib/static-articles";

export function articleImage(
  value: string | null,
  categorySlug?: string | null,
  title?: string,
  slug?: string,
): string {
  const articleAssets: Record<string, string> = {
    "how-brain-learns-from-experience": brainImage,
    "how-deep-learning-finds-patterns": learningImage,
    "computational-neuroscience-models-and-brain": computationalImage,
    "individualized-brain-networks-in-childhood": precisionFmriImage,
    "what-scalp-eeg-can-reveal-about-deep-brain": scalpEegImage,
    "qualitative-data-analysis": qualitativeAnalysisImage,
  };
  if (slug && articleAssets[slug]) return articleAssets[slug];

  const titleText = (title ?? "").toLowerCase();
  if (titleText.includes("مقاله نمونه") || titleText.includes("مبانی روش تحقیق")) {
    return researchMethodsImage;
  }
  if (titleText.includes("تحلیل داده‌های کیفی")) return qualitativeAnalysisImage;

  const assets: Record<string, string> = {
    "asset:neuroscience": brainImage,
    "asset:deep-learning": learningImage,
    "asset:computational": computationalImage,
    "asset:precision-fmri": precisionFmriImage,
    "asset:scalp-eeg": scalpEegImage,
  };
  if (value) return assets[value] ?? value;

  const topic = `${categorySlug ?? ""} ${title ?? ""}`.toLowerCase();
  if (/deep-learning|یادگیری عمیق|شبکه‌های عصبی مصنوعی/.test(topic)) return learningImage;
  if (/computational|تحلیل داده|روش تحقیق|محاسباتی|مدل/.test(topic)) return computationalImage;
  if (/neuroscience|brain|مغز|عصب/.test(topic)) return brainImage;
  return computationalImage;
}

function completeShortArticle(article: Article): Article {
  const editorial =
    STATIC_ARTICLES.find((candidate) => candidate.slug === article.slug) ??
    STATIC_ARTICLES.find((candidate) => candidate.title === article.title);
  if (!editorial || (article.content?.trim().length ?? 0) >= 500) return article;

  return {
    ...article,
    excerpt: editorial.excerpt ?? article.excerpt,
    content: editorial.content,
    ...(editorial.source ? { source: editorial.source } : {}),
  };
}

export type Category = {
  featured: boolean;
  sort_order: number;
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  category_id: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  categories?: Pick<Category, "id" | "name" | "slug"> | null;
  source?: { label: string; url: string };
};

export type Award = {
  id: string;
  title: string;
  description: string | null;
  date: string | null;
  image_url: string | null;
  created_at: string;
};

export type ResearchActivity = {
  id: string;
  title: string;
  description: string | null;
  date: string | null;
  image_url: string | null;
  created_at: string;
};

export type ContactMessage = {
  kind: string;
  rating: number | null;
  id: string;
  full_name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export type About = {
  short_bio: string | null;
  social_links: Record<string, string>;
  skill_levels: Record<string, string>;
  image_path?: string | null;
  id: string;
  full_name: string;
  tagline: string | null;
  bio: string | null;
  image_url: string | null;
  education: { title: string; place: string; years: string }[];
  skills: string[];
  experience: { title: string; place: string; years: string }[];
  created_at: string;
  updated_at: string;
};

export async function getAbout(): Promise<About | null> {
  const { data, error } = await supabase.from("about").select("*").limit(1).maybeSingle();
  if (error) throw error;
  const about = data as About | null;
  if (about?.image_url?.startsWith("storage:")) {
    const path = about.image_url.slice(8);
    const { data: signed, error: imageError } = await supabase.storage
      .from("profile-images")
      .createSignedUrl(path, 3600);
    if (imageError) throw imageError;
    return { ...about, image_path: about.image_url, image_url: signed.signedUrl };
  }
  return about;
}

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from("categories").select("*").order("name");
  if (error) throw error;
  return data as Category[];
}

export async function getPublishedArticles(): Promise<Article[]> {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select("*, categories(id, name, slug)")
      .eq("published", true)
      .order("published_at", { ascending: false });
    if (error) throw error;

    // Local editorial articles keep the public site usable without Supabase.
    // A database article with the same slug takes precedence when present.
    const databaseArticles = (data ?? []) as Article[];
    const databaseTitles = new Set(databaseArticles.map((article) => article.title));
    const bySlug = new Map(
      STATIC_ARTICLES.filter((article) => !databaseTitles.has(article.title)).map((article) => [
        article.slug,
        article,
      ]),
    );
    for (const article of databaseArticles) {
      bySlug.set(article.slug, completeShortArticle(article));
    }
    return [...bySlug.values()].sort((a, b) =>
      (b.published_at ?? "").localeCompare(a.published_at ?? ""),
    );
  } catch (error) {
    console.error("Could not load database articles; showing local articles instead.", error);
    return STATIC_ARTICLES;
  }
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select("*, categories(id, name, slug)")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw error;
    const article = data as Article | null;
    return article
      ? completeShortArticle(article)
      : STATIC_ARTICLES.find((candidate) => candidate.slug === slug) ?? null;
  } catch (error) {
    const localArticle = STATIC_ARTICLES.find((article) => article.slug === slug);
    if (localArticle) {
      console.error("Could not load database article; showing the local article instead.", error);
      return localArticle;
    }
    throw error;
  }
}

export async function getRelatedArticles(
  categoryId: string | null,
  excludeId: string,
): Promise<Article[]> {
  const articles = (await getPublishedArticles()).filter((article) => article.id !== excludeId);
  if (!categoryId) return articles;

  const sameCategory = articles.filter((article) => article.category_id === categoryId);
  const otherCategories = articles.filter((article) => article.category_id !== categoryId);
  return [...sameCategory, ...otherCategories];
}

export async function getAwards(): Promise<Award[]> {
  const { data, error } = await supabase
    .from("awards")
    .select("*")
    .order("date", { ascending: false });
  if (error) throw error;
  return data as Award[];
}

export async function getResearchActivities(): Promise<ResearchActivity[]> {
  const { data, error } = await supabase
    .from("research_activities")
    .select("*")
    .order("date", { ascending: false });
  if (error) throw error;
  return data as ResearchActivity[];
}

export async function getSettings(): Promise<Record<string, string>> {
  const { data, error } = await supabase.from("site_settings").select("key, value");
  if (error) throw error;
  const map: Record<string, string> = {};
  for (const row of data ?? []) {
    if (row.value != null) map[row.key] = row.value;
  }
  return map;
}

export async function submitContactMessage(input: {
  full_name: string;
  email: string;
  message: string;
  kind?: "contact" | "feedback";
  rating?: number | null;
}): Promise<void> {
  const { error } = await supabase.from("contact_messages").insert(contactSchema.parse(input));
  if (error) throw error;
}

export async function isAdmin(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("id")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) return false;
  return data != null;
}

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function toFaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

export function formatDateFa(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", { dateStyle: "long" }).format(new Date(iso));
  } catch {
    return iso;
  }
}
