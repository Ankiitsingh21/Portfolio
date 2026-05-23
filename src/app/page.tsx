import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import DsaStats from "@/components/DsaStats";
import Projects from "@/components/Projects";
import Contact from "@/components/Contact";
import { getProjects, getSkills, getDsaStats } from "@/lib/data";

export default async function Home() {
  const [projects, skills, platforms] = await Promise.all([
    getProjects(),
    getSkills(),
    getDsaStats(),
  ]);

  return (
    <>
      <Hero />
      <About />
      <Skills skills={skills} />
      <DsaStats platforms={platforms} />
      <Projects projects={projects} />
      <Contact />
    </>
  );
}