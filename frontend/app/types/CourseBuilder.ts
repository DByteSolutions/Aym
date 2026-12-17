export type CourseType = "paid" | "free";
export type CourseStatus = "draft" | "active" | "inactive" | "archived";
export type LessonStatus = "draft" | "published";

export interface CourseStatistic {
  id: string;
  icon: string;
  value: string;
  title: string;
  description: string;
}

export interface HighlightItem {
  id: string;
  text: string;
  icon?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  points?: number;
}

export interface CourseLesson {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  videoUrl: string;
  resources: string[];
  type?: "video" | "quiz";
  quiz?: { questions: QuizQuestion[]; passingScore?: number } | null;
  isPreview?: boolean;
  order: number;
  status: LessonStatus;
}

export interface CourseModule {
  id: string;
  courseId: string;
  moduleNumber: number;
  title: string;
  description: string;
  duration: string;
  lessons: CourseLesson[];
}

export interface ProgramItem {
  id: string;
  title: string;
  description: string;
}

export interface ScheduleRow {
  id: string;
  time: string;
  activity: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface HeroCardSection {
  pageH1: string;
  heroImage: string;
  heroImageAlt: string;
  cardHeaderLabel: string;
  durationLabel: string;
  durationValue: string;
  levelLabel: string;
  levelValue: string;
  certificationLabel: string;
  certificationValue: string;
  yogaStyleLabel: string;
  yogaStyleValue: string;
  yogaStyleSubtext: string;
  languageLabel: string;
  languageValue: string;
  dateLabel: string;
  dateValue: string;
  courseFeeLabel: string;
  startingFromLabel: string;
  oldPrice: number;
  newPrice: number;
  currency: string;
  bookButtonText: string;
  bookButtonUrl: string;
  videoBadgeText: string;
}

export interface IntroVideoSection {
  introHeading: string;
  introParagraphs: string[];
  videoUrl: string;
  videoThumbnail: string;
  videoBadge: string;
  courseStatistics: CourseStatistic[];
}

export interface AimsOverviewSection {
  aimsHeading: string;
  aimsIntroParagraphs: string[];
  aimsOutro: string;
  overviewHeading: string;
  overviewDescription: string;
  duration: string;
  level: string;
  certification: string;
  language: string;
  credits: string;
  courseHighlights: HighlightItem[];
}

export interface DatesFeesSection {
  courseDates: string;
  startDate: string;
  endDate: string;
  courseFee: number;
  discountedFee: number;
  currency: string;
  paymentInformation: string;
  includedInFee: string[];
  notIncludedInFee: string[];
  accommodationDetails: string;
  foodDetails: string;
  transportDetails: string;
  studyMaterialDetails: string;
  certificationDetails: string;
}

export interface AshtangaHathaSection {
  sectionHeading: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  description: string;
  pills: string[];
  ashtangaContent: string;
  hathaContent: string;
  foundationItems: string[];
  yogaAsanaItems: string[];
}

export interface ProgramsSection {
  programHeading: string;
  programDescription: string;
  programItems: ProgramItem[];
  scheduleIntroduction: string;
  scheduleRows: ScheduleRow[];
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ctaTitle: string;
}

export interface CoursePricing {
  oldPrice: number;
  newPrice: number;
  currency: string;
  startingFromLabel: string;
}

export interface AccommodationPricingItem {
  type: "dormitory" | "shared" | "private" | "luxury" | "course-only";
  label?: string;
  inr?: number | null;
  usd?: number | null;
  available?: boolean;
  notes?: string;
}

export interface CourseBatchItem {
  id: string;
  startDate: string;
  endDate: string;
  label?: string;
  seatsTotal?: number;
  seatsBooked?: number;
  priceInr?: number | null;
  priceUsd?: number | null;
  status?: "open" | "filling-fast" | "full" | "closed";
}

export interface CourseStructuredPricing {
  pricingStatus?: "verified" | "enquire" | "needs-confirmation";
  inr?: { min?: number | null; max?: number | null; display?: string };
  usd?: { min?: number | null; max?: number | null; display?: string };
  accommodations?: AccommodationPricingItem[];
  conflictingNotes?: string;
}

export interface Course {
  id: string;
  slug: string;
  courseName: string;
  courseType: CourseType;
  status: CourseStatus;
  category: string;
  level: string;
  duration: string;
  totalHours?: number;
  deliveryMode?: "residential" | "live-online" | "recorded" | "hybrid";
  location?: string;
  certification: string;
  eligibility?: string;
  yogaStyle: string;
  language: string;
  thumbnail: string;
  heroImage: string;
  heroImageAlt: string;
  shortDescription: string;
  fullDescription: string;
  instructorId: string;
  instructorName: string;
  price: CoursePricing;
  priceUSD?: number;
  pricing?: CourseStructuredPricing;
  batches?: CourseBatchItem[];
  enrollmentCapacity?: number;
  bookingAvailable?: boolean;
  paymentPolicy?: any;
  sourceUrl?: string;
  lastVerifiedAt?: string | null;
  hero: HeroCardSection;
  intro: IntroVideoSection;
  aims: AimsOverviewSection;
  dates: DatesFeesSection;
  modules: CourseModule[];
  ashtangaHatha: AshtangaHathaSection;
  programs: ProgramsSection;
  faq: FaqItem[];
  seo: SeoSettings;
  createdAt: string;
  updatedAt: string;
  studentsEnrolled: number;
  completionRate: number;
}
