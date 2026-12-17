import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { Website, Placements, Blocks } from "../lib/site";
import { load, pageMeta } from "../lib/metadata";
export const generateMetadata = () => pageMeta("home");
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Website value={await load()}>
      <Header />
      <Placements />
      {children}
      <Blocks />
      <Placements faq />
      <Footer />
    </Website>
  );
}
