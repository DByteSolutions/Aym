import type {
  Course,
  CourseModule,
  CourseLesson,
} from "@/app/types/CourseBuilder";

function lesson(
  id: string,
  moduleId: string,
  title: string,
  order: number,
  description = "",
): CourseLesson {
  return {
    id,
    moduleId,
    title,
    description: description || `${title} — guided practice and instruction.`,
    videoUrl: "https://youtu.be/ua6GpI8ugxY?si=aNa9fA1MzMHAkQF2",
    resources: ["Session notes (PDF)"],
    order,
    status: "published",
  };
}

function courseModule(
  id: string,
  courseId: string,
  moduleNumber: number,
  title: string,
  description: string,
  duration: string,
  lessons: CourseLesson[],
): CourseModule {
  return { id, courseId, moduleNumber, title, description, duration, lessons };
}

export const courses: Course[] = [
  {
    id: "c1",
    slug: "200-hour-yoga-teacher-training",
    courseName: "200 Hour Yoga Teacher Training",
    courseType: "paid",
    status: "active",
    category: "Teacher Training",
    level: "Beginner to Intermediate",
    duration: "28 Days",
    certification: "Yoga Alliance RYS 200",
    yogaStyle: "Hatha & Ashtanga",
    language: "English",
    thumbnail:
      "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
    heroImage:
      "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
    heroImageAlt: "Students practicing yoga asanas at AYM Yoga School",
    shortDescription:
      "A complete, hands-on training covering asana, pranayama, philosophy and teaching methodology.",
    fullDescription:
      "Our 200 Hour Yoga Teacher Training is a comprehensive, residential program designed to build a strong foundation in yoga practice and teaching. Over 28 immersive days you will study asana, pranayama, meditation, anatomy, and classical yoga philosophy, guided by experienced senior teachers.",
    instructorId: "i1",
    instructorName: "Rishikesh Yogacharya",
    price: {
      oldPrice: 1499,
      newPrice: 999,
      currency: "USD",
      startingFromLabel: "Starting from",
    },
    hero: {
      pageH1: "200 Hour Yoga Teacher Training in Rishikesh",
      heroImage:
        "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
      heroImageAlt: "Students practicing yoga asanas at AYM Yoga School",
      cardHeaderLabel: "Yoga Alliance Certified",
      durationLabel: "Duration",
      durationValue: "28 Days",
      levelLabel: "Level",
      levelValue: "Beginner to Intermediate",
      certificationLabel: "Certification",
      certificationValue: "RYS 200",
      yogaStyleLabel: "Yoga Style",
      yogaStyleValue: "Hatha & Ashtanga",
      yogaStyleSubtext: "Traditional Himalayan lineage",
      languageLabel: "Language",
      languageValue: "English",
      dateLabel: "Next Batch",
      dateValue: "1 Nov 2026",
      courseFeeLabel: "Course Fee",
      startingFromLabel: "Starting from",
      oldPrice: 1499,
      newPrice: 999,
      currency: "USD",
      bookButtonText: "Book Your Seat",
      bookButtonUrl: "/course/c1",
      videoBadgeText: "Watch Campus Tour",
    },
    intro: {
      introHeading: "Begin Your Journey as a Certified Yoga Teacher",
      introParagraphs: [
        "This training blends traditional yogic wisdom with modern teaching methodology.",
        "You'll graduate with the confidence and skill to lead safe, inspiring classes anywhere in the world.",
      ],
      videoUrl: "https://youtu.be/ua6GpI8ugxY?si=aNa9fA1MzMHAkQF2",
      videoThumbnail:
        "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
      videoBadge: "2:14 min campus tour",
      courseStatistics: [
        {
          id: "st1",
          icon: "users",
          value: "2,100+",
          title: "Graduates",
          description: "Certified worldwide",
        },
        {
          id: "st2",
          icon: "star",
          value: "4.8/5",
          title: "Rating",
          description: "From past students",
        },
        {
          id: "st3",
          icon: "award",
          value: "10+",
          title: "Years",
          description: "Teaching experience",
        },
      ],
    },
    aims: {
      aimsHeading: "Our Aims for This Training",
      aimsIntroParagraphs: [
        "We aim to build well-rounded teachers grounded in authentic practice.",
      ],
      aimsOutro:
        "You'll leave ready to teach with clarity, safety and confidence.",
      overviewHeading: "Course Overview",
      overviewDescription:
        "A structured, immersive path from foundational asana to teaching practicum.",
      duration: "28 Days",
      level: "Beginner to Intermediate",
      certification: "Yoga Alliance RYS 200",
      language: "English",
      credits: "200 Contact Hours",
      courseHighlights: [
        { id: "h1", text: "Daily guided asana practice" },
        { id: "h2", text: "Classical philosophy & sutra study" },
        { id: "h3", text: "Teaching methodology practicum" },
        { id: "h4", text: "Anatomy & alignment workshops" },
      ],
    },
    dates: {
      courseDates: "1 Nov 2026 - 28 Nov 2026",
      startDate: "2026-11-01",
      endDate: "2026-11-28",
      courseFee: 1499,
      discountedFee: 999,
      currency: "USD",
      paymentInformation:
        "20% deposit to reserve your seat, balance due on arrival.",
      includedInFee: [
        "Shared accommodation",
        "3 vegetarian meals daily",
        "All course materials",
        "Certification",
      ],
      notIncludedInFee: ["Airfare", "Visa fees", "Personal expenses"],
      accommodationDetails: "Twin-sharing rooms in our riverside campus.",
      foodDetails: "Fresh sattvic vegetarian meals, breakfast/lunch/dinner.",
      transportDetails: "Airport pickup from Dehradun (DED) included.",
      studyMaterialDetails: "Printed manual + digital resource library.",
      certificationDetails:
        "Yoga Alliance RYS 200 certificate on successful completion.",
    },
    modules: [
      courseModule(
        "c1-m1",
        "c1",
        1,
        "Foundations of Yoga",
        "Philosophy, history and the eight limbs.",
        "1 Week",
        [
          lesson("c1-m1-l1", "c1-m1", "Welcome & Orientation", 1),
          lesson("c1-m1-l2", "c1-m1", "History & Roots of Yoga", 2),
          lesson("c1-m1-l3", "c1-m1", "The Eight Limbs of Yoga", 3),
        ],
      ),
      courseModule(
        "c1-m2",
        "c1",
        2,
        "Asana & Alignment",
        "Standing, seated and inverted postures.",
        "1 Week",
        [
          lesson("c1-m2-l1", "c1-m2", "Surya Namaskar Breakdown", 1),
          lesson("c1-m2-l2", "c1-m2", "Standing Asanas", 2),
          lesson("c1-m2-l3", "c1-m2", "Backbends & Inversions", 3),
        ],
      ),
      courseModule(
        "c1-m3",
        "c1",
        3,
        "Pranayama & Meditation",
        "Breathwork and stillness practices.",
        "1 Week",
        [
          lesson("c1-m3-l1", "c1-m3", "Pranayama for Beginners", 1),
          lesson("c1-m3-l2", "c1-m3", "Nadi Shodhana", 2),
        ],
      ),
      courseModule(
        "c1-m4",
        "c1",
        4,
        "Teaching Methodology",
        "Sequencing, cueing and practicum.",
        "1 Week",
        [
          lesson("c1-m4-l1", "c1-m4", "Class Sequencing Basics", 1),
          lesson("c1-m4-l2", "c1-m4", "Teaching Practicum", 2),
        ],
      ),
    ],
    ashtangaHatha: {
      sectionHeading: "Ashtanga & Hatha Yoga",
      subtitle: "Two paths, one foundation",
      image:
        "https://images.pexels.com/photos/3823207/pexels-photo-3823207.jpeg",
      imageAlt: "Instructor demonstrating an Ashtanga sequence",
      description:
        "Explore the dynamic flow of Ashtanga alongside the grounded, alignment-focused approach of Hatha.",
      pills: [
        "Primary Series",
        "Alignment",
        "Breath-led movement",
        "Traditional lineage",
      ],
      ashtangaContent:
        "Learn the Ashtanga Primary Series with vinyasa breath-count linking.",
      hathaContent:
        "Build strength and stability through classical Hatha postures held with awareness.",
      foundationItems: [
        "Sun Salutations",
        "Standing Postures",
        "Core Activation",
      ],
      yogaAsanaItems: [
        "Trikonasana",
        "Virabhadrasana",
        "Paschimottanasana",
        "Sarvangasana",
      ],
    },
    programs: {
      programHeading: "Daily Program Schedule",
      programDescription:
        "A typical training day, from sunrise practice to evening satsang.",
      programItems: [
        {
          id: "p1",
          title: "Morning Practice",
          description: "Pranayama and asana before breakfast.",
        },
        {
          id: "p2",
          title: "Philosophy Class",
          description: "Sutra study and discussion.",
        },
        {
          id: "p3",
          title: "Evening Satsang",
          description: "Chanting and reflection.",
        },
      ],
      scheduleIntroduction:
        "A sample daily schedule (subject to adjustment for workshops/excursions).",
      scheduleRows: [
        {
          id: "sr1",
          time: "6:00 AM",
          activity: "Pranayama & Meditation",
          description: "Breath and stillness practice",
        },
        {
          id: "sr2",
          time: "7:30 AM",
          activity: "Asana Practice",
          description: "Guided alignment-based practice",
        },
        {
          id: "sr3",
          time: "9:00 AM",
          activity: "Breakfast",
          description: "Sattvic vegetarian meal",
        },
        {
          id: "sr4",
          time: "11:00 AM",
          activity: "Philosophy Class",
          description: "Yoga Sutras study",
        },
        {
          id: "sr5",
          time: "4:00 PM",
          activity: "Teaching Methodology",
          description: "Sequencing and practicum",
        },
      ],
    },
    faq: [
      {
        id: "f1",
        question: "Do I need prior yoga experience?",
        answer: "No, this training welcomes committed beginners.",
      },
      {
        id: "f2",
        question: "Is accommodation included?",
        answer: "Yes, shared accommodation is included in the course fee.",
      },
    ],
    seo: {
      metaTitle: "200 Hour Yoga Teacher Training | AYM Yoga School",
      metaDescription:
        "Join our certified 200 Hour YTT in Rishikesh. Yoga Alliance accredited.",
      metaKeywords: "200 hour yoga teacher training, yoga alliance, rishikesh",
      canonicalUrl: "/course/200-hour-yoga-teacher-training",
      ogTitle: "200 Hour Yoga Teacher Training",
      ogDescription: "Become a certified yoga teacher in 28 days.",
      ogImage:
        "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
      ctaTitle: "Reserve Your Seat Today",
    },
    createdAt: "2026-01-10",
    updatedAt: "2026-08-20",
    studentsEnrolled: 480,
    completionRate: 82,
  },
  {
    id: "c2",
    slug: "300-hour-advanced-yoga-teacher-training",
    courseName: "300 Hour Advanced Yoga Teacher Training",
    courseType: "paid",
    status: "active",
    category: "Teacher Training",
    level: "Advanced",
    duration: "35 Days",
    certification: "Yoga Alliance RYS 300",
    yogaStyle: "Ashtanga & Vinyasa",
    language: "English",
    thumbnail:
      "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
    heroImage:
      "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
    heroImageAlt: "Advanced yoga practitioners in a workshop",
    shortDescription:
      "Deepen your practice and teaching with advanced asana, adjustments and business skills.",
    fullDescription:
      "Designed for certified 200hr teachers, this advanced training refines your practice, deepens your philosophical study, and builds the business and communication skills to grow a teaching career.",
    instructorId: "i2",
    instructorName: "Anjali Devi",
    price: {
      oldPrice: 2199,
      newPrice: 1699,
      currency: "USD",
      startingFromLabel: "Starting from",
    },
    hero: {
      pageH1: "300 Hour Advanced Yoga Teacher Training",
      heroImage:
        "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
      heroImageAlt: "Advanced yoga practitioners in a workshop",
      cardHeaderLabel: "Yoga Alliance Certified",
      durationLabel: "Duration",
      durationValue: "35 Days",
      levelLabel: "Level",
      levelValue: "Advanced",
      certificationLabel: "Certification",
      certificationValue: "RYS 300",
      yogaStyleLabel: "Yoga Style",
      yogaStyleValue: "Ashtanga & Vinyasa",
      yogaStyleSubtext: "For certified 200hr teachers",
      languageLabel: "Language",
      languageValue: "English",
      dateLabel: "Next Batch",
      dateValue: "5 Dec 2026",
      courseFeeLabel: "Course Fee",
      startingFromLabel: "Starting from",
      oldPrice: 2199,
      newPrice: 1699,
      currency: "USD",
      bookButtonText: "Book Your Seat",
      bookButtonUrl: "/course/c2",
      videoBadgeText: "Watch Program Intro",
    },
    intro: {
      introHeading: "Take Your Teaching to the Next Level",
      introParagraphs: [
        "Advanced asana refinement, hands-on adjustments, and business-of-yoga modules.",
      ],
      videoUrl: "https://youtu.be/ua6GpI8ugxY?si=aNa9fA1MzMHAkQF2",
      videoThumbnail:
        "https://images.pexels.com/photos/3823207/pexels-photo-3823207.jpeg",
      videoBadge: "3:02 min program intro",
      courseStatistics: [
        {
          id: "st1",
          icon: "users",
          value: "620+",
          title: "Graduates",
          description: "Advanced certified",
        },
        {
          id: "st2",
          icon: "star",
          value: "4.9/5",
          title: "Rating",
          description: "From past students",
        },
      ],
    },
    aims: {
      aimsHeading: "Advanced Training Aims",
      aimsIntroParagraphs: [
        "Refine technical mastery and develop your unique teaching voice.",
      ],
      aimsOutro: "Graduate ready to lead workshops and specialty classes.",
      overviewHeading: "Course Overview",
      overviewDescription:
        "Advanced asana, adjustments, sequencing and the business of yoga.",
      duration: "35 Days",
      level: "Advanced",
      certification: "Yoga Alliance RYS 300",
      language: "English",
      credits: "300 Contact Hours",
      courseHighlights: [
        { id: "h1", text: "Hands-on adjustment labs" },
        { id: "h2", text: "Advanced Ashtanga series" },
        { id: "h3", text: "Business of yoga workshop" },
      ],
    },
    dates: {
      courseDates: "5 Dec 2026 - 8 Jan 2027",
      startDate: "2026-12-05",
      endDate: "2027-01-08",
      courseFee: 2199,
      discountedFee: 1699,
      currency: "USD",
      paymentInformation:
        "25% deposit to reserve, balance due 30 days before start.",
      includedInFee: [
        "Private room",
        "3 meals daily",
        "Study materials",
        "Certification",
      ],
      notIncludedInFee: ["Airfare", "Visa fees"],
      accommodationDetails: "Private room, riverside campus.",
      foodDetails: "Sattvic vegetarian meals, 3x daily.",
      transportDetails: "Airport pickup included.",
      studyMaterialDetails: "Advanced anatomy manual + digital library.",
      certificationDetails: "Yoga Alliance RYS 300 on completion.",
    },
    modules: [
      courseModule(
        "c2-m1",
        "c2",
        1,
        "Advanced Asana",
        "Arm balances, inversions and deep backbends.",
        "2 Weeks",
        [
          lesson("c2-m1-l1", "c2-m1", "Arm Balance Progressions", 1),
          lesson("c2-m1-l2", "c2-m1", "Deep Backbend Prep", 2),
        ],
      ),
      courseModule(
        "c2-m2",
        "c2",
        2,
        "Adjustments & Alignment",
        "Hands-on adjustment technique.",
        "1 Week",
        [lesson("c2-m2-l1", "c2-m2", "Safe Hands-on Adjustments", 1)],
      ),
      courseModule(
        "c2-m3",
        "c2",
        3,
        "Business of Yoga",
        "Marketing, studio management and ethics.",
        "1 Week",
        [lesson("c2-m3-l1", "c2-m3", "Building Your Teaching Brand", 1)],
      ),
    ],
    ashtangaHatha: {
      sectionHeading: "Ashtanga & Hatha Yoga",
      subtitle: "Advanced series exploration",
      image:
        "https://images.pexels.com/photos/3823207/pexels-photo-3823207.jpeg",
      imageAlt: "Advanced Ashtanga sequence demonstration",
      description:
        "Explore the Intermediate Ashtanga series alongside restorative Hatha counter-poses.",
      pills: ["Intermediate Series", "Deep Backbends", "Counter Poses"],
      ashtangaContent:
        "Introduction to the Ashtanga Intermediate Series (Nadi Shodhana).",
      hathaContent:
        "Restorative Hatha sequences to balance intensive practice.",
      foundationItems: ["Vinyasa Flow", "Backbend Prep", "Core Strength"],
      yogaAsanaItems: ["Kapotasana", "Eka Pada Sirsasana", "Karandavasana"],
    },
    programs: {
      programHeading: "Daily Program Schedule",
      programDescription:
        "Intensive daily rhythm balancing practice and study.",
      programItems: [
        {
          id: "p1",
          title: "Mysore Practice",
          description: "Self-paced Ashtanga practice with adjustments.",
        },
        {
          id: "p2",
          title: "Adjustment Lab",
          description: "Partner-based hands-on training.",
        },
      ],
      scheduleIntroduction: "Sample daily schedule.",
      scheduleRows: [
        {
          id: "sr1",
          time: "5:30 AM",
          activity: "Mysore Practice",
          description: "Self-paced Ashtanga practice",
        },
        {
          id: "sr2",
          time: "8:00 AM",
          activity: "Breakfast",
          description: "Sattvic meal",
        },
        {
          id: "sr3",
          time: "10:00 AM",
          activity: "Adjustment Lab",
          description: "Hands-on training",
        },
        {
          id: "sr4",
          time: "3:00 PM",
          activity: "Business Workshop",
          description: "Marketing & ethics",
        },
      ],
    },
    faq: [
      {
        id: "f1",
        question: "Is a 200hr certificate required?",
        answer: "Yes, this program requires an existing RYS 200 certification.",
      },
    ],
    seo: {
      metaTitle: "300 Hour Advanced YTT | AYM Yoga School",
      metaDescription: "Advance your teaching career with our RYS 300 program.",
      metaKeywords: "300 hour yoga teacher training, advanced ytt",
      canonicalUrl: "/course/300-hour-advanced-yoga-teacher-training",
      ogTitle: "300 Hour Advanced Yoga Teacher Training",
      ogDescription: "Deepen your practice and teaching career.",
      ogImage:
        "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
      ctaTitle: "Advance Your Practice",
    },
    createdAt: "2026-02-02",
    updatedAt: "2026-08-15",
    studentsEnrolled: 210,
    completionRate: 88,
  },
  {
    id: "c3",
    slug: "prenatal-yoga-teacher-training",
    courseName: "Prenatal Yoga Teacher Training",
    courseType: "paid",
    status: "active",
    category: "Specialty Training",
    level: "All Levels",
    duration: "14 Days",
    certification: "Yoga Alliance RPYT",
    yogaStyle: "Prenatal & Restorative",
    language: "English",
    thumbnail:
      "https://images.pexels.com/photos/3823207/pexels-photo-3823207.jpeg",
    heroImage:
      "https://images.pexels.com/photos/3823207/pexels-photo-3823207.jpeg",
    heroImageAlt: "Prenatal yoga class in session",
    shortDescription:
      "Learn to safely guide expecting mothers through a supportive prenatal practice.",
    fullDescription:
      "This specialty training equips you to teach safe, nurturing prenatal yoga classes, covering trimester-specific modifications, contraindications, and the emotional dimensions of pregnancy.",
    instructorId: "i3",
    instructorName: "Meera Kapoor",
    price: {
      oldPrice: 899,
      newPrice: 649,
      currency: "USD",
      startingFromLabel: "Starting from",
    },
    hero: {
      pageH1: "Prenatal Yoga Teacher Training",
      heroImage:
        "https://images.pexels.com/photos/3823207/pexels-photo-3823207.jpeg",
      heroImageAlt: "Prenatal yoga class in session",
      cardHeaderLabel: "Yoga Alliance Certified",
      durationLabel: "Duration",
      durationValue: "14 Days",
      levelLabel: "Level",
      levelValue: "All Levels",
      certificationLabel: "Certification",
      certificationValue: "RPYT",
      yogaStyleLabel: "Yoga Style",
      yogaStyleValue: "Prenatal & Restorative",
      yogaStyleSubtext: "Trimester-specific sequencing",
      languageLabel: "Language",
      languageValue: "English",
      dateLabel: "Next Batch",
      dateValue: "10 Sep 2026",
      courseFeeLabel: "Course Fee",
      startingFromLabel: "Starting from",
      oldPrice: 899,
      newPrice: 649,
      currency: "USD",
      bookButtonText: "Book Your Seat",
      bookButtonUrl: "/course/c3",
      videoBadgeText: "Watch Overview",
    },
    intro: {
      introHeading: "Guide Expecting Mothers with Confidence",
      introParagraphs: [
        "Trimester-specific asana modifications, breathwork, and birth preparation techniques.",
      ],
      videoUrl: "https://youtu.be/ua6GpI8ugxY?si=aNa9fA1MzMHAkQF2",
      videoThumbnail:
        "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
      videoBadge: "2:40 min overview",
      courseStatistics: [
        {
          id: "st1",
          icon: "users",
          value: "340+",
          title: "Graduates",
          description: "RPYT certified",
        },
        {
          id: "st2",
          icon: "star",
          value: "4.7/5",
          title: "Rating",
          description: "From past students",
        },
      ],
    },
    aims: {
      aimsHeading: "Prenatal Training Aims",
      aimsIntroParagraphs: [
        "Build competence in safe sequencing across all three trimesters.",
      ],
      aimsOutro: "Graduate ready to hold a nurturing, informed prenatal space.",
      overviewHeading: "Course Overview",
      overviewDescription:
        "Anatomy of pregnancy, contraindications, and trimester-specific practice.",
      duration: "14 Days",
      level: "All Levels",
      certification: "Yoga Alliance RPYT",
      language: "English",
      credits: "85 Contact Hours",
      courseHighlights: [
        { id: "h1", text: "Trimester-specific sequencing" },
        { id: "h2", text: "Birth preparation breathwork" },
        { id: "h3", text: "Postnatal recovery basics" },
      ],
    },
    dates: {
      courseDates: "10 Sep 2026 - 23 Sep 2026",
      startDate: "2026-09-10",
      endDate: "2026-09-23",
      courseFee: 899,
      discountedFee: 649,
      currency: "USD",
      paymentInformation: "20% deposit to reserve your seat.",
      includedInFee: [
        "Shared accommodation",
        "3 meals daily",
        "Course materials",
        "Certification",
      ],
      notIncludedInFee: ["Airfare", "Personal expenses"],
      accommodationDetails: "Twin-sharing rooms, quiet wing.",
      foodDetails: "Sattvic vegetarian meals, 3x daily.",
      transportDetails: "Airport pickup included.",
      studyMaterialDetails: "Prenatal anatomy manual + sequencing charts.",
      certificationDetails: "Yoga Alliance RPYT on completion.",
    },
    modules: [
      courseModule(
        "c3-m1",
        "c3",
        1,
        "Anatomy of Pregnancy",
        "Physiological changes and contraindications.",
        "3 Days",
        [
          lesson("c3-m1-l1", "c3-m1", "Trimester Overview", 1),
          lesson("c3-m1-l2", "c3-m1", "Contraindicated Poses", 2),
        ],
      ),
      courseModule(
        "c3-m2",
        "c3",
        2,
        "Practice & Sequencing",
        "Safe sequencing per trimester.",
        "1 Week",
        [
          lesson("c3-m2-l1", "c3-m2", "First Trimester Sequencing", 1),
          lesson("c3-m2-l2", "c3-m2", "Third Trimester Sequencing", 2),
        ],
      ),
    ],
    ashtangaHatha: {
      sectionHeading: "Ashtanga & Hatha Yoga",
      subtitle: "Gentle modifications for pregnancy",
      image:
        "https://images.pexels.com/photos/3822724/pexels-photo-3822724.jpeg",
      imageAlt: "Gentle prenatal Hatha practice",
      description:
        "Adapted Hatha and gentle Ashtanga-inspired flows suited for each trimester.",
      pills: ["Gentle Flow", "Restorative", "Pelvic Floor Focus"],
      ashtangaContent:
        "Modified, gentle Ashtanga-inspired flows avoiding deep twists and core compression.",
      hathaContent:
        "Supportive, prop-based Hatha postures for comfort and stability.",
      foundationItems: ["Pelvic Tilts", "Cat-Cow", "Supported Squats"],
      yogaAsanaItems: [
        "Modified Trikonasana",
        "Supported Malasana",
        "Side-Lying Savasana",
      ],
    },
    programs: {
      programHeading: "Daily Program Schedule",
      programDescription: "A gentle, restorative daily rhythm.",
      programItems: [
        {
          id: "p1",
          title: "Morning Practice",
          description: "Gentle guided prenatal flow.",
        },
        {
          id: "p2",
          title: "Anatomy Lab",
          description: "Pregnancy-specific anatomy study.",
        },
      ],
      scheduleIntroduction: "Sample daily schedule.",
      scheduleRows: [
        {
          id: "sr1",
          time: "7:00 AM",
          activity: "Gentle Practice",
          description: "Prenatal-adapted flow",
        },
        {
          id: "sr2",
          time: "9:30 AM",
          activity: "Anatomy Lab",
          description: "Pregnancy anatomy study",
        },
        {
          id: "sr3",
          time: "3:00 PM",
          activity: "Sequencing Workshop",
          description: "Trimester-specific planning",
        },
      ],
    },
    faq: [
      {
        id: "f1",
        question: "Do I need to be pregnant to attend?",
        answer: "No, this trains teachers — you do not need to be pregnant.",
      },
    ],
    seo: {
      metaTitle: "Prenatal Yoga Teacher Training | AYM Yoga School",
      metaDescription: "Become a certified prenatal yoga teacher (RPYT).",
      metaKeywords: "prenatal yoga teacher training, rpyt",
      canonicalUrl: "/course/prenatal-yoga-teacher-training",
      ogTitle: "Prenatal Yoga Teacher Training",
      ogDescription: "Guide expecting mothers with confidence.",
      ogImage:
        "https://images.pexels.com/photos/3823207/pexels-photo-3823207.jpeg",
      ctaTitle: "Start Your Prenatal Specialty",
    },
    createdAt: "2026-03-01",
    updatedAt: "2026-08-10",
    studentsEnrolled: 156,
    completionRate: 91,
  },
  {
    id: "c4",
    slug: "500-hour-yoga-teacher-training",
    courseName: "500 Hour Yoga Teacher Training",
    courseType: "paid",
    status: "draft",
    category: "Teacher Training",
    level: "Advanced",
    duration: "60 Days",
    certification: "Yoga Alliance RYS 500",
    yogaStyle: "Multi-style Mastery",
    language: "English",
    thumbnail:
      "https://images.pexels.com/photos/3822724/pexels-photo-3822724.jpeg",
    heroImage:
      "https://images.pexels.com/photos/3822724/pexels-photo-3822724.jpeg",
    heroImageAlt: "Senior teacher-training students in deep practice",
    shortDescription:
      "Our most comprehensive program, combining 200hr and 300hr training into full mastery.",
    fullDescription:
      "The 500 Hour Yoga Teacher Training is our flagship comprehensive program, combining foundational and advanced training into a single immersive journey toward complete teaching mastery.",
    instructorId: "i1",
    instructorName: "Rishikesh Yogacharya",
    price: {
      oldPrice: 3299,
      newPrice: 2599,
      currency: "USD",
      startingFromLabel: "Starting from",
    },
    hero: {
      pageH1: "500 Hour Yoga Teacher Training",
      heroImage:
        "https://images.pexels.com/photos/3822724/pexels-photo-3822724.jpeg",
      heroImageAlt: "Senior teacher-training students in deep practice",
      cardHeaderLabel: "Yoga Alliance Certified",
      durationLabel: "Duration",
      durationValue: "60 Days",
      levelLabel: "Level",
      levelValue: "Advanced",
      certificationLabel: "Certification",
      certificationValue: "RYS 500",
      yogaStyleLabel: "Yoga Style",
      yogaStyleValue: "Multi-style Mastery",
      yogaStyleSubtext: "Combined 200 + 300 curriculum",
      languageLabel: "Language",
      languageValue: "English",
      dateLabel: "Next Batch",
      dateValue: "TBA",
      courseFeeLabel: "Course Fee",
      startingFromLabel: "Starting from",
      oldPrice: 3299,
      newPrice: 2599,
      currency: "USD",
      bookButtonText: "Join Waitlist",
      bookButtonUrl: "/course/c4",
      videoBadgeText: "Coming Soon",
    },
    intro: {
      introHeading: "The Complete Path to Teaching Mastery",
      introParagraphs: [
        "Our flagship 500hr program — currently in final content review before publishing.",
      ],
      videoUrl: "",
      videoThumbnail:
        "https://images.pexels.com/photos/3822724/pexels-photo-3822724.jpeg",
      videoBadge: "Coming Soon",
      courseStatistics: [],
    },
    aims: {
      aimsHeading: "500 Hour Training Aims",
      aimsIntroParagraphs: [
        "Full mastery across foundational and advanced teaching skills.",
      ],
      aimsOutro: "",
      overviewHeading: "Course Overview",
      overviewDescription:
        "Combined 200 + 300 hour curriculum in one immersive program.",
      duration: "60 Days",
      level: "Advanced",
      certification: "Yoga Alliance RYS 500",
      language: "English",
      credits: "500 Contact Hours",
      courseHighlights: [{ id: "h1", text: "Combined 200 + 300 curriculum" }],
    },
    dates: {
      courseDates: "TBA",
      startDate: "",
      endDate: "",
      courseFee: 3299,
      discountedFee: 2599,
      currency: "USD",
      paymentInformation: "Draft — pricing under final review.",
      includedInFee: [],
      notIncludedInFee: [],
      accommodationDetails: "",
      foodDetails: "",
      transportDetails: "",
      studyMaterialDetails: "",
      certificationDetails: "",
    },
    modules: [
      courseModule(
        "c4-m1",
        "c4",
        1,
        "Foundations Recap",
        "Quick review of 200hr fundamentals.",
        "1 Week",
        [lesson("c4-m1-l1", "c4-m1", "Foundations Recap", 1)],
      ),
    ],
    ashtangaHatha: {
      sectionHeading: "Ashtanga & Hatha Yoga",
      subtitle: "Mastery across both styles",
      image:
        "https://images.pexels.com/photos/3822724/pexels-photo-3822724.jpeg",
      imageAlt: "Advanced multi-style practice",
      description:
        "Full-spectrum mastery from foundational Hatha to advanced Ashtanga series work.",
      pills: ["Full Primary Series", "Advanced Series Intro"],
      ashtangaContent:
        "Complete Primary Series plus introduction to advanced series postures.",
      hathaContent:
        "Deep alignment refinement across the full classical Hatha canon.",
      foundationItems: ["Full Sun Salutation Variations"],
      yogaAsanaItems: ["Dwi Pada Sirsasana", "Vrischikasana"],
    },
    programs: {
      programHeading: "Daily Program Schedule",
      programDescription: "To be finalized before publishing.",
      programItems: [],
      scheduleIntroduction: "",
      scheduleRows: [],
    },
    faq: [],
    seo: {
      metaTitle: "500 Hour Yoga Teacher Training | AYM Yoga School",
      metaDescription: "Our flagship comprehensive teacher training program.",
      metaKeywords: "500 hour yoga teacher training",
      canonicalUrl: "/course/500-hour-yoga-teacher-training",
      ogTitle: "500 Hour Yoga Teacher Training",
      ogDescription: "The complete path to teaching mastery.",
      ogImage:
        "https://images.pexels.com/photos/3822724/pexels-photo-3822724.jpeg",
      ctaTitle: "Join the Waitlist",
    },
    createdAt: "2026-08-01",
    updatedAt: "2026-09-05",
    studentsEnrolled: 0,
    completionRate: 0,
  },
  {
    id: "fc1",
    slug: "intro-to-pranayama-free",
    courseName: "Intro to Pranayama",
    courseType: "free",
    status: "active",
    category: "Yoga Practice",
    level: "Beginner",
    duration: "5 Days",
    certification: "Certificate of Participation",
    yogaStyle: "Pranayama",
    language: "English",
    thumbnail:
      "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
    heroImage:
      "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
    heroImageAlt: "Student practicing pranayama breathwork",
    shortDescription:
      "A short, free introduction to foundational breathing techniques.",
    fullDescription:
      "This free 5-day course introduces the core pranayama techniques every yoga student should know.",
    instructorId: "i1",
    instructorName: "Rishikesh Yogacharya",
    price: {
      oldPrice: 0,
      newPrice: 0,
      currency: "USD",
      startingFromLabel: "Free",
    },
    hero: {
      pageH1: "Intro to Pranayama — Free Course",
      heroImage:
        "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
      heroImageAlt: "Student practicing pranayama breathwork",
      cardHeaderLabel: "Free Course",
      durationLabel: "Duration",
      durationValue: "5 Days",
      levelLabel: "Level",
      levelValue: "Beginner",
      certificationLabel: "Certification",
      certificationValue: "Certificate of Participation",
      yogaStyleLabel: "Yoga Style",
      yogaStyleValue: "Pranayama",
      yogaStyleSubtext: "Foundational breathwork",
      languageLabel: "Language",
      languageValue: "English",
      dateLabel: "Access",
      dateValue: "Self-paced",
      courseFeeLabel: "Course Fee",
      startingFromLabel: "Free",
      oldPrice: 0,
      newPrice: 0,
      currency: "USD",
      bookButtonText: "Start Free Course",
      bookButtonUrl: "/free-courses/fc1",
      videoBadgeText: "Watch Intro",
    },
    intro: {
      introHeading: "Breathe with Intention",
      introParagraphs: [
        "Learn the foundational pranayama techniques in just 5 days, free of charge.",
      ],
      videoUrl: "https://youtu.be/ua6GpI8ugxY?si=aNa9fA1MzMHAkQF2",
      videoThumbnail:
        "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
      videoBadge: "1:50 min intro",
      courseStatistics: [
        {
          id: "st1",
          icon: "users",
          value: "620+",
          title: "Enrolled",
          description: "Free learners",
        },
      ],
    },
    aims: {
      aimsHeading: "What You'll Gain",
      aimsIntroParagraphs: [
        "A grounded, practical introduction to breath control.",
      ],
      aimsOutro: "",
      overviewHeading: "Course Overview",
      overviewDescription:
        "Five short daily lessons covering core pranayama techniques.",
      duration: "5 Days",
      level: "Beginner",
      certification: "Certificate of Participation",
      language: "English",
      credits: "5 Contact Hours",
      courseHighlights: [
        { id: "h1", text: "Daily 20-minute lessons" },
        { id: "h2", text: "No prior experience needed" },
      ],
    },
    dates: {
      courseDates: "Self-paced",
      startDate: "",
      endDate: "",
      courseFee: 0,
      discountedFee: 0,
      currency: "USD",
      paymentInformation: "",
      includedInFee: [],
      notIncludedInFee: [],
      accommodationDetails: "",
      foodDetails: "",
      transportDetails: "",
      studyMaterialDetails: "Digital breathing practice guide included.",
      certificationDetails: "Certificate of participation on completion.",
    },
    modules: [
      courseModule(
        "fc1-m1",
        "fc1",
        1,
        "Breath Basics",
        "Foundational breath awareness.",
        "2 Days",
        [
          lesson("fc1-m1-l1", "fc1-m1", "Welcome & Breath Awareness", 1),
          lesson("fc1-m1-l2", "fc1-m1", "Diaphragmatic Breathing", 2),
        ],
      ),
      courseModule(
        "fc1-m2",
        "fc1",
        2,
        "Core Techniques",
        "Nadi Shodhana and Kapalabhati.",
        "3 Days",
        [
          lesson("fc1-m2-l1", "fc1-m2", "Nadi Shodhana Basics", 1),
          lesson("fc1-m2-l2", "fc1-m2", "Kapalabhati Introduction", 2),
        ],
      ),
    ],
    ashtangaHatha: {
      sectionHeading: "Ashtanga & Hatha Yoga",
      subtitle: "Breath as the foundation",
      image:
        "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
      imageAlt: "Seated breathwork practice",
      description:
        "Understand how pranayama underpins both Ashtanga and Hatha practice.",
      pills: ["Breath Awareness", "Foundational"],
      ashtangaContent:
        "Ujjayi breath as used throughout Ashtanga vinyasa practice.",
      hathaContent: "Slow, seated Hatha-style pranayama practice.",
      foundationItems: ["Seated Alignment", "Diaphragmatic Breathing"],
      yogaAsanaItems: ["Sukhasana", "Padmasana"],
    },
    programs: {
      programHeading: "Lesson Schedule",
      programDescription: "Five short self-paced daily lessons.",
      programItems: [
        {
          id: "p1",
          title: "Daily Lesson",
          description: "20-minute guided practice, released daily.",
        },
      ],
      scheduleIntroduction: "Self-paced — complete on your own schedule.",
      scheduleRows: [
        {
          id: "sr1",
          time: "Any time",
          activity: "Daily Lesson",
          description: "20-minute guided practice",
        },
      ],
    },
    faq: [
      {
        id: "f1",
        question: "Is this course really free?",
        answer: "Yes, completely free with optional upgrade to paid programs.",
      },
    ],
    seo: {
      metaTitle: "Intro to Pranayama (Free) | AYM Yoga School",
      metaDescription:
        "Free 5-day introduction to pranayama breathing techniques.",
      metaKeywords: "free pranayama course, breathwork",
      canonicalUrl: "/free-courses/intro-to-pranayama-free",
      ogTitle: "Intro to Pranayama — Free",
      ogDescription: "Breathe with intention in 5 days.",
      ogImage:
        "https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg",
      ctaTitle: "Start Learning Free",
    },
    createdAt: "2026-04-01",
    updatedAt: "2026-08-01",
    studentsEnrolled: 620,
    completionRate: 64,
  },
  {
    id: "fc2",
    slug: "5-day-yoga-basics-challenge",
    courseName: "5-Day Yoga Basics Challenge",
    courseType: "free",
    status: "active",
    category: "Yoga Practice",
    level: "Beginner",
    duration: "5 Days",
    certification: "Certificate of Participation",
    yogaStyle: "Hatha",
    language: "English",
    thumbnail:
      "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
    heroImage:
      "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
    heroImageAlt: "Beginner yoga student in a basic pose",
    shortDescription:
      "A free 5-day challenge to build a consistent beginner yoga habit.",
    fullDescription:
      "Kickstart your yoga journey with this free 5-day challenge covering the essential beginner postures and habits.",
    instructorId: "i3",
    instructorName: "Meera Kapoor",
    price: {
      oldPrice: 0,
      newPrice: 0,
      currency: "USD",
      startingFromLabel: "Free",
    },
    hero: {
      pageH1: "5-Day Yoga Basics Challenge — Free",
      heroImage:
        "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
      heroImageAlt: "Beginner yoga student in a basic pose",
      cardHeaderLabel: "Free Course",
      durationLabel: "Duration",
      durationValue: "5 Days",
      levelLabel: "Level",
      levelValue: "Beginner",
      certificationLabel: "Certification",
      certificationValue: "Certificate of Participation",
      yogaStyleLabel: "Yoga Style",
      yogaStyleValue: "Hatha",
      yogaStyleSubtext: "Beginner-friendly",
      languageLabel: "Language",
      languageValue: "English",
      dateLabel: "Access",
      dateValue: "Self-paced",
      courseFeeLabel: "Course Fee",
      startingFromLabel: "Free",
      oldPrice: 0,
      newPrice: 0,
      currency: "USD",
      bookButtonText: "Start Free Challenge",
      bookButtonUrl: "/free-courses/fc2",
      videoBadgeText: "Watch Intro",
    },
    intro: {
      introHeading: "Build a Daily Yoga Habit",
      introParagraphs: [
        "Five days, five short sessions — build confidence with the basics.",
      ],
      videoUrl: "https://youtu.be/ua6GpI8ugxY?si=aNa9fA1MzMHAkQF2",
      videoThumbnail:
        "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
      videoBadge: "1:30 min intro",
      courseStatistics: [
        {
          id: "st1",
          icon: "users",
          value: "380+",
          title: "Enrolled",
          description: "Free learners",
        },
      ],
    },
    aims: {
      aimsHeading: "What You'll Gain",
      aimsIntroParagraphs: [
        "A gentle, repeatable entry point into a personal yoga practice.",
      ],
      aimsOutro: "",
      overviewHeading: "Course Overview",
      overviewDescription:
        "Five beginner-friendly sessions covering posture basics.",
      duration: "5 Days",
      level: "Beginner",
      certification: "Certificate of Participation",
      language: "English",
      credits: "5 Contact Hours",
      courseHighlights: [
        { id: "h1", text: "15-minute daily sessions" },
        { id: "h2", text: "No equipment needed" },
      ],
    },
    dates: {
      courseDates: "Self-paced",
      startDate: "",
      endDate: "",
      courseFee: 0,
      discountedFee: 0,
      currency: "USD",
      paymentInformation: "",
      includedInFee: [],
      notIncludedInFee: [],
      accommodationDetails: "",
      foodDetails: "",
      transportDetails: "",
      studyMaterialDetails: "Printable pose reference sheet included.",
      certificationDetails: "Certificate of participation on completion.",
    },
    modules: [
      courseModule(
        "fc2-m1",
        "fc2",
        1,
        "Getting Started",
        "Setting up your practice space and mindset.",
        "2 Days",
        [
          lesson("fc2-m1-l1", "fc2-m1", "Day 1 — Mountain & Standing Poses", 1),
          lesson("fc2-m1-l2", "fc2-m1", "Day 2 — Seated Postures", 2),
        ],
      ),
      courseModule(
        "fc2-m2",
        "fc2",
        2,
        "Building Confidence",
        "Flow and relaxation basics.",
        "3 Days",
        [
          lesson("fc2-m2-l1", "fc2-m2", "Day 3 — Gentle Flow", 1),
          lesson("fc2-m2-l2", "fc2-m2", "Day 4 — Balance Poses", 2),
          lesson("fc2-m2-l3", "fc2-m2", "Day 5 — Relaxation & Recap", 3),
        ],
      ),
    ],
    ashtangaHatha: {
      sectionHeading: "Ashtanga & Hatha Yoga",
      subtitle: "A gentle first taste",
      image:
        "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
      imageAlt: "Beginner Hatha practice",
      description:
        "A gentle introduction to Hatha fundamentals with a preview of Ashtanga-style flow.",
      pills: ["Beginner Friendly", "Gentle Flow"],
      ashtangaContent: "A light preview of vinyasa-style linked movement.",
      hathaContent:
        "Classical Hatha postures held with attention to alignment.",
      foundationItems: ["Mountain Pose", "Standing Forward Fold"],
      yogaAsanaItems: ["Tadasana", "Balasana", "Savasana"],
    },
    programs: {
      programHeading: "Lesson Schedule",
      programDescription: "Five short self-paced daily lessons.",
      programItems: [
        {
          id: "p1",
          title: "Daily Lesson",
          description: "15-minute guided practice, released daily.",
        },
      ],
      scheduleIntroduction: "Self-paced — complete on your own schedule.",
      scheduleRows: [
        {
          id: "sr1",
          time: "Any time",
          activity: "Daily Lesson",
          description: "15-minute guided practice",
        },
      ],
    },
    faq: [
      {
        id: "f1",
        question: "Do I need a yoga mat?",
        answer:
          "A mat is recommended but a towel or carpet works fine for this challenge.",
      },
    ],
    seo: {
      metaTitle: "5-Day Yoga Basics Challenge (Free) | AYM Yoga School",
      metaDescription: "Free 5-day beginner yoga challenge.",
      metaKeywords: "free yoga challenge, beginner yoga",
      canonicalUrl: "/free-courses/5-day-yoga-basics-challenge",
      ogTitle: "5-Day Yoga Basics Challenge",
      ogDescription: "Build a daily yoga habit in 5 days, free.",
      ogImage:
        "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg",
      ctaTitle: "Start the Challenge",
    },
    createdAt: "2026-04-15",
    updatedAt: "2026-08-01",
    studentsEnrolled: 380,
    completionRate: 58,
  },
];

export function getCourseById(id: string): Course | undefined {
  return courses.find((c) => c.id === id);
}

export function getCoursesByType(type: Course["courseType"]): Course[] {
  return courses.filter((c) => c.courseType === type);
}

// TODO: replace with POST /api/courses once backend is ready.
export function addCourse(course: Course): boolean {
  if (courses.some((c) => c.id === course.id)) return false;
  courses.push(course);
  return true;
}

// TODO: replace with PUT /api/courses/:id once backend is ready.
export function updateCourse(id: string, updated: Course): boolean {
  const idx = courses.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  courses[idx] = updated;
  return true;
}

// TODO: replace with DELETE /api/courses/:id once backend is ready.
export function deleteCourse(id: string): boolean {
  const idx = courses.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  courses.splice(idx, 1);
  return true;
}

export function duplicateCourse(id: string): Course | null {
  const original = courses.find((c) => c.id === id);
  if (!original) return null;
  const newId = `${original.id}-copy-${Date.now()}`;
  const copy: Course = {
    ...original,
    id: newId,
    slug: `${original.slug}-copy`,
    courseName: `${original.courseName} (Copy)`,
    status: "draft",
    studentsEnrolled: 0,
    completionRate: 0,
    createdAt: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  courses.push(copy);
  return copy;
}

export function makeEmptyCourse(courseType: Course["courseType"]): Course {
  const now = new Date().toISOString().slice(0, 10);
  return {
    id: `${courseType === "free" ? "fc" : "c"}${Date.now()}`,
    slug: "",
    courseName: "",
    courseType,
    status: "draft",
    category: "",
    level: "",
    duration: "",
    certification: "",
    yogaStyle: "",
    language: "English",
    thumbnail: "",
    heroImage: "",
    heroImageAlt: "",
    shortDescription: "",
    fullDescription: "",
    instructorId: "",
    instructorName: "",
    price: {
      oldPrice: 0,
      newPrice: 0,
      currency: "USD",
      startingFromLabel: courseType === "free" ? "Free" : "Starting from",
    },
    hero: {
      pageH1: "",
      heroImage: "",
      heroImageAlt: "",
      cardHeaderLabel: "",
      durationLabel: "Duration",
      durationValue: "",
      levelLabel: "Level",
      levelValue: "",
      certificationLabel: "Certification",
      certificationValue: "",
      yogaStyleLabel: "Yoga Style",
      yogaStyleValue: "",
      yogaStyleSubtext: "",
      languageLabel: "Language",
      languageValue: "English",
      dateLabel: "Date",
      dateValue: "",
      courseFeeLabel: "Course Fee",
      startingFromLabel: courseType === "free" ? "Free" : "Starting from",
      oldPrice: 0,
      newPrice: 0,
      currency: "USD",
      bookButtonText:
        courseType === "free" ? "Start Free Course" : "Book Your Seat",
      bookButtonUrl: "",
      videoBadgeText: "",
    },
    intro: {
      introHeading: "",
      introParagraphs: [],
      videoUrl: "",
      videoThumbnail: "",
      videoBadge: "",
      courseStatistics: [],
    },
    aims: {
      aimsHeading: "",
      aimsIntroParagraphs: [],
      aimsOutro: "",
      overviewHeading: "",
      overviewDescription: "",
      duration: "",
      level: "",
      certification: "",
      language: "English",
      credits: "",
      courseHighlights: [],
    },
    dates: {
      courseDates: "",
      startDate: "",
      endDate: "",
      courseFee: 0,
      discountedFee: 0,
      currency: "USD",
      paymentInformation: "",
      includedInFee: [],
      notIncludedInFee: [],
      accommodationDetails: "",
      foodDetails: "",
      transportDetails: "",
      studyMaterialDetails: "",
      certificationDetails: "",
    },
    modules: [],
    ashtangaHatha: {
      sectionHeading: "",
      subtitle: "",
      image: "",
      imageAlt: "",
      description: "",
      pills: [],
      ashtangaContent: "",
      hathaContent: "",
      foundationItems: [],
      yogaAsanaItems: [],
    },
    programs: {
      programHeading: "",
      programDescription: "",
      programItems: [],
      scheduleIntroduction: "",
      scheduleRows: [],
    },
    faq: [],
    seo: {
      metaTitle: "",
      metaDescription: "",
      metaKeywords: "",
      canonicalUrl: "",
      ogTitle: "",
      ogDescription: "",
      ogImage: "",
      ctaTitle: "",
    },
    createdAt: now,
    updatedAt: now,
    studentsEnrolled: 0,
    completionRate: 0,
  };
}
