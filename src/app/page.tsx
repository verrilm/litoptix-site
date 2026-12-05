import Services from "@/components/Services";
import {
  Cta,
  Experience,
  Expertise,
  Faq,
  Footer,
  Hero,
  Intro,
  Nav,
  Process,
} from "@/components/Sections";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Intro />
        <Services />
        <Experience />
        <Expertise />
        <Process />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
