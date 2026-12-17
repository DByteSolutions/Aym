import { pageMeta } from "@/app/lib/metadata";
export const generateMetadata = () => pageMeta("faq");
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
