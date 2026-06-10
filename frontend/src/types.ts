export type DiffTag = "added" | "removed" | "unchanged";

export interface DiffLine {
  text: string;
  tag: DiffTag;
}

export interface DiffResult {
  left: DiffLine[];
  right: DiffLine[];
}
