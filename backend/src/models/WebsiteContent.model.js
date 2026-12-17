import mongoose from "mongoose";

const heroGalleryItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    cta: { type: String, default: "Discover course" },
    practice: { type: String, required: true },
    image: { type: String, required: true },
    keywords: [{ type: String }],
    href: { type: String, default: "/all-courses" },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const websiteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "homepage" },

    // Hero Section
    hero: {
      eyebrow: { type: String, default: "Authentic Yoga Education" },
      headline: { type: String, default: "Your journey, your practice." },
      description: {
        type: String,
        default: "Discover traditional yoga, deepen your understanding and learn at your own pace.",
      },
      primaryButtonText: { type: String, default: "Explore Courses" },
      primaryButtonLink: { type: String, default: "/all-courses" },
      secondaryButtonText: { type: String, default: "Free Lessons" },
      secondaryButtonLink: { type: String, default: "/free-courses" },
      bottomLeftText: { type: String, default: "Rooted in Rishikesh, India" },
      bottomRightText: {
        type: String,
        default: "Move your cursor across the gallery to explore",
      },
      galleryItems: [heroGalleryItemSchema],
    },

    // Section Visibility
    sections: {
      hero: { type: Boolean, default: true },
      exploreCourses: { type: Boolean, default: true },
      freeLessons: { type: Boolean, default: true },
      rishikesh: { type: Boolean, default: true },
      featuredVideo: { type: Boolean, default: true },
      instructors: { type: Boolean, default: true },
      testimonials: { type: Boolean, default: true },
      certifications: { type: Boolean, default: true },
    },

    // Logo
    logo: {
      light: { type: String, default: "" },
      dark: { type: String, default: "" },
    },

    // Footer Content
    footer: {
      description: {
        type: String,
        default: "Authentic yoga education rooted in tradition.",
      },
      copyrightText: { type: String, default: "All rights reserved." },
    },
  },
  { timestamps: true }
);

const WebsiteContent = mongoose.model("WebsiteContent", websiteContentSchema);

export default WebsiteContent;
