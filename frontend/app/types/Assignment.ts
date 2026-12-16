

export type QuestionType = "mcq" | "text";

export interface AssignmentQuestion {
  id: string;
  type: QuestionType;
  question: string;
  points: number;
  options?: string[];
  correctAnswer?: number; 
  explanation?: string; 
}

export type AssignmentStatus = "pending" | "submitted" | "graded";

export interface Assignment {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  status: AssignmentStatus;
  questions: AssignmentQuestion[];
}

export interface AssignmentCourse {
  id: string; 
  title: string; 
  subtitle?: string;
  thumbnail: string;
  assignments: Assignment[];
}

export interface QuestionAnswer {
  questionId: string;
  mcqAnswer?: number; 
  textAnswer?: string; 
}

export interface AssignmentSubmission {
  assignmentId: string;
  answers: QuestionAnswer[];
  submittedAt: string;
  score?: number; 
  totalMcqPoints?: number;
}
