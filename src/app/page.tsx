import LoadingIntro from "@/components/Intro";
import Motion from "@/components/Motion";
import Nav from "@/components/Nav";
import CaseStudies from "@/components/CaseStudies";
import Services from "@/components/Services";
import {
  Experience,
  Expertise,
  Faq,
  Footer,
  Hero,
  Intro,
  Process,
} from "@/components/Sections";

export default function Home() {
  return (
    <>
      <LoadingIntro />
      <Motion />
      <Nav />
      <main>
        <Hero />
        <Intro />
        <Services />
        <Experience />
        <CaseStudies />
        <Expertise />
        <Process />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
