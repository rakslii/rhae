import { skills } from "@/lib/config";
import Marquee from "./Marquee";

export default function Skills() {
  return (
    <section id="skills" className="skills" data-track="Side B · Skill">
      <h2 className="sr-only">Skill: {skills.flat().join(", ")}</h2>
      <Marquee items={skills[0]} dir={1} />
      <Marquee items={skills[1]} dir={-1} />
    </section>
  );
}
