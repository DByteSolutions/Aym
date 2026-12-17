"use client";

import { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HeroSpatial from "@/app/components/home/HeroSpatial/HeroSpatial";
import SignatureReveal, {
  type OpeningAnimationConfig,
} from "@/app/components/home/SignatureReveal/SignatureReveal";
import ExploreCourses from "@/app/components/home/ExploreCourses/ExploreCourses";
import FreeLessons from "@/app/components/home/FreeLessons/FreeLessons";
import Rishikesh from "@/app/components/home/Rishikesh/Rishikesh";
import FeaturedVideo from "@/app/components/home/FeaturedVideo/FeaturedVideo";
import Instructors from "@/app/components/home/Instructors/Instructors";
import Testimonials from "@/app/components/home/Testimonials/Testimonials";
import Certifications from "@/app/components/home/Certifications/Certifications";
import { useCopy } from "../lib/site";
import Loader from "@/app/components/home/Loader/Loader";
import {
  getHomepageContent,
  type WebsiteContent,
} from "@/app/lib/websiteContent";
import styles from "./HomePage.module.css";

export default function Home() {
  const hero = useCopy<WebsiteContent["hero"]>("hero");
  const layout = useCopy<{ sections: WebsiteContent["order"] }>("homepage");
  const openingAnim = useCopy<OpeningAnimationConfig>("openingAnimation");
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [content, setContent] = useState<WebsiteContent | null>(null);
  const [loadingContent, setLoadingContent] = useState(true);
  const [openingDone, setOpeningDone] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      router.replace("/all-courses");
      return; // redirect ho raha hai, homepage flash mat dikhao
    }
    setCheckingAuth(false);
  }, [router]);

  useEffect(() => {
    getHomepageContent().then((data) => {
      setContent(data);
      setLoadingContent(false);
    });
  }, []);

  if (checkingAuth || loadingContent) {
    return <Loader />;
  }

  // If content is not loaded, use default visibility (show all sections)
  const sections = content?.sections || {
    hero: true,
    exploreCourses: true,
    freeLessons: true,
    rishikesh: true,
    featuredVideo: true,
    instructors: true,
    testimonials: true,
    certifications: true,
  };

  const views = {
    hero: (
      <HeroSpatial
        content={
          hero.headline ? (hero as WebsiteContent["hero"]) : content?.hero
        }
        autoplayEnabled={openingDone}
      />
    ),
    exploreCourses: <ExploreCourses />,
    freeLessons: <FreeLessons />,
    rishikesh: <Rishikesh />,
    featuredVideo: <FeaturedVideo />,
    instructors: <Instructors />,
    testimonials: <Testimonials />,
    certifications: <Certifications />,
  };
  const order =
    layout.sections ??
    content?.order ??
    Object.entries(sections).map(([name, visible]) => ({
      name: name as keyof typeof views,
      visible,
    }));
  return (
    <>
      <SignatureReveal
        config={openingAnim}
        onComplete={() => setOpeningDone(true)}
      />
      <main className={styles.fadeIn}>
        {order.map(({ name, visible }) =>
          visible ? <Fragment key={name}>{views[name]}</Fragment> : null,
        )}
      </main>
    </>
  );
}
