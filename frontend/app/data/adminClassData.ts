export type ClassPlatform = "Google Meet" | "Zoom" | "Other";

export interface AdminClassEvent {
  id: string;
  date: string;
  title: string;
  courseName: string;
  instructor: string;
  level: "beginner" | "intermediate" | "advanced";
  startTime: string;
  endTime: string;
  platform: ClassPlatform;
  meetingLink: string;
  description?: string;
  instructorResponse?: "pending" | "accepted" | "declined" | string;
  adminApproval?: "pending" | "approved" | "rejected" | string;
}

const MEET = "https://meet.google.com/abc-defg-hij";
const ZOOM = "https://zoom.us/j/1234567890";

export const INITIAL_CLASSES: AdminClassEvent[] = [
  {
    id: "1",
    date: "2026-09-16",
    title: "Live Q&A — Anatomy Basics",
    courseName: "200 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "beginner",
    startTime: "18:00",
    endTime: "19:00",
    platform: "Google Meet",
    meetingLink: MEET,
    description: "Open Q&A session covering foundational anatomy.",
  },
  {
    id: "2",
    date: "2026-09-18",
    title: "New Batch Orientation",
    courseName: "200 Hour YTT",
    instructor: "Aarav Shah",
    level: "beginner",
    startTime: "09:00",
    endTime: "10:30",
    platform: "Zoom",
    meetingLink: ZOOM,
    description: "Welcome session for the new batch.",
  },

  {
    id: "3",
    date: "2026-10-01",
    title: "Pranayama Foundations",
    courseName: "100 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "beginner",
    startTime: "07:00",
    endTime: "08:00",
    platform: "Google Meet",
    meetingLink: MEET,
  },
  {
    id: "4",
    date: "2026-10-03",
    title: "Asana Alignment Lab",
    courseName: "200 Hour YTT",
    instructor: "Aarav Shah",
    level: "intermediate",
    startTime: "08:00",
    endTime: "09:30",
    platform: "Zoom",
    meetingLink: ZOOM,
  },
  {
    id: "5",
    date: "2026-10-05",
    title: "Yoga Philosophy — Yamas",
    courseName: "100 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "beginner",
    startTime: "18:00",
    endTime: "19:00",
    platform: "Google Meet",
    meetingLink: MEET,
  },
  {
    id: "6",
    date: "2026-10-06",
    title: "Anatomy: Spine & Core",
    courseName: "200 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "intermediate",
    startTime: "18:30",
    endTime: "20:00",
    platform: "Google Meet",
    meetingLink: MEET,
  },
  {
    id: "7",
    date: "2026-10-08",
    title: "Teaching Methodology Workshop",
    courseName: "200 Hour YTT",
    instructor: "Aarav Shah",
    level: "intermediate",
    startTime: "10:00",
    endTime: "11:30",
    platform: "Zoom",
    meetingLink: ZOOM,
  },
  {
    id: "8",
    date: "2026-10-08",
    title: "Evening Meditation",
    courseName: "100 Hour YTT",
    instructor: "Kavya Nair",
    level: "beginner",
    startTime: "18:00",
    endTime: "19:00",
    platform: "Google Meet",
    meetingLink: MEET,
  },

  {
    id: "9",
    date: "2026-10-10",
    title: "Sequencing Basics",
    courseName: "200 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "beginner",
    startTime: "17:00",
    endTime: "18:30",
    platform: "Zoom",
    meetingLink: ZOOM,
  },
  {
    id: "10",
    date: "2026-10-10",
    title: "Advanced Pranayama & Bandhas",
    courseName: "300 Hour Advanced",
    instructor: "Rohan Desai",
    level: "advanced",
    startTime: "17:00",
    endTime: "18:30",
    platform: "Google Meet",
    meetingLink: MEET,
  },

  {
    id: "11",
    date: "2026-10-12",
    title: "Live Q&A — Doubts Clearing",
    courseName: "100 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "beginner",
    startTime: "18:00",
    endTime: "19:00",
    platform: "Google Meet",
    meetingLink: MEET,
  },
  {
    id: "12",
    date: "2026-10-12",
    title: "Prenatal Asana Practice",
    courseName: "Prenatal Yoga",
    instructor: "Kavya Nair",
    level: "beginner",
    startTime: "18:00",
    endTime: "19:00",
    platform: "Zoom",
    meetingLink: ZOOM,
  },
  {
    id: "13",
    date: "2026-10-14",
    title: "Ayurveda Essentials",
    courseName: "200 Hour YTT",
    instructor: "Aarav Shah",
    level: "intermediate",
    startTime: "09:00",
    endTime: "10:30",
    platform: "Zoom",
    meetingLink: ZOOM,
  },
  {
    id: "14",
    date: "2026-10-15",
    title: "Mid-Course Review",
    courseName: "100 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "beginner",
    startTime: "19:00",
    endTime: "20:00",
    platform: "Google Meet",
    meetingLink: MEET,
  },
  {
    id: "15",
    date: "2026-10-17",
    title: "Hands-on Adjustments",
    courseName: "200 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "advanced",
    startTime: "10:00",
    endTime: "12:00",
    platform: "Zoom",
    meetingLink: ZOOM,
  },
  {
    id: "16",
    date: "2026-10-19",
    title: "Advanced Sequencing Clinic",
    courseName: "300 Hour Advanced",
    instructor: "Rohan Desai",
    level: "advanced",
    startTime: "18:00",
    endTime: "19:30",
    platform: "Google Meet",
    meetingLink: MEET,
  },
  {
    id: "17",
    date: "2026-10-21",
    title: "Restorative Yoga Session",
    courseName: "100 Hour YTT",
    instructor: "Kavya Nair",
    level: "beginner",
    startTime: "07:00",
    endTime: "08:00",
    platform: "Google Meet",
    meetingLink: MEET,
  },
  {
    id: "18",
    date: "2026-10-22",
    title: "Teaching Practicum",
    courseName: "200 Hour YTT",
    instructor: "Aarav Shah",
    level: "intermediate",
    startTime: "16:00",
    endTime: "17:30",
    platform: "Zoom",
    meetingLink: ZOOM,
  },
  {
    id: "19",
    date: "2026-10-24",
    title: "Mantra & Chanting",
    courseName: "100 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "beginner",
    startTime: "08:00",
    endTime: "09:00",
    platform: "Google Meet",
    meetingLink: MEET,
  },
  {
    id: "20",
    date: "2026-10-26",
    title: "Business of Yoga",
    courseName: "300 Hour Advanced",
    instructor: "Rohan Desai",
    level: "intermediate",
    startTime: "18:00",
    endTime: "19:00",
    platform: "Zoom",
    meetingLink: ZOOM,
  },
  {
    id: "21",
    date: "2026-10-28",
    title: "Final Assessment Briefing",
    courseName: "200 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "intermediate",
    startTime: "18:00",
    endTime: "19:00",
    platform: "Google Meet",
    meetingLink: MEET,
  },
  {
    id: "22",
    date: "2026-10-30",
    title: "Month-End Open Practice",
    courseName: "100 Hour YTT",
    instructor: "Dr. Meera Iyer",
    level: "beginner",
    startTime: "18:00",
    endTime: "19:00",
    platform: "Google Meet",
    meetingLink: MEET,
  },
];

export function groupClassesByDate(
  classes: AdminClassEvent[],
): Record<string, AdminClassEvent[]> {
  return classes.reduce(
    (acc, c) => {
      (acc[c.date] ||= []).push(c);
      acc[c.date].sort((a, b) => a.startTime.localeCompare(b.startTime));
      return acc;
    },
    {} as Record<string, AdminClassEvent[]>,
  );
}

export function timesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function findConflict(
  classes: AdminClassEvent[],
  date: string,
  startTime: string,
  endTime: string,
  excludeId?: string,
): AdminClassEvent | null {
  const dayClasses = classes.filter(
    (c) => c.date === date && c.id !== excludeId,
  );
  return (
    dayClasses.find((c) =>
      timesOverlap(startTime, endTime, c.startTime, c.endTime),
    ) ?? null
  );
}

export function findCourseConflict(
  classes: AdminClassEvent[],
  courseName: string,
  date: string,
  startTime: string,
  endTime: string,
  excludeId?: string,
): AdminClassEvent | null {
  return (
    classes.find(
      (c) =>
        c.id !== excludeId &&
        c.date === date &&
        c.courseName === courseName &&
        timesOverlap(startTime, endTime, c.startTime, c.endTime),
    ) ?? null
  );
}

export function findInstructorConflict(
  classes: AdminClassEvent[],
  instructor: string,
  date: string,
  startTime: string,
  endTime: string,
  excludeId?: string,
): AdminClassEvent | null {
  return (
    classes.find(
      (c) =>
        c.id !== excludeId &&
        c.date === date &&
        c.instructor === instructor &&
        timesOverlap(startTime, endTime, c.startTime, c.endTime),
    ) ?? null
  );
}
