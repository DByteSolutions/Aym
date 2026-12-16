export type LiveClassPlatform = "zoom" | "google-meet";

export interface LiveClass {
  id: string;
  title: string;
  description?: string;
  platform: LiveClassPlatform;
  joinUrl: string; 
  meetingId?: string; 
  passcode?: string; 
  scheduledDate: string; 
  scheduledTime: string;
  startDateTime: string; 
  durationMinutes: number;
  instructor?: string;
}

export interface LiveClassCourse {
  id: string; 
  title: string;
  subtitle?: string;
  thumbnail: string;
  liveClasses: LiveClass[];
}

export type LiveClassStatus = "upcoming" | "live" | "ended";
