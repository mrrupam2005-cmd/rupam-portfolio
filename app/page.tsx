import React from "react";
import { BentoDashboard } from "@/sections/bento-dashboard";
import { About } from "@/sections/about";
import { Projects } from "@/sections/projects";
import { Skills } from "@/sections/skills";
import { Contact } from "@/sections/contact";

export default function Home() {
  return (
    <main className="min-h-dvh bg-transparent text-white bg-grid-subtle">
      <BentoDashboard />
      <About />
      <Projects />
      <Skills />
      <Contact />
    </main>
  );
}
