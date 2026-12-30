"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Copy, Trash2, Settings, ClipboardList, Search, Plus } from "lucide-react";
import {
  createAdminCourse,
  deleteAdminCourse,
  getAdminCourses,
  type AdminCourse,
} from "@/app/lib/adminApi";
import type { CourseType } from "@/app/types/CourseBuilder";
import StatusBadge, { getCourseStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import ConfirmDialog from "@/app/components/ui/ConfirmDialog";
import ProgressBar from "@/app/components/ui/ProgressBar";
import styles from "./CoursesList.module.css";

const FALLBACK_THUMBNAIL =
  "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=200";

interface CourseRow {
  id: string;
  courseName: string;
  courseType: CourseType;
  duration: string;
  price: { currency: string; newPrice: number };
  priceUSD?: number;
  pricing?: {
    pricingStatus?: string;
    inr?: { amount?: number };
    usd?: { amount?: number };
  };
  studentsEnrolled: number;
  completionRate: number;
  instructorName: string;
  category: string;
  status: "draft" | "active" | "inactive";
  createdAt: string;
  thumbnail: string;
  raw: AdminCourse & Record<string, any>;
}

function toRow(c: AdminCourse): CourseRow {
  const instructorName =
    c.instructor && typeof c.instructor === "object" ? c.instructor.name : "";
  return {
    id: c._id,
    courseName: c.title,
    courseType: c.courseType,
    duration: c.duration || "—",
    price: { currency: "₹", newPrice: c.price ?? 0 },
    priceUSD: (c as any).priceUSD ?? 0,
    pricing: (c as any).pricing,
    studentsEnrolled: 0,
    completionRate: 0,
    instructorName,
    category: c.category || "",
    status: c.status,
    createdAt: c.createdAt
      ? new Date(c.createdAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "—",
    thumbnail: c.thumbnail || FALLBACK_THUMBNAIL,
    raw: c,
  };
}

interface Props {
  courseType: CourseType;
}

export default function CoursesList({ courseType }: Props) {
  const router = useRouter();
  const [allCourses, setAllCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    getAdminCourses()
      .then((list) => setAllCourses(list.map(toRow)))
      .catch((err) =>
        setLoadError(err instanceof Error ? err.message : "Could not load courses")
      )
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const basePath = courseType === "free" ? "/admin/free-courses" : "/admin/courses";
  const newLabel = courseType === "free" ? "Add Free Course" : "Add Course";

  const courses = useMemo(() => allCourses.filter((c) => c.courseType === courseType), [allCourses, courseType]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.courseName.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [courses, search]);

  const deleteTarget = courses.find((c) => c.id === deleteTargetId) ?? null;

  const handleDuplicate = async (id: string) => {
    const source = allCourses.find((c) => c.id === id);
    if (!source || busy) return;
    setBusy(true);
    try {
      const priceNum = source.raw.price ?? 0;
      await createAdminCourse({
        title: `${source.courseName} (Copy)`,
        courseType: source.courseType,
        status: "draft",
        category: source.category,
        price: { oldPrice: 0, newPrice: priceNum, currency: "₹" },
        priceUSD: source.raw.priceUSD ?? 0,
        duration: source.raw.duration || "",
        level: source.raw.level || "",
        language: source.raw.language || "",
        thumbnail: source.raw.thumbnail || "",
        heroImage: source.raw.heroImage || "",
        shortDescription: source.raw.shortDescription || "",
        fullDescription: source.raw.fullDescription || "",
        instructorId:
          source.raw.instructorId ||
          (typeof source.raw.instructor === "object" ? source.raw.instructor?._id : "") ||
          "",
        deliveryMode: source.raw.deliveryMode || undefined,
        location: source.raw.location || "",
        certification: source.raw.certification || "",
        eligibility: source.raw.eligibility || "",
        yogaStyle: source.raw.yogaStyle || "",
        totalHours: Number(source.raw.totalHours) || undefined,
        galleryImages: source.raw.galleryImages || [],
        modules: source.raw.modules || [],
      });
      load();
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTargetId || busy) return;
    setBusy(true);
    try {
      await deleteAdminCourse(deleteTargetId);
      setDeleteTargetId(null);
      load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>AYM Yoga School — Admin</p>
          <h2 className={styles.title}>{courseType === "free" ? "Free Courses" : "Courses"}</h2>
          <p className={styles.subtitle}>
            {loading
              ? "Loading…"
              : loadError
                ? loadError
                : `${filtered.length} ${courseType === "free" ? "free" : "paid"} course${filtered.length !== 1 ? "s" : ""}`}
          </p>
        </div>

        <div className={styles.headerActions}>
          <div className={styles.searchBox}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search by name, category or instructor"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="button" className={styles.addBtn} onClick={() => router.push(`${basePath}/new`)}>
            <Plus size={16} /> {newLabel}
          </button>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Course</th>
              <th>Type</th>
              <th>Duration</th>
              <th>Price</th>
              <th>Students</th>
              <th>Completion</th>
              <th>Instructor</th>
              <th>Status</th>
              <th>Created</th>
              <th className={styles.actionsHead}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <td>
                  <div className={styles.courseCell}>
                    {c.thumbnail ? (
                      <img src={c.thumbnail} alt="" className={styles.thumb} />
                    ) : (
                      <div className={styles.thumb} style={{ background: "#fff4e8" }} />
                    )}
                    <span>{c.courseName}</span>
                  </div>
                </td>
                <td className={styles.mutedCell}>{c.courseType === "free" ? "Free" : "Paid"}</td>
                <td className={styles.mutedCell}>{c.duration}</td>
                <td className={styles.mutedCell}>
                  {c.courseType === "free"
                    ? "Free"
                    : c.pricing?.pricingStatus === "enquire"
                      ? "Enquire"
                      : [
                          (c.pricing?.usd?.amount ?? c.priceUSD ?? 0) > 0
                            ? `$${(c.pricing?.usd?.amount ?? c.priceUSD ?? 0).toLocaleString()}`
                            : "",
                          (c.pricing?.inr?.amount ?? c.price?.newPrice)
                            ? `₹${(c.pricing?.inr?.amount ?? c.price?.newPrice).toLocaleString("en-IN")}`
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" / ") || "Enquire"}
                </td>
                <td className={styles.mutedCell}>{c.studentsEnrolled}</td>
                <td>
                  <div className={styles.progressCell}>
                    <ProgressBar value={c.completionRate} />
                    <span className={styles.progressValue}>{c.completionRate}%</span>
                  </div>
                </td>
                <td className={styles.mutedCell}>{c.instructorName || "—"}</td>
                <td>
                  <StatusBadge label={formatStatusLabel(c.status)} variant={getCourseStatusVariant(c.status)} />
                </td>
                <td className={styles.mutedCell}>{c.createdAt}</td>
                <td className={styles.actionsCell}>
                  <div className={styles.actionsInner}>
                    <Link href={`${basePath}/${c.id}`} className={styles.iconBtn} aria-label={`View ${c.courseName}`}>
                      <Eye size={15} />
                    </Link>
                    <Link href={`${basePath}/${c.id}/edit`} className={styles.iconBtn} aria-label={`Edit ${c.courseName}`}>
                      <Pencil size={15} />
                    </Link>
                    <button type="button" className={styles.iconBtn} onClick={() => handleDuplicate(c.id)} aria-label={`Duplicate ${c.courseName}`}>
                      <Copy size={15} />
                    </button>
                    <Link href={`${basePath}/${c.id}`} className={styles.iconBtn} aria-label={`Manage ${c.courseName}`}>
                      <Settings size={15} />
                    </Link>
                    <Link href={`${basePath}/${c.id}?tab=assignments`} className={styles.iconBtn} aria-label={`Manage assignments for ${c.courseName}`}>
                      <ClipboardList size={15} />
                    </Link>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                      onClick={() => setDeleteTargetId(c.id)}
                      aria-label={`Delete ${c.courseName}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={10} className={styles.emptyCell}>
                  No courses found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.mobileList}>
        {filtered.map((c) => (
          <div key={c.id} className={styles.mobileCard}>
            <div className={styles.mobileCardTop}>
              {c.thumbnail ? (
                <img src={c.thumbnail} alt="" className={styles.mobileThumb} />
              ) : (
                <div className={styles.mobileThumb} style={{ background: "#fff4e8" }} />
              )}
              <div>
                <div className={styles.mobileName}>{c.courseName}</div>
                <StatusBadge label={formatStatusLabel(c.status)} variant={getCourseStatusVariant(c.status)} />
              </div>
            </div>
            <div className={styles.mobileRow}><span>Duration</span><span>{c.duration}</span></div>
            <div className={styles.mobileRow}>
              <span>Price</span>
              <span>
                {c.courseType === "free"
                  ? "Free"
                  : c.pricing?.pricingStatus === "enquire"
                    ? "Enquire"
                    : [
                        (c.pricing?.usd?.amount ?? c.priceUSD ?? 0) > 0
                          ? `$${(c.pricing?.usd?.amount ?? c.priceUSD ?? 0).toLocaleString()}`
                          : "",
                        (c.pricing?.inr?.amount ?? c.price?.newPrice)
                          ? `₹${(c.pricing?.inr?.amount ?? c.price?.newPrice).toLocaleString("en-IN")}`
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" / ") || "Enquire"}
              </span>
            </div>
            <div className={styles.mobileRow}><span>Students</span><span>{c.studentsEnrolled}</span></div>
            <div className={styles.mobileRow}><span>Completion</span><span>{c.completionRate}%</span></div>
            <div className={styles.mobileRow}><span>Instructor</span><span>{c.instructorName || "—"}</span></div>
            <div className={styles.mobileActions}>
              <Link href={`${basePath}/${c.id}`} className={styles.iconBtn} aria-label="View"><Eye size={15} /></Link>
              <Link href={`${basePath}/${c.id}/edit`} className={styles.iconBtn} aria-label="Edit"><Pencil size={15} /></Link>
              <button type="button" className={styles.iconBtn} onClick={() => handleDuplicate(c.id)} aria-label="Duplicate"><Copy size={15} /></button>
              <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => setDeleteTargetId(c.id)} aria-label="Delete"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className={styles.emptyCell}>No courses found.</p>}
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete course?"
        message={`This will permanently remove "${deleteTarget?.courseName}". This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
