import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getPublicCourses } from "@/app/lib/studentApi";
import styles from "./Header.module.css";

type Suggestion = {
  id: string;
  slug?: string;
  courseName?: string;
  title?: string;
};

export default function CourseSearch({
  expanded,
  onOpen,
  onClose,
}: {
  expanded: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<{
    term: string;
    courses: Suggestion[];
  }>();
  const term = query.trim();

  useEffect(() => {
    if (expanded) input.current?.focus();
  }, [expanded]);

  useEffect(() => {
    if (!expanded || !term) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        // Render treats search as a regular expression. Match the user's literal text.
        const search = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const { courses = [] } = await getPublicCourses({ search, limit: 5 });
        if (active) setMatches({ term, courses });
      } catch {
        // A failed suggestion request must not block normal search.
        if (active) setMatches(undefined);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [expanded, term]);

  const suggestions = expanded && matches?.term === term ? matches.courses : [];
  return (
    <form
      className={styles.searchForm}
      id="course-search"
      role="search"
      data-expanded={expanded || undefined}
      onSubmit={(e) => {
        e.preventDefault();
        if (!term) return;
        router.push("/all-courses?search=" + encodeURIComponent(term));
        onClose();
      }}
      onKeyDown={(e) => {
        if (!suggestions.length || !["ArrowDown", "ArrowUp"].includes(e.key))
          return;
        e.preventDefault();
        const options = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>("input,a"),
        );
        const index = options.indexOf(document.activeElement as HTMLElement);
        options[
          (index + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
            options.length
        ].focus();
      }}
    >
      <Search size={16} className={styles.searchIcon} />
      <input
        ref={input}
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onOpen();
        }}
        onFocus={onOpen}
        onClick={onOpen}
        placeholder="Search for courses..."
        className={styles.searchInput}
        aria-label="Search for courses"
        autoComplete="off"
      />
      {suggestions.length > 0 && (
        <div className={styles.suggestions} aria-label="Course suggestions">
          {suggestions.map((course) => (
            <Link
              key={course.id}
              href={"/course/" + encodeURIComponent(course.slug || course.id)}
              prefetch={false}
              onClick={onClose}
            >
              {course.courseName || course.title}
            </Link>
          ))}
        </div>
      )}
    </form>
  );
}
