export type InstructorType = "full-time" | "guest";

export interface InstructorClass {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;
  courseName: string;
  title: string;
}

// A course the admin assigned to the instructor
export interface InstructorCourse {
  id: string;
  title: string;
}

export interface Instructor {
  id: string;
  name: string;
  email: string;
  mobile: string;
  password?: string; // optional: the backend never returns it
  type: InstructorType;
  specializations: string[];
  bio?: string;
  joinedOn: string;
  classes: InstructorClass[];
  courses?: InstructorCourse[];
}

export function sortClassesByDateTime(classes: InstructorClass[]): InstructorClass[] {
  return [...classes].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.startTime.localeCompare(b.startTime);
  });
}

export function formatClassDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}