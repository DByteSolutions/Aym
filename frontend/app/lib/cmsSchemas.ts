// CMS field schemas. Each entry describes one CmsDocument key: a list of
// sections, each with typed fields the admin editor renders and the public
// site consumes (merged over these defaults).

export type FieldType =
  | "text"
  | "textarea"
  | "url"
  | "image"
  | "toggle"
  | "stringList"
  | "list"
  | "select";

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: { value: string; label: string }[];
  itemFields?: FieldDef[]; // for type "list"
  hint?: string;
}

export interface SectionDef {
  key: string;
  label: string;
  fields: FieldDef[];
}

export interface DocSchema {
  key: string;
  title: string;
  description?: string;
  kind: "structured" | "blocks" | "simple";
  defaults: any;
  sections?: SectionDef[];
}

const img = (key: string, label: string): FieldDef => ({ key, label, type: "image" });
const text = (key: string, label: string, placeholder?: string): FieldDef => ({ key, label, type: "text", placeholder });
const area = (key: string, label: string): FieldDef => ({ key, label, type: "textarea" });
const link = (key: string, label: string): FieldDef => ({ key, label, type: "url" });
const tog = (key: string, label: string): FieldDef => ({ key, label, type: "toggle" });
const strList = (key: string, label: string, hint?: string): FieldDef => ({ key, label, type: "stringList", hint });

/* ================= Homepage sections (section:home) ================= */

const instructorItem: FieldDef[] = [
  text("id", "ID"),
  text("name", "Name"),
  text("role", "Role / specialty"),
  img("image", "Photo"),
  text("experience", "Experience", "e.g. 9 yrs experience"),
  text("schedule", "Schedule", "e.g. Mon–Fri, 6:30 AM"),
  area("bio", "Bio"),
];

const testimonialItem: FieldDef[] = [
  text("id", "ID"),
  text("name", "Name"),
  text("location", "Location"),
  img("image", "Photo"),
  area("quote", "Quote"),
  text("rating", "Rating (1-5)", "5"),
  text("course", "Course"),
];

const certItem: FieldDef[] = [
  text("id", "ID"),
  text("name", "Certification name"),
  text("tags", "Tags", "comma separated"),
  area("description", "Description"),
  text("icons", "Badge icons", "emoji separated by | e.g. 🧘|🕉|☀️"),
];

export const HOME_SECTIONS_DEFAULTS = {
  exploreCourses: {
    eyebrow: "Our Courses",
    title: "Explore our courses",
    subtitle:
      "Traditional teachings, modern guidance — choose a path that fits your practice.",
    viewAllText: "View all courses",
    emptyText: "No courses in this category yet.",
  },
  freeLessons: {
    badge: "Free forever",
    eyebrow: "Free Lessons",
    title: "A little more room to breathe.",
    text: "Start your practice today with our free lesson library — gentle asana, breathwork and meditation sessions you can follow at your own pace, wherever you are.",
    points: [
      "Beginner-friendly guided sessions",
      "Pranayama and relaxation practices",
      "No signup required to begin",
    ],
    ctaText: "Explore free lessons",
    image:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1200&auto=format&fit=crop",
    imageAlt: "A student in a quiet meditation posture",
  },
  rishikesh: {
    eyebrow: "Our Home",
    titleTop: "Rooted in tradition.",
    titleAccent: "Open to the world.",
    text: "On the banks of the Ganga in Rishikesh, AYM Yoga School has been sharing authentic yogic teachings for over two decades. Learn from resident teachers in the place where yoga has been practised for centuries.",
    ctaText: "Explore our courses",
    ctaLink: "/all-courses",
    image:
      "https://images.unsplash.com/photo-1545389336-cf46d1d13691?q=80&w=1200&auto=format&fit=crop",
    imageAlt: "Rishikesh — the yoga capital of the world",
  },
  featuredVideo: {
    eyebrow: "INSIDE A LIVE CLASS",
    headingTop: "See how our classes ",
    headingAccent: "actually feel",
    text: "A short look inside a real live session — small batches, real-time correction, and a pace that meets you wherever you are in your practice.",
    points: [
      "Live correction from certified instructors",
      "Recordings available for every session",
      "Beginner-friendly pacing, no prior experience needed",
    ],
    stats: [
      { num: "4.9/5", label: "Average rating", width: "98%" },
      { num: "12k+", label: "Students taught", width: "85%" },
      { num: "6", label: "Certified instructors", width: "70%" },
    ],
    videoSrc: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm",
    poster:
      "https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?q=80&w=1000&auto=format&fit=crop",
    liveTag: "LIVE SESSION",
    captionTitle: "Morning Flow Batch",
    captionSub: "Recorded this week",
    ratingValue: "4.9/5",
    ratingLabel: "Student rating",
  },
  instructors: {
    eyebrow: "MEET YOUR TEACHERS",
    headingTop: "Learn from instructors who ",
    headingAccent: "teach live",
    headingSuffix: ", every week",
    subheading: "Experienced, certified, and passionate about guiding your practice",
    viewProfileText: "View Profile",
    items: [
      { id: "i1", name: "Anjali Rawat", role: "Hatha & Alignment", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=500&auto=format&fit=crop", experience: "9 yrs experience", schedule: "Mon–Fri, 6:30 AM", bio: "Anjali specializes in slow, precise alignment work — helping students build a safe foundation before moving into deeper postures. Her classes focus on breath-led movement and injury prevention." },
      { id: "i2", name: "Rohan Bisht", role: "Vinyasa & Power Flow", image: "https://images.unsplash.com/photo-1595152772835-219674b2a8a6?q=80&w=500&auto=format&fit=crop", experience: "7 yrs experience", schedule: "Mon–Sat, 7:00 PM", bio: "Rohan brings high-energy, music-driven vinyasa flows that build strength and stamina. Expect fast transitions, creative sequencing, and a strong mind-body connection." },
      { id: "i3", name: "Meera Nair", role: "Ashtanga", image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=500&auto=format&fit=crop", experience: "11 yrs experience", schedule: "Tue/Thu/Sat, 6:00 AM", bio: "A traditionally trained Ashtanga teacher, Meera follows the classical primary series with an emphasis on discipline, consistency, and steady long-term progress." },
      { id: "i4", name: "Kabir Singh", role: "Meditation & Breathwork", image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=500&auto=format&fit=crop", experience: "6 yrs experience", schedule: "Daily, 8:00 PM", bio: "Kabir guides evening meditation and pranayama sessions designed to help students unwind, regulate the nervous system, and close the day with calm focus." },
      { id: "i5", name: "Simran Kaur", role: "Yin & Restorative", image: "https://images.unsplash.com/photo-1607962837359-5e7e89f86776?q=80&w=500&auto=format&fit=crop", experience: "8 yrs experience", schedule: "Wed/Fri/Sun, 9:00 AM", bio: "Simran's classes are slow-paced and prop-supported, holding postures for longer to release deep tension in the connective tissue. Ideal for recovery days." },
      { id: "i6", name: "Arjun Thapa", role: "Prenatal Yoga", image: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=500&auto=format&fit=crop", experience: "5 yrs experience", schedule: "Mon/Wed/Fri, 11:00 AM", bio: "Arjun is a certified prenatal yoga instructor helping expecting mothers stay active safely, with modifications for every trimester and a strong focus on breathing." },
      { id: "i7", name: "Devika Joshi", role: "Pranayama & Kriya", image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=500&auto=format&fit=crop", experience: "10 yrs experience", schedule: "Daily, 6:00 AM", bio: "Devika teaches classical pranayama and kriya techniques passed down through her own decade-long practice, focused on energy regulation and mental clarity." },
    ],
  },
  testimonials: {
    eyebrow: "STUDENT STORIES",
    items: [
      { id: "r1", name: "Priya Sharma", location: "Dehradun", image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=600&auto=format&fit=crop", quote: "The live classes made all the difference — I finally got my alignment corrected in real time instead of guessing from a video.", rating: 5, course: "Hatha Foundations" },
      { id: "r2", name: "Vikram Mehta", location: "Delhi", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=600&auto=format&fit=crop", quote: "Completed the 200-hour training here. The instructors actually know your name and your practice by week two.", rating: 5, course: "200 HR Teacher Training" },
      { id: "r3", name: "Ananya Bhatt", location: "Haridwar", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=600&auto=format&fit=crop", quote: "The Ayurveda module tied everything together in a way no other yoga course I'd tried had done before.", rating: 4, course: "Ayurveda Foundations" },
    ],
  },
  certifications: {
    eyebrow: "CERTIFICATIONS",
    headingTop: "Get certified and get ",
    headingAccent: "ahead",
    headingSuffix: " in your practice",
    text: "Every AYM course path ends with a recognized certificate — with practice assessments and instructor sign-off along the way.",
    linkText: "Explore certifications",
    items: [
      { id: "cert1", name: "Yoga Alliance RYT-200", tags: "Hatha, Vinyasa, Ashtanga", description: "Internationally recognized 200-hour teacher training certification", icons: "🧘|🕉|🧘‍♀️|☀️|🪷|🧘" },
      { id: "cert2", name: "AYM Ayurveda Certificate", tags: "Nutrition, Doshas, Ritucharya", description: "Comprehensive Ayurveda certification covering classical texts", icons: "🌿|🥗|🌾|💧|🌱|🍵" },
      { id: "cert3", name: "Meditation & Breathwork", tags: "Pranayama, Mindfulness", description: "Master ancient meditation and breathing techniques", icons: "🌬|🧠|✨|🕯|🔮|🌙" },
    ],
  },
};

export const HOME_SCHEMA: DocSchema = {
  key: "section:home",
  title: "Homepage Sections",
  description: "Content for every section on the public homepage",
  kind: "structured",
  defaults: HOME_SECTIONS_DEFAULTS,
  sections: [
    {
      key: "exploreCourses",
      label: "Explore Courses",
      fields: [text("eyebrow", "Eyebrow"), text("title", "Title"), area("subtitle", "Subtitle"), text("viewAllText", "View all link text"), text("emptyText", "Empty state text")],
    },
    {
      key: "freeLessons",
      label: "Free Lessons",
      fields: [text("badge", "Media badge"), text("eyebrow", "Eyebrow"), text("title", "Title"), area("text", "Text"), strList("points", "Bullet points"), text("ctaText", "CTA text"), img("image", "Image"), text("imageAlt", "Image alt")],
    },
    {
      key: "rishikesh",
      label: "Rishikesh / Our Home",
      fields: [text("eyebrow", "Eyebrow"), text("titleTop", "Title (top line)"), text("titleAccent", "Title (accent line)"), area("text", "Text"), text("ctaText", "CTA text"), link("ctaLink", "CTA link"), img("image", "Image"), text("imageAlt", "Image alt")],
    },
    {
      key: "featuredVideo",
      label: "Featured Video",
      fields: [
        text("eyebrow", "Eyebrow"), text("headingTop", "Heading (top)"), text("headingAccent", "Heading (accent)"),
        area("text", "Text"), strList("points", "Bullet points"),
        { key: "stats", label: "Stats", type: "list", itemFields: [text("num", "Number"), text("label", "Label"), text("width", "Bar width %", "e.g. 85%")] },
        link("videoSrc", "Video URL"), img("poster", "Poster image"), text("liveTag", "Live tag"),
        text("captionTitle", "Caption title"), text("captionSub", "Caption subtitle"),
        text("ratingValue", "Floating rating value"), text("ratingLabel", "Floating rating label"),
      ],
    },
    {
      key: "instructors",
      label: "Instructors",
      fields: [
        text("eyebrow", "Eyebrow"), text("headingTop", "Heading (top)"), text("headingAccent", "Heading (accent)"), text("headingSuffix", "Heading (suffix)"),
        area("subheading", "Subheading"), text("viewProfileText", "View profile text"),
        { key: "items", label: "Instructors", type: "list", itemFields: instructorItem },
      ],
    },
    {
      key: "testimonials",
      label: "Testimonials",
      fields: [text("eyebrow", "Eyebrow"), { key: "items", label: "Testimonials", type: "list", itemFields: testimonialItem }],
    },
    {
      key: "certifications",
      label: "Certifications",
      fields: [
        text("eyebrow", "Eyebrow"), text("headingTop", "Heading (top)"), text("headingAccent", "Heading (accent)"), text("headingSuffix", "Heading (suffix)"),
        area("text", "Text"), text("linkText", "Link text"),
        { key: "items", label: "Certifications", type: "list", itemFields: certItem },
      ],
    },
  ],
};

/* ================= Navigation (nav:header) ================= */

export const NAV_DEFAULTS = {
  items: [
    { label: "All Courses", href: "/all-courses", visible: true },
    { label: "Free Lessons", href: "/free-courses", visible: true },
    { label: "Contact Us", href: "/contact-us", visible: true },
  ],
  announcement: { text: "", link: "", visible: false },
};

export const NAV_SCHEMA: DocSchema = {
  key: "nav:header",
  title: "Header & Navigation",
  description: "Main navigation menu, announcement bar and header links",
  kind: "structured",
  defaults: NAV_DEFAULTS,
  sections: [
    {
      key: "announcement",
      label: "Announcement Bar",
      fields: [tog("visible", "Show announcement bar"), text("text", "Announcement text"), link("link", "Link (optional)")],
    },
    {
      key: "items",
      label: "Menu Items",
      fields: [
        {
          key: "items",
          label: "Items",
          type: "list",
          itemFields: [text("label", "Label"), link("href", "Link"), tog("visible", "Visible")],
        },
      ],
    },
  ],
};

/* ================= Settings docs ================= */

export const CONTACT_DEFAULTS = {
  organizationName: "AYM Yoga School",
  address: "Tapovan, Rishikesh, Uttarakhand, India",
  phone: "+91 123 456 7890",
  whatsapp: "",
  email: "hello@aymyogaschool.com",
  supportEmail: "support@aymyoga.school",
  workingHours: "Mon-Sat: 9:00 AM - 6:00 PM",
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3445.456!2d78.2809!3d30.1077!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39093d3b5c7b8b0f%3A0x4b5c8b8b5c8b8b5c!2sTapovan%2C%20Rishikesh%2C%20Uttarakhand!5e0!3m2!1sen!2sin!4v1700000000000",
  mapLink: "",
  social: {
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    twitter: "https://twitter.com",
    youtube: "https://youtube.com",
    linkedin: "https://linkedin.com",
  },
};

export const CONTACT_SCHEMA: DocSchema = {
  key: "settings:contact",
  title: "Contact Information",
  description: "Global contact details used across the website",
  kind: "structured",
  defaults: CONTACT_DEFAULTS,
  sections: [
    {
      key: "main",
      label: "Contact Details",
      fields: [
        text("organizationName", "Organization name"),
        area("address", "Office address"),
        text("phone", "Phone"),
        text("whatsapp", "WhatsApp number"),
        text("email", "General email"),
        text("supportEmail", "Support email"),
        text("workingHours", "Working hours"),
      ],
    },
    {
      key: "map",
      label: "Map",
      fields: [area("mapEmbedUrl", "Google Maps embed URL"), link("mapLink", "Map link (optional)")],
    },
    {
      key: "social",
      label: "Social Links",
      fields: [
        link("social.facebook", "Facebook"),
        link("social.instagram", "Instagram"),
        link("social.twitter", "Twitter / X"),
        link("social.youtube", "YouTube"),
        link("social.linkedin", "LinkedIn"),
      ],
    },
  ],
};

export const FOOTER_DEFAULTS = {
  logo: "/aym-yoga-school-logo.png",
  tagline:
    "Rooted in tradition, taught for today. Learn yoga teacher training, asana, pranayama and meditation from certified instructors, anywhere in the world.",
  newsletterTitle: "Stay Connected with AYM",
  newsletterText:
    "Subscribe to our newsletter for updates on new courses, workshops, and yoga tips.",
  newsletterButton: "Subscribe",
  quickLinks: [
    { label: "About Us", href: "/about-us" },
    { label: "Our Courses", href: "/all-courses" },
    { label: "Contact", href: "/contact-us" },
    { label: "Blog", href: "/blog" },
    { label: "FAQ", href: "/faq" },
  ],
  trendingCourses: [
    { label: "200 Hour Yoga Teacher Training", href: "/course/1" },
    { label: "300 Hour Advanced Yoga Training", href: "/course/2" },
    { label: "Prenatal Yoga Teacher Training", href: "/course/3" },
    { label: "Ashtanga Primary Series: Foundations to Flow", href: "/course/trend-c3" },
  ],
  popularCourses: [
    { label: "Meditation & Pranayama: A 21-Day Reset", href: "/course/trend-c5" },
    { label: "Yin Yoga: Deep Stretch & Restorative Flow", href: "/course/trend-c6" },
    { label: "Ayurveda Foundations: Diet, Doshas & Daily Practice", href: "/course/trend-c2" },
    { label: "Kids Yoga Instructor Certification", href: "/course/trend-c8" },
  ],
  copyrightText: "AYM Yoga School. All rights reserved.",
};

export const FOOTER_SCHEMA: DocSchema = {
  key: "settings:footer",
  title: "Footer",
  description: "Footer content, links and newsletter text",
  kind: "structured",
  defaults: FOOTER_DEFAULTS,
  sections: [
    {
      key: "brand",
      label: "Brand & Newsletter",
      fields: [img("logo", "Logo image"), area("tagline", "Tagline"), text("newsletterTitle", "Newsletter title"), area("newsletterText", "Newsletter text"), text("newsletterButton", "Subscribe button text")],
    },
    {
      key: "links",
      label: "Link Columns",
      fields: [
        { key: "quickLinks", label: "Quick links", type: "list", itemFields: [text("label", "Label"), link("href", "Link")] },
        { key: "trendingCourses", label: "Trending courses", type: "list", itemFields: [text("label", "Label"), link("href", "Link")] },
        { key: "popularCourses", label: "Popular courses", type: "list", itemFields: [text("label", "Label"), link("href", "Link")] },
      ],
    },
    {
      key: "legal",
      label: "Legal",
      fields: [text("copyrightText", "Copyright text")],
    },
  ],
};

export const SEO_DEFAULTS = {
  siteName: "AYM Yoga School",
  defaultTitle: "AYM Yoga School — Authentic Yoga Education",
  defaultDescription:
    "Discover traditional yoga, deepen your understanding and learn at your own pace. Yoga teacher training, live classes and free lessons from Rishikesh, India.",
  ogImage: "",
  pages: {
    home: { title: "", description: "", noindex: false },
    about: { title: "", description: "", noindex: false },
    contact: { title: "", description: "", noindex: false },
    faq: { title: "", description: "", noindex: false },
    courses: { title: "", description: "", noindex: false },
    "free-courses": { title: "", description: "", noindex: false },
  },
};

export const SEO_SCHEMA: DocSchema = {
  key: "settings:seo",
  title: "SEO Settings",
  description: "Global and per-page meta titles, descriptions and indexing",
  kind: "structured",
  defaults: SEO_DEFAULTS,
  sections: [
    {
      key: "global",
      label: "Global",
      fields: [text("siteName", "Site name"), text("defaultTitle", "Default title"), area("defaultDescription", "Default description"), img("ogImage", "Default OG image")],
    },
    {
      key: "pages",
      label: "Per-page overrides",
      fields: [
        {
          key: "pages",
          label: "Pages",
          type: "list",
          itemFields: [text("slug", "Slug"), text("title", "Meta title"), area("description", "Meta description"), tog("noindex", "Noindex")],
        },
      ],
    },
  ],
};

/* ================= Registry ================= */

export const STRUCTURED_SCHEMAS: DocSchema[] = [
  HOME_SCHEMA,
  NAV_SCHEMA,
  CONTACT_SCHEMA,
  FOOTER_SCHEMA,
  SEO_SCHEMA,
];

export function getSchema(key: string): DocSchema | undefined {
  return STRUCTURED_SCHEMAS.find((s) => s.key === key);
}

// Page keys editable through the block editor
export const BLOCK_PAGES = [
  { slug: "about", title: "About Us", key: "page:about" },
  { slug: "contact", title: "Contact Us", key: "page:contact" },
  { slug: "faq", title: "FAQ", key: "page:faq" },
  { slug: "privacy", title: "Privacy Policy", key: "page:privacy" },
  { slug: "terms", title: "Terms of Service", key: "page:terms" },
];
