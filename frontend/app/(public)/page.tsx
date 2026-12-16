"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HeroSpatial from "@/app/components/home/HeroSpatial/HeroSpatial";
import ExploreCourses from "@/app/components/home/ExploreCourses/ExploreCourses";
import FreeLessons from "@/app/components/home/FreeLessons/FreeLessons";
import Rishikesh from "@/app/components/home/Rishikesh/Rishikesh";
import FeaturedVideo from "@/app/components/home/FeaturedVideo/FeaturedVideo";
import Instructors from "@/app/components/home/Instructors/Instructors";
import Testimonials from "@/app/components/home/Testimonials/Testimonials";
import Certifications from "@/app/components/home/Certifications/Certifications";
import Loader from "@/app/components/home/Loader/Loader";
import styles from "./HomePage.module.css";

export default function Home() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      router.replace("/all-courses");
      return; // redirect ho raha hai, homepage flash mat dikhao
    }
    setCheckingAuth(false);
  }, [router]);

  if (checkingAuth) {
    return <Loader />;
  }

  return (
    <main className={styles.fadeIn}>
      <HeroSpatial />
      <ExploreCourses />
      <FreeLessons />
      <Rishikesh />
      <FeaturedVideo />
      <Instructors />
      <Testimonials />
      <Certifications />
    </main>
  );
}
