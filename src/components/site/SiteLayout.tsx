import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { getSettings, getAbout } from "@/lib/data";
import { DEFAULT_INSTAGRAM_URL, safeProfileLink } from "@/lib/profile";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const { data: about } = useQuery({ queryKey: ["about"], queryFn: getAbout });
  const instagram =
    safeProfileLink("instagram", about?.social_links?.["instagram"] ?? "") ??
    DEFAULT_INSTAGRAM_URL;
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer email={settings?.["contact_email"]} instagram={instagram} />
    </div>
  );
}
