export interface RecordedModule {
  id: string;
  title: string;
  description?: string;
  videoUrl: string; 
  thumbnail?: string;
  duration: string; 
  classDate: string; 
  uploadedAt: string; 
  instructor?: string;
}

export interface RecordedCourse {
  id: string; 
  title: string;
  subtitle?: string; 
  thumbnail: string;
  totalHours: string; 
  description?: string;
  modules: RecordedModule[];
}
