export interface Experience {
  readonly date: string;
  readonly company: string;
  readonly position: string;
  readonly source: string;
  /** Compact role for the home board, e.g. "SWE". Falls back to `position`. */
  readonly shortPosition?: string;
  /** Compact company name for the home board. Falls back to `company`. */
  readonly shortCompany?: string;
  /** Tile colour behind the logo (for transparent logos). Defaults to white. */
  readonly logoBackground?: string;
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
  /** What the work was for, shown after the start year, e.g. "Project". */
  readonly type?: string;
  readonly contributors?: readonly string[];
  readonly duration?: string;
  readonly disciplines?: readonly string[];
  readonly tools?: readonly string[];
  readonly links?: readonly ProjectResource[];
}
