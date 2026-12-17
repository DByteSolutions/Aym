# AYM Yoga School — Official Source Completeness Audit

**Source Domain:** `https://www.indianyogaassociation.com/`  
**Verification Date:** 2026-12-17  
**Audited References:**
- Desktop & mobile navigation menus (`indianyogaassociation.com`)
- Official sitemap (`https://www.indianyogaassociation.com/sitemap.html`)
- Primary course detail page (`https://www.indianyogaassociation.com/200-hour-yoga-teacher-training-rishikesh.html`)
- Official payment structure (`https://www.indianyogaassociation.com/200-hour-yoga-ttc-fees.html`)
- Individual programme, online, retreat, and AYUSH/college pages

---

## 1. Payment Structure Findings & Discrepancies

| Rule / Fee | Source Claim | Verification Status | Notes |
|---|---|---|---|
| Residential TTC Advance | USD 100 + USD 10 PayPal = USD 110 total (`200-hour-yoga-ttc-fees.html`) | `needs-confirmation` | PayPal fee applies only when PayPal is selected; deducted from total fee on arrival. |
| Yoga Retreats / Sound Healing Advance | USD 55 | `needs-confirmation` | Listed via PayPal option on payment page. |
| Yoga Holidays & Camps Advance | INR 5,000 | `verified` | Listed on `yoga-holidays-in-india.html`. |
| Yoga & Ayurveda TTC Advance | USD 200 (+ USD 100/week shared stay & meals) | `needs-confirmation` | Listed on `yoga-ayurveda-teacher-training-rishikesh.html`. |
| Additional Stay | USD 20 / day | `needs-confirmation` | Where separately advertised. |
| GST & Card Charges | 5% GST (online/bank transfer) & 3.5% card fee (FAQ) / 4.5% Amex | `needs-confirmation` | Disabled for automatic calculation (`applyGstAutomatically: false`, `applyCardFeeAutomatically: false`) until legal/gateway applicability is confirmed by admin. |
| Refund vs Transfer | Payment page: non-refundable; 200h page: transferable within 1 year | `needs-confirmation` | Both recorded in `PaymentPolicy`. |

---

## 2. Official Course & Programme Audit Matrix

| # | Programme Name | Category | Source URL | Duration | USD Pricing | INR Pricing | Accommodation Tiers | Status | Conflicting / Unverified Notes |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 100 Hour Yoga Teacher Training | Residential TTC | `100-hour-yoga-teacher-training-in-rishikesh.html` | 12 days | $449 / $499 / $549 | Not verified | Dorm, Shared, Private | `needs-confirmation` | Homepage starting rate differs; INR not published. |
| 2 | 200 Hour Yoga Teacher Training | Residential TTC | `200-hour-yoga-teacher-training-rishikesh.html` | 24 days | $749 / $849 / $1,099 | ₹21,999 / ₹26,999 / ₹44,999 / ₹69,999 | Dorm, Shared, Private, Luxury | `needs-confirmation` | FAQ lists $899 shared; hero lists $699; overview 24 days vs summary 26 days. |
| 3 | 300 Hour Yoga Teacher Training | Residential TTC | `300-hours-yoga-teacher-training-rishikesh.html` | 28 days | $849 / $999 / $1,199 | ₹25,000 / ₹30,000 / ₹49,999 | Dorm, Shared, Private | `needs-confirmation` | Header metadata inconsistent on detail page. |
| 4 | 500 Hour Yoga Teacher Training | Residential TTC | `500-hour-yoga-teacher-training-india.html` | 56 days | $1,599 / $1,849 / $2,199 | ₹46,999 / ₹56,999 / ₹94,999 / ₹1,49,999 | Dorm, Shared, Private, Luxury | `needs-confirmation` | FAQ lists $1,649 / $1,949 / $2,349. |
| 5 | 200 Hour Kundalini Yoga TTC | Specialized Training | `kundalini-yoga-teacher-training-in-rishikesh.html` | 24 days | $1,299 / $1,499 / $1,699 | Not verified | Dorm, Shared, Private | `needs-confirmation` | Hero advertises $999 vs booking table $1,299. |
| 6 | 85 Hour Prenatal Yoga TTC | Specialized Training | `prenatal-yoga-teacher-training-course.html` | 24 days (header) | $399 / $499 / $699 | Not verified | Dorm, Shared, Private | `needs-confirmation` | Duration requires confirmation. |
| 7 | Hatha Yoga TTC | Specialized Training | `hatha-yoga-teacher-training-India.html` | 4 weeks | Enquire | Enquire | — | `enquire` | Online payment disabled until verified. |
| 8 | Ashtanga Vinyasa Yoga TTC | Specialized Training | `ashtanga-vinyasa-yoga-teacher-training-in-rishikesh.html` | 4 weeks | Enquire | Enquire | — | `enquire` | Online payment disabled until verified. |
| 9 | 200 Hour Yoga & Ayurveda TTC | Specialized Training | `yoga-ayurveda-teacher-training-rishikesh.html` | 4 weeks | $950 (+$100/wk stay) | Not verified | Shared stay separate | `needs-confirmation` | $200 advance policy. |
| 10 | 300 Hour Yoga & Ayurveda TTC | Specialized Training | `yoga-ayurveda-teacher-training-rishikesh.html` | 4 weeks | $1,250 (+$100/wk stay) | Not verified | Shared stay separate | `needs-confirmation` | $200 advance policy. |
| 11 | 500 Hour Yoga & Ayurveda TTC | Specialized Training | `yoga-ayurveda-teacher-training-rishikesh.html` | 8 weeks | $2,200 (+$100/wk stay) | Not verified | Shared stay separate | `needs-confirmation` | $200 advance policy. |
| 12 | 200 Hour Live Online TTC | Online Yoga | `online-yoga-course.html` | 24 days | $399 | ₹20,000 | N/A | `verified` | Full payment upfront. |
| 13 | 300 Hour Live Online TTC | Online Yoga | `online-yoga-course.html` | 28 days | $499 | ₹25,000 | N/A | `verified` | Full payment upfront. |
| 14 | 200 Hour Recorded Online | Online Yoga | `online-yoga-course.html` | Self-paced | $299 | Not verified | N/A | `verified` | USD verified; INR not published. |
| 15 | 300 Hour Recorded Online | Online Yoga | `online-yoga-course.html` | Self-paced | $399 | Not verified | N/A | `verified` | USD verified; INR not published. |
| 16 | Prenatal Live Online Training | Online Yoga | `online-yoga-course.html` | 7 days | $399 | ₹20,000 | N/A | `verified` | Live online. |
| 17 | Hatha Yoga Alignment | Online Yoga | `online-yoga-course.html` | 35 hours | $299 | Not verified | N/A | `verified` | Live online. |
| 18 | Pranayama and Meditation | Online Yoga | `online-yoga-course.html` | 20 hours | $349 | Not verified | N/A | `verified` | Live online. |
| 19 | Ashtanga Vinyasa Primary Series | Online Yoga | `online-yoga-course.html` | 35 hours | $299 | Not verified | N/A | `verified` | Live online. |
| 20 | Online Vinyasa Yoga Programme | Online Yoga | `online-yoga-teacher-training-course.html` | Self-paced / Live | Enquire | Enquire | N/A | `enquire` | Fee requires confirmation. |
| 21 | 3-Day Yoga Retreat | Retreats & Workshops | `yoga-retreats-in-rishikesh.html` | 3 days | $75 | ₹6,000 | Package | `needs-confirmation` | Differs from homepage nightly rate. |
| 22 | 7-Day Yoga Retreat | Retreats & Workshops | `yoga-retreats-in-rishikesh.html` | 7 days | $175 | ₹14,000 | Package | `verified` | $55 advance policy. |
| 23 | 14-Day Yoga Retreat | Retreats & Workshops | `yoga-retreats-in-rishikesh.html` | 14 days | $175–$350 | ₹14,000–₹28,000 | Package range | `needs-confirmation` | Page quotes 7–14 day range. |
| 24 | Ayurveda Retreats (3-Day) | Retreats & Workshops | `yoga-retreats-in-rishikesh.html` | 3 days | $105 | ₹9,000 | Package | `verified` | $55 advance policy. |
| 25 | Yoga & Ayurveda Retreats | Retreats & Workshops | `yoga-retreats-in-rishikesh.html` | 7–14 days | $245–$490 | ₹21,000–₹42,000 | Package range | `needs-confirmation` | Confirm exact duration fee. |
| 26 | Ayurveda Detox Retreats | Retreats & Workshops | `yoga-ayurveda-detox-retreat.html` | 3–7 days | $175–$350 | ₹14,000–₹28,000 | Package range | `needs-confirmation` | Consultation page quotes custom fee. |
| 27 | Yoga Holidays & Camps | Retreats & Workshops | `yoga-holidays-in-india.html` | Per day | Not verified | ₹1,700 / day | Stay | `verified` | ₹5,000 advance fee. |
| 28 | Inner Awakening Retreat | Retreats & Workshops | `inner-awakening.html` | 2 weeks | $1,000 | ₹70,000 | Private | `verified` | — |
| 29 | Meditation TTC & Workshops | Retreats & Workshops | `meditation-teacher-training-rishikesh.html` | 7–14 days | Enquire | Enquire | — | `enquire` | Fee requires confirmation. |
| 30 | Sound Healing Levels 1, 2 & 3 | Retreats & Workshops | `sound-healing-course-rishikesh.html` | 3–10 days | Enquire | Enquire | — | `enquire` | Per-level fees require confirmation. |
| 31 | Goa Yoga TTC & Sound Healing | Other Locations | `yoga-teacher-training-in-goa.html` | 12–28 days | Enquire | Enquire | — | `enquire` | Seasonal Goa programme. |
| 32 | Bali Yoga Teacher Training | Other Locations | `yoga-teacher-training-in-bali.html` | 24 days | Enquire | Enquire | — | `enquire` | Seasonal Bali programme. |
| 33 | AYUSH Level 1 (200h) | AYUSH & College | `yoga-college-in-rishikesh` | 24 days | — | ₹35,000 | Dormitory incl. | `verified` | Food & materials included. |
| 34 | AYUSH Level 2 (400h) | AYUSH & College | `yoga-college-in-rishikesh` | 28 days | — | ₹45,000 | Dormitory incl. | `verified` | Food & materials included. |
| 35 | AYUSH Level 3 (800h) | AYUSH & College | `yoga-college-in-rishikesh` | 90 days | — | ₹1,20,000 | Dormitory incl. | `verified` | Food & materials included. |
| 36 | Yoga Master Certification | AYUSH & College | `yoga-college-in-rishikesh` | Exam | — | ₹8,500 / ₹10,500 | N/A | `needs-confirmation` | Confirm online vs offline exam fee. |
| 37 | Assistant Yoga Therapist | AYUSH & College | `yoga-college-in-rishikesh` | Exam | — | ₹7,500 / ₹9,500 | N/A | `needs-confirmation` | Confirm online vs offline exam fee. |
| 38 | Yoga Therapist Certification | AYUSH & College | `yoga-college-in-rishikesh` | Exam | — | ₹10,500 / ₹12,500 | N/A | `needs-confirmation` | Confirm online vs offline exam fee. |
| 39 | Certificate Course in Yoga | AYUSH & College | `yoga-college-in-rishikesh` | 6 months | — | ₹15,000 | N/A | `verified` | — |
| 40 | PG Diploma in Yoga | AYUSH & College | `yoga-college-in-rishikesh` | 1 year | — | ₹25,000 | N/A | `verified` | — |
| 41 | M.A. in Yoga | AYUSH & College | `yoga-college-in-rishikesh` | 2 years | — | ₹25,000 / year | N/A | `verified` | Annual fee (not total). |

---

## 3. Informational / Non-Bookable Sitemap Pages (Excluded from Duplicate Courses)
General informational, blog, gallery, accommodation overview, and destination overview pages on `sitemap.html` (e.g. About Us, Yoga Alliance Accreditation, Daily Schedule, Food & Accommodation, Yoga Gallery, FAQ, Contact Us, Blog articles) are mapped to CMS Website Pages (`WebsitePages`) rather than duplicated as bookable courses.
