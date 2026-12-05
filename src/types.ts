export interface Experience {
  readonly date: string;
  readonly company: string;
  readonly position: string;
  readonly source: string;
}

export interface Project {
  readonly source: readonly [string, ...string[]];
  readonly title: string;
  readonly desc: string;
  readonly link: string;
}
