import FreeCourses from "@/app/components/free-courses/FreeCourses";

import {pageMeta} from "@/app/lib/metadata"
export async function generateMetadata(){return {
  title: "Free Yoga Courses | AYM Yoga School",
  description:
    "Explore authentic yoga, meditation and pranayama practices — free introductory courses from AYM Yoga School.",
...(await pageMeta("free-courses"))}}

export default function FreeCoursesPage() {
  return <FreeCourses />;
}
