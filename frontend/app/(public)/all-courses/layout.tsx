import { pageMeta } from "@/app/lib/metadata";
export const generateMetadata = () => pageMeta("all-courses");
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
