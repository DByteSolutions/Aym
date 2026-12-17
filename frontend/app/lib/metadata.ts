import type { Metadata } from "next";
import { cache } from "react";
export const load = cache(
  async (): Promise<Record<string, Record<string, unknown>>> => {
    try {
      const r = await fetch(process.env.NEXT_PUBLIC_API_URL + "/content/site", {
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
      });
      return r.ok ? (await r.json()).data : {};
    } catch {
      return {};
    }
  },
);
export async function pageMeta(key: string): Promise<Metadata> {
  const { seo: global, navigation } = await load();
  const entry = (global?.pages as Record<string, Record<string, unknown>>)?.[
    key
  ];
  const seo = {
    ...global,
    ...Object.fromEntries(
      Object.entries(entry ?? {}).filter(([, v]) => v !== ""),
    ),
  };
  const meta: Metadata = {};
  if (navigation?.favicon) meta.icons = { icon: String(navigation.favicon) };
  if (seo?.title) meta.title = String(seo.title);
  if (seo?.description) meta.description = String(seo.description);
  if (seo?.canonical) meta.alternates = { canonical: String(seo.canonical) };
  if (seo.ogImage || seo.ogTitle || seo.ogDescription)
    meta.openGraph = {
      images: seo.ogImage ? [String(seo.ogImage)] : undefined,
      title: String(seo.ogTitle || seo.title || ""),
      description: String(seo.ogDescription || seo.description || ""),
    };
  if (global?.noindex || seo?.noindex) meta.robots = { index: false };
  return meta;
}
