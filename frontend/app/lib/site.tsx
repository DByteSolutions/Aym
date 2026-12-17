"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
type Content = Record<string, Record<string, unknown>>;
const Site = createContext<Content>({});
export function Website({
  value,
  children,
}: {
  value: Content;
  children: React.ReactNode;
}) {
  const [preview, set] = useState<Content>();
  useEffect(() => {
    if (window.parent === window || location.search !== "?cms-preview") return;
    function receive(e: MessageEvent) {
      if (
        e.source === window.parent &&
        e.origin === location.origin &&
        e.data?.type === "aym-preview"
      )
        set({ [e.data.key]: e.data.value });
    }
    window.addEventListener("message", receive);
    window.parent.postMessage("aym-ready", location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);
  return (
    <Site.Provider
      key={preview ? JSON.stringify(preview) : "live"}
      value={{ ...value, ...preview }}
    >
      {children}
    </Site.Provider>
  );
}
export function useCopy<T = Record<string, string>>(key: string): Partial<T> {
  return (useContext(Site)[key] ?? {}) as Partial<T>;
}
type Banner = {
  image: string;
  alt: string;
  mobileImage: string;
  heading: string;
  subheading: string;
  description: string;
  label: string;
  href: string;
  placement: string;
};
export function Placements({ faq = false }: { faq?: boolean }) {
  const slug = usePathname().split("/")[1] || "home";
  const banners = useCopy<{ items: Banner[] }>("banners").items;
  const questions = useCopy<{
    items: { id: string; page: string; question: string; answer: string }[];
  }>("faqs").items;
  if (faq)
    return slug === "faq"
      ? null
      : questions
          ?.filter((x) => x.page === slug)
          .map((x) => (
            <details
              style={{ maxWidth: 900, margin: "20px auto", padding: 16 }}
              key={x.id}
            >
              <summary>{x.question}</summary>
              {x.answer}
            </details>
          ));
  return banners
    ?.filter((x) => x.placement === slug)
    .map((b, i) => (
      <section
        key={i}
        style={{
          position: "relative",
          background: "#fff9ef",
          color: "#861c32",
          textAlign: "center",
        }}
      >
        <picture>
          {b.mobileImage && (
            <source media="(max-width:640px)" srcSet={b.mobileImage} />
          )}
          <img
            src={b.image}
            alt={b.alt}
            style={{ width: "100%", maxHeight: 520, objectFit: "cover" }}
          />
        </picture>
        {b.heading && <h2>{b.heading}</h2>}
        {b.subheading && <h3>{b.subheading}</h3>}
        {b.description && <p>{b.description}</p>}
        {b.label && b.href && <a href={b.href}>{b.label}</a>}
      </section>
    ));
}
type Block = {
  id: string;
  heading: string;
  paragraph: string;
  list: string;
  question: string;
  answer: string;
  image: string;
  alt: string;
  href: string;
  label: string;
  embed: string;
};
export function Blocks() {
  const slug = usePathname().split("/")[1];
  const { blocks } = useCopy<{ blocks: Block[] }>("page:" + slug);
  return blocks?.map((b) => (
    <section
      key={b.id}
      style={{
        maxWidth: 960,
        margin: "32px auto",
        padding: "0 20px",
        lineHeight: 1.8,
      }}
    >
      {b.heading && <h2>{b.heading}</h2>}
      {b.image && (
        <img
          loading="lazy"
          style={{ maxWidth: "100%" }}
          src={b.image}
          alt={b.alt}
        />
      )}
      {b.paragraph && (
        <p style={{ whiteSpace: "pre-wrap" }}>
          {b.paragraph
            .split("**")
            .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
        </p>
      )}
      {b.list && (
        <ul>
          {b.list.split("\n").map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      )}
      {b.question && (
        <details>
          <summary>{b.question}</summary>
          {b.answer}
        </details>
      )}
      {b.href && b.label && <a href={b.href}>{b.label} →</a>}
      {b.embed && (
        <iframe
          src={b.embed}
          title={b.heading || "Video"}
          loading="lazy"
          allowFullScreen
          style={{ width: "100%", aspectRatio: "16/9" }}
        />
      )}
    </section>
  ));
}
