"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  X,
  Clock,
  User,
  Video,
  Plus,
  AlertCircle,
  Link as LinkIcon,
  BookOpen,
  Trash2,
} from "lucide-react";
import {
  AdminClassEvent,
  ClassPlatform,
  groupClassesByDate,
  findConflict,
} from "@/app/data/adminClassData";
import {
  getAdminMeetings,
  createAdminMeeting,
  deleteAdminMeeting,
  approveAdminMeeting,
  rejectAdminMeeting,
  getInstructors,
  getCourses,
  type AdminMeeting,
  type CourseOption,
} from "@/app/lib/adminApi";
import type { Instructor } from "@/app/data/instructorsData";

const PLATFORM_TO_API: Record<ClassPlatform, string> = {
  "Google Meet": "google-meet",
  Zoom: "zoom",
  Other: "other",
};

const PLATFORM_FROM_API: Record<string, ClassPlatform> = {
  "google-meet": "Google Meet",
  zoom: "Zoom",
  other: "Other",
};

const toTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });

const toClassEvent = (m: AdminMeeting): AdminClassEvent => {
  const start = m.startDateTime || m.scheduledAt || "";
  const startDate = new Date(start);
  const end = new Date(startDate.getTime() + (m.durationMinutes || 60) * 60000);
  const dateKey = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`;
  return {
    id: m.id,
    date: dateKey,
    title: m.title,
    courseName: m.courseTitle || m.courseName || "",
    instructor: m.instructorName || "",
    level: (["beginner", "intermediate", "advanced"].includes(m.level || "") ? m.level : "beginner") as AdminClassEvent["level"],
    startTime: toTime(start),
    endTime: toTime(end.toISOString()),
    platform: PLATFORM_FROM_API[m.platform || ""] || "Other",
    meetingLink: m.joinUrl || m.meetingUrl || "",
    description: m.description || "",
    instructorResponse: m.instructorResponse || "accepted",
    adminApproval: m.adminApproval || "approved",
  };
};
import styles from "./AdminClassCalendar.module.css";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function toDateKey(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function isSameDate(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

interface CalendarCell {
  day: number;
  dateKey: string;
  inCurrentMonth: boolean;
  date: Date;
}

const emptyForm = {
  title: "",
  courseId: "",
  instructorId: "",
  level: "beginner" as AdminClassEvent["level"],
  startTime: "",
  endTime: "",
  platform: "Google Meet" as ClassPlatform,
  meetingLink: "",
  description: "",
};

export default function AdminClassCalendar() {
  const [viewDate, setViewDate] = useState(() => new Date());
  const [classes, setClasses] = useState<AdminClassEvent[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("new") !== "1") return;
    const n = new Date();
    setSelectedDate(toDateKey(n.getFullYear(), n.getMonth(), n.getDate()));
    setShowForm(true);
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    getAdminMeetings()
      .then((list) => {
        if (!cancelled) setClasses(list.map(toClassEvent));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    getInstructors()
      .then((list) => setInstructors(list || []))
      .catch(() => {});
    getCourses()
      .then((list) => setCourses(list || []))
      .catch(() => {});
  }, []);

  const today = new Date();
  const eventsByDate = useMemo(() => groupClassesByDate(classes), [classes]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const cells: CalendarCell[] = useMemo(() => {
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const result: CalendarCell[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const prevMonthDate = new Date(year, month - 1, day);
      result.push({
        day,
        dateKey: toDateKey(prevMonthDate.getFullYear(), prevMonthDate.getMonth(), day),
        inCurrentMonth: false,
        date: prevMonthDate,
      });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      result.push({
        day,
        dateKey: toDateKey(year, month, day),
        inCurrentMonth: true,
        date: new Date(year, month, day),
      });
    }
    const remainder = result.length % 7;
    if (remainder !== 0) {
      const toAdd = 7 - remainder;
      for (let day = 1; day <= toAdd; day++) {
        const nextMonthDate = new Date(year, month + 1, day);
        result.push({
          day,
          dateKey: toDateKey(nextMonthDate.getFullYear(), nextMonthDate.getMonth(), day),
          inCurrentMonth: false,
          date: nextMonthDate,
        });
      }
    }
    return result;
  }, [year, month]);

  const goToPrevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const goToNextMonth = () => setViewDate(new Date(year, month + 1, 1));
  const goToToday = () => setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));

  const openDay = (dateKey: string) => {
    setSelectedDate(dateKey);
    setShowForm(false);
    setForm(emptyForm);
    setError(null);
  };

  const closeModal = () => {
    setSelectedDate(null);
    setShowForm(false);
    setForm(emptyForm);
    setError(null);
  };

  const selectedEvents = selectedDate ? eventsByDate[selectedDate] ?? [] : [];

  const handleFormChange = (field: keyof typeof emptyForm, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setError(null);
  };

  const handleSave = async () => {
    if (!selectedDate) return;

    if (!form.title.trim() || !form.courseId) {
      setError("Title and course are required.");
      return;
    }
    if (!form.startTime || !form.endTime) {
      setError("Please select both start and end time.");
      return;
    }
    if (form.startTime >= form.endTime) {
      setError("End time must be after the start time.");
      return;
    }
    if (!form.meetingLink.trim()) {
      setError("Meeting link (Google Meet / Zoom) is required.");
      return;
    }

    const conflict = findConflict(classes, selectedDate, form.startTime, form.endTime);
    if (conflict) {
      setError(
        `This time slot overlaps with "${conflict.title}" (${conflict.startTime}–${conflict.endTime}). Please choose a different time.`
      );
      return;
    }

    const [sh, sm] = form.startTime.split(":").map(Number);
    const [eh, em] = form.endTime.split(":").map(Number);
    const startDate = new Date(selectedDate);
    startDate.setHours(sh || 0, sm || 0, 0, 0);
    const durationMinutes = Math.max(
      1,
      Math.round(((eh || 0) * 60 + (em || 0) - ((sh || 0) * 60 + (sm || 0))) || 60)
    );

    const selectedInstructor = instructors.find((i) => i.id === form.instructorId);
    const instructorName = selectedInstructor?.name || "";
    const selectedCourse = courses.find((c) => c.id === form.courseId);
    const courseTitle = selectedCourse?.title || "";

    try {
      const created = await createAdminMeeting({
        title: form.title.trim(),
        courseId: form.courseId || undefined,
        courseName: courseTitle,
        description: form.description.trim(),
        level: form.level,
        instructorId: form.instructorId || undefined,
        platform: PLATFORM_TO_API[form.platform] || "other",
        joinUrl: form.meetingLink.trim(),
        scheduledAt: startDate.toISOString(),
        durationMinutes,
      });
      const m = created as AdminMeeting;
      if (m?.id) setClasses((prev) => [...prev, toClassEvent({ ...m, courseName: courseTitle, courseTitle: m.courseTitle || courseTitle, instructorName: m.instructorName || instructorName })]);
      else setClasses((prev) => [...prev, { ...emptyForm, id: `local-${Date.now()}`, date: selectedDate, title: form.title.trim(), courseName: courseTitle, instructor: instructorName, startTime: form.startTime, endTime: form.endTime, platform: form.platform, meetingLink: form.meetingLink.trim(), description: form.description.trim(), level: form.level }]);
    } catch (e: any) {
      setError(e?.message || "Failed to save class.");
      return;
    }
    setForm(emptyForm);
    setShowForm(false);
    setError(null);
  };

  const handleReview = async (id: string, action: "approve" | "reject") => {
    setReviewingId(id);
    try {
      if (action === "approve") await approveAdminMeeting(id);
      else await rejectAdminMeeting(id);
      setClasses((prev) =>
        prev.map((c) => (c.id === id ? { ...c, adminApproval: action === "approve" ? "approved" : "rejected" } : c))
      );
    } catch (e: any) {
      alert(e?.message || "Failed to update class.");
    } finally {
      setReviewingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setClasses((prev) => prev.filter((c) => c.id !== id));
    try {
      await deleteAdminMeeting(id);
    } catch {
      // row already removed optimistically
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>AYM Yoga School — Admin</p>
          <h2 className={styles.title}>Class Calendar</h2>
          <p className={styles.subtitle}>
            {loading ? "Loading classes…" : "Click on any date to schedule a new live class"}
          </p>
        </div>
      </div>

      <div className={styles.monthNav}>
        <button className={styles.navBtn} onClick={goToPrevMonth} aria-label="Previous month" type="button">
          <ChevronLeft size={18} />
        </button>
        <div className={styles.monthLabel}>
          {MONTH_NAMES[month]} {year}
        </div>
        <button className={styles.navBtn} onClick={goToNextMonth} aria-label="Next month" type="button">
          <ChevronRight size={18} />
        </button>
        <button className={styles.todayBtn} onClick={goToToday} type="button">
          Today
        </button>
      </div>

      <div className={styles.weekdayRow}>
        {WEEKDAYS.map((wd) => (
          <div key={wd} className={styles.weekdayCell}>{wd}</div>
        ))}
      </div>

      <div className={styles.grid}>
        {cells.map((cell) => {
          const dayEvents = eventsByDate[cell.dateKey] ?? [];
          const hasEvents = dayEvents.length > 0;
          const isToday = isSameDate(cell.date, today);
          const visibleEvents = dayEvents.slice(0, 2);
          const overflowCount = dayEvents.length - visibleEvents.length;

          return (
            <button
              key={cell.dateKey + cell.inCurrentMonth}
              type="button"
              className={[
                styles.dayCell,
                cell.inCurrentMonth ? "" : styles.dayCellMuted,
                isToday ? styles.dayCellToday : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => openDay(cell.dateKey)}
            >
              <span className={styles.dayNumber}>
                {cell.day}
                {isToday && <span className={styles.todayPill}>Today</span>}
              </span>

              {hasEvents ? (
                <>
                  <div className={styles.eventList}>
                    {visibleEvents.map((ev) => (
                      <span key={ev.id} className={styles.eventChip}>
                        <Video size={10} className={styles.chipIcon} />
                        {ev.startTime} · {ev.title}
                      </span>
                    ))}
                    {overflowCount > 0 && (
                      <span className={styles.eventMore}>+{overflowCount} more</span>
                    )}
                  </div>
                  <div className={styles.dayDots}>
                    {dayEvents.slice(0, 4).map((ev) => (
                      <span key={ev.id} className={styles.miniDot} />
                    ))}
                  </div>
                </>
              ) : (
                <span className={styles.addHint}>
                  <Plus size={12} /> Add class
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selectedDate && typeof document !== "undefined" && createPortal(
        <>
          <div
            className={styles.backdrop}
            onClick={closeModal}
          />
          <div
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.drawerEyebrow}>Class schedule</p>
                <h3 className={styles.drawerDate}>
                  {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </h3>
              </div>
              <button className={styles.closeBtn} onClick={closeModal} aria-label="Close" type="button">
                <X size={18} />
              </button>
            </div>

            <div className={styles.modalBody}>
              {selectedEvents.length > 0 && (
                <div className={styles.existingList}>
                  {selectedEvents.map((ev) => (
                    <div key={ev.id} className={styles.existingCard}>
                      <div className={styles.existingTop}>
                        <span className={styles.timeBadge}>
                          <Clock size={12} /> {ev.startTime} – {ev.endTime}
                        </span>
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          onClick={() => handleDelete(ev.id)}
                          aria-label="Delete class"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <h4 className={styles.existingTitle}>{ev.title}</h4>
                      <p className={styles.existingMeta}>
                        <BookOpen size={12} /> {ev.courseName}
                      </p>
                      <p className={styles.existingMeta}>
                        <User size={12} /> {ev.instructor}
                        {ev.instructorResponse === "pending" && " · Awaiting instructor response"}
                        {ev.instructorResponse === "declined" && " · Declined by instructor"}
                      </p>
                      <p className={styles.existingMeta}>
                        <LinkIcon size={12} /> {ev.platform} — {ev.meetingLink}
                      </p>
                      {ev.adminApproval === "pending" && (
                        <div className={styles.formActions} style={{ marginTop: 8 }}>
                          <span className={styles.existingMeta}>Scheduled by instructor — approve to publish?</span>
                          <button
                            type="button"
                            className={styles.saveBtn}
                            disabled={reviewingId === ev.id}
                            onClick={() => handleReview(ev.id, "approve")}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className={styles.cancelBtn}
                            disabled={reviewingId === ev.id}
                            onClick={() => handleReview(ev.id, "reject")}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                      {ev.adminApproval === "rejected" && (
                        <p className={styles.existingMeta}>Rejected — the instructor has been notified.</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {!showForm && (
                <button type="button" className={styles.addNewBtn} onClick={() => setShowForm(true)}>
                  <Plus size={16} /> Add a new class
                </button>
              )}

              {showForm && (
                <div className={styles.formCard}>
                  <div className={styles.formRow}>
                    <label className={styles.formLabel}>
                      Class title
                      <input
                        className={styles.formInput}
                        type="text"
                        placeholder="e.g. Live Q&A — Anatomy Basics"
                        value={form.title}
                        onChange={(e) => handleFormChange("title", e.target.value)}
                      />
                    </label>
                  </div>

                  <div className={styles.formRow2}>
                    <label className={styles.formLabel}>
                      Course
                      <select
                        className={styles.formInput}
                        value={form.courseId}
                        onChange={(e) => handleFormChange("courseId", e.target.value)}
                      >
                        <option value="">Select course</option>
                        {courses.map((course) => (
                          <option key={course.id} value={course.id}>
                            {course.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className={styles.formLabel}>
                      Instructor
                      <select
                        className={styles.formInput}
                        value={form.instructorId}
                        onChange={(e) => handleFormChange("instructorId", e.target.value)}
                      >
                        <option value="">Select instructor</option>
                        {instructors.map((inst) => (
                          <option key={inst.id} value={inst.id}>
                            {inst.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className={styles.formRow2}>
                    <label className={styles.formLabel}>
                      Start time
                      <input
                        className={styles.formInput}
                        type="time"
                        value={form.startTime}
                        onChange={(e) => handleFormChange("startTime", e.target.value)}
                      />
                    </label>
                    <label className={styles.formLabel}>
                      End time
                      <input
                        className={styles.formInput}
                        type="time"
                        value={form.endTime}
                        onChange={(e) => handleFormChange("endTime", e.target.value)}
                      />
                    </label>
                  </div>

                  <div className={styles.formRow2}>
                    <label className={styles.formLabel}>
                      Platform
                      <select
                        className={styles.formInput}
                        value={form.platform}
                        onChange={(e) => handleFormChange("platform", e.target.value)}
                      >
                        <option value="Google Meet">Google Meet</option>
                        <option value="Zoom">Zoom</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                    <label className={styles.formLabel}>
                      Level
                      <select
                        className={styles.formInput}
                        value={form.level}
                        onChange={(e) => handleFormChange("level", e.target.value)}
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </label>
                  </div>

                  <div className={styles.formRow}>
                    <label className={styles.formLabel}>
                      Meeting link
                      <input
                        className={styles.formInput}
                        type="url"
                        placeholder="https://meet.google.com/... or https://zoom.us/j/..."
                        value={form.meetingLink}
                        onChange={(e) => handleFormChange("meetingLink", e.target.value)}
                      />
                    </label>
                  </div>

                  <div className={styles.formRow}>
                    <label className={styles.formLabel}>
                      Description (optional)
                      <textarea
                        className={styles.formTextarea}
                        placeholder="A short note about this class"
                        value={form.description}
                        onChange={(e) => handleFormChange("description", e.target.value)}
                        rows={3}
                      />
                    </label>
                  </div>

                  {error && (
                    <div className={styles.errorBox}>
                      <AlertCircle size={14} /> {error}
                    </div>
                  )}

                  <div className={styles.formActions}>
                    <button
                      type="button"
                      className={styles.cancelBtn}
                      onClick={() => {
                        setShowForm(false);
                        setForm(emptyForm);
                        setError(null);
                      }}
                    >
                      Cancel
                    </button>
                    <button type="button" className={styles.saveBtn} onClick={handleSave}>
                      Save class
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>,
        document.body
      )}
    </div>
  );
}