import projectData from "./projects.json";

export type ProjectCategory = "all" | "product" | "knowledge" | "workflow";
export type SiteLanguage = "en" | "zh";
export type LocalizedText = Record<SiteLanguage, string>;

export type Project = {
  id: string;
  number: string;
  title: string;
  eyebrow: string | LocalizedText;
  description: LocalizedText;
  features: LocalizedText[];
  category: Exclude<ProjectCategory, "all">;
  tags: (string | LocalizedText)[];
  color: "rose" | "lilac" | "peach" | "blue" | "berry";
  featured?: boolean;
  hidden?: boolean;
  status: "live" | "source" | "private";
  href?: string;
  source?: string;
  logo?: { light: string; dark: string };
};

export const projectCategories: { id: ProjectCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "product", label: "Products" },
  { id: "knowledge", label: "Knowledge" },
  { id: "workflow", label: "Workflows" },
];

export const projects = (projectData as Project[])
  .filter((project) => !project.hidden)
  .map((project, index) => ({ ...project, number: String(index + 1).padStart(2, "0") }));
