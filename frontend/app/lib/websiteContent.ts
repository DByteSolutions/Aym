import { api } from "./roleAuth";

export interface GalleryItem {
  id: string;
  title: string;
  cta: string;
  practice: string;
  image: string;
  keywords: string[];
  href: string;
  order: number;
  visible?: boolean;
  alt?: string;
  scene?: number;
  focalX?: number;
  focalY?: number;
}

export interface WebsiteContent {
  order?: { name: keyof WebsiteContent["sections"]; visible: boolean }[];
  hero: {
    animation?: AnimationSettings;
    highlight?: string;
    eyebrow: string;
    headline: string;
    description: string;
    primaryButtonText: string;
    primaryButtonLink: string;
    secondaryButtonText: string;
    secondaryButtonLink: string;
    bottomLeftText: string;
    bottomRightText: string;
    galleryItems: GalleryItem[];
  };
  sections: {
    hero: boolean;
    exploreCourses: boolean;
    freeLessons: boolean;
    rishikesh: boolean;
    featuredVideo: boolean;
    instructors: boolean;
    testimonials: boolean;
    certifications: boolean;
  };
  logo: {
    light: string;
    dark: string;
  };
  footer: {
    description: string;
    copyrightText: string;
  };
}

export async function getHomepageContent(): Promise<WebsiteContent | null> {
  try {
    const res = await api<{ data: WebsiteContent; message?: string }>(
      "/content/homepage",
    );
    if (res.ok) {
      return res.data.data;
    }
    return null;
  } catch (error) {
    console.error("Failed to fetch homepage content:", error);
    return null;
  }
}
export type AnimationSettings = {
  autoplay: boolean;
  interval: number;
  duration: number;
  mouse: boolean;
  parallax: boolean;
  swipe: boolean;
  keyboard: boolean;
  initial: number;
  easing: string;
};
