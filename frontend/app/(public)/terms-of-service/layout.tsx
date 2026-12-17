import { pageMeta } from "@/app/lib/metadata";
export const generateMetadata = () => pageMeta("terms-of-service");
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
