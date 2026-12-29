"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import {
  ChevronLeft, ChevronRight, X, Clock, User, Video, Plus,
  AlertCircle, CheckCircle2, Link as LinkIcon, BookOpen, Trash2,
} from "lucide-react";
import {
  AdminClassEvent,
  ClassPlatform,
  groupClassesByDate,
  findCourseConflict,
  findInstructorConflict,
} from "@/app/data/adminClassData";
import {
  getInstructorMeetings,
  createInstructorMeeting,
  deleteInstructorMeeting,
  respondToInstructorMeeting,
  getInstructorCourses,
  type InstructorMeeting,
} from "@/app/lib/instructorApi";
import { fetchMe, type AuthUser } from "@/app/lib/roleAuth";
import styles from "@/app/components/admin/AdminClassCalendar.module.css";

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

const toClassEvent = (m: InstructorMeeting): AdminClassEvent => {
  const start = m.scheduledAt || (m as any).startDateTime || "";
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
    meetingLink: m.joinUrl || "",
    description: m.description || "",
    instructorResponse: m.instructorResponse || "accepted",
    adminApproval: m.adminApproval || "approved",
  };
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const toDateKey = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

const isSameDate = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

interface CalendarCell {
  day: number;
  dateKey: string;
  inCurrentMonth: boolean;
  date: Date;
}

interface FormState {
  title: string;
  courseName: string;
  level: AdminClassEvent["level"];
  startTime: string;
  endTime: string;
  platform: ClassPlatform;
  meetingLink: string;
  description: string;
}

const makeEmptyForm = (courseName: string): FormState => ({
  title: "",
  courseName,
  level: "beginner",
  startTime: "",
  endTime: "",
  platform: "Google Meet",
  meetingLink: "",
  description: "",
});

export default function InstructorClassCalendar() {
  const [me, setMe] = useState<AuthUser | null>(null);
  const [myCourses, setMyCourses] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const instructor = {
    id: me?.id || "",
    name: me?.name || "",
    email: me?.email || "",
    courses: myCourses,
  };
  const myCourseNames = myCourses.map((c) => c.name);
  const courseIdByName = useMemo(
    () => Object.fromEntries(myCourses.map((c) => [c.name, c.id])),
    [myCourses]
  );
  const defaultCourse = myCourseNames[0] ?? "";

  const [viewDate, setViewDate] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [classes, setClasses] = useState<AdminClassEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(makeEmptyForm(defaultCourse));
  const [error, setError] = useState<string | null>(null);
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    if (loading || searchParams.get("new") !== "1") return;
    const n = new Date();
    setSelectedDate(toDateKey(n.getFullYear(), n.getMonth(), n.getDate()));
    setForm(makeEmptyForm(defaultCourse));
    setShowForm(true);
  }, [searchParams, loading, defaultCourse]);

  useEffect(() => {
    Promise.all([
      fetchMe(),
      getInstructorCourses().catch(() => []),
      getInstructorMeetings().catch(() => []),
    ]).then(([u, courseList, meetings]) => {
      setMe(u);
      const mapped = (courseList || []).map((c: any) => ({
        id: c.id || c._id,
        name: c.title || c.courseName || "",
      }));
      setMyCourses(mapped);
      setClasses((meetings || []).map(toClassEvent));
      setLoading(false);
    });
  }, []);

  const today = new Date();

  const visibleClasses = useMemo(
    () => classes.filter((c) => myCourseNames.includes(c.courseName) || c.instructor === instructor.name),
    [classes, myCourseNames, instructor.name]
  );
  const eventsByDate = useMemo(() => groupClassesByDate(visibleClasses), [visibleClasses]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const cells: CalendarCell[] = useMemo(() => {
    const startOffset = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const result: CalendarCell[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const d = new Date(year, month - 1, day);
      result.push({ day, dateKey: toDateKey(d.getFullYear(), d.getMonth(), day), inCurrentMonth: false, date: d });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      result.push({ day, dateKey: toDateKey(year, month, day), inCurrentMonth: true, date: new Date(year, month, day) });
    }
    const remainder = result.length % 7;
    if (remainder !== 0) {
      for (let day = 1; day <= 7 - remainder; day++) {
        const d = new Date(year, month + 1, day);
        result.push({ day, dateKey: toDateKey(d.getFullYear(), d.getMonth(), day), inCurrentMonth: false, date: d });
      }
    }
    return result;
  }, [year, month]);

  const resetForm = () => {
    setShowForm(false);
    setForm(makeEmptyForm(defaultCourse));
    setError(null);
  };

  const openDay = (dateKey: string) => {
    setSelectedDate(dateKey);
    resetForm();
  };

  const closeModal = () => {
    setSelectedDate(null);
    resetForm();
  };

  const selectedEvents = selectedDate ? eventsByDate[selectedDate] ?? [] : [];

  const handleFormChange = (field: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [field]: value }) as FormState);
    setError(null);
  };

  const getConflictMessage = (): string | null => {
    if (!selectedDate || !form.startTime || !form.endTime || form.startTime >= form.endTime) return null;

    const courseClash = findCourseConflict(classes, form.courseName, selectedDate, form.startTime, form.endTime);
    if (courseClash) {
      return `${courseClash.courseName} already has "${courseClash.title}" (${courseClash.startTime}–${courseClash.endTime}, ${courseClash.instructor}) at this time.`;
    }
    const selfClash = findInstructorConflict(classes, instructor.name, selectedDate, form.startTime, form.endTime);
    if (selfClash) {
      return `You already have "${selfClash.title}" (${selfClash.courseName}, ${selfClash.startTime}–${selfClash.endTime}) at this time.`;
    }
    return null;
  };

  const liveConflict = showForm ? getConflictMessage() : null;
  const timesChosen = !!form.startTime && !!form.endTime && form.startTime < form.endTime;

  const handleSave = async () => {
    if (!selectedDate) return;

    if (!form.title.trim() || !form.courseName) {
      setError("Title and course are required.");
      return;
    }
    if (!myCourseNames.includes(form.courseName)) {
      setError("You can only schedule classes for your own courses.");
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
    const conflict = getConflictMessage();
    if (conflict) {
      setError(conflict);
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

    try {
      const created = await createInstructorMeeting({
        title: form.title.trim(),
        courseId: courseIdByName[form.courseName] || null,
        courseName: form.courseName,
        description: form.description.trim(),
        level: form.level,
        platform: PLATFORM_TO_API[form.platform] || "other",
        joinUrl: form.meetingLink.trim(),
        scheduledAt: startDate.toISOString(),
        durationMinutes,
      });
      setClasses((prev) => [...prev, toClassEvent(created as InstructorMeeting)]);
    } catch (e: any) {
      setError(e?.message || "Failed to save class.");
      return;
    }
    resetForm();
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteInstructorMeeting(id);
      setClasses((prev) => prev.filter((c) => c.id !== id));
    } catch (e: any) {
      alert(e?.message || "Failed to delete class.");
    }
  };

  const handleRespond = async (id: string, action: "accept" | "decline") => {
    setRespondingId(id);
    try {
      await respondToInstructorMeeting(id, action);
      setClasses((prev) =>
        prev.map((c) => (c.id === id ? { ...c, instructorResponse: action === "accept" ? "accepted" : "declined" } : c))
      );
    } catch (e: any) {
      alert(e?.message || "Failed to respond to this class.");
    } finally {
      setRespondingId(null);
    }
  };

  if (loading) {
    return <div className={styles.container}><p className={styles.subtitle}>Loading…</p></div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>AYM Yoga School — Instructor</p>
        <h2 className={styles.title}>My Class Calendar</h2>
        <p className={styles.subtitle}>Click on a date to schedule a live class for your courses</p>
      </div>

      <div className={styles.monthNav}>
        <button className={styles.navBtn} onClick={() => setViewDate(new Date(year, month - 1, 1))} aria-label="Previous month" type="button">
          <ChevronLeft size={18} />
        </button>
        <div className={styles.monthLabel}>{MONTH_NAMES[month]} {year}</div>
        <button className={styles.navBtn} onClick={() => setViewDate(new Date(year, month + 1, 1))} aria-label="Next month" type="button">
          <ChevronRight size={18} />
        </button>
        <button className={styles.todayBtn} onClick={() => setViewDate(new Date(today.getFullYear(), today.getMonth(), 1))} type="button">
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
          const isToday = isSameDate(cell.date, today);
          const visible = dayEvents.slice(0, 2);
          const overflow = dayEvents.length - visible.length;

          return (
            <button
              key={cell.dateKey + cell.inCurrentMonth}
              type="button"
              className={[styles.dayCell, cell.inCurrentMonth ? "" : styles.dayCellMuted, isToday ? styles.dayCellToday : ""]
                .filter(Boolean)
                .join(" ")}
              onClick={() => openDay(cell.dateKey)}
            >
              <span className={styles.dayNumber}>
                {cell.day}
                {isToday && <span className={styles.todayPill}>Today</span>}
              </span>

              {dayEvents.length > 0 ? (
                <>
                  <div className={styles.eventList}>
                    {visible.map((ev) => (
                      <span key={ev.id} className={styles.eventChip}>
                        <Video size={10} className={styles.chipIcon} />
                        {ev.startTime} · {ev.title}
                      </span>
                    ))}
                    {overflow > 0 && <span className={styles.eventMore}>+{overflow} more</span>}
                  </div>
                  <div className={styles.dayDots}>
                    {dayEvents.slice(0, 4).map((ev) => (
                      <span key={ev.id} className={styles.miniDot} />
                    ))}
                  </div>
                </>
              ) : (
                <span className={styles.addHint}><Plus size={12} /> Add class</span>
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
                    weekday: "long", day: "numeric", month: "long", year: "numeric",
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
                  {selectedEvents.map((ev) => {
                    const isMine = ev.instructor === instructor.name;
                    return (
                      <div key={ev.id} className={styles.existingCard}>
                        <div className={styles.existingTop}>
                          <span className={styles.timeBadge}><Clock size={12} /> {ev.startTime} – {ev.endTime}</span>
                          {isMine && (
                            <button type="button" className={styles.deleteBtn} onClick={() => handleDelete(ev.id)} aria-label="Delete class">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                        <h4 className={styles.existingTitle}>{ev.title}</h4>
                        <p className={styles.existingMeta}><BookOpen size={12} /> {ev.courseName}</p>
                        <p className={styles.existingMeta}><User size={12} /> {isMine ? "You" : ev.instructor}</p>
                        {isMine && (
                          <p className={styles.existingMeta}><LinkIcon size={12} /> {ev.platform} — {ev.meetingLink}</p>
                        )}
                        {isMine && ev.instructorResponse === "pending" && (
                          <div className={styles.formActions} style={{ marginTop: 8 }}>
                            <span className={styles.existingMeta}>Assigned by admin — accept or decline?</span>
                            <button
                              type="button"
                              className={styles.saveBtn}
                              disabled={respondingId === ev.id}
                              onClick={() => handleRespond(ev.id, "accept")}
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              className={styles.cancelBtn}
                              disabled={respondingId === ev.id}
                              onClick={() => handleRespond(ev.id, "decline")}
                            >
                              Decline
                            </button>
                          </div>
                        )}
                        {isMine && ev.adminApproval === "pending" && (
                          <p className={styles.existingMeta}>Awaiting admin approval — students can&apos;t see this class yet.</p>
                        )}
                        {isMine && ev.adminApproval === "rejected" && (
                          <p className={styles.existingMeta}>Not approved by the admin.</p>
                        )}
                        {isMine && ev.instructorResponse === "declined" && (
                          <p className={styles.existingMeta}>Declined — the admin has been notified.</p>
                        )}
                      </div>
                    );
                  })}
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
                      <input className={styles.formInput} type="text" placeholder="e.g. Live Q&A — Anatomy Basics"
                        value={form.title} onChange={(e) => handleFormChange("title", e.target.value)} />
                    </label>
                  </div>

                  <div className={styles.formRow2}>
                    <label className={styles.formLabel}>
                      Course
                      <select className={styles.formInput} value={form.courseName}
                        onChange={(e) => handleFormChange("courseName", e.target.value)}>
                        {instructor.courses.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </label>
                    <label className={styles.formLabel}>
                      Level
                      <select className={styles.formInput} value={form.level}
                        onChange={(e) => handleFormChange("level", e.target.value)}>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </label>
                  </div>

                  <div className={styles.formRow2}>
                    <label className={styles.formLabel}>
                      Start time
                      <input className={styles.formInput} type="time" value={form.startTime}
                        onChange={(e) => handleFormChange("startTime", e.target.value)} />
                    </label>
                    <label className={styles.formLabel}>
                      End time
                      <input className={styles.formInput} type="time" value={form.endTime}
                        onChange={(e) => handleFormChange("endTime", e.target.value)} />
                    </label>
                  </div>

                  
                  {timesChosen && liveConflict && (
                    <div className={styles.errorBox}><AlertCircle size={14} /> {liveConflict}</div>
                  )}
                  {timesChosen && !liveConflict && (
                    <div
                      className={styles.errorBox}
                      style={{ color: "#1f8a4c", background: "#e8f6ee" }}
                    >
                      <CheckCircle2 size={14} /> This time slot is free for {form.courseName}.
                    </div>
                  )}

                  <div className={styles.formRow2}>
                    <label className={styles.formLabel}>
                      Platform
                      <select className={styles.formInput} value={form.platform}
                        onChange={(e) => handleFormChange("platform", e.target.value)}>
                        <option value="Google Meet">Google Meet</option>
                        <option value="Zoom">Zoom</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                    <label className={styles.formLabel}>
                      Instructor
                      <input className={styles.formInput} type="text" value={instructor.name} readOnly disabled />
                    </label>
                  </div>

                  <div className={styles.formRow}>
                    <label className={styles.formLabel}>
                      Meeting link
                      <input className={styles.formInput} type="url" placeholder="https://meet.google.com/... or https://zoom.us/j/..."
                        value={form.meetingLink} onChange={(e) => handleFormChange("meetingLink", e.target.value)} />
                    </label>
                  </div>

                  <div className={styles.formRow}>
                    <label className={styles.formLabel}>
                      Description (optional)
                      <textarea className={styles.formTextarea} rows={3} placeholder="A short note about this class"
                        value={form.description} onChange={(e) => handleFormChange("description", e.target.value)} />
                    </label>
                  </div>

                  {error && (
                    <div className={styles.errorBox}><AlertCircle size={14} /> {error}</div>
                  )}

                  <div className={styles.formActions}>
                    <button type="button" className={styles.cancelBtn} onClick={resetForm}>Cancel</button>
                    <button type="button" className={styles.saveBtn} onClick={handleSave} disabled={!!liveConflict}
                      style={liveConflict ? { opacity: 0.5, cursor: "not-allowed" } : undefined}>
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