export interface InstructorCourse {
  id: string;   
  name: string; 
}

export interface InstructorSession {
  id: string;
  name: string;
  email: string;
  courses: InstructorCourse[];
}

const MOCK_INSTRUCTOR: InstructorSession = {
  id: "ins1",
  name: "Dr. Meera Iyer",
  email: "meera@aymyogaschool.com",
  courses: [
    { id: "100-hour-ytt", name: "100 Hour YTT" },
    { id: "200-hour-ytt", name: "200 Hour YTT" },
  ],
};

export function getCurrentInstructor(): InstructorSession {
  return MOCK_INSTRUCTOR;
}

export function canAccessCourse(courseId: string): boolean {
  return getCurrentInstructor().courses.some((c) => c.id === courseId);
}