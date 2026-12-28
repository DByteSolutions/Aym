"use client";

import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import {
  AdminBlog,
  createAdminBlog,
  deleteAdminBlog,
  getAdminBlog,
  getAdminBlogs,
  updateAdminBlog,
} from "@/app/lib/adminApi";
import styles from "./BlogsList.module.css";

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail: string;
  category: string;
  authorName: string;
  authorBio: string;
  authorImage: string;
  tags: string;
  status: "draft" | "published";
}

const emptyForm: FormState = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  thumbnail: "",
  category: "Yoga",
  authorName: "",
  authorBio: "",
  authorImage: "",
  tags: "",
  status: "draft",
};

const blogToForm = (b: AdminBlog): FormState => ({
  title: b.title ?? "",
  slug: b.slug ?? "",
  excerpt: b.excerpt ?? "",
  content: b.content ?? "",
  thumbnail: b.thumbnail ?? "",
  category: b.category ?? "Yoga",
  authorName: b.authorName ?? "",
  authorBio: b.authorBio ?? "",
  authorImage: b.authorImage ?? "",
  tags: (b.tags ?? []).join(", "),
  status: b.status === "published" ? "published" : "draft",
});

export default function BlogsList() {
  const [blogs, setBlogs] = useState<AdminBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "published">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const load = () => {
    setLoading(true);
    setLoadError(null);
    getAdminBlogs({ status: statusFilter === "all" ? undefined : statusFilter })
      .then(setBlogs)
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Could not load blogs"))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(load, [statusFilter]); // refetch when status filter changes; search applied on submit/blur

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return blogs;
    return blogs.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        (b.category ?? "").toLowerCase().includes(q) ||
        (b.tags ?? []).some((t) => t.toLowerCase().includes(q))
    );
  }, [blogs, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
  };

  const openEdit = async (id: string) => {
    setFormError(null);
    try {
      const blog = await getAdminBlog(id);
      setEditingId(id);
      setForm(blogToForm(blog));
      setModalOpen(true);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not load blog");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError("Title is required");
      return;
    }
    setSaving(true);
    setFormError(null);
    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      excerpt: form.excerpt.trim(),
      content: form.content,
      thumbnail: form.thumbnail.trim(),
      category: form.category.trim() || "Yoga",
      authorName: form.authorName.trim(),
      authorBio: form.authorBio.trim(),
      authorImage: form.authorImage.trim(),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status: form.status,
    };
    try {
      if (editingId) {
        await updateAdminBlog(editingId, payload);
      } else {
        await createAdminBlog(payload);
      }
      setEditingId(null);
      setForm(emptyForm);
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save blog");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (blog: AdminBlog) => {
    if (!confirm(`Delete "${blog.title}"? This cannot be undone.`)) return;
    try {
      await deleteAdminBlog(blog.id);
      setBlogs((prev) => prev.filter((b) => b.id !== blog.id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not delete blog");
    }
  };

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>AYM Yoga School — Admin</p>
          <h2 className={styles.title}>Blogs</h2>
          <p className={styles.subtitle}>
            {loading ? "Loading…" : loadError ? loadError : `${filtered.length} post${filtered.length !== 1 ? "s" : ""}`}
          </p>
        </div>

        <div className={styles.headerActions}>
          <div className={styles.searchBox}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search title, category or tag"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="button" className={styles.primaryBtn} onClick={openCreate}>
            <Plus size={16} /> New Blog
          </button>
        </div>
      </div>

      <div className={styles.filters}>
        {(["all", "published", "draft"] as const).map((s) => (
          <button
            key={s}
            type="button"
            className={`${styles.filterBtn} ${statusFilter === s ? styles.filterBtnActive : ""}`}
            onClick={() => setStatusFilter(s)}
          >
            {s === "all" ? "All" : s === "published" ? "Published" : "Drafts"}
          </button>
        ))}
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Status</th>
              <th>Published</th>
              <th className={styles.actionsHead}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id}>
                <td>
                  <div className={styles.blogTitle}>{b.title}</div>
                  <div className={styles.blogSlug}>/{b.slug}</div>
                </td>
                <td>{b.category || "—"}</td>
                <td>
                  <span className={`${styles.badge} ${b.status === "published" ? styles.badgePublished : styles.badgeDraft}`}>
                    {b.status === "published" ? "Published" : "Draft"}
                  </span>
                </td>
                <td>{b.publishedAt ? new Date(b.publishedAt).toLocaleDateString() : "—"}</td>
                <td className={styles.actionsCell}>
                  <button type="button" className={styles.iconBtn} onClick={() => openEdit(b.id)} aria-label="Edit">
                    <Pencil size={15} />
                  </button>
                  <button type="button" className={styles.iconBtnDanger} onClick={() => handleDelete(b)} aria-label="Delete">
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={5} className={styles.empty}>
                  {loadError || "No blog posts yet — click “New Blog” to create one."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>{editingId ? "Edit Blog" : "New Blog"}</h3>
              <button type="button" className={styles.iconBtn} aria-label="Close" onClick={closeModal}>
                <X size={18} />
              </button>
            </div>

            <form className={styles.form} onSubmit={handleSave}>
              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span>Title *</span>
                  <input className={styles.input} value={form.title} onChange={set("title")} required />
                </label>
                <label className={styles.field}>
                  <span>Slug (optional — auto-generated)</span>
                  <input className={styles.input} value={form.slug} onChange={set("slug")} placeholder="my-post-title" />
                </label>
                <label className={styles.field}>
                  <span>Category</span>
                  <input className={styles.input} value={form.category} onChange={set("category")} placeholder="Yoga" />
                </label>
                <label className={styles.field}>
                  <span>Status</span>
                  <select className={styles.input} value={form.status} onChange={set("status")}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>
                <label className={styles.field}>
                  <span>Author name</span>
                  <input className={styles.input} value={form.authorName} onChange={set("authorName")} placeholder="Defaults to your name" />
                </label>
                <label className={styles.field}>
                  <span>Tags (comma separated)</span>
                  <input className={styles.input} value={form.tags} onChange={set("tags")} placeholder="yoga, asana, pranayama" />
                </label>
              </div>

              <label className={styles.field}>
                <span>Excerpt</span>
                <input className={styles.input} value={form.excerpt} onChange={set("excerpt")} maxLength={500} placeholder="Short summary shown on the blog list" />
              </label>

              <label className={styles.field}>
                <span>Content</span>
                <textarea className={`${styles.input} ${styles.textarea}`} rows={10} value={form.content} onChange={set("content")} placeholder="Write the article…" />
              </label>

              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span>Thumbnail URL</span>
                  <input className={styles.input} value={form.thumbnail} onChange={set("thumbnail")} placeholder="https://…" />
                </label>
                <label className={styles.field}>
                  <span>Author image URL</span>
                  <input className={styles.input} value={form.authorImage} onChange={set("authorImage")} placeholder="https://…" />
                </label>
                <label className={styles.field}>
                  <span>Author bio</span>
                  <input className={styles.input} value={form.authorBio} onChange={set("authorBio")} maxLength={300} />
                </label>
              </div>

              {formError && <p className={styles.error}>{formError}</p>}

              <div className={styles.modalFooter}>
                <button type="button" className={styles.secondaryBtn} onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className={styles.primaryBtn} disabled={saving}>
                  {saving ? "Saving…" : editingId ? "Save changes" : "Create blog"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
