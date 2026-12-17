import WebsiteContent from "../models/WebsiteContent.model.js";
import { uploadToS3 } from "./upload.service.js";

export const DEFAULT_CONTENT = {
  key: "homepage",
  hero: {
    eyebrow: "Authentic Yoga Education",
    headline: "Your journey, your practice.",
    description:
      "Discover traditional yoga, deepen your understanding and learn at your own pace.",
    primaryButtonText: "Explore Courses",
    primaryButtonLink: "/all-courses",
    secondaryButtonText: "Free Lessons",
    secondaryButtonLink: "/free-courses",
    bottomLeftText: "Rooted in Rishikesh, India",
    bottomRightText: "Move your cursor across the gallery to explore",
    galleryItems: [
      {
        id: "ttc",
        title: "Yoga Teacher Training",
        cta: "Discover course",
        practice: "Yoga Teacher Training",
        image:
          "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=900&auto=format&fit=crop",
        keywords: ["teacher training", "ttc", "200", "300"],
        href: "/all-courses",
        order: 0,
      },
      {
        id: "ashtanga",
        title: "Ashtanga Yoga",
        cta: "Discover course",
        practice: "Ashtanga Yoga",
        image:
          "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=900&auto=format&fit=crop",
        keywords: ["ashtanga"],
        href: "/all-courses",
        order: 1,
      },
      {
        id: "pranayama",
        title: "Pranayama",
        cta: "Discover course",
        practice: "Pranayama & Breathwork",
        image:
          "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=900&auto=format&fit=crop",
        keywords: ["pranayama", "breath", "prana"],
        href: "/all-courses",
        order: 2,
      },
      {
        id: "meditation",
        title: "Meditation",
        cta: "Discover course",
        practice: "Meditation & Mindfulness",
        image:
          "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?q=80&w=900&auto=format&fit=crop",
        keywords: ["meditation", "mindfulness", "dhyana"],
        href: "/all-courses",
        order: 3,
      },
    ],
  },
  sections: {
    hero: true,
    exploreCourses: true,
    freeLessons: true,
    rishikesh: true,
    featuredVideo: true,
    instructors: true,
    testimonials: true,
    certifications: true,
  },
  logo: {
    light: "",
    dark: "",
  },
  footer: {
    description: "Authentic yoga education rooted in tradition.",
    copyrightText: "All rights reserved.",
  },
};

export const getHomepageContent = async () => {
  try {
    let content = await WebsiteContent.findOne({ key: "homepage" });

    if (!content) {
      content = DEFAULT_CONTENT;
    }

    return content;
  } catch (error) {
    console.error("Error in getHomepageContent:", error);
    throw error;
  }
};

export const updateHomepageContent = async (data) => {
  try {
    const content = await WebsiteContent.findOneAndUpdate(
      { key: "homepage" },
      { $set: { ...data, key: "homepage" } },
      { new: true, upsert: true, runValidators: true }
    );

    return content;
  } catch (error) {
    console.error("Error in updateHomepageContent:", error);
    throw error;
  }
};

export const uploadHeroImage = async (file, galleryItemId) => {
  try {
    const result = await uploadToS3({ file, kind: "image" });
    return {
      path: result.url,
      key: result.key,
      galleryItemId,
    };
  } catch (error) {
    console.error("Error in uploadHeroImage:", error);
    throw error;
  }
};
