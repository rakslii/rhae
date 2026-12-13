import Hero from "@/components/Hero";
import Work from "@/components/Work";
import Experience from "@/components/Experience";
import DesignShelf from "@/components/DesignShelf";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <main>
      <Hero />
      <Work />
      <Experience />
      <DesignShelf />
      <Skills />
      <Contact />
    </main>
  );
}