"use client";

import { useEffect, useState } from "react";
import { Award, Save, Send, Loader2 } from "lucide-react";
import { api } from "@/app/lib/roleAuth";
import styles from "./CertificationsAdmin.module.css";

interface CertBadge {
  icon: string;
  bg: string;
}

interface CertItem {
  id: string;
  name: string;
  tags: string;
  description: string;
  courseSlug: string;
  badges: CertBadge[];
  [key: string]: unknown;
}

interface CourseOption {
  _id: string;
  title: string;
  slug: string;
}

interface DocResponse {
  message?: string;
  data: {
    draftVersion: number;
    draft: { certifications: CertItem[]; [key: string]: unknown };
    publishedVersion?: number;
    published?: { certifications?: CertItem[] } | null;
  };
  courses: CourseOption[];
}

const KEY = "certifications";
const root = "/admin/cms/";

export default function CertificationsAdmin() {
  const [items, setItems] = useState<CertItem[]>([]);
  const [draftVersion, setDraftVersion] = useState(0);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [sectionText, setSectionText] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<"draft" | "publish" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    const r = await api<DocResponse>(`${root}documents/${KEY}`);
    if (!r.ok) {
      setError(r.data?.message || "Could not load certifications");
      setLoading(false);
      return;
    }
    const d = r.data.data;
    setItems(d.draft?.certifications ?? []);
    setDraftVersion(d.draftVersion ?? 0);
    setCourses(r.data.courses ?? []);
    const rest = { ...(d.draft ?? {}) } as Record<string, unknown>;
    delete rest.certifications;
    setSectionText(rest as Record<string, string>);
    setLoading(false);
  };

  useEffect(() => {
    void Promise.resolve().then(load);
  }, []);

  const update = (id: string, patch: Partial<CertItem>) =>
    setItems((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const addCard = () =>
    setItems((prev) => [
      ...prev,
      {
        id: `cert${Date.now()}`,
        name: "",
        tags: "",
        description: "",
        courseSlug: "",
        badges: [{ icon: "🏅", bg: "#ffffff" }],
      },
    ]);

  const removeCard = (id: string) =>
    setItems((prev) => prev.filter((c) => c.id !== id));

  const buildDraft = () => ({
    ...sectionText,
    certifications: items,
  });

  const saveDraft = async () => {
    setSaving("draft");
    setMessage("");
    setError("");
    const r = await api(`${root}documents/${KEY}`, {
      method: "PUT",
      body: { expected: draftVersion, data: buildDraft() },
    });
    setSaving(null);
    if (!r.ok) {
      setError(r.data?.message || "Could not save draft");
      return;
    }
    setMessage("Draft saved — click Publish to make it live.");
    await load();
  };

  const publish = async () => {
    if (!confirm("Publish these certification cards to the live website?")) return;
    setSaving("publish");
    setMessage("");
    setError("");
    // Save draft first so publish includes latest edits
    const d = await api(`${root}documents/${KEY}`, {
      method: "PUT",
      body: { expected: draftVersion, data: buildDraft() },
    });
    if (!d.ok) {
      setSaving(null);
      setError(d.data?.message || "Could not save draft before publishing");
      return;
    }
    const p = await api(`${root}documents/${KEY}/publish`, {
      method: "POST",
      body: {},
    });
    setSaving(null);
    if (!p.ok) {
      setError(p.data?.message || "Could not publish");
      return;
    }
    setMessage("Published — live on the homepage now.");
    await load();
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <p className={styles.muted}>Loading…</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>AYM Yoga School — Admin</p>
          <h2 className={styles.title}>Certifications</h2>
          <p className={styles.subtitle}>
            Manage the certification cards shown on the homepage. Link each card
            to a course so enrolled students see their progress.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={saveDraft}
            disabled={saving !== null}
          >
            {saving === "draft" ? <Loader2 size={15} className={styles.spin} /> : <Save size={15} />}
            Save draft
          </button>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={publish}
            disabled={saving !== null}
          >
            {saving === "publish" ? <Loader2 size={15} className={styles.spin} /> : <Send size={15} />}
            Publish
          </button>
        </div>
      </div>

      {(message || error) && (
        <p className={error ? styles.error : styles.success}>{error || message}</p>
      )}

      <div className={styles.grid}>
        {items.map((cert, idx) => (
          <div key={cert.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <Award size={16} className={styles.cardIcon} />
              <span className={styles.cardIndex}>Card {idx + 1}</span>
              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => removeCard(cert.id)}
              >
                Remove
              </button>
            </div>

            <div className={styles.fields}>
              <label className={styles.field}>
                <span>Certification name</span>
                <input
                  className={styles.input}
                  value={cert.name}
                  onChange={(e) => update(cert.id, { name: e.target.value })}
                  placeholder="Yoga Alliance RYT-200"
                />
              </label>

              <label className={styles.field}>
                <span>Tags (comma separated)</span>
                <input
                  className={styles.input}
                  value={cert.tags}
                  onChange={(e) => update(cert.id, { tags: e.target.value })}
                  placeholder="Hatha, Vinyasa, Ashtanga"
                />
              </label>

              <label className={styles.field}>
                <span>Description</span>
                <input
                  className={styles.input}
                  value={cert.description}
                  onChange={(e) => update(cert.id, { description: e.target.value })}
                />
              </label>

              <label className={styles.field}>
                <span>Linked course (for student progress)</span>
                <select
                  className={styles.input}
                  value={cert.courseSlug}
                  onChange={(e) => update(cert.id, { courseSlug: e.target.value })}
                >
                  <option value="">— Not linked —</option>
                  {courses.map((c) => (
                    <option key={c._id} value={c.slug}>
                      {c.title} ({c.slug})
                    </option>
                  ))}
                  {cert.courseSlug &&
                    !courses.some((c) => c.slug === cert.courseSlug) && (
                      <option value={cert.courseSlug}>
                        {cert.courseSlug} (not found)
                      </option>
                    )}
                </select>
                <small className={styles.hint}>
                  Students enrolled in this course will see this card with
                  lock + progress. Leave empty for a generic card.
                </small>
              </label>
            </div>

            {cert.badges?.length > 0 && (
              <div className={styles.badgesPreview}>
                {cert.badges.map((b, i) => (
                  <span
                    key={i}
                    className={styles.badgeIcon}
                    style={{
                      background: b.bg,
                      color: b.bg === "#ffffff" ? "#302426" : "#fff",
                    }}
                  >
                    {b.icon}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <button type="button" className={styles.addBtn} onClick={addCard}>
        + Add certification card
      </button>
    </div>
  );
}
