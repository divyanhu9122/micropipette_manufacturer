export type Application = {
  id: string;
  title: string;
  href: string;
  description: string;
  icon: string;
};

export const applications: readonly Application[] = [
  {
    id: "research",
    href: "/applications#application-molecular-biology",
    title: "Research & Development",
    description: "Innovation, testing and laboratory workflows.",
    icon: "⚗",
  },
  {
    id: "clinical",
    href: "/applications#application-clinical-diagnostics",
    title: "Clinical & Diagnostics",
    description: "Routine precision handling in lab practice.",
    icon: "⌬",
  },
  {
    id: "academic",
    href: "/applications#application-academic-research",
    title: "Academic & Education",
    description: "Universities, institutions and teaching labs.",
    icon: "🎓",
  },
  {
    id: "pharma",
    href: "/applications#application-pharmaceutical-research",
    title: "Pharma & Biotechnology",
    description: "Validated workflows and research support.",
    icon: "🏭",
  },
  {
    id: "food-environmental",
    href: "/applications#application-food-beverage",
    title: "Food & Environmental",
    description: "Analytical and sample-preparation applications.",
    icon: "☘",
  },
];
