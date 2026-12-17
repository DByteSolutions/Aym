import { pageMeta } from "@/app/lib/metadata";
export const generateMetadata = () => pageMeta("about-us");
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
