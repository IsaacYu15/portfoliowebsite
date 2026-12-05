export interface Experience {
  readonly date: string;
  readonly company: string;
  readonly position: string;
  readonly source: string;
}

export interface ProjectResource {
  readonly label: string;
  readonly href: string;
  readonly icon?: "github" | "video" | "notes" | "link";
}

export interface Project {
  readonly slug: string;
  readonly source: readonly [string, ...string[]];
  readonly title: string;
  readonly desc: string;
  readonly link: string;
  readonly contributors?: readonly string[];
  readonly duration?: string;
  readonly disciplines?: readonly string[];
  readonly tools?: readonly string[];
  readonly links?: readonly ProjectResource[];
}
