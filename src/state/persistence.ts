import type { ResumeData } from '../../shared/resume';

/**
 * Workspace autosave. localStorage is enough for a resume-sized document
 * (well under 1 MB) and survives refreshes and restarts.
 */

const STORAGE_KEY = 'resumeai.workspace.v1';

export interface PersistedWorkspace {
  data: ResumeData;
  /** Built-in TemplateId or a `custom:<uuid>` id. */
  template: string;
  /** Optional body-font override for the PDF. */
  fontFamily?: string;
  updatedAt: number;
}

export function loadWorkspace(): PersistedWorkspace | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    const data = parsed?.data;
    if (
      !data ||
      typeof data !== 'object' ||
      !data.contactInfo ||
      !Array.isArray(data.workExperience)
    ) {
      return null;
    }

    return {
      data: data as ResumeData,
      template: typeof parsed.template === 'string' ? parsed.template : 'reverse-chronological',
      fontFamily: typeof parsed.fontFamily === 'string' ? parsed.fontFamily : undefined,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
    };
  } catch {
    return null;
  }
}

export function saveWorkspace(workspace: Omit<PersistedWorkspace, 'updatedAt'>): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...workspace, updatedAt: Date.now() })
    );
  } catch {
    // Quota exceeded or private mode: autosave is best-effort, never fatal.
  }
}

export function clearWorkspace(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
