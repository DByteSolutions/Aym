import { pageMeta } from "@/app/lib/metadata";
export const generateMetadata = () => pageMeta("privacy-policy");
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
